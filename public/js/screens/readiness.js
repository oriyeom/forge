// Short check before each workout: train as planned, go lighter, or rest.
(function (F) {
  var QUESTIONS = [
    ['energy', 'Energy', ['Low', 'Okay', 'High']],
    ['soreness', 'Muscle soreness', ['Strong', 'Some', 'None']],
    ['sleep', 'Sleep last night', ['Poor', 'Okay', 'Good']],
    ['body', 'Ready to train?', ['Not really', 'Mostly', 'Yes']]
  ];
  var answers = {}, unwell = false;

  // Each answer scores 0 to 2. Any warning sign means rest, whatever the score.
  function verdict() {
    if (unwell) { return 'stop'; }
    var keys = Object.keys(answers);
    if (keys.length < QUESTIONS.length) { return null; }
    var score = keys.reduce(function (sum, k) { return sum + answers[k]; }, 0);
    if (score <= 2) { return 'rest'; }
    return score <= 5 || answers.body === 0 ? 'light' : 'full';
  }

  var ADVICE = {
    stop: ['Rest today', 'Do not train through sharp pain, chest pain, dizziness or illness. Get medical advice if it continues or worries you. If you have chest pain or trouble breathing now, get emergency help.'],
    rest: ['Better to postpone', 'Your body is asking for recovery. Take a gentle walk, eat well and sleep early. Train on your next free day.'],
    light: ['Go lighter today', 'Lighter weights and fewer sets. This keeps the habit without digging into your recovery.'],
    full: ['Ready to go', 'Train as planned. Stop if anything feels wrong.']
  };

  function buttons(v) {
    var planned = 'Train as planned', light = 'Do the lighter workout';
    if (v === 'stop') { return F.ui.button('Back to Home', 'rest', 'primary big'); }
    if (v === 'rest') { return F.ui.button('Rest today', 'rest', 'primary big') + F.ui.button(light, 'go', 'ghost', 'light'); }
    if (v === 'light') { return F.ui.button(light, 'go', 'primary big', 'light') + F.ui.button(planned, 'go', 'ghost', 'full'); }
    return F.ui.button(planned, 'go', 'primary big', 'full', v ? '' : 'disabled');
  }

  function result() {
    var v = verdict();
    return '<div role="status">' + (v ? '<section class="card verdict ' + v + '"><h2>' + ADVICE[v][0] + '</h2><p>' + ADVICE[v][1] + '</p></section>' : '') + '</div>' +
      '<div class="dock">' + buttons(v) + '</div>';
  }

  F.screens.readiness = {
    enter: function () { answers = {}; unwell = false; },
    render: function () {
      return '<div class="flow"><div class="flow-top"><button type="button" class="icon-btn" data-act="leave" aria-label="Back">' + F.ui.icon('prev') + '</button></div>' +
        '<h1>How are you today?</h1>' + QUESTIONS.map(function (q) {
          return '<fieldset class="scale"><legend>' + q[1] + '</legend><div class="three">' + q[2].map(function (word, i) {
            return '<label class="choice"><input type="radio" name="' + q[0] + '" value="' + i + '"' + (answers[q[0]] === i ? ' checked' : '') + '><span><b>' + word + '</b></span></label>';
          }).join('') + '</div></fieldset>';
        }).join('') + '<label class="choice check"><input type="checkbox" name="unwell"' + (unwell ? ' checked' : '') + '><span><b>I have a warning sign</b><small>Sharp pain, chest pain, dizziness, or feeling ill</small></span></label>' +
        '<div id="verdict" class="verdict-area">' + result() + '</div></div>';
    },
    input: function (el) {
      if (el.name === 'unwell') { unwell = el.checked; } else { answers[el.name] = Number(el.value); }
      document.getElementById('verdict').innerHTML = result();
      // On short screens the advice would sit behind the buttons, so bring it into view.
      if (verdict()) { window.scrollTo(0, document.documentElement.scrollHeight); }
    },
    actions: {
      leave: function () { history.back(); },
      rest: function () { F.app.go('home', null, true); },
      go: function (mode, params) {
        F.app.go('checklist', { key: params.key, readiness: Object.assign({ light: mode === 'light' }, answers) }, true);
      }
    }
  };
})(window.Forge);
