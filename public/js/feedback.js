// Sound, vibration and keeping the screen awake. All optional; all fail quietly
// because support differs between phones and none is needed to train.
(function (F) {
  var audio = null, lock = null, wanted = false;

  function unlock() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!audio && Ctx) { audio = new Ctx(); }
    if (audio && audio.state === 'suspended') { audio.resume().catch(function () {}); }
  }

  function beep(frequency, delay, length) {
    var osc = audio.createOscillator(), gain = audio.createGain(), at = audio.currentTime + delay;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.3, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + length);
  }

  function requestLock() {
    if (!wanted || lock || !navigator.wakeLock || document.hidden) { return; }
    navigator.wakeLock.request('screen').then(function (l) {
      lock = l;
      l.addEventListener('release', function () { lock = null; });
      if (!wanted) { l.release(); }
    }).catch(function () {});
  }

  document.addEventListener('pointerdown', unlock);
  document.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', requestLock);

  F.feedback = {
    timerDone: function () {
      var set = F.store.settings;
      if (set.sound && audio && audio.state === 'running') { beep(660, 0, 0.18); beep(990, 0.2, 0.35); }
      if (set.vibrate && navigator.vibrate) { navigator.vibrate([200, 100, 200]); }
    },
    keepAwake: function (on) {
      wanted = on;
      if (on) { requestLock(); } else if (lock) { lock.release(); }
    }
  };
})(window.Forge);
