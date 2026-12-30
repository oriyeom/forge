// Home: today's workout, this week, and simple totals.
(function (F) {
  var U = F.util;

  function message(done, total) {
    if (done === 3) { return 'All three workouts done this week. Enjoy the recovery.'; }
    if (done === 2) { return 'Two down. One more completes your week.'; }
    if (done === 1) { return 'Good start. Keep the rhythm going.'; }
    return total ? 'A new week. Start with one good set.' : 'Your first workout is about learning the movements. Start light.';
  }

  // A past training day counts as missed only if the user was already training by then.
  function missedDays(week) {
    var all = F.store.workouts, first = all.length ? all[all.length - 1].startedAt : Infinity, start = U.weekStart(Date.now());
    return week.status.filter(function (s) {
      return s.past && !s.done && first < U.addDays(start, U.WEEK_ORDER.indexOf(s.day.weekday));
    });
  }

  // One missed workout may move to today, but only with a rest day on both sides.
  function missedNote(week) {
    var missed = missedDays(week).pop();
    if (!missed) { return ''; }
    var now = Date.now(), days = F.store.profile.days, last = F.store.workouts[0];
    var rested = U.addDays(now, -2) > last.startedAt || new Date(U.addDays(now, -2)).toDateString() === new Date(last.startedAt).toDateString();
    var free = days.indexOf(new Date(now).getDay()) === -1 && days.indexOf(new Date(U.addDays(now, 1)).getDay()) === -1 && rested;
    return '<p class="note">You missed ' + missed.day.name + '. ' + (free ? 'Today works if you feel fresh. If not, just carry on with the plan.' : 'No need to squeeze it in. Carry on with the plan.') + '</p>' +
      (free ? F.ui.button('Do ' + missed.day.name + ' today', 'prepare', 'secondary', missed.day.key) : '');
  }

  function mainCard(week, session, phase) {
    if (session) {
      var t = F.session.totals(session.exercises);
      return '<section class="card hero"><p class="eyebrow">Workout in progress</p><h2>' + U.esc(session.dayName) + '</h2><p class="muted">' +
        t.sets + ' of ' + U.plural(t.planned, 'set') + ' done \u00b7 ' + U.minutes(F.session.elapsed(session)) + ' so far</p>' +
        F.ui.button(F.ui.icon('play') + 'Resume workout', 'resumeSession', 'primary big') + F.ui.button('End workout', 'endSession', 'ghost') + '</section>';
    }
    if (phase.complete) {
      return '<section class="card hero"><p class="eyebrow">Program complete</p><h2>You finished all 8 weeks</h2><p class="muted">See how far you have come and choose what is next.</p>' + F.ui.button('See your report', 'report', 'primary big') + '</section>';
    }
    var today = week.today;
    if (today && !today.done) {
      return '<section class="card hero"><p class="eyebrow">Today</p><h2>' + today.day.name + '</h2><p class="muted">' + today.day.focus + '</p>' +
        '<p class="facts"><span><b>' + today.day.minutes + '</b> min</span><span><b>' + today.day.exercises.length + '</b> exercises</span></p>' + missedNote(week) +
        F.ui.button('Start workout', 'prepare', 'primary big', today.day.key) + F.ui.button('See the exercises', 'openPlan', 'ghost') + '</section>';
    }
    var next = week.next;
    return '<section class="card hero"><p class="eyebrow">' + (today ? 'Done for today' : 'Rest day') + '</p><h2>' + (today ? 'Nice work' : 'Recover today') + '</h2>' +
      '<p class="muted">A gentle walk, good sleep and enough food help your muscles rebuild.</p><p>Next: <b>' + next.day.name + '</b>, ' +
      (week.nextIsThisWeek ? '' : 'next ') + U.DAY_NAMES[next.day.weekday] + '</p>' + missedNote(week) + F.ui.button('See my program', 'openPlan', 'ghost') + '</section>';
  }

  F.screens.home = {
    nav: 'home',
    render: function () {
      var store = F.store, phase = store.phase(), week = F.program.week(store.days(), store.workouts, Date.now());
      var missed = missedDays(week), records = F.records.scan(store.workouts).events.slice(0, 2);
      var total = store.workouts.length, last = store.workouts[0];
      var seconds = store.workouts.reduce(function (sum, w) { return sum + w.seconds; }, 0);
      return '<header class="top"><p class="logo small">FORGE</p><p class="muted">' + message(week.doneCount, total) + '</p>' + (phase.complete ? '' : '<p class="eyebrow">Week ' + phase.week + ' of ' + phase.weeks + ' \u00b7 ' + phase.phase.name + '</p>') + '</header>' +
        F.install.updateCard() + mainCard(week, store.session, phase) +
        '<section class="card"><div class="row"><h2>This week</h2><span class="muted">' + Math.round(week.doneCount / 3 * 100) + '% complete</span></div>' +
        '<progress max="3" value="' + week.doneCount + '" aria-label="Workouts completed this week"></progress><ul class="week">' +
        week.status.map(function (s) {
          return '<li class="' + (s.done ? 'done' : s.isToday ? 'today' : '') + '"><span class="tick">' + (s.done ? F.ui.icon('check') : '') + '</span><span><b>' +
            U.DAY_NAMES[s.day.weekday] + '</b><small>' + s.day.name + '</small></span><em>' +
            (s.done ? 'Done' : s.isToday ? 'Today' : missed.indexOf(s) !== -1 ? 'Missed' : s.past ? 'Passed' : 'Upcoming') + '</em></li>';
        }).join('') + '</ul></section>' +
        '<section class="card"><h2>So far</h2>' + (total ?
          '<p class="facts"><span><b>' + total + '</b> workout' + (total === 1 ? '' : 's') + '</span><span><b>' + U.minutes(seconds) + '</b> training time</span><span><b>' + F.phases.streak(store.workouts, Date.now()) + '</b> week streak</span></p>' +
          records.map(function (r) { return '<p><b>Record:</b> ' + U.esc(r.name) + ', ' + r.text + '</p>'; }).join('') +
          '<button type="button" class="list-btn" data-act="openWorkout" data-arg="' + U.esc(last.id) + '"><span><b>' + U.esc(last.dayName) + '</b><small>Last workout, ' + U.shortDate(last.startedAt) + '</small></span>' + F.ui.icon('next') + '</button>'
          : '<p class="muted">Finished workouts are counted here.</p>') + '</section>' +
        '<section class="card"><h2>Guides</h2><ul class="exercise-list"><li><button type="button" class="list-btn" data-act="openNutrition"><span><b>Food and recovery</b><small>Protein, water, meal ideas and sleep</small></span>' + F.ui.icon('next') + '</button></li>' +
        '<li><button type="button" class="list-btn" data-act="openLibrary"><span><b>Exercise library</b><small>Every exercise, warm-up and stretch</small></span>' + F.ui.icon('next') + '</button></li></ul></section>';
    },
    actions: {
      openPlan: function () { F.app.go('plan'); },
      report: function () { F.app.go('report'); }
    }
  };
})(window.Forge);
