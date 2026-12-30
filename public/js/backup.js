// Export all data to a JSON file, and restore it after checking the file is sound.
(function (F) {
  function isNumber(n) { return typeof n === 'number' && isFinite(n); }

  function validSet(d) {
    return Boolean(d) && isNumber(d.reps) && (d.weight === null || isNumber(d.weight));
  }

  function validWorkout(w) {
    return Boolean(w) && typeof w.id === 'string' && typeof w.dayName === 'string' && isNumber(w.startedAt) && isNumber(w.seconds) &&
      Array.isArray(w.exercises) && w.exercises.every(function (x) {
        return Boolean(x) && typeof x.id === 'string' && typeof x.name === 'string' && isNumber(x.sets) &&
          Array.isArray(x.reps) && x.reps.length === 2 && x.reps.every(isNumber) && (x.tech === undefined || isNumber(x.tech)) &&
          Array.isArray(x.done) && x.done.every(validSet);
      });
  }

  function parse(text) {
    var data;
    try { data = JSON.parse(text); } catch (error) { throw new Error('That file is not a FORGE backup.'); }
    if (!data || data.app !== 'forge' || data.version !== 1) { throw new Error('That file is not a FORGE backup.'); }
    if (!F.profileForm.valid(data.profile) || !Array.isArray(data.workouts) || !data.workouts.every(validWorkout)) {
      throw new Error('That backup is damaged, so nothing was changed.');
    }
    if (!isNumber(data.profile.cycleStart)) { delete data.profile.cycleStart; }
    return data;
  }

  F.backup = {
    parse: parse,
    make: function () {
      return { app: 'forge', version: 1, exportedAt: new Date().toISOString(),
        profile: F.store.profile, settings: F.store.settings, workouts: F.store.workouts };
    },
    download: function () {
      var d = new Date();
      var name = 'forge-backup-' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.json';
      F.util.saveFile(name, 'application/json', JSON.stringify(F.backup.make(), null, 2));
    },
    restore: function (data) {
      return F.db.replaceAll(data.profile, F.store.cleanSettings(data.settings), data.workouts).then(F.store.load);
    }
  };
})(window.Forge);
