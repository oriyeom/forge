// Installing to the home screen, working offline, and picking up new versions.
(function (F) {
  var offer = null, ready = false;
  var worker = navigator.serviceWorker;

  function installed() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
  function isApple() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  function redraw() {
    if (F.app.current() === 'profile' || F.app.current() === 'home') { F.app.refresh(); }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    offer = event;
    redraw();
  });
  window.addEventListener('appinstalled', function () {
    offer = null;
    redraw();
  });

  F.install = {
    begin: function () {
      if (!worker || location.protocol === 'file:') { return; }
      worker.addEventListener('message', function (event) {
        if (event.data === 'update-ready') {
          ready = true;
          redraw();
        }
      });
      worker.register('sw.js').then(function () { return worker.ready; }).then(function (registration) {
        registration.active.postMessage('check');
      }).catch(function (error) { console.warn('Offline support is off:', error); });
    },
    // Shown on Home, never during a workout. The user decides when to reload.
    updateCard: function () {
      return ready ? '<section class="card"><p>A new version of FORGE is ready.</p>' + F.ui.button('Reload now', 'reloadApp', 'secondary') + '</section>' : '';
    },
    card: function () {
      if (installed()) { return ''; }
      var body = offer ? '<p class="muted">Opens full screen from your home screen and works offline.</p>' + F.ui.button('Install FORGE', 'installApp', 'secondary') :
        '<p class="muted">' + (isApple() ? 'In Safari, tap Share, then Add to Home Screen. Do this before you start training: the installed app keeps its own data, so use a backup to move anything you already have.' :
          'Open your browser menu and choose Install app or Add to Home screen.') + '</p>';
      return '<section class="card"><h2>Install the app</h2>' + body + '</section>';
    },
    ask: function () {
      var event = offer;
      offer = null;
      event.prompt();
      event.userChoice.then(redraw);
    }
  };
})(window.Forge);
