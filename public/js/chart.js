// Small single-series charts. Every point is a button: hover, focus or tap shows its value.
(function (F) {
  var esc = F.util.esc;

  function niceMax(value) {
    var scale = Math.pow(10, Math.floor(Math.log10(Math.max(value, 1))));
    var step = [1, 2, 4, 6, 8, 10].find(function (s) { return s * scale >= value; });
    return Math.max(2, step * scale);
  }

  function plot(kind, title, items, note) {
    var max = niceMax(Math.max.apply(null, items.map(function (i) { return i.value; })));
    var last = items.length - 1;
    var line = kind === 'line' && last > 0 ? '<svg viewBox="0 0 ' + items.length + ' 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="' +
      items.map(function (item, i) { return (i + 0.5) + ',' + (100 - item.value / max * 100); }).join(' ') + '"/></svg>' : '';
    return '<figure class="chart ' + kind + '"><figcaption><b>' + esc(title) + '</b><output>' + esc(items[last].tip) + '</output></figcaption>' +
      '<div class="plot"><div class="y-axis" aria-hidden="true">' + [max, max / 2, 0].map(function (v) { return '<span>' + v.toLocaleString() + '</span>'; }).join('') + '</div>' +
      '<div class="plot-area">' + line + items.map(function (item, i) {
        return '<button type="button" data-tip="' + esc(item.tip) + '" aria-label="' + esc(item.tip) + '"' + (i === last ? ' class="on"' : '') + '><i style="--v:' + (item.value / max * 100).toFixed(2) + '%"></i></button>';
      }).join('') + '</div></div><div class="x-axis" aria-hidden="true"><span>' + esc(items[0].label) + '</span>' + (last ? '<span>' + esc(items[last].label) + '</span>' : '') + '</div>' +
      (note ? '<p class="muted small">' + esc(note) + '</p>' : '') + '</figure>';
  }

  function pick(event) {
    var el = event.target.closest && event.target.closest('.chart [data-tip]');
    if (!el) { return; }
    var chart = el.closest('.chart');
    chart.querySelector('.on').classList.remove('on');
    el.classList.add('on');
    chart.querySelector('output').textContent = el.getAttribute('data-tip');
  }
  ['pointerover', 'focusin', 'click'].forEach(function (name) { document.addEventListener(name, pick); });

  F.chart = {
    columns: function (title, items, note) { return plot('columns', title, items, note); },
    line: function (title, items, note) { return plot('line', title, items, note); }
  };
})(window.Forge);
