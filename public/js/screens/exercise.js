// Progress for one exercise: best set, charts, and every session.
(function (F) {
  var U = F.util;

  function points(list, valueOf, unit) {
    return list.map(function (s) {
      var date = new Date(s.workout.startedAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }), value = valueOf(s);
      return { value: value, label: date, tip: date + ': ' + value + ' ' + unit };
    });
  }

  function mostReps(s) { return Math.max.apply(null, s.x.done.map(function (d) { return d.reps; })); }

  F.screens.exercise = {
    nav: 'progress',
    render: function (params) {
      var all = F.records.series(F.store.workouts, params.id), list = all.slice(-12);
      if (!all.length) { return F.ui.backHeader('Exercise') + '<p class="muted">No sessions logged.</p>'; }
      var x = all[all.length - 1].x, best = F.records.scan(F.store.workouts).best[params.id], next = null;
      F.store.days().forEach(function (day) { day.exercises.forEach(function (item) { if (item.id === params.id) { next = next || item; } }); });
      return F.ui.backHeader(x.name) +
        '<section class="card"><p class="eyebrow">Personal best</p><h2>' + best.text + '</h2><p class="muted">' + U.shortDate(best.at) + '</p></section>' +
        (next ? '<section class="card"><h2>Next time</h2><p>' + F.ui.itemLine(next) + '</p><p class="muted">' + U.esc(next.note) + '</p></section>' : '') +
        (list.some(function (s) { return s.top.weight; }) ? '<section class="card">' + F.chart.line('Heaviest set', points(list, function (s) { return s.top.weight || 0; }, 'kg')) + '</section>' : '') +
        '<section class="card">' + F.chart.line(x.timed ? 'Longest hold' : 'Most reps in a set', points(list, mostReps, x.timed ? 'sec' : 'reps'), x.timed ? '' : 'Reps usually drop when the weight goes up. That is normal.') + '</section>' +
        '<section class="card"><h2>Sessions</h2><ul class="log">' + all.slice().reverse().map(function (s) {
          var step = F.technique(s.x.id, s.x.tech);
          return '<li><b>' + U.shortDate(s.workout.startedAt) + (s.workout.light ? ' (lighter day)' : '') + '</b>' + (step ? '<em>' + step.name + '</em>' : '') +
            s.x.done.map(function (d) { return '<span>' + F.records.label(s.x, d) + '</span>'; }).join('') + '</li>';
        }).join('') + '</ul></section>';
    },
    actions: {}
  };
})(window.Forge);
