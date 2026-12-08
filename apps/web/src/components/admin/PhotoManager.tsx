'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from 'react';
import type { PagePhoto, PagePhotoSlot, Photo, PhotoStory, SiteContent } from '@iqh/content';
import { photoUrl, UPLOAD_PREFIX, type SaveResult } from '@/lib/github';
import { preparePhoto, PhotoError } from '@/lib/photo-upload';
import { useAdmin } from './AdminProvider';
import { button, dangerButton, input, primaryButton, quietButton } from './ui';

/*
  Every action on this page saves at once (one commit on GitHub): there is
  no separate Save button. The content shown is always what was last saved.
*/

const SLOTS: { slot: PagePhotoSlot; label: string; where: string; aspect: string }[] = [
  { slot: 'hero', label: 'Large photo at the top', where: 'Beside his name', aspect: '4 / 5' },
  { slot: 'heroInset', label: 'Small photo over it', where: 'Its caption shows under it', aspect: '16 / 10' },
  { slot: 'research1', label: 'Under About, left', where: 'Row of three photos', aspect: '4 / 3' },
  { slot: 'research2', label: 'Under About, middle', where: 'Row of three photos', aspect: '4 / 3' },
  { slot: 'research3', label: 'Under About, right', where: 'Row of three photos', aspect: '4 / 3' },
  { slot: 'career', label: 'Beside Experience', where: 'Next to the career timeline', aspect: '4 / 3' },
];

type Target = { kind: 'story'; id: string; title: string } | { kind: 'page'; slot: PagePhotoSlot; label: string } | { kind: 'portrait'; label: string };

type Dialog =
  | { type: 'upload'; target: Target; defaults?: Partial<Photo> }
  | { type: 'edit'; story?: string; photo: Photo | PagePhoto; slot?: (typeof SLOTS)[number]; portrait?: boolean }
  | { type: 'delete'; story: string; photo: Photo }
  | { type: 'album'; story?: PhotoStory }
  | { type: 'delete-album'; story: PhotoStory };

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'album';

export function PhotoManager() {
  const { doc, save, reload } = useAdmin();
  const { stories, pagePhotos, portraits } = doc.content;
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string; reload?: boolean } | null>(null);
  const [busy, startTransition] = useTransition();
  const total = stories.reduce((n, s) => n + s.photos.length, 0);

  /** Runs a save; closes the dialog and reports success, or keeps it open with the reason. */
  const run = (work: () => Promise<SaveResult>, done: string, onError?: (message: string) => void) =>
    startTransition(async () => {
      const result = await work();
      if (result.ok) {
        setDialog(null);
        setStatus({ tone: 'ok', text: `${done} The site shows it in about a minute.` });
      } else if (onError && result.reason !== 'conflict') {
        // The open dialog shows the reason next to the form.
        onError(result.message);
      } else {
        setDialog(null);
        setStatus({ tone: 'error', text: result.message, reload: result.reason === 'conflict' });
      }
    });

  const saveChanges = (changes: Partial<SiteContent>, done: string, onError?: (m: string) => void) =>
    run(() => save(changes, { message: `Photos: ${done}` }), done, onError);
  const saveStories = (next: PhotoStory[], done: string, onError?: (m: string) => void) => saveChanges({ stories: next }, done, onError);
  const mapStory = (id: string, fn: (s: PhotoStory) => PhotoStory) => stories.map((s) => (s.id === id ? fn(s) : s));

  const movePhoto = (story: PhotoStory, index: number, to: number) => {
    const photos = [...story.photos];
    const [photo] = photos.splice(index, 1);
    photos.splice(to, 0, photo!);
    saveStories(mapStory(story.id, (s) => ({ ...s, photos })), `Moved “${photo!.caption}” ${to < index ? 'earlier' : 'later'}.`);
  };

  return (
    <div className="grid gap-16">
      <section aria-labelledby="page-photos">
        <h2 id="page-photos" className="font-serif text-[1.6rem] font-semibold">
          Photos on the home page
        </h2>
        <p className="mt-1.5 max-w-[62ch] text-text-soft">These sit in fixed places on the page. Replace one, or change its caption and which part of it stays in view.</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SLOTS.map((s) => {
            const photo = pagePhotos[s.slot];
            return (
              <li key={s.slot} className="flex flex-col rounded-2xl border border-rule p-3">
                <Thumb photo={photo} aspect={s.aspect} focus={photo.focus} />
                <p className="mt-3 font-semibold leading-snug">{s.label}</p>
                <p className="text-[0.92rem] text-text-soft">{s.where}</p>
                <p className="mt-1 line-clamp-2 text-[0.95rem]">{photo.caption}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button type="button" className={button} onClick={() => setDialog({ type: 'edit', photo, slot: s })}>
                    Edit<span className="sr-only"> {s.label}</span>
                  </button>
                  <button
                    type="button"
                    className={button}
                    onClick={() => setDialog({ type: 'upload', target: { kind: 'page', slot: s.slot, label: s.label }, defaults: photo })}
                  >
                    Replace<span className="sr-only"> {s.label}</span>
                  </button>
                </div>
              </li>
            );
          })}
          <li className="flex flex-col rounded-2xl border border-rule p-3">
            <Thumb photo={portraits.formal} aspect="4 / 5" />
            <p className="mt-3 font-semibold leading-snug">Picture for sharing</p>
            <p className="text-[0.92rem] text-text-soft">Shown when someone shares the site on Facebook or WhatsApp, and in Google.</p>
            <div className="mt-auto flex flex-wrap gap-2 pt-3">
              <button type="button" className={button} onClick={() => setDialog({ type: 'edit', photo: portraits.formal, portrait: true })}>
                Edit<span className="sr-only"> the picture for sharing</span>
              </button>
              <button
                type="button"
                className={button}
                onClick={() => setDialog({ type: 'upload', target: { kind: 'portrait', label: 'Picture for sharing' }, defaults: portraits.formal })}
              >
                Replace<span className="sr-only"> the picture for sharing</span>
              </button>
            </div>
          </li>
        </ul>
      </section>

      <section aria-labelledby="albums">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="albums" className="font-serif text-[1.6rem] font-semibold">
              Photo albums
            </h2>
            <p className="mt-1.5 max-w-[62ch] text-text-soft">
              The Photos section of the site. {total} photos in {stories.length} albums.
            </p>
          </div>
          <button type="button" className={button} onClick={() => setDialog({ type: 'album' })}>
            New album
          </button>
        </div>

        <div className="mt-8 grid gap-14">
          {stories.map((story) => (
            <section key={story.id} aria-labelledby={`album-${story.id}`} className="border-t border-rule pt-8">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 max-w-[62ch]">
                  <h3 id={`album-${story.id}`} className="font-serif text-[1.35rem] font-semibold">
                    {story.title} <span className="font-sans text-[1rem] font-normal text-text-soft">({story.photos.length})</span>
                  </h3>
                  <p className="mt-1 text-[0.98rem] text-text-soft">{story.lede}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={button} onClick={() => setDialog({ type: 'album', story })}>
                    Edit album<span className="sr-only"> {story.title}</span>
                  </button>
                  {story.photos.length === 0 && (
                    <button type="button" className={button} onClick={() => setDialog({ type: 'delete-album', story })}>
                      Delete album<span className="sr-only"> {story.title}</span>
                    </button>
                  )}
                </div>
              </div>

              <ol className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {story.photos.map((photo, i) => (
                  <li key={photo.src} className="flex flex-col rounded-xl border border-rule p-2">
                    <Thumb photo={photo} aspect="4 / 3" />
                    <p className="mt-2 line-clamp-3 px-1 text-[0.92rem] leading-snug">{photo.caption}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-0.5 pt-2">
                      <button type="button" className={quietButton} onClick={() => setDialog({ type: 'edit', story: story.id, photo })}>
                        Edit<span className="sr-only"> “{photo.caption}”</span>
                      </button>
                      <button
                        type="button"
                        className={quietButton}
                        disabled={i === 0 || busy}
                        onClick={() => movePhoto(story, i, i - 1)}
                        aria-label={`Move “${photo.caption}” earlier`}
                      >
                        <Arrow dir="left" />
                      </button>
                      <button
                        type="button"
                        className={quietButton}
                        disabled={i === story.photos.length - 1 || busy}
                        onClick={() => movePhoto(story, i, i + 1)}
                        aria-label={`Move “${photo.caption}” later`}
                      >
                        <Arrow dir="right" />
                      </button>
                      <button
                        type="button"
                        className={`${quietButton} ml-auto text-[#b42318] hover:bg-[#fdecea] hover:text-[#b42318]`}
                        onClick={() => setDialog({ type: 'delete', story: story.id, photo })}
                      >
                        Delete<span className="sr-only"> “{photo.caption}”</span>
                      </button>
                    </div>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setDialog({ type: 'upload', target: { kind: 'story', id: story.id, title: story.title } })}
                    className="grid aspect-[4/3] w-full place-items-center rounded-xl border-2 border-dashed border-[#b9c6c0] text-center font-medium text-accent transition-colors hover:border-accent hover:bg-recharge-soft"
                  >
                    <span>
                      <span aria-hidden="true" className="block text-[1.6rem] leading-none">
                        +
                      </span>
                      Add a photo<span className="sr-only"> to {story.title}</span>
                    </span>
                  </button>
                </li>
              </ol>
            </section>
          ))}
        </div>
      </section>

      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
        {status && (
          <p
            className={`pointer-events-auto flex max-w-xl items-center gap-3 rounded-full px-5 py-3 text-[0.98rem] shadow-[0_12px_30px_-12px_rgba(19,36,58,0.45)] ${
              status.tone === 'ok' ? 'bg-text text-white' : 'bg-[#b42318] text-white'
            }`}
          >
            <span>{status.text}</span>
            {status.reload && (
              <button type="button" className="font-semibold underline underline-offset-[3px]" onClick={() => {
                  setStatus(null);
                  void reload();
                }}>
                Reload
              </button>
            )}
            <button type="button" className="-mr-2 rounded-full px-2 text-white/80 hover:text-white" onClick={() => setStatus(null)} aria-label="Dismiss message">
              ✕
            </button>
          </p>
        )}
      </div>

      {dialog?.type === 'upload' && (
        <UploadDialog
          target={dialog.target}
          defaults={dialog.defaults}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={(form, onError) => {
            const t = dialog.target;
            const text = (name: string) => String(form.get(name) ?? '').trim();
            const done = t.kind === 'story' ? `Photo added to “${t.title}”.` : `${t.label}: photo replaced.`;
            run(
              async (): Promise<SaveResult> => {
                let prepared;
                try {
                  prepared = await preparePhoto(form.get('file') as File, text('caption'));
                } catch (error) {
                  return { ok: false, reason: 'invalid', message: error instanceof PhotoError ? error.message : 'The photo could not be prepared. Try again.' };
                }
                const photo: Photo = {
                  src: prepared.src,
                  width: prepared.width,
                  height: prepared.height,
                  alt: text('alt'),
                  caption: text('caption'),
                  place: text('place') || undefined,
                };
                const changes: Partial<SiteContent> =
                  t.kind === 'story'
                    ? { stories: mapStory(t.id, (s) => ({ ...s, photos: [...s.photos, photo] })) }
                    : t.kind === 'page'
                      ? { pagePhotos: { ...pagePhotos, [t.slot]: photo } }
                      : { portraits: { ...portraits, formal: photo } };
                return save(changes, { message: `Photos: ${done}`, files: [prepared.file] });
              },
              done,
              onError,
            );
          }}
        />
      )}

      {dialog?.type === 'edit' && (
        <EditDialog
          photo={dialog.photo}
          slot={dialog.slot}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={(patch, onError) => {
            if (dialog.slot) {
              const slot = dialog.slot.slot;
              saveChanges({ pagePhotos: { ...pagePhotos, [slot]: { ...pagePhotos[slot], ...patch } } }, `${dialog.slot.label}: saved.`, onError);
            } else if (dialog.portrait) {
              saveChanges({ portraits: { ...portraits, formal: { ...portraits.formal, ...patch } } }, 'Picture for sharing: saved.', onError);
            } else {
              saveStories(
                mapStory(dialog.story!, (s) => ({ ...s, photos: s.photos.map((p) => (p.src === dialog.photo.src ? { ...p, ...patch } : p)) })),
                'Saved.',
                onError,
              );
            }
          }}
        />
      )}

      {dialog?.type === 'delete' && (
        <Modal title="Delete this photo?" onClose={() => setDialog(null)}>
          <div className="flex gap-4">
            <div className="w-32 shrink-0">
              <Thumb photo={dialog.photo} aspect="4 / 3" />
            </div>
            <p>
              “{dialog.photo.caption}” will be taken off the site.
              {dialog.photo.src.startsWith(UPLOAD_PREFIX) ? ' The uploaded file is deleted too; it stays in the site’s history on GitHub.' : ''}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setDialog(null)} autoFocus>
              Keep it
            </button>
            <button
              type="button"
              className={dangerButton}
              disabled={busy}
              onClick={() =>
                saveStories(
                  mapStory(dialog.story, (s) => ({ ...s, photos: s.photos.filter((p) => p.src !== dialog.photo.src) })),
                  `Deleted “${dialog.photo.caption}”.`,
                )
              }
            >
              {busy ? 'Deleting…' : 'Delete photo'}
            </button>
          </div>
        </Modal>
      )}

      {dialog?.type === 'album' && (
        <AlbumDialog
          story={dialog.story}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={(title, lede, onError) => {
            if (dialog.story) {
              saveStories(mapStory(dialog.story.id, (s) => ({ ...s, title, lede })), 'Album saved.', onError);
            } else {
              const base = slugify(title);
              let id = base;
              for (let n = 2; stories.some((s) => s.id === id); n++) id = `${base}-${n}`;
              saveStories([...stories, { id, title, lede, photos: [] }], `Album “${title}” added at the end. Add photos to it.`, onError);
            }
          }}
        />
      )}

      {dialog?.type === 'delete-album' && (
        <Modal title={`Delete the album “${dialog.story.title}”?`} onClose={() => setDialog(null)}>
          <p>It has no photos. Its title and text will be removed from the site.</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className={button} onClick={() => setDialog(null)} autoFocus>
              Keep it
            </button>
            <button
              type="button"
              className={dangerButton}
              disabled={busy}
              onClick={() => saveStories(stories.filter((s) => s.id !== dialog.story.id), `Deleted the album “${dialog.story.title}”.`)}
            >
              Delete album
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function Thumb({ photo, aspect, focus }: { photo: Photo; aspect: string; focus?: string }) {
  return (
    <div className="relative overflow-hidden rounded-lg bg-[#e8eeeb]" style={{ aspectRatio: aspect }}>
      <Image src={photoUrl(photo.src)} alt={photo.alt} fill sizes="(min-width: 1024px) 260px, 45vw" className="object-cover" style={{ objectPosition: focus }} />
    </div>
  );
}

function Arrow({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-4 ${dir === 'right' ? 'rotate-180' : ''}`}>
      <path d="M4 10l6-6v4h6v4h-6v4z" fill="currentColor" />
    </svg>
  );
}

/** A modal <dialog>: Escape and the Cancel button close it, and focus returns to where it was. */
function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    return () => opener?.focus();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-lg'} rounded-2xl bg-white p-0 text-text shadow-2xl backdrop:bg-[rgb(11_22_34/0.6)]`}
    >
      <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto p-6 sm:p-7">
        <h2 id={titleId} className="font-serif text-[1.45rem] font-semibold leading-snug">
          {title}
        </h2>
        <div className="mt-4">{children}</div>
      </div>
    </dialog>
  );
}

function TextInput({ label, hint, name, defaultValue, required, multiline }: { label: string; hint?: string; name: string; defaultValue?: string; required?: boolean; multiline?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block font-medium">
        {label}
        {!required && <span className="font-normal text-text-soft"> (optional)</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-[0.92rem] text-text-soft">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea
          id={id}
          name={name}
          defaultValue={defaultValue}
          required={required}
          rows={3}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${input} mt-1.5 [field-sizing:content] min-h-[5.5rem]`}
        />
      ) : (
        <input id={id} name={name} defaultValue={defaultValue} required={required} aria-describedby={hint ? `${id}-hint` : undefined} className={`${input} mt-1.5`} />
      )}
    </div>
  );
}

const altHint = 'Describe what is in the photo for people who cannot see it. It is read aloud by screen readers.';

function FormError({ message }: { message: string | null }) {
  return message ? (
    <p role="alert" className="rounded-lg bg-[#fdf3f2] px-4 py-3 font-medium text-[#b42318]">
      {message}
    </p>
  ) : null;
}

function UploadDialog({
  target,
  defaults,
  busy,
  onClose,
  onSubmit,
}: {
  target: Target;
  defaults?: Partial<Photo>;
  busy: boolean;
  onClose: () => void;
  onSubmit: (form: FormData, onError: (message: string) => void) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileId = useId();
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  return (
    <Modal title={target.kind === 'story' ? `Add a photo to “${target.title}”` : `Replace: ${target.label}`} onClose={onClose}>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const file = form.get('file');
          if (!(file instanceof File) || file.size === 0) return setError('Choose a photo first.');
          if (file.size > 40 * 1024 * 1024) return setError('That photo is larger than 40 MB. Choose a smaller one.');
          if (!String(form.get('caption')).trim() || !String(form.get('alt')).trim()) return setError('Write a caption and a description.');
          setError(null);
          onSubmit(form, setError);
        }}
      >
        <div>
          <label htmlFor={fileId} className="block font-medium">
            Photo
          </label>
          <p className="text-[0.92rem] text-text-soft">JPG, PNG or WebP, up to 40 MB. It is resized for the web in this browser, and its location and camera data are removed.</p>
          <input
            id={fileId}
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className="mt-2 block w-full text-[0.98rem] file:mr-3 file:min-h-11 file:rounded-full file:border file:border-[#c5d0cb] file:bg-white file:px-5 file:font-medium hover:file:bg-surface-2"
            onChange={(e) => {
              const file = e.target.files?.[0];
              setPreview(file ? URL.createObjectURL(file) : null);
            }}
          />
          {preview && (
            // eslint-disable-next-line @next/next/no-img-element -- a local preview of the chosen file, not a page image
            <img src={preview} alt="The photo you chose" className="mt-3 max-h-64 w-auto rounded-lg border border-rule" />
          )}
        </div>
        <TextInput label="Caption" name="caption" required defaultValue={target.kind === 'story' ? undefined : defaults?.caption} hint="Shown under the photo. Say only what the photo shows." multiline />
        <TextInput label="Description" name="alt" required defaultValue={target.kind === 'story' ? undefined : defaults?.alt} hint={altHint} multiline />
        {target.kind === 'story' && <TextInput label="Place and year" name="place" hint="Like “Rajshahi, 2019”." />}
        <FormError message={error} />
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={button} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? 'Uploading…' : 'Upload photo'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EditDialog({
  photo,
  slot,
  busy,
  onClose,
  onSubmit,
}: {
  photo: Photo | PagePhoto;
  slot?: (typeof SLOTS)[number];
  busy: boolean;
  onClose: () => void;
  onSubmit: (patch: Partial<PagePhoto>, onError: (message: string) => void) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const start = ('focus' in photo && photo.focus ? photo.focus : '50% 50%').split(' ').map((v) => parseInt(v, 10));
  const [x, setX] = useState(start[0] ?? 50);
  const [y, setY] = useState(start[1] ?? 50);
  const xId = useId();
  const yId = useId();

  return (
    <Modal title={slot ? `Edit: ${slot.label}` : 'Edit photo'} onClose={onClose} wide={Boolean(slot)}>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const patch: Partial<PagePhoto> = {
            caption: String(form.get('caption')).trim(),
            alt: String(form.get('alt')).trim(),
          };
          if (form.has('place')) patch.place = String(form.get('place')).trim() || undefined;
          if (slot) patch.focus = `${x}% ${y}%`;
          if (!patch.caption || !patch.alt) return setError('Write a caption and a description.');
          setError(null);
          onSubmit(patch, setError);
        }}
      >
        {slot ? (
          <div className="grid gap-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <p className="font-medium">Part that stays in view</p>
              <p className="text-[0.92rem] text-text-soft">Click the most important part of the photo, or use the sliders.</p>
              <div
                className="relative mt-2 cursor-crosshair overflow-hidden rounded-lg"
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  setX(Math.round(((e.clientX - box.left) / box.width) * 100));
                  setY(Math.round(((e.clientY - box.top) / box.height) * 100));
                }}
              >
                <Image src={photoUrl(photo.src)} alt="" width={photo.width} height={photo.height} sizes="420px" className="h-auto w-full" />
                <span
                  aria-hidden="true"
                  className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_2px_#0a6b4c]"
                  style={{ left: `${x}%`, top: `${y}%` }}
                />
              </div>
              <div className="mt-3 grid gap-2">
                <label htmlFor={xId} className="flex items-center gap-3 text-[0.95rem]">
                  <span className="w-24 shrink-0">Left to right</span>
                  <input id={xId} type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full accent-[#0a6b4c]" />
                </label>
                <label htmlFor={yId} className="flex items-center gap-3 text-[0.95rem]">
                  <span className="w-24 shrink-0">Top to bottom</span>
                  <input id={yId} type="range" min={0} max={100} value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full accent-[#0a6b4c]" />
                </label>
              </div>
            </div>
            <div>
              <p className="font-medium">How it will look</p>
              <div className="relative mt-2 overflow-hidden rounded-lg bg-[#e8eeeb]" style={{ aspectRatio: slot.aspect }}>
                <Image src={photoUrl(photo.src)} alt="" fill sizes="300px" className="object-cover" style={{ objectPosition: `${x}% ${y}%` }} />
              </div>
            </div>
          </div>
        ) : (
          <div className="w-40">
            <Thumb photo={photo} aspect="4 / 3" />
          </div>
        )}
        <TextInput label="Caption" name="caption" required defaultValue={photo.caption} multiline />
        <TextInput label="Description" name="alt" required defaultValue={photo.alt} hint={altHint} multiline />
        {!slot && <TextInput label="Place and year" name="place" defaultValue={photo.place} />}
        <FormError message={error} />
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={button} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AlbumDialog({
  story,
  busy,
  onClose,
  onSubmit,
}: {
  story?: PhotoStory;
  busy: boolean;
  onClose: () => void;
  onSubmit: (title: string, lede: string, onError: (message: string) => void) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  return (
    <Modal title={story ? `Edit the album “${story.title}”` : 'New album'} onClose={onClose}>
      <form
        className="grid gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const title = String(form.get('title')).trim();
          const lede = String(form.get('lede')).trim();
          if (!title || !lede) return setError('Write a title and a sentence about the album.');
          setError(null);
          onSubmit(title, lede, setError);
        }}
      >
        <TextInput label="Title" name="title" required defaultValue={story?.title} />
        <TextInput label="Sentence about the album" name="lede" required defaultValue={story?.lede} multiline />
        <FormError message={error} />
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={button} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? 'Saving…' : story ? 'Save album' : 'Add album'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

