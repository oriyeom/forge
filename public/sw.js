// Offline support. The whole app is stored on the device and opened from there.
// Each visit also checks the site: if any file changed, a complete new copy is stored
// and used from the next launch, so old and new files are never mixed.
// When you add or remove a file in the app, update this list.
var FILES = [
  './',
  'manifest.webmanifest',
  'css/base.css',
  'css/components.css',
  'css/guides.css',
  'css/progress.css',
  'css/workout.css',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'js/achievements.js',
  'js/app.js',
  'js/backup.js',
  'js/chart.js',
  'js/coach.js',
  'js/data/exercises-lower.js',
  'js/data/exercises-upper.js',
  'js/data/library.js',
  'js/data/nutrition.js',
  'js/data/poses.js',
  'js/data/routines.js',
  'js/data/techniques.js',
  'js/db.js',
  'js/exercise-sheet.js',
  'js/feedback.js',
  'js/figure.js',
  'js/food-log.js',
  'js/install.js',
  'js/phases.js',
  'js/program.js',
  'js/records.js',
  'js/reminders.js',
  'js/screens/checklist.js',
  'js/screens/exercise.js',
  'js/screens/guided.js',
  'js/screens/history.js',
  'js/screens/home.js',
  'js/screens/library.js',
  'js/screens/nutrition.js',
  'js/screens/onboarding.js',
  'js/screens/plan.js',
  'js/screens/profile-form.js',
  'js/screens/profile.js',
  'js/screens/progress.js',
  'js/screens/readiness.js',
  'js/screens/report.js',
  'js/screens/rest.js',
  'js/screens/summary.js',
  'js/screens/workout.js',
  'js/session.js',
  'js/set-editor.js',
  'js/store.js',
  'js/theme.js',
  'js/ui.js',
  'js/util.js'
];
var PREFIX = 'forge-', DONE = 'complete-marker', BATCH = 4;
var live = null;

function names() {
  return caches.keys().then(function (keys) {
    return keys.filter(function (k) { return k.indexOf(PREFIX) === 0; }).sort().reverse();
  });
}

// The newest copy that finished downloading.
function findLive() {
  return names().then(function (list) {
    return list.reduce(function (search, name) {
      return search.then(function (found) {
        if (found) { return found; }
        return caches.open(name).then(function (cache) {
          return cache.match(DONE).then(function (done) { return done ? cache : null; });
        });
      });
    }, Promise.resolve(null));
  });
}

function fetchFile(file) {
  return fetch(new Request(file, { cache: 'no-cache' })).then(function (response) {
    if (!response.ok) { throw new Error(file + ' returned ' + response.status); }
    return response;
  });
}

// Fetches every file, a few at a time so a phone or slow connection is not flooded.
function download() {
  var responses = [];
  function batch(from) {
    if (from >= FILES.length) { return Promise.resolve(responses); }
    return Promise.all(FILES.slice(from, from + BATCH).map(fetchFile)).then(function (got) {
      responses = responses.concat(got);
      return batch(from + BATCH);
    });
  }
  return batch(0);
}

function store(responses) {
  return caches.open(PREFIX + Date.now()).then(function (cache) {
    return Promise.all(responses.map(function (response, i) { return cache.put(FILES[i], response); })).then(function () {
      return cache.put(DONE, new Response('ok'));
    });
  });
}

// Deletes all but the newest copy. Resolves to true if there was an older one.
function tidy() {
  live = null;
  return names().then(function (list) {
    return Promise.all(list.slice(1).map(function (name) { return caches.delete(name); })).then(function () { return list.length > 1; });
  });
}

function announce() {
  return self.clients.matchAll({ includeUncontrolled: true }).then(function (pages) {
    pages.forEach(function (page) { page.postMessage('update-ready'); });
  });
}

function check() {
  return Promise.all([findLive(), download()]).then(function (r) {
    var cache = r[0], fresh = r[1];
    return Promise.all(fresh.map(function (response, i) {
      return Promise.all([response.clone().text(), cache.match(FILES[i]).then(function (old) { return old ? old.text() : null; })]);
    })).then(function (pairs) {
      if (pairs.every(function (p) { return p[0] === p[1]; })) { return null; }
      return store(fresh).then(tidy).then(announce);
    });
  }).catch(function () { /* Offline or a failed download: keep the current copy. */ });
}

self.addEventListener('install', function (event) {
  event.waitUntil(download().then(store).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(tidy().then(function (replaced) {
    return self.clients.claim().then(function () { return replaced ? announce() : null; });
  }));
});

self.addEventListener('message', function (event) {
  if (event.data === 'check') { event.waitUntil(check()); }
});

self.addEventListener('fetch', function (event) {
  var request = event.request, scope = self.registration.scope;
  var path = request.url.split(/[?#]/)[0];
  if (request.method !== 'GET' || path.indexOf(scope) !== 0) { return; }
  var key = path === scope + 'index.html' ? scope : path;
  live = live || findLive();
  event.respondWith(live.then(function (cache) {
    return cache ? cache.match(key) : null;
  }).then(function (hit) { return hit || fetch(request); }));
});
