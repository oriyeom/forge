// One finished workout: shown right after training, or opened later from history.
// Tapping a set corrects it.
(function (F) {
  var U = F.util;
  var EFFORT = ['easy', 'good', 'hard', 'max'];

  function setButton(x, d, i, j) {
    return '<button type="button" class="log-set" data-act="editSet" data-arg="' + i + ':' + j + '" aria-label="Edit set ' + (j + 1) + ' of ' + U.esc(x.name) + '">' +
      F.records.label(x, d) + (EFFORT.indexOf(d.effort) !== -1 ? ' <em>' + d.effort + '</em>' : '') + '</button>';
  }

  function newRecords(w) {
    var list = F.records.scan(F.store.workouts).events.filter(function (e) { return e.workoutId === w.id; });
    return list.length ? '<section class="card hero"><p class="eyebrow">New personal record' + (list.length === 1 ? '' : 's') + '</p><ul class="log">' + list.map(function (e) {
      return '<li><b>' + U.esc(e.name) + '</b><span>' + e.text + ', up from ' + e.before + '</span></li>';
    }).join('') + '</ul></section>' : '';
  }

  function unlocked(w) {
    var list = F.achievements.from(w.id);
    return list.length ? '<section class="card hero"><p class="eyebrow">Achievement' + (list.length === 1 ? '' : 's') + ' unlocked</p><ul class="log">' + list.map(function (a) {
      return '<li><b>' + a.name + '</b><span>' + a.how + '</span></li>';
    }).join('') + '</ul></section>' : '';
  }

  function nextTime(w) {
    var day = F.store.days().find(function (d) { return d.key === w.dayKey; });
    return day ? '<section class="card"><h2>Next time</h2><ul class="log">' + day.exercises.map(function (x) {
      return '<li><b>' + x.name + '</b><span>' + F.ui.itemLine(x) + '</span><span>' + U.esc(x.note) + '</span></li>';
    }).join('') + '</ul></section>' : '';
  }

  // Edits a copy, so a failed save leaves the original untouched.
  function edit(w, change) {
    var copy = JSON.parse(JSON.stringify(w));
    change(copy);
    F.store.updateWorkout(copy).then(function (ok) { if (ok) { F.app.refresh(); } });
  }

  F.screens.summary = {
    render: function (params) {
      var w = F.store.workout(params.id);
      if (!w) { return F.ui.header('Workout not found') + F.ui.button('Back to Home', 'home', 'primary big'); }
      var t = F.session.totals(w.exercises);
      return '<div class="flow">' + (params.fresh ? '<header class="top finish"><span class="big-tick">' + F.ui.icon('check') + '</span><h1>Workout saved</h1><p class="muted">' + U.esc(w.dayName) + ', ' + U.shortDate(w.startedAt) + '</p></header>' :
        F.ui.backHeader(w.dayName, U.shortDate(w.startedAt) + (w.light ? ' \u00b7 lighter day' : ''))) +
        '<section class="card stats"><p><b>' + U.minutes(w.seconds) + '</b>Total time</p><p><b>' + t.exercises + '</b>Exercises</p><p><b>' + t.sets + '</b>Sets</p><p><b>' + t.reps + '</b>Reps</p></section>' +
        (params.fresh ? unlocked(w) : '') + newRecords(w) + '<section class="card"><h2>What you did</h2><p class="muted small">Tap a set to correct it.</p><ul class="log">' + w.exercises.map(function (x, i) {
          return '<li><b>' + U.esc(x.name) + '</b>' + (x.done.length ? x.done.map(function (d, j) { return setButton(x, d, i, j); }).join('') : '<span>Not done</span>') + '</li>';
        }).join('') + '</ul></section>' + (params.fresh ? nextTime(w) + '<div class="dock">' + F.ui.button('Back to Home', 'home', 'primary big') + '</div>' : F.ui.button('Delete this workout', 'remove', 'danger')) + '</div>';
    },
    actions: {
      home: function () { F.app.go('home', null, true); },
      editSet: function (arg, params) {
        var w = F.store.workout(params.id), at = arg.split(':').map(Number);
        F.setEditor.open(w.exercises[at[0]], at[1], {
          save: function (d) { edit(w, function (copy) { copy.exercises[at[0]].done[at[1]] = d; }); },
          remove: F.session.totals(w.exercises).sets > 1 ? function () { edit(w, function (copy) { copy.exercises[at[0]].done.splice(at[1], 1); }); } : null
        });
      },
      remove: function (arg, params) {
        F.ui.sheet('Delete this workout?', '<p>It is removed from your history, charts and records. This cannot be undone.</p>', [
          { label: 'Keep workout', cls: 'primary' },
          { label: 'Delete workout', cls: 'danger', run: function () { F.store.deleteWorkout(params.id).then(function (ok) { if (ok) { history.back(); } }); } }]);
      }
    }
  };
})(window.Forge);
