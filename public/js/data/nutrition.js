// Food guidance. Amounts are typical cooked portions, rounded; brands and cuts vary.
(function (F) {
  F.nutrition = {
    foods: [
      { name: 'Egg', portion: '1 large', protein: 6, kcal: 75 },
      { name: 'Chicken breast', portion: '100 g cooked', protein: 31, kcal: 165 },
      { name: 'Fish (tilapia)', portion: '100 g cooked', protein: 26, kcal: 130 },
      { name: 'Canned tuna in water', portion: '1/2 cup drained', protein: 20, kcal: 95 },
      { name: 'Tofu (tokwa)', portion: '100 g', protein: 12, kcal: 120 },
      { name: 'Monggo', portion: '1 cup cooked', protein: 14, kcal: 210 },
      { name: 'Milk', portion: '1 cup', protein: 8, kcal: 150 },
      { name: 'Rice', portion: '1 cup cooked', protein: 4, kcal: 205 },
      { name: 'Banana', portion: '1 medium', protein: 1, kcal: 105 }
    ],
    before: [
      ['Banana and a glass of milk', '30 to 60 minutes before. No cooking.'],
      ['Rice and one egg', '1 to 2 hours before. Boil or fry the egg.'],
      ['Pandesal with peanut butter', '1 hour before. Quick and cheap.']
    ],
    after: [
      ['Chicken tinola with rice', 'Simmer chicken with ginger, sayote or papaya, and malunggay.'],
      ['Ginisang monggo with fish and rice', 'Cook a big pot and keep some for tomorrow.'],
      ['Tuna omelette with rice', 'Mix one can of drained tuna with two eggs and fry.'],
      ['Tokwa and egg stir-fry', 'Brown the tofu, then add egg, garlic and any vegetables.']
    ],
    basics: [
      'Eat protein at every meal, about a palm-sized portion.',
      'Rice is good training fuel. Eat a bit more on training days if you are hungry.',
      'Add vegetables or fruit to every meal.',
      'To build muscle, eat enough to stay the same weight or gain slowly.',
      'To lose fat, make portions a little smaller and keep the protein. Avoid crash diets.',
      'You do not need supplements to follow this program.'
    ],
    recovery: [
      'Muscles grow between workouts. Keep your rest days.',
      'Go to bed and get up at about the same time each day.',
      'A walk and light stretching help with soreness.',
      'Alcohol and short nights slow recovery.'
    ],

    // Daily protein range in grams, or null when a number would not be appropriate.
    protein: function (profile) {
      if (profile.age < 18 || !profile.bodyWeight) { return null; }
      var range = profile.goal === 'fitness' ? [1.2, 1.6] : [1.6, 2.0];
      return range.map(function (g) { return Math.round(g * profile.bodyWeight / 5) * 5; });
    }
  };
})(window.Forge);
