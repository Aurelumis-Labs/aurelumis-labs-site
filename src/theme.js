// Applies the saved theme before first paint (loaded synchronously in <head>, same origin, so the CSP
// stays script-src 'self'). Dark is the default; the visitor's choice is remembered in this browser.
(function () {
  var theme = 'dark';
  try {
    var saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') theme = saved;
  } catch (e) { /* storage blocked: stay on the default */ }
  document.documentElement.setAttribute('data-theme', theme);
})();
