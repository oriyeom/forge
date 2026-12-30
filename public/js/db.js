// Thin IndexedDB wrapper. "kv" holds single records, "workouts" one row per session.
(function (F) {
  var opening = null;

  function open() {
    if (opening) { return opening; }
    opening = new Promise(function (resolve, reject) {
      var request = indexedDB.open('forge', 1);
      request.onupgradeneeded = function () {
        request.result.createObjectStore('kv');
        request.result.createObjectStore('workouts', { keyPath: 'id' });
      };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
    return opening;
  }

  // Runs work(tx) in one transaction. Resolves once the data is committed.
  function run(mode, work) {
    return open().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(['kv', 'workouts'], mode);
        var request = work(tx);
        tx.oncomplete = function () { resolve(request ? request.result : undefined); };
        tx.onerror = function () { reject(tx.error); };
        tx.onabort = function () { reject(tx.error); };
      });
    });
  }

  F.db = {
    get: function (key) {
      return run('readonly', function (tx) { return tx.objectStore('kv').get(key); });
    },
    set: function (key, value) {
      return run('readwrite', function (tx) { tx.objectStore('kv').put(value, key); });
    },
    remove: function (key) {
      return run('readwrite', function (tx) { tx.objectStore('kv').delete(key); });
    },
    allWorkouts: function () {
      return run('readonly', function (tx) { return tx.objectStore('workouts').getAll(); });
    },
    putWorkout: function (record) {
      return run('readwrite', function (tx) { tx.objectStore('workouts').put(record); });
    },
    removeWorkout: function (id) {
      return run('readwrite', function (tx) { tx.objectStore('workouts').delete(id); });
    },
    // Saves the finished workout and clears the active one together, so neither can be lost.
    finishWorkout: function (record) {
      return run('readwrite', function (tx) {
        tx.objectStore('workouts').put(record);
        tx.objectStore('kv').delete('session');
      });
    },
    replaceAll: function (profile, settings, workouts) {
      return run('readwrite', function (tx) {
        tx.objectStore('kv').put(profile, 'profile');
        tx.objectStore('kv').put(settings, 'settings');
        tx.objectStore('workouts').clear();
        workouts.forEach(function (w) { tx.objectStore('workouts').put(w); });
      });
    }
  };
})(window.Forge);
