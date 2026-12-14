// Applies the saved look before first paint (loaded synchronously in <head>, same origin, so the CSP
// stays script-src 'self'). First visit: Azure Blue, light, IBM Plex Sans.
(function () {
  var pick = { theme: ['light', 'dark'], skin: ['blue', 'olive'], font: ['plex', 'geist'] };
  Object.keys(pick).forEach(function (key) {
    var saved = null;
    try { saved = localStorage.getItem(key); } catch (e) { /* storage blocked: use the default */ }
    document.documentElement.setAttribute('data-' + key, pick[key].indexOf(saved) > -1 ? saved : pick[key][0]);
  });
})();
