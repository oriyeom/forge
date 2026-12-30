// Shared namespace and small helpers. Every other file adds to window.Forge.
window.Forge = { screens: {}, exercises: {}, poses: {} };

(function (F) {
  var DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  F.util = {
    DAY_NAMES: DAY_NAMES,
    WEEK_ORDER: [1, 2, 3, 4, 5, 6, 0],

    esc: function (value) {
      return String(value === null || value === undefined ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    // 75 becomes "1:15". Rounds up so a countdown only shows 0:00 when it is over.
    clock: function (seconds) {
      var s = Math.max(0, Math.ceil(seconds));
      var h = Math.floor(s / 3600);
      var m = Math.floor((s % 3600) / 60);
      var tail = String(s % 60).padStart(2, '0');
      return h ? h + ':' + String(m).padStart(2, '0') + ':' + tail : m + ':' + tail;
    },

    minutes: function (seconds) {
      if (seconds < 60) { return 'Under 1 min'; }
      var m = Math.round(seconds / 60);
      return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
    },

    kg: function (value) { return Number(value).toFixed(1).replace('.0', '') + '\u00a0kg'; },

    plural: function (n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); },

    clamp: function (n, low, high) { return Math.min(high, Math.max(low, n)); },

    // Hands a text file to the user as a download.
    saveFile: function (name, type, text) {
      var url = URL.createObjectURL(new Blob([text], { type: type }));
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    },

    // Local midnight on the Monday of the week containing the given time.
    weekStart: function (time) {
      var d = new Date(time);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
      return d.getTime();
    },

    addDays: function (time, days) {
      var d = new Date(time);
      d.setDate(d.getDate() + days);
      return d.getTime();
    },

    shortDate: function (time) {
      return new Date(time).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    }
  };
})(window.Forge);
