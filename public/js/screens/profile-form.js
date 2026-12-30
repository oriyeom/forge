// The profile questions. Onboarding shows them one at a time; Profile shows them all.
(function (F) {
  var esc = F.util.esc;

  function choices(name, type, options, picked) {
    return '<div class="choices ' + (name === 'days' ? 'days' : '') + '">' + options.map(function (o) {
      var on = Array.isArray(picked) ? picked.indexOf(o[0]) !== -1 : picked === o[0];
      return '<label class="choice"><input type="' + type + '" name="' + name + '" value="' + o[0] + '"' + (on ? ' checked' : '') + '>' +
        '<span><b>' + o[1] + '</b>' + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</span></label>';
    }).join('') + '</div>';
  }

  function numberField(name, label, unit, value, attrs) {
    return '<label class="field"><span>' + label + '</span><span class="input-unit"><input type="number" name="' + name + '" value="' +
      esc(value) + '" ' + attrs + '><em>' + unit + '</em></span></label>';
  }

  function inRange(n, low, high) { return typeof n === 'number' && n >= low && n <= high; }

  function optional(n, low, high) { return n === null || inRange(n, low, high); }

  var steps = [
    { title: 'What is your main goal?', fields: function (p) {
      return choices('goal', 'radio', [['muscle', 'Build muscle'], ['fatloss', 'Lose body fat'], ['strength', 'Improve overall strength'],
        ['fitness', 'Improve general fitness'], ['physique', 'Build a better physique']], p.goal);
    }, error: function (p) { return p.goal ? '' : 'Choose a goal to continue.'; } },

    { title: 'How much training have you done?', fields: function (p) {
      return choices('experience', 'radio', [['new', 'New to strength training', 'Or returning after a long break'],
        ['some', 'Some experience', 'I know the basic lifts']], p.experience);
    }, error: function (p) { return p.experience ? '' : 'Choose the closest match to continue.'; } },

    { title: 'About you', fields: function (p) {
      return numberField('age', 'Age', 'years', p.age, 'inputmode="numeric" min="13" max="100"') +
        numberField('height', 'Height (optional)', 'cm', p.height, 'inputmode="decimal" min="100" max="250"') +
        numberField('bodyWeight', 'Body weight (optional)', 'kg', p.bodyWeight, 'inputmode="decimal" min="25" max="300" step="0.1"') +
        '<p class="muted small">Age sets your starting weights. If you are under 18, train with an adult around.</p>';
    }, error: function (p) {
      if (!inRange(p.age, 13, 100)) { return 'Enter an age from 13 to 100.'; }
      if (!optional(p.height, 100, 250)) { return 'Enter a height from 100 to 250 cm, or leave it empty.'; }
      if (!optional(p.bodyWeight, 25, 300)) { return 'Enter a weight from 25 to 300 kg, or leave it empty.'; }
      return '';
    } },

    { title: 'Which 3 days will you train?', fields: function (p) {
      return choices('days', 'checkbox', F.util.WEEK_ORDER.map(function (d) { return [d, F.util.DAY_NAMES[d].slice(0, 3)]; }), p.days) +
        '<p class="muted small">Leave a rest day between workouts if you can, so your muscles recover.</p>';
    }, error: function (p) { return p.days.length === 3 ? '' : 'Choose exactly 3 days. You have ' + p.days.length + '.'; } },

    { title: 'How long can you train?', fields: function (p) {
      return choices('minutes', 'radio', [[25, 'About 25 minutes', 'Key exercises only'], [30, 'About 30 minutes', 'A shorter version'],
        [45, 'About 45 minutes', 'The full program'], [60, 'Up to 60 minutes', 'The full program, no rush']], p.minutes) +
        '<p class="muted small">Includes warm-up and cooldown.</p>';
    }, error: function (p) { return p.minutes ? '' : 'Choose a duration to continue.'; } },

    { title: 'Any injuries or limitations?', fields: function (p) {
      return choices('limits', 'checkbox', [['shoulder', 'Shoulder'], ['back', 'Lower back'], ['knee', 'Knee'], ['wrist', 'Wrist']], p.limits) +
        '<label class="field column"><span>Anything else (optional)</span><textarea name="notes" rows="2" maxlength="300">' + esc(p.notes) + '</textarea></label>' +
        '<p class="muted small">The program swaps out exercises that load the areas you select. Notes are kept for you and do not change the program. ' +
        'If you have an injury or a health condition, ask a doctor or physiotherapist before you start.</p>';
    }, error: function () { return ''; } }
  ];

  F.profileForm = {
    steps: steps,
    blank: function () {
      return { goal: '', experience: '', age: null, height: null, bodyWeight: null, days: [1, 3, 5], minutes: 45, limits: [], notes: '' };
    },
    // Copies one changed input into the draft profile.
    read: function (p, input) {
      var name = input.name, value = input.value;
      if (name === 'days' || name === 'limits') {
        var item = name === 'days' ? Number(value) : value;
        p[name] = p[name].filter(function (v) { return v !== item; });
        if (input.checked) { p[name].push(item); }
      } else if (['age', 'height', 'bodyWeight', 'minutes'].indexOf(name) !== -1) {
        p[name] = value === '' ? null : Number(value);
      } else {
        p[name] = value;
      }
    },
    firstError: function (p) {
      return steps.reduce(function (found, step) { return found || step.error(p); }, '');
    },
    valid: function (p) {
      return Boolean(p) && Array.isArray(p.days) && Array.isArray(p.limits) &&
        p.days.every(function (d, i) { return F.util.WEEK_ORDER.indexOf(d) !== -1 && p.days.indexOf(d) === i; }) &&
        F.profileForm.firstError(p) === '';
    }
  };
})(window.Forge);
