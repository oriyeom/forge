// The weekly program, with the coach's target for every exercise.
(function (F) {
  F.screens.plan = {
    nav: 'plan',
    render: function () {
      var p = F.store.phase();
      return F.ui.header('Your program', 'Week ' + p.week + ' of ' + p.weeks + ', ' + p.phase.name + '. ' + p.phase.focus) +
        F.ui.button('Exercise library', 'openLibrary', 'secondary gap') +
        F.store.days().map(function (day) {
          return '<section class="card"><p class="eyebrow">' + F.util.DAY_NAMES[day.weekday] + '</p><h2>' + day.name + '</h2><p class="muted">' +
            day.focus + ' \u00b7 about ' + day.minutes + ' min</p><ul class="exercise-list">' +
            day.exercises.map(function (x) {
              return '<li><button type="button" class="list-btn" data-act="howTo" data-arg="' + x.id + ':' + x.tech + '"><span><b>' + x.name + '</b><small>' +
                F.ui.itemLine(x) + ' \u00b7 rest ' + x.rest + ' s</small><small class="note">' + F.util.esc(x.note) + '</small></span>' + F.ui.icon('info') + '</button></li>';
            }).join('') + '</ul>' + (F.store.session ? '' : F.ui.button('Start this workout', 'prepare', 'secondary', day.key)) + '</section>';
        }).join('');
    },
    actions: {}
  };
})(window.Forge);
