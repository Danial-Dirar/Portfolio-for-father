import type { ContentIssue, SiteContent } from '@iqh/content';

/*
  The admin's connection to the site's repository on GitHub. It runs in the
  browser: the key (a fine-grained personal access token) stays in this
  browser and is sent only to api.github.com. A save is one commit that
  writes content.json and any new photos; the commit starts the GitHub Pages
  workflow, which rebuilds the public site in about a minute.
*/

export const REPO = {
  owner: process.env.NEXT_PUBLIC_GITHUB_OWNER ?? 'iquebal-hossain',
  name: process.env.NEXT_PUBLIC_GITHUB_REPO ?? 'iquebal-hossain.github.io',
  branch: 'main',
};

export const CONTENT_PATH = 'packages/content/src/content.json';
export const PHOTO_DIR = 'apps/web/public/photos';
/** Photos uploaded in the admin are named u-….jpg. Only these are deleted once nothing uses them. */
export const UPLOAD_PREFIX = '/photos/u-';

/** The content as the admin last read or saved it. */
export interface ContentDoc {
  content: SiteContent;
  /** The commit the content was read at, and the content file's blob there: a save checks both. */
  head: string;
  blob: string;
  savedAt: string;
}

/** A new file to commit with the content, like an uploaded photo. */
export interface NewFile {
  path: string;
  base64: string;
}

/** What a save returns to the editor. */
export type SaveResult =
  | { ok: true; savedAt: string }
  | { ok: false; reason: 'signed-out' | 'conflict' | 'invalid' | 'failed'; message: string; issues?: ContentIssue[] };

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

async function gh<T>(token: string, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`https://api.github.com/repos/${REPO.owner}/${REPO.name}${path}`, {
      method: init?.method ?? 'GET',
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
        ...(init?.body ? { 'content-type': 'application/json' } : {}),
      },
      body: init?.body ? JSON.stringify(init.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new GitHubError(0, 'GitHub could not be reached. Check the internet connection and try again.');
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new GitHubError(res.status, body.message ?? `GitHub answered ${res.status}.`);
  }
  return (await res.json()) as T;
}

const headOf = async (token: string) => (await gh<{ object: { sha: string } }>(token, `/git/ref/heads/${REPO.branch}`)).object.sha;

const decodeBase64 = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function readFile(token: string, path: string, ref: string) {
  const file = await gh<{ sha: string; content: string; encoding: string }>(token, `/contents/${path}?ref=${ref}`);
  // Files over 1 MB come without their content; the blob API has it.
  const b64 = file.content ? file.content : (await gh<{ content: string }>(token, `/git/blobs/${file.sha}`)).content;
  return { sha: file.sha, text: decodeBase64(b64) };
}

/** Checks the key can change the site's repository; throws a GitHubError with a plain reason if not. */
export async function checkAccess(token: string) {
  try {
    const repo = await gh<{ permissions?: { push?: boolean } }>(token, '');
    if (repo.permissions && !repo.permissions.push)
      throw new GitHubError(403, 'This key belongs to an account that cannot change the site. Sign in to GitHub as iquebal-hossain and make the key there.');
  } catch (error) {
    if (error instanceof GitHubError && error.status === 401) throw new GitHubError(401, 'GitHub does not accept this key. Check that it was copied whole, or make a new one.');
    if (error instanceof GitHubError && error.status === 404)
      throw new GitHubError(404, `This key cannot see the site. When you make it, choose ${REPO.name} under “Repository access”.`);
    throw error;
  }
}

/** Whether a file is on the main branch now. */
export async function fileExists(token: string, path: string) {
  try {
    await gh(token, `/contents/${path}?ref=${REPO.branch}`);
    return true;
  } catch (error) {
    if (error instanceof GitHubError && error.status === 404) return false;
    throw error;
  }
}

/** Writes one text file on the main branch as its own commit. */
export async function putTextFile(token: string, path: string, body: string, message: string) {
  let sha: string | undefined;
  try {
    sha = (await gh<{ sha: string }>(token, `/contents/${path}?ref=${REPO.branch}`)).sha;
  } catch (error) {
    if (!(error instanceof GitHubError && error.status === 404)) throw error;
  }
  const content = btoa(Array.from(new TextEncoder().encode(body), (b) => String.fromCharCode(b)).join(''));
  await gh(token, `/contents/${path}`, { method: 'PUT', body: { message, content, branch: REPO.branch, ...(sha ? { sha } : {}) } });
}

/** Reads the content as it is now on GitHub. */
export async function readContent(token: string): Promise<ContentDoc> {
  const head = await headOf(token);
  const [file, commits] = await Promise.all([
    readFile(token, CONTENT_PATH, head),
    gh<{ commit: { committer: { date: string } } }[]>(token, `/commits?path=${CONTENT_PATH}&sha=${head}&per_page=1`),
  ]);
  return { content: JSON.parse(file.text) as SiteContent, head, blob: file.sha, savedAt: commits[0]?.commit.committer.date ?? '' };
}

const usedPhotos = (c: SiteContent) =>
  new Set([c.portraits.formal.src, c.portraits.field.src, ...Object.values(c.pagePhotos).map((p) => p.src), ...c.stories.flatMap((s) => s.photos.map((p) => p.src))]);

const CONFLICT = 'The content was changed somewhere else (another tab, device or person) after this page was opened, so nothing was saved. Reload to see the latest, then make your change again.';

/**
 * Saves the content (and any new files) as one commit on the main branch.
 * Refuses if the content file changed on GitHub since it was read, so two
 * editors never overwrite each other. Uploaded photos that nothing uses any
 * more are deleted in the same commit.
 */
export async function commitContent(
  token: string,
  doc: Pick<ContentDoc, 'head' | 'blob'>,
  content: SiteContent,
  files: NewFile[],
  message: string,
): Promise<Omit<ContentDoc, 'content'>> {
  const head = await headOf(token);
  if (head !== doc.head) {
    // Someone pushed. That is fine unless the content itself changed.
    const current = await gh<{ sha: string }>(token, `/contents/${CONTENT_PATH}?ref=${head}`);
    if (current.sha !== doc.blob) throw new GitHubError(409, CONFLICT);
  }

  const [base, listing] = await Promise.all([
    gh<{ tree: { sha: string } }>(token, `/git/commits/${head}`),
    gh<{ name: string; path: string }[]>(token, `/contents/${PHOTO_DIR}?ref=${head}`),
  ]);
  const used = usedPhotos(content);
  const newPaths = new Set(files.map((f) => f.path));
  const removed = listing.filter((f) => f.name.startsWith('u-') && !used.has(`/photos/${f.name}`) && !newPaths.has(f.path));

  const [contentBlob, ...fileBlobs] = await Promise.all([
    gh<{ sha: string }>(token, '/git/blobs', { method: 'POST', body: { content: `${JSON.stringify(content, null, 2)}\n`, encoding: 'utf-8' } }),
    ...files.map((f) => gh<{ sha: string }>(token, '/git/blobs', { method: 'POST', body: { content: f.base64, encoding: 'base64' } })),
  ]);
  const tree = await gh<{ sha: string }>(token, '/git/trees', {
    method: 'POST',
    body: {
      base_tree: base.tree.sha,
      tree: [
        { path: CONTENT_PATH, mode: '100644', type: 'blob', sha: contentBlob!.sha },
        ...files.map((f, i) => ({ path: f.path, mode: '100644', type: 'blob', sha: fileBlobs[i]!.sha })),
        ...removed.map((f) => ({ path: f.path, mode: '100644', type: 'blob', sha: null })),
      ],
    },
  });
  const commit = await gh<{ sha: string; committer: { date: string } }>(token, '/git/commits', {
    method: 'POST',
    body: { message: message.slice(0, 200), tree: tree.sha, parents: [head] },
  });
  try {
    await gh(token, `/git/refs/heads/${REPO.branch}`, { method: 'PATCH', body: { sha: commit.sha, force: false } });
  } catch (error) {
    // 422: the branch moved while this save was being made.
    if (error instanceof GitHubError && error.status === 422) throw new GitHubError(409, CONFLICT);
    throw error;
  }
  return { head: commit.sha, blob: contentBlob!.sha, savedAt: commit.committer.date };
}

/** Turns a failed save into words for the editor. */
export function toSaveError(error: unknown): Extract<SaveResult, { ok: false }> {
  if (!(error instanceof GitHubError)) return { ok: false, reason: 'failed', message: 'Something went wrong, so nothing was saved. Try again.' };
  if (error.status === 401)
    return {
      ok: false,
      reason: 'signed-out',
      message: 'GitHub no longer accepts this key (it may have run out). Your change is still here: copy it, sign out, sign in with a new key, and save again.',
    };
  if (error.status === 403)
    return {
      ok: false,
      reason: 'failed',
      message: 'This key may read the site but not change it. Make a new key with “Contents: Read and write”, then sign in with it.',
    };
  if (error.status === 409) return { ok: false, reason: 'conflict', message: error.message };
  return { ok: false, reason: 'failed', message: `${error.message} Nothing was saved; try again.` };
}

/**
 * Where the admin shows a photo from. Uploaded photos are not on the public
 * site until its next build, so they are shown straight from the repository.
 */
export const photoUrl = (src: string) =>
  src.startsWith(UPLOAD_PREFIX) ? `https://raw.githubusercontent.com/${REPO.owner}/${REPO.name}/${REPO.branch}/${PHOTO_DIR}/${src.slice('/photos/'.length)}` : src;
