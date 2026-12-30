// The active workout: one exercise at a time, with set logging.
(function (F) {
  var U = F.util;

  function current() { return F.store.session.exercises[F.store.session.current]; }

  function change(fn) {
    return function (arg) {
      fn(F.store.session, current(), arg);
      F.store.saveSession();
      F.app.refresh();
    };
  }

  function setLabel(x, d) { return d.reps + (x.timed ? ' s' : '') + (d.weight === null ? '' : ' \u00d7 ' + U.kg(d.weight)); }

  function setRow(x) {
    var html = '';
    for (var i = 0; i < Math.max(x.sets, x.done.length); i += 1) {
      if (x.done[i]) {
        html += '<button type="button" class="set done" data-act="editSet" data-arg="' + i + '" aria-label="Edit set ' + (i + 1) + ', ' + setLabel(x, x.done[i]) + '">' +
          '<small>Set ' + (i + 1) + '</small>' + setLabel(x, x.done[i]) + '</button>';
      } else {
        html += '<span class="set' + (i === x.done.length ? ' now' : '') + '"><small>Set ' + (i + 1) + '</small>' + (i === x.done.length ? 'Now' : '\u2013') + '</span>';
      }
    }
    return '<div class="sets">' + html + '</div>';
  }

  // Beside the reps: the weight, a timer for holds, or a note for body-weight moves.
  function leftTile(s, x, info) {
    if (x.timed) {
      return F.ui.button(s.hold ? '<span id="hold">' + U.clock(F.session.leftMs(s.hold) / 1000) + '</span>Stop timer' :
        F.ui.icon('play') + 'Start timer', 'holdTimer', 'secondary hold');
    }
    if (x.draft.weight === null) { return '<p class="body-weight">Body weight</p>'; }
    return F.ui.stepper('Weight', x.draft.weight, 'weight', info.dumbbells === 2 ? 'kg each' : 'kg');
  }

  function moveTo(index) {
    F.session.goTo(F.store.session, index);
    F.store.saveSession();
    F.app.refresh(true);
  }

  function toCooldown() {
    F.session.setStage(F.store.session, 'cooldown');
    F.store.saveSession();
    F.app.go('guided', null, true);
  }

  // Moving past the last exercise: point out anything unfinished before the cooldown.
  function wrapUp() {
    var s = F.store.session, open = F.session.nextOpen(s, 0);
    if (open === -1) { toCooldown(); return; }
    F.ui.sheet('Some sets are left', '<p>' + U.esc(s.exercises[open].name) + ' is not finished yet.</p>', [
      { label: 'Go to that exercise', cls: 'primary', run: function () { moveTo(open); } },
      { label: 'Move on to the cooldown', run: toCooldown },
      { label: 'Stay here' }]);
  }

  function forward() {
    var s = F.store.session;
    if (s.current === s.exercises.length - 1) { wrapUp(); } else { moveTo(s.current + 1); }
  }

  function editSet(index) {
    var x = current();
    F.setEditor.open(x, index, {
      save: change(function (s, item, d) { x.done[index] = d; }),
      remove: change(function () { x.done.splice(index, 1); })
    });
  }

  F.screens.workout = {
    live: true,
    render: function () {
      var s = F.store.session, x = current(), info = F.exercises[x.id], t = F.session.totals(s.exercises);
      var step = F.technique(x.id, x.tech), full = x.done.length >= x.sets, last = s.current === s.exercises.length - 1;
      return '<div class="flow live"><div class="flow-top">' +
        '<button type="button" class="icon-btn" data-act="toggle" aria-label="Pause workout">' + F.ui.icon('pause') + '</button>' +
        '<span class="elapsed" id="elapsed">' + U.clock(F.session.elapsed(s)) + '</span>' + F.ui.button('End', 'endSession', 'text', undefined, 'aria-label="End workout"') + '</div>' +
        '<progress max="' + Math.max(1, t.planned) + '" value="' + t.sets + '" aria-label="Workout progress"></progress>' +
        F.figure.demo(x.id, x.name) +
        '<div class="row"><p class="eyebrow">Exercise ' + (s.current + 1) + ' of ' + s.exercises.length + (x.skipped ? ' \u00b7 skipped' : '') + '</p>' +
        F.ui.button(F.ui.icon('info') + 'How to', 'howTo', 'text', x.id + ':' + (x.tech || 0)) + '</div>' +
        '<h1>' + U.esc(x.name) + '</h1><p class="muted">' + info.muscles.join(', ') + '</p>' +
        (step ? '<p class="cue"><b>' + step.name + '.</b> <span>' + step.cue + '</span></p>' : '') +
        '<p class="target"><b>' + (full ? 'All sets done' : 'Set ' + (x.done.length + 1) + ' of ' + x.sets) + '</b><span>' + F.program.aim(x) + '</span><span>Rest ' + x.rest + ' s</span></p>' +
        setRow(x) +
        '<div class="steppers">' + leftTile(s, x, info) +
        F.ui.stepper(x.timed ? 'Seconds' : 'Reps', x.draft.reps, 'reps', x.perSide ? 'per side' : '') + '</div>' +
        '<div class="dock">' + F.ui.button(full ? 'Add an extra set' : 'Complete set', 'complete', full ? 'secondary big' : 'primary big') +
        '<div class="three">' + F.ui.button(F.ui.icon('prev') + 'Previous', 'prev', 'ghost', 0, s.current === 0 ? 'disabled' : '') +
        F.ui.button('Skip' + F.ui.icon('skip'), 'skip', 'ghost', 0, full ? 'disabled' : '') +
        F.ui.button((last ? 'Finish' : 'Next') + F.ui.icon('next'), 'next', 'ghost') + '</div></div></div>' + F.app.pausedOverlay();
    },
    tick: function () {
      var s = F.store.session;
      document.getElementById('elapsed').textContent = U.clock(F.session.elapsed(s));
      if (!s.hold) { return; }
      var left = F.session.leftMs(s.hold);
      document.getElementById('hold').textContent = U.clock(left / 1000);
      if (left <= 0 && s.runningSince !== null) {
        s.hold = null;
        F.feedback.timerDone();
        F.store.saveSession();
        F.app.refresh();
      }
    },
    actions: {
      weight: change(function (s, x, dir) { x.draft.weight = F.setEditor.weight(x.draft.weight, Number(dir)); }),
      reps: change(function (s, x, dir) { x.draft.reps = F.setEditor.reps(x.draft.reps, Number(dir), x.timed); }),
      holdTimer: change(function (s, x) { s.hold = s.hold ? null : F.session.startCountdown(x.draft.reps); }),
      complete: function () {
        F.session.completeSet(F.store.session);
        F.store.saveSession();
        F.app.go('rest', null, true);
      },
      skip: function () {
        current().skipped = true;
        forward();
      },
      prev: function () { moveTo(F.store.session.current - 1); },
      next: forward,
      editSet: function (i) { editSet(Number(i)); },
      toggle: function () { F.app.togglePause(); }
    }
  };
})(window.Forge);
