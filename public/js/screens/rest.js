// Rest countdown between sets, with an effort rating for the set just done.
(function (F) {
  var EFFORT = [['easy', 'Easy', '4+ reps left'], ['good', 'Good', '2\u20133 left'], ['hard', 'Hard', '1 left'], ['max', 'Max', 'None left']];

  function lastSet() {
    var s = F.store.session, done = s.exercises[s.rest.from].done;
    return done[done.length - 1];
  }

  function leave() {
    var s = F.store.session;
    F.session.endRest(s);
    F.store.saveSession();
    F.app.go(s.stage === 'cooldown' ? 'guided' : 'workout', null, true);
  }

  function adjust(seconds) {
    return function () {
      F.session.addRest(F.store.session, seconds);
      F.store.saveSession();
      F.app.refresh();
    };
  }

  function preview(s) {
    var x = s.exercises[s.rest.next];
    return '<section class="card up-next">' + '<div><p class="eyebrow">Up next</p><h2>' + F.util.esc(x.name) + '</h2><p class="muted">Set ' +
      (x.done.length + 1) + ' of ' + x.sets + ' \u00b7 ' + F.program.aim(x) + (x.draft.weight === null ? '' : ' \u00b7 ' + F.util.kg(x.draft.weight)) + '</p></div>' +
      F.figure.demo(x.id, x.name) + '</section>';
  }

  F.screens.rest = {
    live: true,
    render: function () {
      var s = F.store.session, over = s.rest.next === -1, x = s.exercises[s.rest.from], effort = lastSet().effort;
      return '<div class="flow live rest"><div class="flow-top"><button type="button" class="icon-btn" data-act="toggle" aria-label="Pause workout">' + F.ui.icon('pause') + '</button>' +
        '<span class="elapsed" id="elapsed">' + F.util.clock(F.session.elapsed(s)) + '</span>' + F.ui.button('End', 'endSession', 'text', undefined, 'aria-label="End workout"') + '</div>' +
        (over ? '<h1 class="center">All sets done</h1><p class="muted center">Finish with a short cooldown.</p>' :
          '<h1 class="center">Rest</h1><p class="big-clock huge" id="clock" role="timer">' + F.util.clock(F.session.leftMs(s.rest) / 1000) + '</p>' +
          '<div class="rest-bar"><i id="bar"></i></div><div class="two">' + F.ui.button('\u2212 15 s', 'less', 'secondary') + F.ui.button('+ 15 s', 'more', 'secondary') + '</div>') +
        '<section class="effort"><h2>How hard was that set?</h2><div class="four">' + EFFORT.map(function (e) {
          return '<button type="button" data-act="effort" data-arg="' + e[0] + '" aria-pressed="' + (effort === e[0]) + '"><b>' + e[1] + '</b><small>' +
            (x.timed ? { easy: 'Lots left', good: 'Some left', hard: 'Little left', max: 'None left' }[e[0]] : e[2]) + '</small></button>';
        }).join('') + '</div></section>' + (over ? '' : preview(s)) +
        '<div class="dock">' + F.ui.button(over ? 'Start cooldown' : 'Skip rest', 'skipRest', 'primary big') + '</div></div>' + F.app.pausedOverlay();
    },
    tick: function () {
      var s = F.store.session, left = F.session.leftMs(s.rest);
      document.getElementById('elapsed').textContent = F.util.clock(F.session.elapsed(s));
      if (s.rest.next === -1) { return; }
      document.getElementById('clock').textContent = F.util.clock(left / 1000);
      document.getElementById('bar').style.width = Math.min(100, left / 10 / s.rest.total) + '%';
      if (left <= 0 && s.runningSince !== null) {
        F.feedback.timerDone();
        leave();
      }
    },
    actions: {
      less: adjust(-15),
      more: adjust(15),
      skipRest: leave,
      effort: function (value) {
        lastSet().effort = value;
        F.store.saveSession();
        F.app.refresh();
      },
      toggle: function () { F.app.togglePause(); }
    }
  };
})(window.Forge);
