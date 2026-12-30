// The details pop-up for an exercise or a warm-up move, used all over the app.
(function (F) {
  var esc = F.util.esc;

  function list(items, tag) {
    return '<' + tag + '>' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</' + tag + '>';
  }

  function equipment(id) {
    var extra = F.library.entries[id].extra, n = F.exercises[id].dumbbells;
    return (n ? F.util.plural(n, 'dumbbell') : 'No equipment') + (extra ? ' and a ' + extra : '');
  }

  // arg is "exerciseId" or "exerciseId:techniqueLevel".
  function exercise(arg) {
    var id = arg.split(':')[0], x = F.exercises[id], entry = F.library.entries[id], step = F.technique(id, Number(arg.split(':')[1]));
    F.ui.sheet(x.name, '<p class="muted">' + esc(x.muscles.join(', ')) + '<br>' + entry.category + ' \u00b7 ' + x.difficulty + ' \u00b7 ' + equipment(id) +
      '<br>2\u20133 sets of ' + F.program.target(x) + ', rest ' + x.rest + ' s</p>' +
      (step ? '<p class="cue"><b>Your current step: ' + step.name.toLowerCase() + '.</b> ' + step.cue + ' The pictures show the basic version.</p>' : '') +
      F.figure.stills(id, x.name) +
      '<h3>How to do it</h3>' + list(x.steps, 'ol') +
      '<h3>Breathing</h3><p>' + esc(x.breathing) + '</p>' +
      '<h3>Common mistakes</h3>' + list(x.mistakes, 'ul') +
      '<h3>Easier option</h3><p>' + esc(x.easier) + '</p>' +
      '<h3>Harder option</h3><p>' + esc(x.harder) + '</p>' +
      (entry.swaps.length ? '<h3>Alternatives</h3><div class="chips">' + entry.swaps.map(function (s) { return F.ui.button(F.exercises[s].name, 'howTo', 'secondary', s); }).join('') + '</div>' : ''),
    [{ label: 'Close', cls: 'primary' }]);
  }

  function move(id) {
    var m = F.moves[id];
    F.ui.sheet(m.name, '<p class="muted">' + (F.isStretch(id) ? 'Stretch' : 'Warm-up') + ' \u00b7 ' + m.seconds + ' seconds \u00b7 No equipment</p>' +
      F.figure.stills(id, m.name) + '<h3>How to do it</h3><p>' + esc(m.text) + '</p>', [{ label: 'Close', cls: 'primary' }]);
  }

  F.isStretch = function (id) {
    return Object.keys(F.cooldowns).some(function (key) { return F.cooldowns[key].indexOf(id) !== -1; });
  };
  F.sheets = { exercise: exercise, move: move, equipment: equipment };
})(window.Forge);
