// The app's data in memory, mirrored to IndexedDB on every change.
(function (F) {
  var DEFAULTS = { sound: true, vibrate: true, awake: true, foodLog: false, theme: 'dark', remindTime: '18:00', remindLead: 15 };

  // Fills gaps and drops anything unexpected, for older saves and restored backups.
  function cleanSettings(given) {
    var out = Object.assign({}, DEFAULTS), g = given || {};
    ['sound', 'vibrate', 'awake', 'foodLog'].forEach(function (k) { if (typeof g[k] === 'boolean') { out[k] = g[k]; } });
    if (['dark', 'light', 'device'].indexOf(g.theme) !== -1) { out.theme = g.theme; }
    if (/^([01]\d|2[0-3]):[0-5]\d$/.test(g.remindTime)) { out.remindTime = g.remindTime; }
    if ([0, 15, 30, 60].indexOf(g.remindLead) !== -1) { out.remindLead = g.remindLead; }
    return out;
  }

  function report(promise) {
    return promise.then(function () { return true; }, function (error) {
      console.error(error);
      F.ui.toast('Could not save. Check that your browser has free storage and is not in private mode.');
      return false;
    });
  }

  var store = {
    profile: null, settings: Object.assign({}, DEFAULTS), workouts: [], session: null, food: null,
    cleanSettings: cleanSettings,

    load: function () {
      return Promise.all([F.db.get('profile'), F.db.get('settings'), F.db.allWorkouts(), F.db.get('session'), F.db.get('food')]).then(function (r) {
        store.profile = r[0] || null;
        store.settings = cleanSettings(r[1]);
        window.setForgeTheme(store.settings.theme);
        store.food = r[4] || null;
        store.workouts = r[2].sort(function (a, b) { return b.startedAt - a.startedAt; });
        store.session = r[3] || null;
        if (store.session) { F.session.restore(store.session); }
      });
    },

    days: function (light) { return F.coach.plan(store.profile, store.workouts, Date.now(), light); },
    phase: function () { return F.phases.status(store.profile, store.workouts, Date.now()); },
    workout: function (id) { return store.workouts.find(function (w) { return w.id === id; }); },

    saveProfile: function (profile) {
      store.profile = profile;
      return report(F.db.set('profile', profile));
    },
    saveSettings: function () { return report(F.db.set('settings', store.settings)); },

    setSetting: function (name, value) {
      var change = {};
      change[name] = value;
      store.settings = cleanSettings(Object.assign({}, store.settings, change));
      if (name === 'theme') { window.setForgeTheme(store.settings.theme); }
      return store.saveSettings();
    },
    saveFood: function (food) {
      store.food = food;
      return report(F.db.set('food', food));
    },

    startSession: function (day, readiness) {
      store.session = F.session.create(day, readiness);
      return store.saveSession();
    },
    saveSession: function () {
      if (!store.session) { return Promise.resolve(true); }
      store.session.lastSeen = Date.now();
      return report(F.db.set('session', store.session));
    },
    discardSession: function () {
      store.session = null;
      return report(F.db.remove('session'));
    },
    finishSession: function () {
      var record = F.session.toRecord(store.session);
      return report(F.db.finishWorkout(record)).then(function (ok) {
        if (!ok) { return null; }
        store.session = null;
        store.workouts.unshift(record);
        return record;
      });
    },

    // Changing a finished workout. Records, charts and targets are recalculated from it.
    updateWorkout: function (record) {
      return report(F.db.putWorkout(record)).then(function (ok) {
        if (ok) { store.workouts = store.workouts.map(function (w) { return w.id === record.id ? record : w; }); }
        return ok;
      });
    },
    deleteWorkout: function (id) {
      return report(F.db.removeWorkout(id)).then(function (ok) {
        if (ok) { store.workouts = store.workouts.filter(function (w) { return w.id !== id; }); }
        return ok;
      });
    }
  };

  F.store = store;
})(window.Forge);
