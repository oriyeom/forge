// Achievements reward consistency. They are worked out from saved workouts, never stored.
(function (F) {
  function mostInAWeek(ws) {
    var counts = F.phases.byWeek(ws);
    return Math.max.apply(null, [0].concat(Object.keys(counts).map(function (k) { return counts[k]; })));
  }
  function atLeast(n) { return function (ws) { return ws.length >= n; }; }

  // Each test takes the workouts so far, newest first, and the time to judge from.
  var LIST = [
    ['First workout', 'Finish one workout', atLeast(1)],
    ['First full week', 'Finish 3 workouts in one week', function (ws) { return mostInAWeek(ws) >= 3; }],
    ['5 workouts', 'Finish 5 workouts', atLeast(5)],
    ['10 workouts', 'Finish 10 workouts', atLeast(10)],
    ['4 weeks in a row', 'Train at least twice a week for 4 weeks', function (ws, now) { return F.phases.streak(ws, now) >= 4; }],
    ['8-week program', 'Complete all 8 program weeks', function (ws, now) { return F.phases.status({}, ws, now).complete; }],
    ['New personal record', 'Beat your own best on any exercise', function (ws) { return F.records.scan(ws).events.length > 0; }]
  ];

  // Finds the first workout after which the test passes, checking oldest to newest.
  function earnedBy(test, workouts) {
    for (var i = workouts.length - 1; i >= 0; i -= 1) {
      if (test(workouts.slice(i), workouts[i].startedAt)) { return workouts[i]; }
    }
    return null;
  }

  function all() {
    var ws = F.store.workouts;
    return LIST.map(function (a) {
      var by = earnedBy(a[2], ws);
      // The last program week can be completed by the calendar rather than by a workout.
      return { name: a[0], how: a[1], by: by, earned: Boolean(by) || (ws.length > 0 && a[2](ws, Date.now())) };
    });
  }

  F.achievements = {
    all: all,
    card: function () {
      var list = all(), done = list.filter(function (a) { return a.earned; }).length;
      return '<section class="card"><div class="row"><h2>Achievements</h2><span class="muted">' + done + ' of ' + list.length + '</span></div><ul class="week">' + list.map(function (a) {
        return '<li class="' + (a.earned ? 'done' : '') + '"><span class="tick">' + (a.earned ? F.ui.icon('check') : '') + '</span><span><b>' + a.name + '</b><small>' + a.how + '</small></span><em>' +
          (a.by ? new Date(a.by.startedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : a.earned ? 'Earned' : 'Not yet') + '</em></li>';
      }).join('') + '</ul></section>';
    },
    // Achievements unlocked by one particular workout.
    from: function (id) { return all().filter(function (a) { return a.by && a.by.id === id; }); }
  };
})(window.Forge);
