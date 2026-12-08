// Still Here legal pages: show the Russian or English text (same language as the main site).
(function () {
  let lang = localStorage.getItem('sh_lang') || ((navigator.language || '').startsWith('ru') ? 'ru' : 'en');
  const btn = document.getElementById('langBtn');
  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach((n) => { n.hidden = n.dataset.lang !== lang; });
    if (btn) btn.textContent = lang === 'ru' ? 'EN' : 'RU';
  }
  if (btn) btn.addEventListener('click', () => { lang = lang === 'ru' ? 'en' : 'ru'; localStorage.setItem('sh_lang', lang); apply(); });
  apply();
})();
