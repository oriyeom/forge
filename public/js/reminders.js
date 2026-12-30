// Workout reminders as a calendar (.ics) file. The phone's calendar does the alerting.
(function (F) {
  var LEADS = [[0, 'At the start'], [15, '15 minutes before'], [30, '30 minutes before'], [60, '1 hour before']];
  var CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  function two(n) { return String(n).padStart(2, '0'); }
  function stamp(d) { return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + 'T' + two(d.getHours()) + two(d.getMinutes()) + '00'; }

  // The next time this weekday and clock time comes round.
  function nextStart(weekday, time, now) {
    var parts = time.split(':').map(Number), d = new Date(now);
    d.setHours(parts[0], parts[1], 0, 0);
    d.setDate(d.getDate() + ((weekday - d.getDay() + 7) % 7));
    if (d.getTime() <= now) { d.setDate(d.getDate() + 7); }
    return d;
  }

  // Calendar text must escape these characters and keep lines under 75 bytes.
  function text(value) { return value.replace(/([\\;,])/g, '\\$1'); }
  function fold(line) { return line.replace(/(.{70})(?=.)/g, '$1\r\n '); }

  function build(days, time, lead, now) {
    var made = new Date(now).toISOString().replace(/[-:]|\.\d+/g, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FORGE//Workout reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    days.forEach(function (day) {
      var name = 'FORGE: ' + day.name;
      lines.push('BEGIN:VEVENT', 'UID:forge-' + day.key + '@forge.app', 'DTSTAMP:' + made, 'DTSTART:' + stamp(nextStart(day.weekday, time, now)),
        'DURATION:PT' + day.minutes + 'M', 'RRULE:FREQ=WEEKLY;BYDAY=' + CODES[day.weekday], 'SUMMARY:' + text(name), 'DESCRIPTION:' + text(day.focus + '. About ' + day.minutes + ' minutes.'),
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + text(name), 'TRIGGER:-PT' + lead + 'M', 'END:VALARM', 'END:VEVENT');
    });
    return lines.concat('END:VCALENDAR').map(fold).join('\r\n') + '\r\n';
  }

  F.reminders = {
    build: build,
    LEADS: LEADS,
    card: function () {
      var s = F.store.settings;
      return '<section class="card"><h2>Reminders</h2><p class="muted">Adds your 3 workout days to your phone\u2019s calendar, repeating every week.</p>' +
        '<label class="field"><span>Workout time</span><input type="time" name="remindTime" data-setting value="' + s.remindTime + '"></label>' +
        F.ui.select('remindLead', 'Remind me', LEADS) + F.ui.button('Create calendar file', 'makeReminders', 'secondary') +
        '<p class="muted small">Open the file to add it. If you change your days or time later, delete the old FORGE events first, then add a new file.</p></section>';
    },
    download: function () {
      var s = F.store.settings;
      F.util.saveFile('forge-workouts.ics', 'text/calendar', build(F.store.days(), s.remindTime, s.remindLead, Date.now()));
    }
  };
})(window.Forge);
