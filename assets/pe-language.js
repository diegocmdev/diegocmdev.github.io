/* PE Studio – homepage language preference. No cookies or external requests. */
(function () {
  'use strict';

  const key = 'pe_web_language_v1';
  const fallbackParam = 'pe-lang';
  const paths = Object.freeze({
    en: '/', es: '/es/', fr: '/fr/', de: '/de/',
    'pt-br': '/pt-br/', ru: '/ru/', ja: '/ja/', 'zh-hans': '/zh-cn/'
  });

  function valid(code) {
    return Object.prototype.hasOwnProperty.call(paths, code);
  }

  function readPreference() {
    try {
      const code = window.localStorage.getItem(key);
      return valid(code) ? code : null;
    } catch (_) {
      return null;
    }
  }

  function savePreference(code) {
    try {
      window.localStorage.setItem(key, code);
      return true;
    } catch (_) {
      return false;
    }
  }

  function defaultLanguage() {
    const primary = (navigator.languages && navigator.languages[0]) ||
      navigator.language || '';
    // Spanish (Spain) or generic Spanish. Regional Spanish variants
    // such as es-MX and es-AR default to English, like other locales.
    return /^es(?:-[a-z]{4})?(?:-es)?(?:$|-u-)/i.test(primary)
      ? 'es' : 'en';
  }

  // Remember deliberate choices from the existing eight-language menu.
  document.addEventListener('click', function (event) {
    const anchor = event.target.closest && event.target.closest('details.lang a[hreflang]');
    if (!anchor || event.defaultPrevented) return;
    const code = (anchor.getAttribute('hreflang') || '').toLowerCase();
    if (!valid(code)) return;
    const destination = new URL(anchor.href, location.href);
    if (destination.origin !== location.origin || destination.pathname !== paths[code]) return;

    // When storage is unavailable, explicit English selection must still
    // bypass automatic redirection. The fallback stays in that URL only.
    if (!savePreference(code) && code === 'en') {
      destination.searchParams.set(fallbackParam, 'en');
      anchor.href = destination.href;
    }
  }, true);

  // Never redirect explicitly requested translated pages or subpages.
  if (location.pathname !== '/' && location.pathname !== '/index.html') return;
  if (new URLSearchParams(location.search).get(fallbackParam) === 'en') return;

  const preferred = readPreference() || defaultLanguage();
  if (preferred !== 'en') {
    // Keep campaign parameters and anchors; replace prevents back-button loops.
    location.replace(paths[preferred] + location.search + location.hash);
  }
})();
