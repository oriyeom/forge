// The pop-up for correcting a logged set, during a workout or afterwards.
(function (F) {
  var U = F.util;
  var x = null, draft = null, index = 0, handlers = null;

  function weight(value, dir) { return U.clamp(value + dir * 0.5, 0.5, F.program.MAX_KG); }
  function reps(value, dir, timed) { return U.clamp(value + dir * (timed ? 5 : 1), 1, timed ? 300 : 50); }

  function show() {
    var buttons = [{ label: 'Save changes', cls: 'primary', run: function () { handlers.save(draft); } }];
    if (handlers.remove) { buttons.push({ label: 'Delete this set', cls: 'danger', run: handlers.remove }); }
    buttons.push({ label: 'Cancel' });
    F.ui.sheet('Edit set ' + (index + 1), '<p class="muted">' + U.esc(x.name) + '</p><div class="steppers">' +
      (draft.weight === null ? '' : F.ui.stepper('Weight', draft.weight, 'editWeight', 'kg')) +
      F.ui.stepper(x.timed ? 'Seconds' : 'Reps', draft.reps, 'editReps', '') + '</div>', buttons);
  }

  F.setEditor = {
    weight: weight,
    reps: reps,
    // handlers: { save(set), remove() }. Leave out remove to hide the delete button.
    open: function (exercise, i, given) {
      x = exercise;
      index = i;
      handlers = given;
      draft = Object.assign({}, exercise.done[i]);
      show();
    },
    bump: function (field, dir) {
      if (field === 'weight') { draft.weight = weight(draft.weight, dir); } else { draft.reps = reps(draft.reps, dir, x.timed); }
      show();
      // The sheet was redrawn, so put focus back on the button that was pressed.
      document.querySelector('#sheet [data-act="' + (field === 'weight' ? 'editWeight' : 'editReps') + '"][data-arg="' + dir + '"]').focus();
    }
  };
})(window.Forge);
