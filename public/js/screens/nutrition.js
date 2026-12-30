// Nutrition, hydration and recovery guidance.
(function (F) {
  function bullets(items) { return '<ul class="bullets">' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>'; }
  function meals(items) { return '<ul class="log">' + items.map(function (m) { return '<li><b>' + m[0] + '</b><span>' + m[1] + '</span></li>'; }).join('') + '</ul>'; }

  function protein(p) {
    var range = F.nutrition.protein(p);
    if (p.age < 18) { return '<h2>Protein at every meal</h2><p>You are still growing, so eat regular, filling meals with a protein food in each. Do not diet to lose weight without a parent and a doctor or dietitian.</p>'; }
    if (!range) { return '<h2>Protein at every meal</h2><p>Aim for a palm-sized portion, three or four times a day. Add your body weight for a daily range in grams.</p>' + F.ui.button('Add my body weight', 'openProfile', 'secondary'); }
    return '<p class="eyebrow">Daily protein</p><h2>About ' + range[0] + ' to ' + range[1] + ' g</h2><p>Based on your weight of ' + F.util.kg(p.bodyWeight) + ' and your goal. Spread it over three or four meals. If you carry a lot of extra weight, the lower end is plenty.</p>';
  }

  F.screens.nutrition = {
    nav: 'home',
    render: function () {
      var p = F.store.profile, n = F.nutrition;
      return F.ui.backHeader('Food and recovery') + '<section class="card hero">' + protein(p) + '</section>' +
        '<section class="card"><h2>Protein in everyday food</h2><ul class="food">' + n.foods.map(function (f) {
          return '<li><span>' + f.name + '<small class="muted">' + f.portion + '</small></span><b>' + f.protein + ' g</b></li>';
        }).join('') + '</ul></section>' +
        '<section class="card"><h2>Water</h2>' + bullets(['Drink regularly through the day. About 8 glasses suits many adults, and more in hot weather.', 'Have a glass or two in the hours before training and small sips during it.', 'Pale yellow urine usually means you are drinking enough.']) + '</section>' +
        '<section class="card"><h2>Before a workout</h2>' + meals(n.before) + '</section><section class="card"><h2>After a workout</h2><p class="muted">Within a few hours is fine.</p>' + meals(n.after) + '</section>' +
        '<section class="card"><h2>The basics</h2>' + bullets(p.age < 18 ? n.basics.filter(function (b) { return b.indexOf('To lose fat') !== 0; }) : n.basics) + '</section>' +
        '<section class="card"><h2>Recovery and sleep</h2>' + bullets(['Aim for ' + (p.age < 18 ? '8 to 10' : '7 to 9') + ' hours of sleep.'].concat(n.recovery)) + '</section>' +
        (p.age < 18 ? '' : F.foodLog.card()) +
        '<p class="muted small">General guidance only. If you are pregnant, have kidney disease, diabetes, food allergies or an eating disorder, follow the advice of your doctor or dietitian instead.</p>';
    },
    actions: Object.assign({ openProfile: function () { F.app.go('profile'); } }, F.foodLog.actions)
  };
})(window.Forge);
