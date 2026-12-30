// The report at the end of the 8-week program, with a recommendation for what comes next.
(function (F) {
  var U = F.util;

  function changes(workouts) {
    var ids = [];
    workouts.forEach(function (w) { w.exercises.forEach(function (x) { if (x.done.length && ids.indexOf(x.id) === -1) { ids.push(x.id); } }); });
    return ids.map(function (id) {
      var s = F.records.series(workouts.filter(function (w) { return !w.light; }), id);
      return s.length > 1 ? { first: s[0], last: s[s.length - 1] } : null;
    }).filter(Boolean);
  }

  function advice(count, list) {
    var weighted = list.filter(function (c) { return c.last.top.weight; });
    var maxed = weighted.filter(function (c) { return c.last.top.weight >= F.program.MAX_KG; }).length;
    if (count < 20) { return ['Repeat the 8 weeks, aiming for 3 workouts a week', 'You kept going, and that matters most. More regular training is the simplest way to improve from here. Your weights carry over.']; }
    if (weighted.length && maxed * 2 >= weighted.length) { return ['Another 8 weeks, built on harder variations', 'You have reached 10 kg on much of the program. Slower reps, pauses and one-sided versions will keep you improving.']; }
    return ['Another 8 weeks, adding weight', 'You are consistent and still have room to go heavier. Your weights carry over.'];
  }

  F.screens.report = {
    nav: 'progress',
    render: function () {
      var p = F.store.phase();
      if (!p.complete) { return F.ui.backHeader('8-week report') + '<p class="muted">Your report is ready once you complete all 8 weeks.</p>'; }
      var list = changes(p.workouts), next = advice(p.workouts.length, list), start = F.store.profile.cycleStart || 0;
      var prs = F.records.scan(F.store.workouts).events.filter(function (e) { return e.at >= start; }).length;
      var seconds = p.workouts.reduce(function (sum, w) { return sum + w.seconds; }, 0);
      return F.ui.backHeader('8-week report') + '<section class="card stats three-up"><p><b>' + p.workouts.length + '</b>workouts</p><p><b>' + U.minutes(seconds) + '</b>training</p><p><b>' + prs + '</b>records set</p></section>' +
        '<section class="card"><h2>First and latest best sets</h2><ul class="log">' + list.map(function (c) {
          var step = F.technique(c.last.x.id, c.last.x.tech);
          return '<li><b>' + U.esc(c.last.x.name) + '</b><span>First: ' + F.records.label(c.first.x, c.first.top) + '</span><span>Latest: ' + F.records.label(c.last.x, c.last.top) + (step ? ', ' + step.name.toLowerCase() : '') + '</span></li>';
        }).join('') + '</ul></section><section class="card"><p class="eyebrow">What comes next</p><h2>' + next[0] + '</h2><p class="muted">' + next[1] + '</p>' + F.ui.button('Start the next 8 weeks', 'restart', 'primary') + '</section>';
    },
    actions: {
      restart: function () {
        F.ui.sheet('Start the next 8 weeks?', '<p>You go back to week 1. Your history, records and weights stay. This report closes.</p>', [
          { label: 'Start the next 8 weeks', cls: 'primary', run: function () {
            F.store.saveProfile(Object.assign({}, F.store.profile, { cycleStart: Date.now() })).then(function (ok) { if (ok) { F.app.go('home', null, true); } });
          } }, { label: 'Not yet' }]);
      }
    }
  };
})(window.Forge);
