// Lower-body and core exercises. Same fields as exercises-upper.js.
// "timed" exercises use seconds instead of repetitions.
(function (F) {
  var E = F.exercises;

  E.gobletSquat = {
    name: 'Goblet Squat', muscles: ['Quadriceps', 'Glutes', 'Core'],
    difficulty: 'Beginner', dumbbells: 1, kg: 6, reps: [8, 12], rest: 90, main: true, avoid: ['knee'],
    steps: ['Hold one dumbbell upright against your chest with both hands.',
      'Stand with feet shoulder-width apart, toes slightly out.',
      'Sit down between your hips, knees following your toes, chest up.',
      'Go as low as you can with heels down, then push the floor away to stand.'],
    breathing: 'Breathe in as you lower. Breathe out as you stand.',
    mistakes: ['Heels lifting', 'Knees falling inward', 'Rounding the back at the bottom'],
    easier: 'Squat to a chair without weight.',
    harder: 'Lower for 3 seconds and pause for 2 seconds at the bottom.'
  };

  E.rdl = {
    name: 'Dumbbell Romanian Deadlift', muscles: ['Hamstrings', 'Glutes', 'Lower back'],
    difficulty: 'Beginner', dumbbells: 2, kg: 6, reps: [8, 12], rest: 90, main: true, avoid: ['back'],
    steps: ['Stand tall with dumbbells in front of your thighs, knees soft.',
      'Push your hips straight back, keeping the weights close to your legs.',
      'Stop when you feel a stretch behind your thighs, back still flat.',
      'Drive your hips forward to stand tall.'],
    breathing: 'Breathe in as you hinge. Breathe out as you stand.',
    mistakes: ['Turning it into a squat', 'Rounding the back', 'Letting the weights drift forward'],
    easier: 'Practise the hinge with hands on hips and no weight.',
    harder: 'Use a staggered stance so one leg does most of the work.'
  };

  E.reverseLunge = {
    name: 'Dumbbell Reverse Lunge', muscles: ['Quadriceps', 'Glutes', 'Hamstrings'],
    difficulty: 'Intermediate', dumbbells: 2, kg: 3, reps: [8, 10], rest: 75, perSide: true, avoid: ['knee'],
    steps: ['Stand tall with a dumbbell in each hand at your sides.',
      'Step one foot back and land softly on the ball of that foot.',
      'Lower until your back knee is just above the floor.',
      'Push through your front heel to stand. Finish all reps, then change sides.'],
    breathing: 'Breathe in as you step back. Breathe out as you stand.',
    mistakes: ['Stepping onto a tightrope with narrow feet', 'Front heel lifting', 'Leaning far forward'],
    easier: 'No weight, holding a wall or chair for balance.',
    harder: 'Pause for 2 seconds at the bottom.'
  };

  E.gluteBridge = {
    name: 'Dumbbell Glute Bridge', muscles: ['Glutes', 'Hamstrings', 'Core'],
    difficulty: 'Beginner', dumbbells: 1, kg: 6, reps: [10, 15], rest: 60, main: true, avoid: [],
    steps: ['Lie on your back, knees bent, feet flat and close to your hips.',
      'Rest a dumbbell across your hips and hold it in place.',
      'Push through your heels and lift until shoulders, hips and knees form a line.',
      'Squeeze your glutes, then lower slowly.'],
    breathing: 'Breathe out as you lift. Breathe in as you lower.',
    mistakes: ['Arching the lower back at the top', 'Pushing through the toes', 'Dropping quickly'],
    easier: 'Do it without the dumbbell.',
    harder: 'Single-leg bridge with body weight.'
  };

  E.sideLegRaise = {
    name: 'Side-Lying Leg Raise', muscles: ['Glutes', 'Outer hips'],
    difficulty: 'Beginner', dumbbells: 0, reps: [10, 15], rest: 45, perSide: true, avoid: [],
    steps: ['Lie on your side with legs straight and stacked, head resting on your lower arm.',
      'Keep your hips facing forward and your top toes level.',
      'Lift your top leg as high as you can without rolling back.',
      'Lower slowly. Finish all reps, then change sides.'],
    breathing: 'Breathe out as you lift. Breathe in as you lower.',
    mistakes: ['Rolling the hips backward', 'Swinging the leg', 'Turning the toes to the ceiling'],
    easier: 'Bend your lower leg for balance and lift less high.',
    harder: 'Pause for 3 seconds at the top.'
  };

  E.calfRaise = {
    name: 'Dumbbell Calf Raise', muscles: ['Calves'],
    difficulty: 'Beginner', dumbbells: 2, kg: 6, reps: [12, 15], rest: 45, avoid: [],
    steps: ['Stand tall with a dumbbell in each hand, feet hip-width apart.',
      'Rise onto the balls of your feet as high as you can.',
      'Pause for one second at the top.',
      'Lower your heels slowly to the floor.'],
    breathing: 'Breathe out as you rise. Breathe in as you lower.',
    mistakes: ['Bouncing', 'Rolling onto the outer toes', 'Bending the knees to help'],
    easier: 'No weight, with fingertips on a wall.',
    harder: 'One leg at a time, holding one dumbbell.'
  };

  E.deadBug = {
    name: 'Dead Bug', muscles: ['Abdominals', 'Deep core'],
    difficulty: 'Beginner', dumbbells: 0, reps: [6, 10], rest: 45, perSide: true, avoid: [],
    steps: ['Lie on your back, arms pointing up, knees bent above your hips.',
      'Gently press your lower back into the floor.',
      'Slowly reach one arm back and straighten the opposite leg.',
      'Return to the start and switch sides, keeping your back down.'],
    breathing: 'Breathe out as you reach. Breathe in as you return.',
    mistakes: ['Lower back lifting off the floor', 'Moving too fast', 'Holding your breath'],
    easier: 'Move only the legs, tapping one heel down at a time.',
    harder: 'Take 5 seconds for every reach.'
  };

  E.sidePlank = {
    name: 'Side Plank', muscles: ['Obliques', 'Abdominals'],
    difficulty: 'Intermediate', dumbbells: 0, timed: true, reps: [15, 25], rest: 45, perSide: true, avoid: ['shoulder'],
    steps: ['Lie on your side with your elbow directly under your shoulder, feet stacked.',
      'Lift your hips until your body is straight from head to feet.',
      'Raise your top arm, or keep that hand on your hip.',
      'Hold, then lower with control and change sides.'],
    breathing: 'Keep breathing slowly. Do not hold your breath.',
    mistakes: ['Hips sagging', 'Shoulder creeping toward the ear', 'Rolling forward'],
    easier: 'Bend your knees and keep them on the floor.',
    harder: 'Lift your top leg during the hold.'
  };

  E.plank = {
    name: 'Forearm Plank', muscles: ['Abdominals', 'Deep core', 'Shoulders'],
    difficulty: 'Beginner', dumbbells: 0, timed: true, reps: [20, 40], rest: 60, avoid: ['shoulder'],
    steps: ['Place your forearms on the floor, elbows under your shoulders.',
      'Step your feet back and lift your knees.',
      'Make a straight line from head to heels, squeezing your glutes.',
      'Hold. Stop when your hips start to sag.'],
    breathing: 'Keep breathing slowly. Do not hold your breath.',
    mistakes: ['Hips sagging or too high', 'Looking forward and straining the neck', 'Holding your breath'],
    easier: 'Keep your knees on the floor.',
    harder: 'Lift one foot slightly, switching every few seconds.'
  };
})(window.Forge);
