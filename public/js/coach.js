// Decides the next target for every exercise from what was actually logged.
// Order of progress: more reps, then more weight, then the steps in data/techniques.js.
(function (F) {
  var U = F.util;
  var BREAK_DAYS = 14;

  function stepUp(weight) { return Math.min(F.program.MAX_KG, weight + (weight < 5 ? 0.5 : 1)); }
  function stepDown(weight) { return Math.max(0.5, weight - (weight <= 5 ? 0.5 : 1)); }
  function lighter(weight) { return Math.max(0.5, Math.floor(weight * 0.85 * 2) / 2); }

  // Past full-effort sessions of one exercise, newest first. Lighter days are left out.
  function exposures(id, workouts) {
    var out = [];
    workouts.forEach(function (w) {
      if (w.light) { return; }
      w.exercises.forEach(function (x) {
        if (x.id === id && x.done.length) { out.push({ at: w.startedAt, x: x }); }
      });
    });
    return out;
  }

  function judge(x, reps) {
    var done = x.done, weight = done[done.length - 1].weight;
    var same = done.filter(function (d) { return d.weight === weight; });
    var rated = done.filter(function (d) { return d.effort; });
    function share(names) {
      return rated.length ? rated.filter(function (d) { return names.indexOf(d.effort) !== -1; }).length / rated.length : 0;
    }
    var min = Math.min.apply(null, same.map(function (d) { return d.reps; }));
    return {
      weight: weight, tech: x.tech || 0, min: min, rated: rated.length > 0,
      complete: done.length >= x.sets,
      dropped: done.some(function (d) { return d.weight > weight; }),
      short: same.filter(function (d) { return d.reps < reps[0]; }).length * 2 >= same.length,
      under: min < reps[0], top: min >= reps[1],
      easy: share(['easy']) === 1, strained: share(['hard', 'max']) > 0.5
    };
  }

  function advise(item, past, phase, now) {
    var lo = item.reps[0], hi = item.reps[1], unit = item.timed ? ' seconds' : ' reps';
    if (!past.length) { return { weight: item.weight, aim: lo, tech: 0, note: 'First time. Learn the movement and rate each set.' }; }

    var last = judge(past[0].x, item.reps), before = past[1] ? judge(past[1].x, item.reps) : null;
    var hasWeight = item.weight !== null && last.weight !== null;
    function plan(aim, note, weight, tech) {
      return { weight: hasWeight ? (weight || last.weight) : item.weight, aim: U.clamp(aim, lo, hi), tech: tech === undefined ? last.tech : tech, note: note };
    }

    if ((now - past[0].at) / 86400000 >= BREAK_DAYS) {
      return plan(lo, 'Welcome back. Ease in after the break.', hasWeight ? lighter(last.weight) : null);
    }
    if (last.short) {
      if (last.tech) { return plan(lo, 'Reps fell short, so go back one step in difficulty.', null, last.tech - 1); }
      if (hasWeight && last.weight > 1) { return plan(lo, 'Reps fell short, so use a lighter weight.', stepDown(last.weight)); }
      return plan(lo, 'Stay here until every set reaches ' + lo + unit + '.');
    }
    if (last.under || last.dropped) { return plan(lo, 'Keep this weight until every set reaches ' + lo + unit + '.'); }
    if (!last.complete) { return plan(last.min, 'Some sets were left last time. Finish them all first.'); }

    var repeated = before && before.complete && before.weight === last.weight && before.tech === last.tech;
    var easyTwice = last.easy && repeated && before.easy;
    if (last.top && last.strained) { return plan(hi, 'Top reps, but hard. Repeat until it feels easier.'); }
    if (easyTwice || (last.top && (last.rated || (repeated && before.top)))) {
      if (phase.name === 'Foundation' && !last.easy) { return plan(hi, 'Top reps reached. Polish your form during Foundation.'); }
      if (hasWeight && last.weight < F.program.MAX_KG) {
        return plan(lo, 'You are ready for more weight.', stepUp(last.weight));
      }
      if (last.tech < F.TOP_TECHNIQUE) {
        return plan(lo, 'Next step: ' + F.technique(item.id, last.tech + 1).name.toLowerCase() + '.', null, last.tech + 1);
      }
      return plan(hi, 'You are at the hardest step. Keep every rep clean.');
    }
    if (last.top) { return plan(hi, 'Top reps reached. Repeat and rate your sets to move on.'); }
    if (last.strained) { return plan(last.min, 'That was hard. Match it before adding more.'); }
    var more = (item.timed ? 5 : 1) * (last.easy ? 2 : 1);
    return plan(last.min + more, 'Aim for a little more than last time.');
  }

  function coachDay(day, profile, workouts, phase, now, light) {
    day.exercises.forEach(function (item) {
      var past = exposures(item.id, workouts);
      var next = advise(item, past, phase, now);
      item.weight = next.weight;
      item.aim = next.aim;
      item.tech = next.tech;
      item.note = next.note;
      // One more set for the main lifts, when the last session went well and time allows.
      if (phase.extraSet && item.keep === 1 && item.sets < 4 && past.length) {
        var last = judge(past[0].x, item.reps);
        if (last.complete && !last.strained && !last.under) {
          item.sets += 1;
          if (F.program.daySeconds(day) > profile.minutes * 60) { item.sets -= 1; } else { item.note += ' Extra set this phase.'; }
        }
      }
      if (light) {
        item.sets = Math.max(2, item.sets - 1);
        item.aim = item.reps[0];
        item.tech = 0;
        if (item.weight !== null) { item.weight = lighter(item.weight); }
        item.note = 'Lighter today. This will not count against your progress.';
      }
    });
    day.minutes = Math.round(F.program.daySeconds(day) / 60);
    return day;
  }

  F.coach = {
    // The full program with today's targets. "light" is the reduced version for tired days.
    plan: function (profile, workouts, now, light) {
      var status = F.phases.status(profile, workouts, now);
      return F.program.build(profile).map(function (day) {
        day.week = status.week;
        return coachDay(day, profile, workouts, status.phase, now, light);
      });
    }
  };
})(window.Forge);
