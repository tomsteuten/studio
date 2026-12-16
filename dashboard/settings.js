// Settings screen: save the GitHub token on this phone (Issue #5, docs/DECISIONS.md D4).
// The token is only ever sent to api.github.com via shared/github.js. Never log or display it.
import { OWNER, REPO, getToken, setToken, clearToken, hasToken, whoAmI } from '../shared/github.js';

const TOKEN_EVENT = 'studio:token-changed';

const form = document.getElementById('token-form');
const input = document.getElementById('token-input');
const saveBtn = document.getElementById('token-save');
const status = document.getElementById('token-status');
const savedCard = document.getElementById('token-saved');
const removeBtn = document.getElementById('token-remove');

function setStatus(text, tone) {
  status.textContent = text;
  status.className = tone ? `status ${tone}` : 'status';
  status.hidden = !text;
}

function render() {
  savedCard.hidden = !hasToken();
  for (const card of document.querySelectorAll('[data-needs-token]')) {
    card.hidden = hasToken();
  }
}

function tokenChanged() {
  render();
  window.dispatchEvent(new CustomEvent(TOKEN_EVENT));
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const token = input.value.trim();
  if (!token) {
    setStatus('Paste your token first.', 'error');
    input.focus();
    return;
  }

  const previous = getToken();
  saveBtn.disabled = true;
  setStatus('Checking with GitHub…');
  setToken(token);
  try {
    await whoAmI();
    input.value = '';
    setStatus(`Connected to ${OWNER}/${REPO}`, 'ok');
    tokenChanged();
  } catch (err) {
    // Don't keep a token that didn't work; put back the one that was there before, if any.
    if (previous) setToken(previous);
    else clearToken();
    const message = err instanceof TypeError
      ? "Couldn't reach GitHub. Check your connection and try again."
      : err.message;
    setStatus(`Not saved: ${message}`, 'error');
  } finally {
    saveBtn.disabled = false;
  }
});

removeBtn.addEventListener('click', () => {
  if (!confirm('Remove the GitHub token from this phone?')) return;
  clearToken();
  setStatus('Token removed from this phone.');
  tokenChanged();
});

render();
