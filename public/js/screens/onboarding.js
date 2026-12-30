// Welcome screen, then the profile questions one at a time.
(function (F) {
  var step = -1, draft = null, error = '';

  F.screens.onboarding = {
    render: function () {
      if (step < 0) {
        return '<section class="welcome"><p class="logo">FORGE</p><p class="tagline">Your home. Your strength.</p>' +
          F.figure.demo('gobletSquat', 'Goblet squat') +
          '<p>Three guided workouts a week, built around two adjustable dumbbells of up to 10 kg each.</p>' +
          F.ui.button('Set up my program', 'start', 'primary big') +
          '<label class="btn ghost">Restore a backup<input type="file" accept=".json,application/json" data-file="restore" class="hidden-input"></label></section>';
      }
      var s = F.profileForm.steps[step], total = F.profileForm.steps.length;
      return '<form class="flow" data-submit="next" novalidate><div class="flow-top"><button type="button" class="icon-btn" data-act="back" aria-label="Back">' + F.ui.icon('prev') + '</button>' +
        '<progress max="' + total + '" value="' + (step + 1) + '" aria-label="Setup progress"></progress><span class="muted">' + (step + 1) + '/' + total + '</span></div>' +
        '<h1>' + s.title + '</h1>' + s.fields(draft) +
        '<div class="dock"><p class="error" role="alert">' + error + '</p>' +
        '<button class="btn primary big">' + (step === total - 1 ? 'Create my program' : 'Continue') + '</button></div></form>';
    },
    input: function (el) { F.profileForm.read(draft, el); },
    actions: {
      start: function () {
        draft = draft || F.profileForm.blank();
        step = 0;
        F.app.refresh(true);
      },
      back: function () {
        error = '';
        step -= 1;
        F.app.refresh(true);
      },
      next: function () {
        error = F.profileForm.steps[step].error(draft);
        if (error) { F.app.refresh(); return; }
        if (step < F.profileForm.steps.length - 1) {
          step += 1;
          F.app.refresh(true);
          return;
        }
        F.store.saveProfile(draft).then(function (ok) {
          if (!ok) { return; }
          step = -1;
          draft = null;
          // Ask the browser not to clear this data when storage runs low.
          if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(function () {}); }
          F.app.go('home', null, true);
          F.ui.toast('Your program is ready.');
        });
      }
    }
  };
})(window.Forge);
