// The 8-week program. A week counts once it has 2 or more workouts; a week with fewer
// is repeated, so missed sessions never push the user into a phase they are not ready for.
(function (F) {
  var U = F.util;
  var WEEKS = 8, ENOUGH = 2;
  var PHASES = [
    { name: 'Foundation', from: 1, focus: 'Learn proper form and find your starting level.' },
    { name: 'Adaptation', from: 3, focus: 'Build consistency. Main exercises gain a set when you are ready.', extraSet: true },
    { name: 'Progressive overload', from: 5, focus: 'Train harder: more weight, slower reps and tougher variations.', extraSet: true },
    { name: 'Consolidation', from: 7, focus: 'Fewer sets, better reps. Match or beat your best.' }
  ];

  function phaseOf(week) {
    return PHASES.filter(function (p) { return p.from <= week; }).pop();
  }

  // Workouts per calendar week, as { weekStartTime: count }.
  function byWeek(workouts) {
    var out = {};
    workouts.forEach(function (w) {
      var key = U.weekStart(w.startedAt);
      out[key] = (out[key] || 0) + 1;
    });
    return out;
  }

  function status(profile, workouts, now) {
    var start = profile.cycleStart || 0;
    var mine = workouts.filter(function (w) { return w.startedAt >= start; });
    var counts = byWeek(mine), thisWeek = U.weekStart(now);
    var done = Object.keys(counts).filter(function (key) {
      return counts[key] >= (Number(key) === thisWeek ? 3 : ENOUGH);
    }).length;
    var pastDone = Object.keys(counts).filter(function (key) { return Number(key) < thisWeek && counts[key] >= ENOUGH; }).length;
    var week = Math.min(WEEKS, pastDone + 1);
    return { week: week, weeks: WEEKS, weeksDone: Math.min(WEEKS, done), phase: phaseOf(week), complete: done >= WEEKS, workouts: mine };
  }

  // Weeks in a row with 2 or more workouts. The current week only ever adds to the streak.
  function streak(workouts, now) {
    var counts = byWeek(workouts), week = U.weekStart(now);
    var total = (counts[week] || 0) >= ENOUGH ? 1 : 0;
    week = U.addDays(week, -7);
    while ((counts[week] || 0) >= ENOUGH) {
      total += 1;
      week = U.addDays(week, -7);
    }
    return total;
  }

  F.phases = { status: status, streak: streak, byWeek: byWeek };
})(window.Forge);
