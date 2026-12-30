// Upper-body exercises. "kg" is per dumbbell; "dumbbells" is how many are used (0, 1 or 2).
// "avoid" lists the limitations for which the program picks something else.
(function (F) {
  var E = F.exercises;

  E.floorPress = {
    name: 'Dumbbell Floor Press', muscles: ['Chest', 'Triceps', 'Front shoulders'],
    difficulty: 'Beginner', dumbbells: 2, kg: 5, reps: [8, 12], rest: 75, main: true, avoid: [],
    steps: ['Lie on your back with knees bent and feet flat, a dumbbell in each hand.',
      'Rest your upper arms on the floor about 45 degrees from your body, forearms vertical.',
      'Press both dumbbells up until your arms are straight over your chest.',
      'Lower slowly until your upper arms touch the floor, pause, then press again.'],
    breathing: 'Breathe in as you lower. Breathe out as you press.',
    mistakes: ['Flaring elbows straight out to the sides', 'Bouncing the elbows off the floor', 'Letting wrists bend back'],
    easier: 'Use lighter dumbbells, or press one arm at a time.',
    harder: 'Lower for 3 seconds and pause for 1 second at the floor.'
  };

  E.kneePushup = {
    name: 'Knee Push-Up', muscles: ['Chest', 'Triceps', 'Core'],
    difficulty: 'Beginner', dumbbells: 0, reps: [6, 12], rest: 75, main: true, avoid: ['shoulder', 'wrist', 'knee'],
    steps: ['Kneel on something soft and place your hands slightly wider than your shoulders.',
      'Walk your hands forward until your body is straight from knees to head.',
      'Bend your elbows back at an angle and lower your chest toward the floor.',
      'Push the floor away until your arms are straight, keeping hips in line.'],
    breathing: 'Breathe in on the way down. Breathe out as you push up.',
    mistakes: ['Hips sagging or sticking up', 'Elbows pointing straight out', 'Reaching with the chin instead of the chest'],
    easier: 'Push up against a wall or a sturdy table.',
    harder: 'Full push-up from your toes.'
  };

  E.bentRow = {
    name: 'Dumbbell Bent-Over Row', muscles: ['Back', 'Rear shoulders', 'Biceps'],
    difficulty: 'Beginner', dumbbells: 2, kg: 5, reps: [8, 12], rest: 75, main: true, avoid: ['back'],
    steps: ['Stand with feet hip-width apart, holding a dumbbell in each hand.',
      'Soften your knees and push your hips back until your torso leans well forward, back flat.',
      'Pull the dumbbells toward your lower ribs, elbows close to your sides.',
      'Squeeze your shoulder blades, then lower until your arms are straight.'],
    breathing: 'Breathe out as you pull. Breathe in as you lower.',
    mistakes: ['Rounding the back', 'Jerking the weight up with the torso', 'Shrugging toward the ears'],
    easier: 'Support one hand on a sturdy chair and row one arm at a time.',
    harder: 'Hold the top of each rep for 2 seconds.'
  };

  E.supportedRow = {
    name: 'Chair-Supported One-Arm Row', muscles: ['Back', 'Rear shoulders', 'Biceps'],
    difficulty: 'Beginner', dumbbells: 1, kg: 5, reps: [8, 12], rest: 60, main: true, perSide: true, avoid: [],
    steps: ['Place one hand on a sturdy chair that will not slide, dumbbell in the other hand.',
      'Hinge forward with a flat back and let the dumbbell hang straight down.',
      'Pull it toward your lower ribs, keeping your elbow close.',
      'Lower with control. Finish all reps, then change sides.'],
    breathing: 'Breathe out as you pull. Breathe in as you lower.',
    mistakes: ['Twisting the torso to lift', 'Rounding the back', 'Using a chair that moves'],
    easier: 'Use a lighter dumbbell and a taller support.',
    harder: 'Lower the dumbbell for 3 seconds on every rep.'
  };

  E.shoulderPress = {
    name: 'Dumbbell Shoulder Press', muscles: ['Shoulders', 'Triceps'],
    difficulty: 'Beginner', dumbbells: 2, kg: 4, reps: [8, 12], rest: 75, main: true, avoid: ['shoulder'],
    steps: ['Stand tall with feet hip-width apart, dumbbells at shoulder height, forearms vertical.',
      'Tighten your stomach and glutes.',
      'Press both dumbbells overhead until your arms are straight.',
      'Lower slowly back to shoulder height.'],
    breathing: 'Breathe in at the bottom. Breathe out as you press.',
    mistakes: ['Leaning back and arching the lower back', 'Pressing forward instead of up', 'Dropping the weights quickly'],
    easier: 'Press one arm at a time with a lighter dumbbell.',
    harder: 'Press from a half-kneeling position.'
  };

  E.reverseFly = {
    name: 'Dumbbell Reverse Fly', muscles: ['Rear shoulders', 'Upper back'],
    difficulty: 'Beginner', dumbbells: 2, kg: 2, reps: [10, 12], rest: 60, avoid: ['back'],
    steps: ['Hinge forward with a flat back and soft knees, light dumbbells hanging down.',
      'Keep a slight bend in your elbows.',
      'Raise your arms out to the sides only as high as is comfortable.',
      'Lower slowly without swinging.'],
    breathing: 'Breathe out as you lift. Breathe in as you lower.',
    mistakes: ['Using too much weight', 'Swinging the torso', 'Shrugging the shoulders'],
    easier: 'Do the movement with no weight.',
    harder: 'Pause for 2 seconds at the top.'
  };

  E.curl = {
    name: 'Dumbbell Bicep Curl', muscles: ['Biceps', 'Forearms'],
    difficulty: 'Beginner', dumbbells: 2, kg: 4, reps: [10, 12], rest: 60, avoid: [],
    steps: ['Stand tall with a dumbbell in each hand, palms facing forward.',
      'Keep your elbows beside your ribs.',
      'Curl the dumbbells toward your shoulders without moving your upper arms.',
      'Lower slowly until your arms are straight.'],
    breathing: 'Breathe out as you curl. Breathe in as you lower.',
    mistakes: ['Swinging the body', 'Letting elbows drift forward', 'Dropping the weight on the way down'],
    easier: 'Alternate arms, or use lighter dumbbells.',
    harder: 'Lower each rep for 3 to 4 seconds.'
  };

  E.overheadTriceps = {
    name: 'Overhead Triceps Extension', muscles: ['Triceps'],
    difficulty: 'Beginner', dumbbells: 1, kg: 4, reps: [10, 12], rest: 60, avoid: ['shoulder'],
    steps: ['Hold one dumbbell with both hands and raise it overhead. Check the locks first.',
      'Keep your upper arms close to your ears and your ribs down.',
      'Bend your elbows to lower the dumbbell behind your head.',
      'Straighten your arms to lift it back up.'],
    breathing: 'Breathe in as you lower. Breathe out as you extend.',
    mistakes: ['Elbows flaring wide', 'Arching the lower back', 'Moving the upper arms'],
    easier: 'Do dumbbell kickbacks instead.',
    harder: 'Pause for 2 seconds at the bottom of each rep.'
  };

  E.kickback = {
    name: 'Chair-Supported Triceps Kickback', muscles: ['Triceps'],
    difficulty: 'Beginner', dumbbells: 1, kg: 2.5, reps: [10, 12], rest: 45, perSide: true, avoid: [],
    steps: ['Place one hand on a sturdy chair and hinge forward with a flat back.',
      'Bring your working elbow beside your ribs, forearm hanging down.',
      'Straighten your arm behind you without moving your upper arm.',
      'Bend slowly back to the start. Finish all reps, then change sides.'],
    breathing: 'Breathe out as you straighten. Breathe in as you bend.',
    mistakes: ['Swinging the upper arm', 'Using too much weight', 'Rounding the back'],
    easier: 'Do it with no weight and focus on squeezing.',
    harder: 'Hold the straight-arm position for 2 seconds.'
  };
})(window.Forge);
