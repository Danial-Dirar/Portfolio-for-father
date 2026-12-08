'use client';

import { createContext, memo, useCallback, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Field } from './sections';
import { button, input, quietButton } from './ui';

/*
  Renders a list of Field definitions against a value. All edits go up to the
  editor through context as (path, updater) pairs, so unchanged list items keep
  their identity and skip re-rendering.
*/

export type Path = (string | number)[];
type Obj = Record<string, unknown>;

export const pathKey = (path: Path) => path.join('.');
export const pathId = (path: Path) => `f-${path.join('-').replace(/[^\w-]/g, '_')}`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function getIn(value: unknown, path: Path): unknown {
  return path.reduce<unknown>((o, k) => (o == null ? undefined : (o as Obj)[k as string]), value);
}

export function setIn<T>(target: T, path: Path, next: unknown): T {
  if (path.length === 0) return next as T;
  const [head, ...rest] = path;
  const source = (target ?? (typeof head === 'number' ? [] : {})) as Obj;
  const copy = (Array.isArray(source) ? [...source] : { ...source }) as Obj;
  copy[head as string] = setIn(source[head as string], rest, next);
  return copy as T;
}

interface EditorContext {
  update: (path: Path, fn: (old: unknown) => unknown) => void;
  errors: Record<string, string>;
  /** Shows a message in the save bar, with an optional Undo. */
  announce: (text: string, undo?: () => void) => void;
}

export const EditorCtx = createContext<EditorContext | null>(null);
const useEditor = () => useContext(EditorCtx)!;

/** Human name for a path, used in the list of errors: "Posts › Post 2 › Organisation website". */
export function describePath(fields: Field[], path: Path, trail: string[] = []): string[] | null {
  for (const f of fields) {
    if (f.type === 'section') {
      const found = describePath(f.fields, path, [...trail, f.title]);
      if (found) return found;
      continue;
    }
    const parts = f.key.split('.');
    if (!parts.every((k, i) => String(path[i]) === k)) continue;
    const rest = path.slice(parts.length);
    const here = [...trail, f.label];
    if (rest.length === 0) return here;
    if (f.type === 'group') return describePath(f.fields, rest, here) ?? here;
    if (f.type === 'list' || f.type === 'strings') {
      const item = [...here, `${cap(f.itemLabel)} ${Number(rest[0]) + 1}`];
      if (f.type === 'strings' || rest.length === 1) return item;
      return describePath(f.fields, rest.slice(1), item) ?? item;
    }
    return here;
  }
  return null;
}

export function Fields({ fields, base, value }: { fields: Field[]; base: Path; value: unknown }) {
  return (
    <>
      {fields.map((f, i) => (
        <FieldView key={f.type === 'section' ? `s${i}` : f.key} field={f} base={base} value={value} />
      ))}
    </>
  );
}

function FieldView({ field: f, base, value }: { field: Field; base: Path; value: unknown }) {
  if (f.type === 'section') {
    return (
      <section className="border-t border-rule pt-10 first:border-t-0 first:pt-0">
        <h2 className="font-serif text-[1.6rem] font-semibold leading-tight">{f.title}</h2>
        {f.hint && <p className="mt-1.5 max-w-[62ch] text-[0.98rem] text-text-soft">{f.hint}</p>}
        <div className="mt-6 grid gap-6">
          <Fields fields={f.fields} base={base} value={value} />
        </div>
      </section>
    );
  }
  const rel = f.key.split('.');
  const path = [...base, ...rel];
  const v = getIn(value, rel);
  switch (f.type) {
    case 'text':
    case 'textarea':
    case 'number':
    case 'select':
      return <InputField field={f} path={path} value={v} />;
    case 'checkbox':
      return <CheckboxField label={f.label} hint={f.hint} path={path} value={Boolean(v)} />;
    case 'checkboxes':
      return <CheckboxesField field={f} path={path} value={(v as string[] | undefined) ?? []} />;
    case 'strings':
      return <StringsField field={f} path={path} value={(v as string[] | undefined) ?? []} />;
    case 'group':
      return (
        <fieldset className="grid gap-5 rounded-2xl border border-rule p-5 sm:p-6" id={pathId(path)}>
          <legend className="px-2 font-semibold">{f.label}</legend>
          {f.hint && <p className="-mt-2 text-[0.95rem] text-text-soft">{f.hint}</p>}
          <Fields fields={f.fields} base={path} value={v ?? {}} />
        </fieldset>
      );
    case 'list':
      return <ListField field={f} path={path} value={(v as Obj[] | undefined) ?? []} />;
  }
}

function Described({ id, hint, error, children }: { id: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-[0.92rem] leading-snug text-text-soft">
          {hint}
        </p>
      )}
      <div className="mt-2">{children}</div>
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[0.95rem] font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </>
  );
}

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-err`].filter(Boolean).join(' ') || undefined;

type InputDef = Extract<Field, { type: 'text' | 'textarea' | 'number' | 'select' }>;

function InputField({ field: f, path, value }: { field: InputDef; path: Path; value: unknown }) {
  const { update, errors } = useEditor();
  const id = pathId(path);
  const error = errors[pathKey(path)];
  const common = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy(id, f.hint, error),
    className: `${input} ${error ? 'border-[#b42318]' : ''}`,
  };
  let control: ReactNode;
  if (f.type === 'textarea') {
    control = (
      <textarea
        {...common}
        rows={f.rows ?? 4}
        value={(value as string | undefined) ?? ''}
        onChange={(e) => update(path, () => e.target.value)}
        className={`${common.className} [field-sizing:content] min-h-[calc(var(--rows)*1.6em+1.4rem)] leading-relaxed`}
        style={{ '--rows': f.rows ?? 4 } as React.CSSProperties}
      />
    );
  } else if (f.type === 'number') {
    control = (
      <input
        {...common}
        type="number"
        inputMode="numeric"
        value={typeof value === 'number' && !Number.isNaN(value) ? value : ''}
        onChange={(e) => update(path, () => (e.target.value === '' ? undefined : e.target.valueAsNumber))}
        className={`${common.className} max-w-[12rem] tabular`}
      />
    );
  } else if (f.type === 'select') {
    control = (
      <select
        {...common}
        value={(value as string | undefined) ?? ''}
        onChange={(e) => update(path, () => e.target.value || undefined)}
        className={`${common.className} max-w-sm`}
      >
        {f.allowEmpty && <option value="">{f.allowEmpty}</option>}
        {f.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        {...common}
        type={f.input ?? 'text'}
        value={(value as string | undefined) ?? ''}
        placeholder={f.placeholder}
        spellCheck={f.input === 'url' || f.input === 'email' ? false : undefined}
        autoComplete="off"
        onChange={(e) => update(path, () => e.target.value)}
        className={`${common.className} ${f.short ? 'max-w-sm' : ''}`}
      />
    );
  }
  return (
    <div>
      <label htmlFor={id} className="block font-medium leading-snug">
        {f.label}
      </label>
      <Described id={id} hint={f.hint} error={error}>
        {control}
      </Described>
    </div>
  );
}

function CheckboxField({ label, hint, path, value }: { label: string; hint?: string; path: Path; value: boolean }) {
  const { update } = useEditor();
  const id = pathId(path);
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        type="checkbox"
        checked={value}
        onChange={(e) => update(path, () => e.target.checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className="mt-1 size-5 shrink-0 accent-[#0a6b4c]"
      />
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-[0.92rem] text-text-soft">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

function CheckboxesField({ field: f, path, value }: { field: Extract<Field, { type: 'checkboxes' }>; path: Path; value: string[] }) {
  const { update } = useEditor();
  const id = pathId(path);
  return (
    <fieldset id={id}>
      <legend className="font-medium">{f.label}</legend>
      {f.hint && <p className="text-[0.92rem] text-text-soft">{f.hint}</p>}
      <div className="mt-2 grid gap-x-6 gap-y-2 sm:grid-cols-2">
        {f.options.map((option) => (
          <label key={option} className="flex items-center gap-2.5">
            <input
              type="checkbox"
              className="size-[1.15rem] accent-[#0a6b4c]"
              checked={value.includes(option)}
              onChange={(e) =>
                update(path, (old) => {
                  const list = (old as string[] | undefined) ?? [];
                  return e.target.checked ? f.options.filter((o) => o === option || list.includes(o)) : list.filter((o) => o !== option);
                })
              }
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const readOpen = (listId: string) => Array.from(document.querySelectorAll<HTMLDetailsElement>(`#${listId} > li > details`)).map((d) => d.open);

/** Moves the open/closed state of <details> and the focus along with list items after a change. */
function useListDom(listId: string) {
  const pendingRef = useRef<{ open?: boolean[]; focus?: string }>({});
  useLayoutEffect(() => {
    const { open, focus } = pendingRef.current;
    if (!open && !focus) return;
    pendingRef.current = {};
    if (open) {
      document.querySelectorAll<HTMLDetailsElement>(`#${listId} > li > details`).forEach((d, i) => {
        d.open = Boolean(open[i]);
      });
    }
    if (focus) document.querySelector<HTMLElement>(focus)?.focus();
  });
  return { pendingRef };
}

const list = (old: unknown) => (old as Obj[] | undefined) ?? [];

function move<T>(list: T[], from: number, to: number) {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item!);
  return next;
}

function ItemTools({
  index,
  count,
  name,
  onMove,
  onRemove,
  idBase,
}: {
  index: number;
  count: number;
  name: string;
  onMove: (to: number, which: 'up' | 'down') => void;
  onRemove: () => void;
  idBase: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" id={`${idBase}-up`} className={quietButton} disabled={index === 0} onClick={() => onMove(index - 1, 'up')} aria-label={`Move ${name} up`}>
        <Arrow up />
      </button>
      <button
        type="button"
        id={`${idBase}-down`}
        className={quietButton}
        disabled={index === count - 1}
        onClick={() => onMove(index + 1, 'down')}
        aria-label={`Move ${name} down`}
      >
        <Arrow />
      </button>
      <button type="button" className={`${quietButton} text-[#b42318] hover:bg-[#fdecea]`} onClick={onRemove} aria-label={`Remove ${name}`}>
        Remove
      </button>
    </div>
  );
}

function Arrow({ up }: { up?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-4 ${up ? '' : 'rotate-180'}`}>
      <path d="M10 4l-6 6h4v6h4v-6h4z" fill="currentColor" />
    </svg>
  );
}

function StringsField({ field: f, path, value }: { field: Extract<Field, { type: 'strings' }>; path: Path; value: string[] }) {
  const { update, errors, announce } = useEditor();
  const listId = pathId(path);
  const { pendingRef } = useListDom(listId);
  const name = (i: number) => `${f.itemLabel} ${i + 1}`;
  const list = (old: unknown) => (old as string[] | undefined) ?? [];
  const error = errors[pathKey(path)];

  return (
    <fieldset>
      <legend className="font-medium">{f.label}</legend>
      {f.hint && <p className="text-[0.92rem] text-text-soft">{f.hint}</p>}
      {error && <p className="mt-1 font-medium text-[#b42318]">{error}</p>}
      <ol id={listId} className="mt-3 grid gap-4">
        {value.map((text, i) => {
          const itemPath = [...path, i];
          const id = pathId(itemPath);
          const itemError = errors[pathKey(itemPath)];
          const props = {
            id,
            value: text,
            'aria-invalid': itemError ? true : undefined,
            'aria-describedby': itemError ? `${id}-err` : undefined,
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => update(itemPath, () => e.target.value),
            className: `${input} ${itemError ? 'border-[#b42318]' : ''}`,
          };
          return (
            <li key={i}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <label htmlFor={id} className="text-[0.95rem] font-medium text-text-soft">
                  {cap(f.itemLabel)} {i + 1}
                </label>
                <ItemTools
                  index={i}
                  count={value.length}
                  name={name(i)}
                  idBase={id}
                  onMove={(to, which) => {
                    pendingRef.current = { focus: `#${pathId([...path, to])}-${which}` };
                    update(path, (old) => move(list(old), i, to));
                  }}
                  onRemove={() => {
                    pendingRef.current = { focus: `#${listId}-add` };
                    update(path, (old) => list(old).filter((_, j) => j !== i));
                    announce(`Removed ${name(i)}.`, () => update(path, (old) => [...list(old).slice(0, i), text, ...list(old).slice(i)]));
                  }}
                />
              </div>
              <div className="mt-1.5">
                {f.multiline ? (
                  <textarea {...props} rows={4} className={`${props.className} [field-sizing:content] min-h-[7rem] leading-relaxed`} />
                ) : (
                  <input {...props} type={f.input ?? 'text'} />
                )}
              </div>
              {itemError && (
                <p id={`${id}-err`} className="mt-1.5 font-medium text-[#b42318]">
                  {itemError}
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        id={`${listId}-add`}
        className={`${button} mt-4`}
        onClick={() => {
          pendingRef.current = { focus: `#${pathId([...path, value.length])}` };
          update(path, (old) => [...list(old), '']);
        }}
      >
        Add {/^[aeiou]/.test(f.itemLabel) ? 'an' : 'a'} {f.itemLabel}
      </button>
    </fieldset>
  );
}

type ListDef = Extract<Field, { type: 'list' }>;

function ListField({ field: f, path, value }: { field: ListDef; path: Path; value: Obj[] }) {
  const { update, announce } = useEditor();
  const listId = pathId(path);
  const { pendingRef } = useListDom(listId);
  const [query, setQuery] = useState('');
  const searchId = useId();
  const q = query.trim().toLowerCase();
  const matches = value.map((item) => !q || JSON.stringify(item).toLowerCase().includes(q));
  const shown = matches.filter(Boolean).length;
  const article = /^[aeiou]/.test(f.itemLabel) ? 'an' : 'a';

  const add = () => {
    const atStart = f.addAt === 'start';
    const open = readOpen(listId);
    const index = atStart ? 0 : value.length;
    pendingRef.current = {
      open: atStart ? [true, ...open] : [...open, true],
      focus: `#${pathId([...path, index])} input, #${pathId([...path, index])} textarea, #${pathId([...path, index])} select`,
    };
    setQuery('');
    update(path, (old) => (atStart ? [f.empty!() as Obj, ...list(old)] : [...list(old), f.empty!() as Obj]));
  };

  // Built from the list's path as a string, so they stay the same while the
  // list's contents change and unchanged items skip re-rendering.
  const listKey = pathKey(path);
  const onMove = useCallback(
    (i: number, to: number, which: 'up' | 'down') => {
      const at: Path = listKey.split('.');
      pendingRef.current = { open: move(readOpen(listId), i, to), focus: `#${pathId([...at, to])}-${which}` };
      update(at, (old) => move(list(old), i, to));
    },
    [listKey, listId, pendingRef, update],
  );
  const onRemove = useCallback(
    (i: number, item: Obj) => {
      const at: Path = listKey.split('.');
      const label = f.summary(item, i).trim() || `${f.itemLabel} ${i + 1}`;
      pendingRef.current = { open: readOpen(listId).filter((_, j) => j !== i), focus: `#${listId}-add, #${listId}-label` };
      update(at, (old) => list(old).filter((_, j) => j !== i));
      announce(`Removed “${label.length > 70 ? `${label.slice(0, 70)}…` : label}”.`, () =>
        update(at, (old) => [...list(old).slice(0, i), item, ...list(old).slice(i)]),
      );
    },
    [listKey, listId, pendingRef, update, announce, f],
  );

  const addButton = !f.fixed && f.empty && (
    <button type="button" id={`${listId}-add`} className={button} onClick={add}>
      Add {article} {f.itemLabel}
    </button>
  );

  return (
    <div role="group" aria-labelledby={`${listId}-label`}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id={`${listId}-label`} className="font-semibold">
            {f.label} <span className="font-normal text-text-soft">({value.length})</span>
          </h3>
          {f.hint && <p className="text-[0.92rem] text-text-soft">{f.hint}</p>}
        </div>
        {f.addAt === 'start' && addButton}
      </div>
      {f.searchable && (
        <div className="mt-4">
          <label htmlFor={searchId} className="text-[0.95rem] font-medium">
            Find {article} {f.itemLabel}
          </label>
          <input id={searchId} type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={`${input} mt-1.5 max-w-md`} placeholder="Type a word from it" />
          {q && (
            <p role="status" className="mt-1.5 text-[0.92rem] text-text-soft">
              {shown === 0 ? `Nothing matches “${query.trim()}”.` : `Showing ${shown} of ${value.length}.`}
            </p>
          )}
        </div>
      )}
      <ol id={listId} className="mt-4 grid gap-3">
        {value.map((item, i) => (
          <ListItem
            key={i}
            field={f}
            item={item}
            index={i}
            count={value.length}
            listKey={listKey}
            hidden={!matches[i]}
            onMove={onMove}
            onRemove={onRemove}
          />
        ))}
      </ol>
      {value.length === 0 && <p className="mt-2 text-text-soft">None yet.</p>}
      {f.addAt !== 'start' && addButton && <div className="mt-4">{addButton}</div>}
    </div>
  );
}

const ListItem = memo(function ListItem({
  field: f,
  item,
  index,
  count,
  listKey,
  hidden,
  onMove,
  onRemove,
}: {
  field: ListDef;
  item: Obj;
  index: number;
  count: number;
  /** The list's path joined with dots; a string keeps memo comparisons cheap. */
  listKey: string;
  hidden: boolean;
  onMove: (index: number, to: number, which: 'up' | 'down') => void;
  onRemove: (index: number, item: Obj) => void;
}) {
  const { errors } = useEditor();
  const itemPath: Path = [...listKey.split('.'), index];
  const prefix = pathKey(itemPath);
  const hasError = Object.keys(errors).some((k) => k === prefix || k.startsWith(`${prefix}.`));
  const summary = f.summary(item, index).trim() || `New ${f.itemLabel}`;
  const id = pathId(itemPath);

  return (
    <li hidden={hidden} className={`relative rounded-xl border bg-white ${hasError ? 'border-[#b42318]' : 'border-rule'}`}>
      <details id={id} className="group">
        <summary className="flex cursor-pointer list-none items-baseline gap-3 rounded-xl py-3.5 pl-4 pr-4 hover:bg-surface-2 sm:pr-60 [&::-webkit-details-marker]:hidden">
          <span aria-hidden="true" className="inline-block w-3 shrink-0 text-text-soft transition-transform group-open:rotate-90">
            ›
          </span>
          <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
            {summary}
            {hasError && <span className="ml-2 font-medium text-[#b42318]">Needs fixing</span>}
          </span>
        </summary>
        <div className="grid gap-5 border-t border-rule px-4 pb-5 pt-5 sm:px-6">
          <Fields fields={f.fields} base={itemPath} value={item} />
        </div>
      </details>
      {!f.fixed && (
        <div className="flex justify-end border-t border-rule px-2 py-1.5 sm:absolute sm:right-2 sm:top-2 sm:border-0 sm:p-0">
          <ItemTools
            index={index}
            count={count}
            name={`${f.itemLabel} ${index + 1}`}
            idBase={id}
            onMove={(to, which) => onMove(index, to, which)}
            onRemove={() => onRemove(index, item)}
          />
        </div>
      )}
    </li>
  );
});
