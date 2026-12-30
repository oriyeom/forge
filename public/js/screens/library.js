// Searchable exercise library, with filters by muscle group and type.
(function (F) {
  var U = F.util;
  var query = '', group = 'All';

  function all() {
    return Object.keys(F.exercises).map(function (id) {
      var x = F.exercises[id], e = F.library.entries[id];
      return { id: id, act: 'howTo', name: x.name, note: x.muscles.join(', '), groups: e.groups,
        text: [x.name, x.muscles.join(' '), e.category, e.groups.join(' '), x.difficulty, F.sheets.equipment(id)].join(' ') };
    }).concat(Object.keys(F.moves).map(function (id) {
      var kind = F.isStretch(id) ? 'Stretch' : 'Warm-up';
      return { id: id, act: 'moveInfo', name: F.moves[id].name, note: kind, groups: [kind], text: F.moves[id].name + ' ' + kind + ' no equipment' };
    }));
  }

  // Every word typed must appear somewhere, in any order.
  function results() {
    var words = query.toLowerCase().split(/\s+/).filter(Boolean);
    var found = all().filter(function (x) {
      var text = x.text.toLowerCase();
      return (group === 'All' || x.groups.indexOf(group) !== -1) && words.every(function (w) { return text.indexOf(w) !== -1; });
    });
    return '<p class="muted" role="status">' + U.plural(found.length, 'exercise') + '</p>' + (found.length ? '<ul class="library">' + found.map(function (x) {
      return '<li><button type="button" class="list-btn" data-act="' + x.act + '" data-arg="' + x.id + '">' + F.figure.thumb(x.id) + '<span><b>' + U.esc(x.name) + '</b><small>' + U.esc(x.note) + '</small></span>' + F.ui.icon('next') + '</button></li>';
    }).join('') + '</ul>' : '<p>Nothing matches. Try a muscle, such as \u201cback\u201d, or choose All.</p>');
  }

  F.screens.library = {
    nav: 'plan',
    enter: function () { query = ''; group = 'All'; },
    render: function () {
      return F.ui.backHeader('Exercise library') + '<label class="search"><span class="hidden-text">Search exercises</span><input type="search" name="query" value="' + U.esc(query) + '" placeholder="Name, muscle or equipment" autocomplete="off"></label>' +
        '<fieldset class="filters"><legend class="hidden-text">Muscle group or type</legend>' + ['All'].concat(F.library.groups).map(function (g) {
          return '<label class="choice"><input type="radio" name="group" value="' + g + '"' + (g === group ? ' checked' : '') + '><span>' + g + '</span></label>';
        }).join('') + '</fieldset><div id="results">' + results() + '</div>';
    },
    input: function (el) {
      if (el.name === 'query') { query = el.value; } else { group = el.value; }
      document.getElementById('results').innerHTML = results();
    },
    actions: { moveInfo: function (id) { F.sheets.move(id); } }
  };
})(window.Forge);
