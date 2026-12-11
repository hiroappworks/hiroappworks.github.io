(() => {
  'use strict';

  const languageKey = 'hiroAppWorksLanguage';
  const dismissedKey = 'hiroAppWorksEnglishNoticeDismissed';
  const notice = document.querySelector('[data-lp-language-notice]');
  let dismissedHere = false;

  function storageGet(storage, key) {
    try { return window[storage].getItem(key); } catch { return null; }
  }

  function storageSet(storage, key, value) {
    try { window[storage].setItem(key, value); } catch { /* Keep native links usable. */ }
  }

  for (const link of document.querySelectorAll('[data-lp-language-choice]')) {
    // Keep src values (including repeated values) unchanged for the campaign check.
    const target = new URL(link.href);
    link.href = location.origin + target.pathname + location.search;
    link.addEventListener('click', () => storageSet('localStorage', languageKey, link.hreflang));
    link.addEventListener('auxclick', event => {
      if (event.button === 1) storageSet('localStorage', languageKey, link.hreflang);
    });
  }

  if (!notice) return;
  const preferred = navigator.languages?.[0] || navigator.language || '';
  function updateNotice() {
    notice.hidden = /^ja(?:-|$)/i.test(preferred) ||
      Boolean(storageGet('localStorage', languageKey)) ||
      Boolean(storageGet('sessionStorage', dismissedKey)) || dismissedHere;
  }
  notice.querySelector('button').addEventListener('click', () => {
    dismissedHere = true;
    storageSet('sessionStorage', dismissedKey, '1');
    updateNotice();
    document.querySelector('.site-header [data-lp-language-choice]')?.focus();
  });
  updateNotice();
  window.addEventListener('pageshow', updateNotice);
  window.addEventListener('storage', updateNotice);
})();
