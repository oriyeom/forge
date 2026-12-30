// Runs before the page is drawn, so the right theme shows from the first moment.
// The choice is saved with the other settings; localStorage only keeps a quick copy.
(function () {
  var KEY = 'forge-theme';
  var device = window.matchMedia('(prefers-color-scheme: light)');
  var choice = 'dark';
  try { choice = localStorage.getItem(KEY) || 'dark'; } catch (error) { choice = 'dark'; }

  function apply() {
    var theme = choice === 'device' ? (device.matches ? 'light' : 'dark') : choice;
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f3f5f2' : '#0b0d0c';
  }

  window.setForgeTheme = function (next) {
    choice = next;
    try { localStorage.setItem(KEY, next); } catch (error) { /* Still applies for this visit. */ }
    apply();
  };
  device.addEventListener('change', apply);
  apply();
})();
