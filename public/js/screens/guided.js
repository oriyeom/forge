// Timed routine player, used for both the warm-up and the cooldown.
(function (F) {
  function move(step) {
    var s = F.store.session;
    if (step >= F.session.moves(s).length) { finish(); return; }
    F.session.setStep(s, step);
    F.store.saveSession();
    F.app.refresh(true);
  }

  function finish() {
    var s = F.store.session;
    if (s.stage === 'cooldown') { F.app.finishSession(); return; }
    F.session.setStage(s, 'workout');
    F.store.saveSession();
    F.app.go('workout', null, true);
  }

  F.screens.guided = {
    live: true,
    render: function () {
      var s = F.store.session, ids = F.session.moves(s), m = F.moves[ids[s.step]], warm = s.stage === 'warmup';
      var paused = s.runningSince === null, next = ids[s.step + 1], word = warm ? 'warm-up' : 'cooldown';
      return '<div class="flow live"><div class="flow-top"><span class="eyebrow">' + (warm ? 'Warm-up' : 'Cooldown') + ' ' + (s.step + 1) + ' of ' + ids.length + '</span>' +
        F.ui.button('Skip ' + word, 'skipAll', 'text') + '</div>' +
        '<progress max="' + ids.length + '" value="' + s.step + '" aria-label="' + word + ' progress"></progress>' +
        F.figure.demo(ids[s.step], m.name) + '<h1>' + m.name + '</h1><p class="lead">' + m.text + '</p>' +
        '<p class="big-clock" id="clock" role="timer">' + F.util.clock(F.session.leftMs(s.stepTimer) / 1000) + '</p>' +
        '<p class="muted center">' + (next ? 'Next: ' + F.moves[next].name : warm ? 'Next: your workout' : 'Last one') + '</p>' +
        '<div class="dock three">' + F.ui.button(F.ui.icon('prev') + 'Previous', 'prev', 'ghost', 0, s.step === 0 ? 'disabled' : '') +
        F.ui.button(paused ? F.ui.icon('play') + 'Resume' : F.ui.icon('pause') + 'Pause', 'toggle', 'primary') +
        F.ui.button((next ? 'Next' : 'Finish') + F.ui.icon('next'), 'next', 'ghost') + '</div></div>';
    },
    tick: function () {
      var s = F.store.session, left = F.session.leftMs(s.stepTimer);
      document.getElementById('clock').textContent = F.util.clock(left / 1000);
      if (left <= 0 && s.runningSince !== null) {
        F.feedback.timerDone();
        move(s.step + 1);
      }
    },
    actions: {
      prev: function () { move(F.store.session.step - 1); },
      next: function () { move(F.store.session.step + 1); },
      toggle: function () { F.app.togglePause(); },
      skipAll: function () { finish(); }
    }
  };
})(window.Forge);
