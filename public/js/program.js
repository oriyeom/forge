// Builds the 3-day program from the user's profile.
(function (F) {
  var MAX_KG = 10;
  var CHANGEOVER = 25;

  // Each slot lists choices in order of preference: the first one that suits the
  // user's limitations is used. sets: [new to training, some experience].
  // keep: 1 is most important. Higher numbers are trimmed first when time is short.
  var DAYS = [
    { key: 'upper', name: 'Upper Body', focus: 'Chest, back, shoulders and arms', slots: [
      { pick: ['floorPress'], sets: [3, 3], keep: 1 },
      { pick: ['bentRow', 'supportedRow'], sets: [3, 3], keep: 1 },
      { pick: ['shoulderPress', 'reverseFly'], sets: [2, 3], keep: 2 },
      { pick: ['curl'], sets: [2, 3], keep: 4 },
      { pick: ['overheadTriceps', 'kickback'], sets: [2, 3], keep: 3 }] },
    { key: 'lower', name: 'Lower Body and Core', focus: 'Legs, glutes, calves and core', slots: [
      { pick: ['gobletSquat', 'gluteBridge'], sets: [3, 3], keep: 1 },
      { pick: ['rdl', 'gluteBridge'], sets: [3, 3], keep: 1 },
      { pick: ['reverseLunge', 'sideLegRaise'], sets: [2, 2], keep: 3 },
      { pick: ['calfRaise'], sets: [2, 3], keep: 4 },
      { pick: ['deadBug'], sets: [2, 3], keep: 2 },
      { pick: ['sidePlank'], sets: [2, 2], keep: 5 }] },
    { key: 'full', name: 'Full Body', focus: 'Big movements and core stability', slots: [
      { pick: ['gobletSquat', 'sideLegRaise'], sets: [3, 3], keep: 1 },
      { pick: ['kneePushup', 'floorPress'], sets: [3, 3], keep: 1 },
      { pick: ['bentRow', 'supportedRow'], sets: [3, 3], keep: 1 },
      { pick: ['gluteBridge'], sets: [2, 3], keep: 2 },
      { pick: ['shoulderPress', 'reverseFly'], sets: [2, 2], keep: 4 },
      { pick: ['plank', 'deadBug'], sets: [2, 2], keep: 3 }] }
  ];

  function choose(slot, limits, used) {
    return slot.pick.find(function (id) {
      return used.indexOf(id) === -1 && !F.exercises[id].avoid.some(function (a) { return limits.indexOf(a) !== -1; });
    });
  }

  function startWeight(ex, profile) {
    if (!ex.dumbbells) { return null; }
    var factor = profile.experience === 'some' ? 1.25 : 1;
    if (profile.age >= 60 || profile.age < 18) { factor *= 0.75; }
    return F.util.clamp(Math.round(ex.kg * factor * 2) / 2, 1, MAX_KG);
  }

  function prescribe(id, slot, profile) {
    var ex = F.exercises[id], reps = ex.reps.slice(), rest = ex.rest;
    if (profile.goal === 'strength' && ex.main && ex.dumbbells) {
      reps = [6, 10];
      rest += 30;
    } else if (profile.goal === 'fatloss' || profile.goal === 'fitness') {
      rest = Math.max(45, rest - 15);
    }
    return {
      id: id, name: ex.name, sets: slot.sets[profile.experience === 'some' ? 1 : 0],
      reps: reps, rest: rest, weight: startWeight(ex, profile),
      timed: Boolean(ex.timed), perSide: Boolean(ex.perSide), keep: slot.keep
    };
  }

  function exerciseSeconds(item) {
    var work = item.timed ? item.reps[1] : item.reps[1] * 3.5;
    return item.sets * (work * (item.perSide ? 2 : 1) + item.rest) + CHANGEOVER;
  }

  function daySeconds(day) {
    return F.routineSeconds(day.warmup) + F.routineSeconds(day.cooldown) +
      day.exercises.reduce(function (sum, item) { return sum + exerciseSeconds(item); }, 0);
  }

  // Shortens a day to the time available: fewer sets first, then fewer exercises.
  function fit(day, minutes) {
    function least(list) {
      return list.reduce(function (a, b) { return !a || b.keep >= a.keep ? b : a; }, null);
    }
    while (daySeconds(day) > minutes * 60) {
      var trim = least(day.exercises.filter(function (x) { return x.sets > 2; }));
      if (trim) {
        trim.sets -= 1;
      } else if (day.exercises.length > 3) {
        day.exercises.splice(day.exercises.indexOf(least(day.exercises)), 1);
      } else {
        break;
      }
    }
  }

  function build(profile) {
    var limits = profile.limits || [];
    var weekdays = F.util.WEEK_ORDER.filter(function (d) { return profile.days.indexOf(d) !== -1; });
    return DAYS.map(function (template, i) {
      var used = [];
      var day = { key: template.key, name: template.name, focus: template.focus, weekday: weekdays[i], exercises: [] };
      template.slots.forEach(function (slot) {
        var id = choose(slot, limits, used);
        if (id) {
          used.push(id);
          day.exercises.push(prescribe(id, slot, profile));
        }
      });
      day.warmup = F.routineFor(F.warmups, day.key, limits);
      day.cooldown = F.routineFor(F.cooldowns, day.key, limits);
      fit(day, profile.minutes);
      day.minutes = Math.round(daySeconds(day) / 60);
      return day;
    });
  }

  // Marks which days are done this week and finds today's and the next workout.
  function week(days, workouts, now) {
    var start = F.util.weekStart(now);
    var today = new Date(now).getDay();
    var order = F.util.WEEK_ORDER;
    var status = days.map(function (day) {
      var done = workouts.some(function (w) { return w.dayKey === day.key && F.util.weekStart(w.startedAt) === start; });
      var offset = order.indexOf(day.weekday) - order.indexOf(today);
      return { day: day, done: done, isToday: offset === 0, past: offset < 0 };
    });
    var upcoming = status.find(function (s) { return !s.done && !s.past; });
    return {
      status: status,
      doneCount: status.filter(function (s) { return s.done; }).length,
      today: status.find(function (s) { return s.isToday; }),
      next: upcoming || status[0],
      nextIsThisWeek: Boolean(upcoming)
    };
  }

  function target(item) {
    return item.reps[0] + '\u2013' + item.reps[1] + (item.timed ? ' sec' : ' reps') + (item.perSide ? ' per side' : '');
  }

  // "Aim 9 (8-12 reps)" when the coach has set a target.
  function aim(item) { return item.aim ? 'Aim ' + item.aim + ' (' + target(item) + ')' : target(item); }

  F.program = { MAX_KG: MAX_KG, build: build, daySeconds: daySeconds, week: week, target: target, aim: aim };
})(window.Forge);
