// Optional log of today's food. It starts empty each day and is never required.
(function (F) {
  var U = F.util;

  function today() { return new Date().toDateString(); }
  function items() { return F.store.food && F.store.food.date === today() ? F.store.food.items : []; }
  function sum(key) { return items().reduce(function (total, i) { return total + i[key]; }, 0); }

  function save(list) {
    F.store.saveFood({ date: today(), items: list });
    F.app.refresh();
  }

  F.foodLog = {
    card: function () {
      var on = F.store.settings.foodLog, target = F.nutrition.protein(F.store.profile);
      var html = '<section class="card">' + F.ui.toggle('foodLog', 'Track today\u2019s food', 'Optional. Most people do well without it.');
      if (!on) { return html + '</section>'; }
      return html + '<p class="facts"><span><b>' + sum('protein') + ' g</b> protein' + (target ? ' of ' + target[0] + '\u2013' + target[1] : '') + '</span><span><b>' + sum('kcal').toLocaleString() + '</b> kcal</span></p>' +
        '<div class="chips">' + F.nutrition.foods.map(function (f, i) { return F.ui.button('+ ' + f.name, 'addFood', 'secondary', i); }).join('') + '</div>' +
        '<form class="food-form" data-submit="addCustom" novalidate><label>Other food<input name="food" maxlength="40" autocomplete="off"></label><label>Protein (g)<input name="protein" type="number" inputmode="numeric" min="0" max="300"></label><label>kcal<input name="kcal" type="number" inputmode="numeric" min="0" max="3000"></label><button class="btn secondary">Add</button></form>' +
        (items().length ? '<ul class="exercise-list">' + items().map(function (f, i) {
          return '<li class="row"><span>' + U.esc(f.name) + '<small class="muted"> ' + f.protein + ' g, ' + f.kcal + ' kcal</small></span>' + F.ui.button('Remove', 'removeFood', 'text', i, 'aria-label="Remove ' + U.esc(f.name) + '"') + '</li>';
        }).join('') + '</ul>' : '') + '<p class="muted small">Amounts are estimates for one typical portion. The log clears each day.</p></section>';
    },
    actions: {
      addFood: function (i) {
        var f = F.nutrition.foods[Number(i)];
        save(items().concat([{ name: f.name, protein: f.protein, kcal: f.kcal }]));
      },
      removeFood: function (i) { save(items().filter(function (f, at) { return at !== Number(i); })); },
      addCustom: function () {
        var form = document.querySelector('.food-form'), name = form.elements.food.value.trim();
        var protein = Number(form.elements.protein.value), kcal = Number(form.elements.kcal.value);
        if (!name || !(protein >= 0 && protein <= 300) || !(kcal >= 0 && kcal <= 3000)) {
          F.ui.toast('Enter a name, up to 300 g of protein and up to 3,000 kcal.');
          return;
        }
        save(items().concat([{ name: name, protein: Math.round(protein), kcal: Math.round(kcal) }]));
      }
    }
  };
})(window.Forge);
