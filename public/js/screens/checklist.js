// The pre-workout checklist.
(function (F) {
  var ITEMS = [['Drink some water', ''], ['Prepare your workout area', ''], ['Check the dumbbell locks', 'Tighten both ends and give each a gentle shake.'],
    ['Wear comfortable clothing', ''], ['Make sure you have enough space', 'Arms out, you should touch nothing.'],
    ['Check how you feel', 'No sharp pain, dizziness or illness today.']];
  var ticked = [];

  function day(key, light) { return F.store.days(light).find(function (d) { return d.key === key; }); }
  function startLabel() { return ticked.length === ITEMS.length ? 'Start warm-up' : 'Start warm-up (' + ticked.length + ' of ' + ITEMS.length + ' checked)'; }

  F.screens.checklist = {
    enter: function () { ticked = []; },
    render: function (params) {
      return '<div class="flow"><div class="flow-top"><button type="button" class="icon-btn" data-act="leave" aria-label="Back">' + F.ui.icon('prev') + '</button><span class="muted">' +
        day(params.key).name + (params.readiness && params.readiness.light ? ', lighter' : '') + '</span></div><h1>Before you start</h1><div class="choices">' +
        ITEMS.map(function (item, i) {
          return '<label class="choice check"><input type="checkbox" name="item" value="' + i + '"' + (ticked.indexOf(i) !== -1 ? ' checked' : '') +
            '><span><b>' + item[0] + '</b>' + (item[1] ? '<small>' + item[1] + '</small>' : '') + '</span></label>';
        }).join('') + '</div><p class="warning">Do not train through sharp pain, chest pain, dizziness or unusual symptoms. Stop, rest, and get medical advice if they continue.</p>' +
        '<div class="dock">' + F.ui.button(startLabel(), 'begin', 'primary big') + '</div></div>';
    },
    input: function (el) {
      var i = Number(el.value);
      ticked = ticked.filter(function (t) { return t !== i; });
      if (el.checked) { ticked.push(i); }
      document.querySelector('[data-act="begin"]').textContent = startLabel();
    },
    actions: {
      leave: function () { history.back(); },
      begin: function (arg, params) {
        var light = Boolean(params.readiness && params.readiness.light);
        F.store.startSession(day(params.key, light), params.readiness);
        F.app.go('guided', null, true);
      }
    }
  };
})(window.Forge);
