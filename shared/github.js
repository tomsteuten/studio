// Thin GitHub REST wrapper for Studio. Owned by LEAD (see docs/DECISIONS.md, D3 and D4).
// The token is a fine-grained PAT scoped to this repo only, saved on the device. Never log or commit it.
import { load, save, remove } from './storage.js';

export const OWNER = 'tomsteuten';
export const REPO = 'studio';
const API = 'https://api.github.com';

export const getToken = () => load('token', '');
export const setToken = (token) => save('token', token.trim());
export const clearToken = () => remove('token');
export const hasToken = () => Boolean(getToken());

export class GitHubError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function gh(path, { method = 'GET', body } = {}) {
  const token = getToken();
  if (!token) throw new GitHubError(401, 'No GitHub token saved. Add one in Settings.');
  const res = await fetch(API + path, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let message = `GitHub error ${res.status}`;
    try { message = (await res.json()).message || message; } catch {}
    throw new GitHubError(res.status, message);
  }
  return res.status === 204 ? null : res.json();
}

const repoPath = (rest = '') => `/repos/${OWNER}/${REPO}${rest}`;

/** Checks the token works for this repo. Resolves to the repo object. */
export const whoAmI = () => gh(repoPath());

/** Creates an Issue. labels: array of label names. */
export const createIssue = ({ title, body = '', labels = [] }) =>
  gh(repoPath('/issues'), { method: 'POST', body: { title, body, labels } });

/** Open Issues only (the API also returns PRs here, so they are filtered out). */
export async function listIssues({ state = 'open' } = {}) {
  const items = await gh(repoPath(`/issues?state=${state}&per_page=100`));
  return items.filter((i) => !i.pull_request);
}

export const listPulls = ({ state = 'open' } = {}) =>
  gh(repoPath(`/pulls?state=${state}&per_page=100`));

export const listComments = (number) =>
  gh(repoPath(`/issues/${number}/comments?per_page=100`));

export const addComment = (number, body) =>
  gh(repoPath(`/issues/${number}/comments`), { method: 'POST', body: { body } });

/** Folder names under /apps on the default branch. */
export async function listAppFolders() {
  const items = await gh(repoPath('/contents/apps'));
  return items.filter((i) => i.type === 'dir').map((i) => i.name);
}

/** Reads /apps/<name>/app.json if present, else null. */
export async function getAppMeta(name) {
  try {
    const file = await gh(repoPath(`/contents/apps/${encodeURIComponent(name)}/app.json`));
    return JSON.parse(atob(file.content.replace(/\n/g, '')));
  } catch {
    return null;
  }
}

/** Live Pages URL for an app, relative to the site root. */
export const appUrl = (name) => `https://${OWNER}.github.io/${REPO}/apps/${encodeURIComponent(name)}/`;
