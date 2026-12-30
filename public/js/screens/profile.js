// Profile, achievements, preferences, reminders and backup.
(function (F) {
  var draft = null, error = '';

  F.screens.profile = {
    nav: 'profile',
    enter: function () {
      draft = Object.assign({}, F.profileForm.blank(), F.store.profile);
      draft.days = draft.days.slice();
      draft.limits = draft.limits.slice();
      error = '';
    },
    render: function () {
      return F.ui.header('Profile') + F.achievements.card() +
        '<section class="card"><h2>During workouts</h2>' + F.ui.toggle('sound', 'Sound', 'Beep when a timer ends') +
        F.ui.toggle('vibrate', 'Vibration', 'Buzz when a timer ends, on phones that support it') + F.ui.toggle('awake', 'Keep screen on', 'While a workout is running') + '</section>' +
        '<section class="card"><h2>Appearance</h2>' + F.ui.select('theme', 'Theme', [['dark', 'Dark'], ['light', 'Light'], ['device', 'Match my device']]) + '</section>' +
        F.reminders.card() + F.install.card() +
        '<section class="card"><h2>Backup</h2><p class="muted">Your data is stored only in this browser. Export a copy now and then, especially before clearing browser data or changing phones.</p>' +
        '<div class="two">' + F.ui.button('Export', 'exportData', 'secondary') +
        '<label class="btn secondary">Restore<input type="file" accept=".json,application/json" data-file="restore" class="hidden-input"></label></div></section>' +
        '<form class="card profile-form" data-submit="save" novalidate><h2>Your details</h2><p class="muted">Changes apply from your next workout.</p>' +
        F.profileForm.steps.map(function (s) { return '<fieldset><legend>' + s.title + '</legend>' + s.fields(draft) + '</fieldset>'; }).join('') +
        '<p class="error" role="alert">' + error + '</p><button class="btn primary big">Save details</button></form>';
    },
    input: function (el) { F.profileForm.read(draft, el); },
    actions: {
      exportData: function () {
        F.backup.download();
        F.ui.toast('Backup file created.');
      },
      makeReminders: function () {
        F.reminders.download();
        F.ui.toast('Calendar file created. Open it to add your reminders.');
      },
      installApp: function () { F.install.ask(); },
      save: function () {
        error = F.profileForm.firstError(draft);
        if (error) { F.app.refresh(); return; }
        F.store.saveProfile(draft).then(function (ok) {
          if (!ok) { return; }
          F.app.go('profile', null, true);
          F.ui.toast('Details saved. Your program is updated.');
        });
      }
    }
  };
})(window.Forge);
