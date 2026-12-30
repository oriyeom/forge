// Starts the app, switches screens, and passes taps to the current screen.
(function (F) {
  var LIVE_SCREENS = ['guided', 'workout', 'rest'];
  var TABS = [['home', 'Home'], ['plan', 'Workout'], ['progress', 'Progress'], ['profile', 'Profile']];
  // name stays empty until saved data has loaded, so nothing is drawn too early.
  var name = '', params = null, lastSave = 0;
  var root = document.getElementById('app'), nav = document.getElementById('nav');

  function screen() { return F.screens[name]; }

  function render(top) {
    var held = document.activeElement, spot = null;
    if (!top && held && root.contains(held) && held.getAttribute('data-act')) {
      spot = '[data-act="' + held.getAttribute('data-act') + '"]' + (held.hasAttribute('data-arg') ? '[data-arg="' + held.getAttribute('data-arg') + '"]' : '');
    }
    root.innerHTML = screen().render(params);
    nav.hidden = !screen().nav;
    nav.innerHTML = TABS.map(function (t) {
      return '<button type="button" data-act="tab" data-arg="' + t[0] + '"' + (screen().nav === t[0] ? ' aria-current="page"' : '') + '>' + F.ui.icon(t[0]) + t[1] + '</button>';
    }).join('');
    var session = F.store.session;
    F.feedback.keepAwake(Boolean(screen().live && session && session.runningSince !== null && F.store.settings.awake));
    var overlay = root.querySelector('.overlay');
    if (overlay) {
      root.firstElementChild.inert = true;
      overlay.querySelector('button').focus();
    } else if (top) {
      window.scrollTo(0, 0);
      root.focus({ preventScroll: true });
    } else if (spot && root.querySelector(spot)) {
      root.querySelector(spot).focus({ preventScroll: true });
    }
  }

  function show(next, nextParams) {
    name = next;
    params = nextParams || null;
    if (screen().enter) { screen().enter(params); }
    render(true);
  }

  function go(next, nextParams, replace) {
    history[replace ? 'replaceState' : 'pushState']({ name: next, params: nextParams || null }, '');
    show(next, nextParams);
  }

  function sessionScreen() {
    var s = F.store.session;
    return s.stage !== 'workout' ? 'guided' : s.rest ? 'rest' : 'workout';
  }

  function finishSession() {
    return F.store.finishSession().then(function (record) {
      if (record) { go('summary', { id: record.id, fresh: true }, true); }
    });
  }

  function discard() {
    F.ui.sheet('Discard this workout?', '<p>The sets you logged in it will be deleted. This cannot be undone.</p>', [
      { label: 'Keep workout', cls: 'primary' },
      { label: 'Discard workout', cls: 'danger', run: function () {
        F.store.discardSession().then(function (ok) { if (ok) { go('home', null, true); } });
      } }]);
  }

  function endSession() {
    var sets = F.session.totals(F.store.session.exercises).sets, buttons = [{ label: 'Keep going', cls: 'primary' }];
    if (sets) { buttons.push({ label: 'Save and finish', cls: 'secondary', run: finishSession }); }
    buttons.push({ label: 'Discard workout', cls: 'danger', run: discard });
    F.ui.sheet('End workout?', '<p>' + (sets ? 'You have logged ' + F.util.plural(sets, 'set') + '.' : 'You have not logged any sets, so there is nothing to save.') + '</p>', buttons);
  }

  var shared = {
    tab: function (arg) { go(arg); },
    sheet: function (arg) { F.ui.runSheet(Number(arg)); },
    howTo: function (arg) { F.sheets.exercise(arg); },
    prepare: function (arg) { go('readiness', { key: arg }); },
    openLibrary: function () { go('library'); },
    openNutrition: function () { go('nutrition'); },
    reloadApp: function () { location.reload(); },
    openWorkout: function (arg) { go('summary', { id: arg }); },
    back: function () { if (name === 'onboarding') { screen().actions.back(); } else { history.back(); } },
    editWeight: function (arg) { F.setEditor.bump('weight', Number(arg)); },
    editReps: function (arg) { F.setEditor.bump('reps', Number(arg)); },
    endSession: endSession,
    resumeSession: function () {
      F.session.resume(F.store.session);
      F.store.saveSession();
      go(sessionScreen());
    },
    unpause: function () { F.app.togglePause(); }
  };

  function act(el) {
    var key = el.getAttribute('data-act'), fn = shared[key] || screen().actions[key];
    fn(el.hasAttribute('data-arg') ? el.getAttribute('data-arg') : undefined, params);
  }

  function restoreFile(input) {
    var file = input.files[0];
    input.value = '';
    if (!file) { return; }
    file.text().then(function (text) {
      var data = F.backup.parse(text);
      F.ui.sheet('Restore this backup?', '<p>It has ' + F.util.plural(data.workouts.length, 'finished workout') +
        '. It will replace the profile, settings and finished workouts in this browser.</p>', [
        { label: 'Restore backup', cls: 'primary', run: function () {
          F.backup.restore(data).then(function () {
            go('home', null, true);
            F.ui.toast('Backup restored.');
          }).catch(function (error) {
            console.error(error);
            F.ui.toast('The backup could not be restored.');
          });
        } }, { label: 'Cancel' }]);
    }).catch(function (error) { F.ui.toast(error.message); });
  }

  function listen() {
    document.addEventListener('click', function (event) {
      var el = event.target.closest('[data-act]');
      if (el && !el.disabled) { act(el); }
    });
    root.addEventListener('submit', function (event) {
      event.preventDefault();
      screen().actions[event.target.getAttribute('data-submit')]();
    });
    root.addEventListener('input', function (event) {
      var el = event.target;
      if (el.hasAttribute('data-setting')) {
        F.store.setSetting(el.name, el.type === 'checkbox' ? el.checked : el.name === 'remindLead' ? Number(el.value) : el.value);
        if (el.name === 'foodLog') { render(); }
      } else if (el.name && screen().input) { screen().input(el); }
    });
    root.addEventListener('change', function (event) {
      if (event.target.getAttribute('data-file')) { restoreFile(event.target); }
    });
    // The phone's back button leaves a live workout paused, ready to resume from Home.
    window.addEventListener('popstate', function (event) {
      var target = event.state || { name: 'home' };
      F.ui.closeSheet();
      if (!F.store.profile) { show('onboarding'); return; }
      if (F.store.session) {
        F.session.pause(F.store.session);
        F.store.saveSession();
      }
      if (LIVE_SCREENS.indexOf(target.name) !== -1 || target.name === 'checklist' || target.name === 'readiness') { target = { name: 'home' }; }
      show(target.name, target.params);
    });
    document.addEventListener('visibilitychange', function () {
      if (F.store.session && F.store.session.runningSince !== null) { F.store.saveSession(); }
    });
  }

  function tick() {
    var s = F.store.session;
    if (!screen().live || !s) { return; }
    if (s.runningSince !== null && Date.now() - lastSave > 5000) {
      lastSave = Date.now();
      F.store.saveSession();
    }
    screen().tick();
  }

  F.app = {
    go: go,
    refresh: render,
    current: function () { return name; },
    finishSession: finishSession,
    togglePause: function () {
      var s = F.store.session;
      if (s.runningSince === null) { F.session.resume(s); } else { F.session.pause(s); }
      F.store.saveSession();
      render();
    },
    pausedOverlay: function () {
      if (F.store.session.runningSince !== null) { return ''; }
      return '<div class="overlay" role="dialog" aria-modal="true" aria-label="Workout paused"><h2>Paused</h2><p class="muted">Your sets are saved.</p>' +
        F.ui.button(F.ui.icon('play') + 'Resume workout', 'unpause', 'primary big') + F.ui.button('End workout', 'endSession', 'ghost') + '</div>';
    }
  };

  function fail(title, text) {
    return function (error) {
      console.error(error);
      root.innerHTML = '<div class="flow"><header class="top"><h1>' + title + '</h1></header><p>' + text + '</p>' +
        '<button type="button" class="btn primary big" onclick="location.reload()">Reload</button></div>';
    };
  }

  function start() {
    listen();
    go(F.store.profile ? 'home' : 'onboarding', null, true);
    F.figure.begin();
    window.setInterval(tick, 200);
    F.install.begin();
  }

  F.store.load().then(function () {
    try { start(); } catch (error) {
      fail('FORGE did not load fully', 'Part of the app is missing, usually because the connection dropped. Your data is safe. Reload to try again.')(error);
    }
  }, fail('FORGE could not open its storage', 'Your browser blocked the on-device database. Turn off private browsing, or try another browser, then reload.'));
})(window.Forge);
