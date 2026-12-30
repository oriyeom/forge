// Small reusable pieces of interface: icons, steppers, toasts and pop-up sheets.
(function (F) {
  var esc = F.util.esc;
  var PATHS = {
    home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
    plan: 'M3 12h3m12 0h3M6 7v10m3-12v14m6-14v14m3-12v10M9 12h6',
    profile: 'M12 12a4 4 0 100-8 4 4 0 000 8zm-8 8c0-4 4-6 8-6s8 2 8 6',
    progress: 'M4 20h16M7 16v-5m5 5V6m5 10V9',
    pause: 'M8 5v14M16 5v14',
    play: 'M7 4l13 8-13 8z',
    prev: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    skip: 'M5 5l9 7-9 7zM19 5v14',
    check: 'M5 13l4 4L19 7',
    info: 'M12 11v6m0-10v.5M12 21a9 9 0 100-18 9 9 0 000 18z'
  };
  var sheetActions = [];

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PATHS[name] + '"/></svg>';
  }

  function button(label, act, cls, arg, attrs) {
    return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '"' +
      (arg === undefined ? '' : ' data-arg="' + esc(arg) + '"') + ' ' + (attrs || '') + '>' + label + '</button>';
  }

  function stepper(label, value, act, unit) {
    return '<div class="stepper" role="group" aria-label="' + label + '"><span class="stepper-label">' + label + '</span>' +
      '<button type="button" data-act="' + act + '" data-arg="-1" aria-label="Less ' + label.toLowerCase() + '">\u2212</button>' +
      '<output aria-live="polite">' + esc(value) + '<small>' + unit + '</small></output>' +
      '<button type="button" data-act="' + act + '" data-arg="1" aria-label="More ' + label.toLowerCase() + '">+</button></div>';
  }

  function toast(text) {
    var el = document.getElementById('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.classList.remove('show'); }, 3500);
  }

  function closeSheet() {
    var el = document.getElementById('sheet');
    if (el.open) { el.close(); }
  }

  // buttons: [{ label, cls, run }]. Every button closes the sheet first, then runs.
  function sheet(title, body, buttons) {
    var el = document.getElementById('sheet');
    sheetActions = buttons;
    el.innerHTML = '<div class="sheet-body"><h2 id="sheet-title">' + esc(title) + '</h2>' + body + '</div><div class="sheet-buttons">' +
      buttons.map(function (b, i) { return button(esc(b.label), 'sheet', b.cls || 'ghost', i); }).join('') + '</div>';
    el.setAttribute('aria-labelledby', 'sheet-title');
    if (!el.open) { el.showModal(); }
    el.scrollTop = 0;
  }

  // One line describing a planned exercise: sets, target, weight and any harder technique.
  function itemLine(x) {
    var step = F.technique(x.id, x.tech);
    return x.sets + ' sets \u00b7 ' + F.program.aim(x).toLowerCase() + ' \u00b7 ' +
      (x.weight === null ? 'body weight' : F.util.kg(x.weight) + (F.exercises[x.id].dumbbells === 2 ? ' each' : '')) + (step ? ' \u00b7 ' + step.name.toLowerCase() : '');
  }

  // Inputs marked data-setting are saved as preferences as soon as they change.
  function toggle(name, label, note) {
    return '<label class="switch"><span><b>' + label + '</b><small>' + note + '</small></span><input type="checkbox" role="switch" name="' + name + '" data-setting' +
      (F.store.settings[name] ? ' checked' : '') + '></label>';
  }

  function select(name, label, options) {
    return '<label class="field"><span>' + label + '</span><select name="' + name + '" data-setting>' + options.map(function (o) {
      return '<option value="' + o[0] + '"' + (F.store.settings[name] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('') + '</select></label>';
  }

  F.ui = {
    icon: icon, button: button, stepper: stepper, toast: toast, sheet: sheet, closeSheet: closeSheet, toggle: toggle, select: select, itemLine: itemLine,
    runSheet: function (index) {
      var run = sheetActions[index].run;
      closeSheet();
      if (run) { run(); }
    },
    backHeader: function (title, sub) {
      return '<header class="top"><button type="button" class="icon-btn" data-act="back" aria-label="Back">' + icon('prev') + '</button><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</header>';
    },
    header: function (title, sub) {
      return '<header class="top"><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</header>';
    }
  };
})(window.Forge);
