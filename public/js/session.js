// The active workout: plain data plus functions that change it. No screen code here,
// so it can be saved after every change and restored after a refresh.
(function (F) {
  // A countdown is { endAt, left }. endAt is a real clock time while running, so it
  // stays right when the screen is off; left holds the milliseconds while paused.
  function startCountdown(seconds) { return { endAt: Date.now() + seconds * 1000, left: null }; }
  function leftMs(c) { return Math.max(0, c.endAt === null ? c.left : c.endAt - Date.now()); }
  function freeze(c, at) {
    if (c && c.endAt !== null) { c.left = Math.max(0, c.endAt - at); c.endAt = null; }
  }
  function thaw(c) {
    if (c && c.endAt === null) { c.endAt = Date.now() + c.left; c.left = null; }
  }

  function create(day, readiness) {
    var now = Date.now();
    var s = {
      id: 'w' + now, dayKey: day.key, dayName: day.name, startedAt: now,
      week: day.week, light: Boolean(readiness && readiness.light), readiness: readiness || null,
      stage: 'warmup', warmup: day.warmup, cooldown: day.cooldown,
      exercises: day.exercises.map(function (x) {
        return { id: x.id, name: x.name, sets: x.sets, reps: x.reps, rest: x.rest, timed: x.timed, perSide: x.perSide,
          tech: x.tech, aim: x.aim, weight: x.weight, draft: { weight: x.weight, reps: x.aim }, done: [], skipped: false };
      }),
      current: 0, step: 0, stepTimer: null, rest: null, hold: null,
      activeMs: 0, runningSince: now, lastSeen: now
    };
    setStep(s, 0);
    return s;
  }

  function moves(s) { return s.stage === 'cooldown' ? s.cooldown : s.warmup; }

  function setStep(s, index) {
    s.step = index;
    s.stepTimer = startCountdown(F.moves[moves(s)[index]].seconds);
    if (s.runningSince === null) { freeze(s.stepTimer, Date.now()); }
  }

  function setStage(s, stage) {
    s.stage = stage;
    s.stepTimer = null;
    s.rest = null;
    s.hold = null;
    if (stage === 'cooldown') { setStep(s, 0); }
  }

  function pause(s, at) {
    if (s.runningSince === null) { return; }
    var when = at || Date.now();
    s.activeMs += Math.max(0, when - s.runningSince);
    s.runningSince = null;
    [s.stepTimer, s.rest, s.hold].forEach(function (c) { freeze(c, when); });
  }

  function resume(s) {
    if (s.runningSince !== null) { return; }
    s.runningSince = Date.now();
    s.lastSeen = s.runningSince;
    [s.stepTimer, s.rest, s.hold].forEach(thaw);
  }

  // Called when a saved session is found at launch. Time while the app was closed is not
  // training time, but rest really did continue, so the rest countdown is not frozen.
  function restore(s) {
    if (s.runningSince === null) { return; }
    var rest = s.rest;
    s.rest = null;
    pause(s, s.lastSeen);
    s.rest = rest;
    freeze(s.rest, Date.now());
  }

  function elapsed(s) {
    return (s.activeMs + (s.runningSince === null ? 0 : Date.now() - s.runningSince)) / 1000;
  }

  function open(x) { return !x.skipped && x.done.length < x.sets; }

  // The next exercise with sets left: from the given place onward, then back to the start.
  function nextOpen(s, from) {
    var n = s.exercises.length;
    for (var i = 0; i < n; i += 1) {
      var index = (from + i) % n;
      if (open(s.exercises[index])) { return index; }
    }
    return -1;
  }

  function completeSet(s) {
    var x = s.exercises[s.current];
    x.done.push({ reps: x.draft.reps, weight: x.draft.weight, effort: null, at: Date.now() });
    x.skipped = false;
    s.hold = null;
    var next = nextOpen(s, s.current);
    s.rest = startCountdown(next === -1 ? 0 : x.rest);
    s.rest.total = x.rest;
    s.rest.next = next;
    s.rest.from = s.current;
  }

  function endRest(s) {
    var next = s.rest.next;
    s.rest = null;
    if (next === -1) { setStage(s, 'cooldown'); } else { s.current = next; }
  }

  function addRest(s, seconds) {
    var ms = leftMs(s.rest) + seconds * 1000;
    if (s.rest.endAt === null) { s.rest.left = Math.max(0, ms); } else { s.rest.endAt = Date.now() + Math.max(0, ms); }
    s.rest.total = Math.max(s.rest.total, Math.ceil(ms / 1000));
  }

  function goTo(s, index) {
    s.current = index;
    s.hold = null;
  }

  function totals(exercises) {
    var out = { sets: 0, planned: 0, reps: 0, holdSeconds: 0, exercises: 0 };
    exercises.forEach(function (x) {
      out.sets += x.done.length;
      out.planned += x.skipped ? x.done.length : Math.max(x.sets, x.done.length);
      out.exercises += x.done.length ? 1 : 0;
      x.done.forEach(function (d) {
        var amount = d.reps * (x.perSide ? 2 : 1);
        if (x.timed) { out.holdSeconds += amount; } else { out.reps += amount; }
      });
    });
    return out;
  }

  function toRecord(s) {
    return {
      id: s.id, dayKey: s.dayKey, dayName: s.dayName, startedAt: s.startedAt, finishedAt: Date.now(),
      seconds: Math.round(elapsed(s)), light: Boolean(s.light), readiness: s.readiness || null, week: s.week || null,
      exercises: s.exercises.map(function (x) {
        return { id: x.id, name: x.name, sets: x.sets, reps: x.reps, tech: x.tech || 0, timed: x.timed, perSide: x.perSide, skipped: x.skipped, done: x.done };
      })
    };
  }

  F.session = {
    startCountdown: startCountdown, leftMs: leftMs, create: create, moves: moves, setStep: setStep, setStage: setStage,
    pause: pause, resume: resume, restore: restore, elapsed: elapsed, nextOpen: nextOpen,
    completeSet: completeSet, endRest: endRest, addRest: addRest, goTo: goTo, totals: totals, toRecord: toRecord
  };
})(window.Forge);
