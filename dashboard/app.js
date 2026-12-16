// Studio dashboard: a gallery of the live apps (docs/DECISIONS.md D2 and D8).
// Reads ../apps/index.json and each ../apps/<name>/app.json from the site itself. No GitHub API, no token.

const APPS_BASE = '../apps/';
const KINDS = { game: 'Game', utility: 'Utility' };

const gallery = document.getElementById('gallery');
const status = document.getElementById('gallery-status');

/** "space-game" -> "Space game" */
function readableName(folder) {
  const words = folder.replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

async function getJson(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.json();
}

async function loadApps() {
  const index = await getJson(`${APPS_BASE}index.json`);
  const names = (Array.isArray(index.apps) ? index.apps : [])
    .filter((name) => typeof name === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(name));
  return Promise.all(names.map(async (name) => {
    let meta = {};
    try { meta = await getJson(`${APPS_BASE}${name}/app.json`); } catch { /* app.json is optional */ }
    return {
      name,
      title: typeof meta.title === 'string' && meta.title.trim() ? meta.title.trim() : readableName(name),
      emoji: typeof meta.emoji === 'string' && meta.emoji.trim() ? meta.emoji.trim() : '🧩',
      description: typeof meta.description === 'string' ? meta.description.trim() : '',
      kind: KINDS[meta.kind] || '',
    };
  }));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderCard(app) {
  const item = el('li');
  const link = el('a', 'app-card card');
  link.href = `${APPS_BASE}${app.name}/`;
  link.append(el('span', 'app-emoji', app.emoji), el('span', 'app-title', app.title));
  if (app.description) link.append(el('span', 'app-desc muted', app.description));
  if (app.kind) link.append(el('span', 'chip', app.kind));
  item.append(link);
  return item;
}

async function showGallery() {
  try {
    const apps = await loadApps();
    gallery.replaceChildren(...apps.map(renderCard));
    status.textContent = apps.length ? '' : 'No apps yet. Ask Claude to build one.';
    status.hidden = apps.length > 0;
  } catch (err) {
    console.warn('Could not load the app list', err);
    status.textContent = navigator.onLine
      ? "Couldn't load the app list. Close and reopen Studio to try again."
      : "You're offline and no app list is saved on this phone yet.";
    status.hidden = false;
  }
}

function updateOnlineState() {
  document.getElementById('offline-banner').hidden = navigator.onLine;
}

window.addEventListener('online', () => { updateOnlineState(); showGallery(); });
window.addEventListener('offline', updateOnlineState);
updateOnlineState();
showGallery();

if ('serviceWorker' in navigator) {
  // On the first visit the list was fetched before the worker took over. Fetch it once more
  // through the worker so the latest copy is saved for offline (the worker also saves it on install).
  if (!navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', showGallery, { once: true });
  }
  navigator.serviceWorker.register('./sw.js').catch((err) => {
    console.warn('Service worker registration failed', err);
  });
}
