// Studio dashboard shell: hash routing, offline banner, service worker.
// Screens are filled in by their own modules (settings.js for #5; #6 request, #7 work, #8 apps to come).

const SCREENS = ['request', 'work', 'apps', 'settings'];
const DEFAULT_SCREEN = 'request';

function currentScreen() {
  const name = location.hash.replace('#', '');
  return SCREENS.includes(name) ? name : DEFAULT_SCREEN;
}

function showScreen() {
  const name = currentScreen();
  if (location.hash !== `#${name}`) {
    // Fix unknown or empty hashes without adding a history entry.
    history.replaceState(null, '', `#${name}`);
  }
  for (const section of document.querySelectorAll('[data-screen]')) {
    section.hidden = section.dataset.screen !== name;
  }
  for (const tab of document.querySelectorAll('nav.bottom [data-tab]')) {
    if (tab.dataset.tab === name) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}

function updateOnlineState() {
  document.getElementById('offline-banner').hidden = navigator.onLine;
}

window.addEventListener('hashchange', showScreen);
window.addEventListener('online', updateOnlineState);
window.addEventListener('offline', updateOnlineState);
showScreen();
updateOnlineState();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((err) => {
    console.warn('Service worker registration failed', err);
  });
}
