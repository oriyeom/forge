// Every finished workout, newest first, grouped by month.
(function (F) {
  F.screens.history = {
    nav: 'progress',
    render: function () {
      var group = '', html = '';
      F.store.workouts.forEach(function (w) {
        var name = new Date(w.startedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        if (name !== group) {
          html += (group ? '</ul></section>' : '') + '<section class="card"><h2>' + name + '</h2><ul class="exercise-list">';
          group = name;
        }
        html += F.workoutRow(w);
      });
      return F.ui.backHeader('All workouts') + (html ? html + '</ul></section>' : '<p class="muted">No finished workouts yet.</p>');
    },
    actions: {}
  };
})(window.Forge);
