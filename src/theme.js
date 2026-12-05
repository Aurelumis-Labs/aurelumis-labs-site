// Sets the theme before first paint (loaded synchronously in <head>, same origin, so the CSP stays
// script-src 'self'). Order of precedence: the visitor's saved choice, then their operating-system
// preference on a first visit, then dark as the fallback.
(function () {
  var theme;
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') {
      theme = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      theme = 'light';
    }
  } catch (e) { /* storage or matchMedia blocked: fall through to the default */ }
  if (theme !== 'light' && theme !== 'dark') theme = 'dark';
  document.documentElement.setAttribute('data-theme', theme);
})();
