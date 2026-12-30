// Progress overview: program week, consistency, charts, calendar, records and recent workouts.
(function (F) {
  var U = F.util;
  var month = 0;

  function programCard(p) {
    var bars = '';
    for (var i = 1; i <= p.weeks; i += 1) { bars += '<i class="' + (i <= p.weeksDone ? 'done' : i === p.week ? 'now' : '') + '"></i>'; }
    return '<section class="card"><p class="eyebrow">' + (p.complete ? 'Program complete' : 'Week ' + p.week + ' of ' + p.weeks) + '</p><h2>' + (p.complete ? 'You finished all 8 weeks' : p.phase.name) + '</h2>' +
      '<div class="weeks" role="img" aria-label="' + p.weeksDone + ' of ' + p.weeks + ' weeks completed">' + bars + '</div>' +
      (p.complete ? F.ui.button('See your report', 'report', 'primary') : '<p class="muted">' + p.phase.focus + '</p><p class="muted small">A week counts with 2 or more workouts. Otherwise it repeats.</p>') + '</section>';
  }

  // The last 8 calendar weeks, oldest first.
  function weekly(workouts, valueOf, tipOf) {
    var out = [], thisWeek = U.weekStart(Date.now());
    for (var i = 7; i >= 0; i -= 1) {
      var start = U.addDays(thisWeek, -7 * i);
      var value = valueOf(workouts.filter(function (w) { return U.weekStart(w.startedAt) === start; }));
      var label = new Date(start).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      out.push({ value: value, label: label, tip: (i ? 'Week of ' + label : 'This week') + ': ' + tipOf(value) });
    }
    return out;
  }

  function calendar(workouts) {
    var now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + month, 1);
    var days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), blank = (first.getDay() + 6) % 7;
    var cells = '', count = 0;
    function on(day) {
      return workouts.find(function (w) { return new Date(w.startedAt).toDateString() === new Date(first.getFullYear(), first.getMonth(), day).toDateString(); });
    }
    for (var b = 0; b < blank; b += 1) { cells += '<span></span>'; }
    for (var d = 1; d <= days; d += 1) {
      var w = on(d);
      count += w ? 1 : 0;
      cells += w ? '<button type="button" data-act="openWorkout" data-arg="' + U.esc(w.id) + '" aria-label="' + U.shortDate(w.startedAt) + ', ' + U.esc(w.dayName) + '">' + d + '</button>' :
        '<span' + (month === 0 && d === now.getDate() ? ' class="today"' : '') + '>' + d + '</span>';
    }
    return '<section class="card"><div class="row"><button type="button" class="icon-btn" data-act="month" data-arg="-1" aria-label="Previous month">' + F.ui.icon('prev') + '</button><h2>' +
      first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</h2><button type="button" class="icon-btn" data-act="month" data-arg="1" aria-label="Next month"' + (month === 0 ? ' disabled' : '') + '>' + F.ui.icon('next') + '</button></div>' +
      '<div class="calendar">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (n) { return '<small aria-hidden="true">' + n + '</small>'; }).join('') + cells + '</div>' +
      '<p class="muted center">' + U.plural(count, 'training day') + '</p></section>';
  }

  function recordList(best) {
    var ids = Object.keys(best).sort(function (a, b) { return best[b].at - best[a].at; });
    return '<section class="card"><h2>Personal bests</h2><ul class="exercise-list">' + ids.map(function (id) {
      return '<li><button type="button" class="list-btn" data-act="openExercise" data-arg="' + U.esc(id) + '"><span><b>' + U.esc(best[id].name) + '</b><small>' + best[id].text + ' \u00b7 ' + U.shortDate(best[id].at) + '</small></span>' + F.ui.icon('next') + '</button></li>';
    }).join('') + '</ul></section>';
  }

  F.workoutRow = function (w) {
    var t = F.session.totals(w.exercises);
    return '<li><button type="button" class="list-btn" data-act="openWorkout" data-arg="' + U.esc(w.id) + '"><span><b>' + U.esc(w.dayName) + '</b><small>' + U.shortDate(w.startedAt) + ' \u00b7 ' + U.minutes(w.seconds) + ' \u00b7 ' +
      U.plural(t.exercises, 'exercise') + ' \u00b7 ' + U.plural(t.sets, 'set') + ' \u00b7 ' + U.plural(t.reps, 'rep') + '</small></span>' + F.ui.icon('next') + '</button></li>';
  };

  F.screens.progress = {
    nav: 'progress',
    enter: function () { month = 0; },
    render: function () {
      var list = F.store.workouts, records = F.records.scan(list), top = F.ui.header('Progress') + programCard(F.store.phase());
      if (!list.length) { return top + '<section class="card"><h2>Nothing to chart yet</h2><p class="muted">Finish your first workout and your history, charts and records appear here.</p></section>'; }
      return top + '<section class="card stats three-up"><p><b>' + F.phases.streak(list, Date.now()) + '</b>week streak</p><p><b>' + list.length + '</b>workout' + (list.length === 1 ? '' : 's') + '</p><p><b>' + records.events.length + '</b>record' + (records.events.length === 1 ? '' : 's') + ' set</p></section>' +
        '<section class="card">' + F.chart.columns('Workouts per week', weekly(list, function (ws) { return ws.length; }, function (v) { return U.plural(v, 'workout'); })) + '</section>' +
        '<section class="card">' + F.chart.columns('Weight lifted per week', weekly(list, function (ws) { return Math.round(ws.reduce(function (sum, w) { return sum + F.records.volume(w); }, 0)); }, function (v) { return v.toLocaleString() + ' kg'; }),
          'Weight \u00d7 reps, for all dumbbells and both sides. Body weight is not counted.') + '</section>' +
        calendar(list) + recordList(records.best) +
        '<section class="card"><h2>Recent workouts</h2><ul class="exercise-list">' + list.slice(0, 4).map(F.workoutRow).join('') + '</ul>' + F.ui.button('All workouts', 'allWorkouts', 'secondary') + '</section>';
    },
    actions: {
      month: function (dir) { month = Math.min(0, month + Number(dir)); F.app.refresh(); },
      report: function () { F.app.go('report'); },
      allWorkouts: function () { F.app.go('history'); },
      openExercise: function (id) { F.app.go('exercise', { id: id }); }
    }
  };
})(window.Forge);
