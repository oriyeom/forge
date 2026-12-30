// Totals, training volume and personal records, always worked out from the saved workouts.
(function (F) {
  var U = F.util;

  // Kilograms lifted: weight x dumbbells x reps, counting both sides. Body weight is not included.
  function volume(w) {
    return w.exercises.reduce(function (sum, x) {
      var info = F.exercises[x.id], bells = info ? info.dumbbells : 1;
      return x.done.reduce(function (inner, d) {
        return inner + (d.weight || 0) * bells * d.reps * (x.perSide ? 2 : 1);
      }, sum);
    }, 0);
  }

  function beats(a, b) {
    return (a.weight || 0) > (b.weight || 0) || ((a.weight || 0) === (b.weight || 0) && a.reps > b.reps);
  }

  function topSet(done) {
    return done.reduce(function (best, d) { return !best || beats(d, best) ? d : best; }, null);
  }

  function label(x, d) {
    return (d.weight ? U.kg(d.weight) + ' \u00d7 ' : '') + d.reps + (x.timed ? ' sec' : ' reps') + (x.perSide ? ' per side' : '');
  }

  // Walks through workouts oldest first. The first session of an exercise sets the
  // baseline; after that, a heavier set or more reps at the same weight is a record.
  function scan(workouts) {
    var best = {}, events = [];
    workouts.slice().reverse().forEach(function (w) {
      w.exercises.forEach(function (x) {
        var top = topSet(x.done);
        if (!top) { return; }
        var old = best[x.id];
        if (old && !beats(top, old.set)) { return; }
        best[x.id] = { id: x.id, name: x.name, set: top, at: w.startedAt, text: label(x, top) };
        if (old) { events.unshift({ workoutId: w.id, id: x.id, name: x.name, at: w.startedAt, text: label(x, top), before: old.text }); }
      });
    });
    return { best: best, events: events };
  }

  // One entry per session of an exercise, oldest first.
  function series(workouts, id) {
    var out = [];
    workouts.slice().reverse().forEach(function (w) {
      w.exercises.forEach(function (x) {
        if (x.id === id && x.done.length) { out.push({ workout: w, x: x, top: topSet(x.done) }); }
      });
    });
    return out;
  }

  F.records = { volume: volume, scan: scan, series: series, label: label };
})(window.Forge);
