// How each exercise gets harder once weight alone cannot do it. Three steps each,
// all possible with two 10 kg dumbbells: [short name, what to do].
(function (F) {
  var T = {
    floorPress: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 with your upper arms on the floor.'], ['One arm at a time', 'Press one arm for all reps, then the other. Keep your hips still.']],
    kneePushup: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 1 just above the floor.'], ['Full push-up', 'Push up from your toes. Finish on your knees if your hips sag.']],
    bentRow: [['Squeeze at the top', 'Hold the top for 2 seconds.'], ['Squeeze and slow lowering', 'Hold the top for 2 seconds, then lower for 3.'], ['One arm at a time', 'Row one arm for all reps, then the other. Do not twist.']],
    supportedRow: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Squeeze and slow lowering', 'Hold the top for 2 seconds, then lower for 3.'], ['Dead stop', 'Lower for 3 seconds and let the dumbbell hang still for 2 before each rep.']],
    shoulderPress: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 at shoulder height.'], ['One arm at a time', 'Press one arm for all reps, then the other. Stay upright.']],
    reverseFly: [['Pause at the top', 'Hold the top for 2 seconds.'], ['Pause and slow lowering', 'Hold the top for 2 seconds, then lower for 3.'], ['One arm at a time', 'Lift one arm for all reps, then the other. Do not twist.']],
    curl: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Halfway pause', 'Lower for 3 seconds, pausing for 2 halfway down.'], ['One arm at a time', 'Curl one arm for all reps, then the other, lowering for 4 seconds.']],
    overheadTriceps: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 at the bottom.'], ['Longer pause', 'Lower for 4 seconds, then pause for 3 at the bottom.']],
    kickback: [['Pause at the top', 'Hold your arm straight for 2 seconds.'], ['Pause and slow return', 'Hold for 2 seconds, then bend for 3.'], ['Longer pause', 'Hold for 3 seconds, then bend for 4.']],
    gobletSquat: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 at the bottom.'], ['Split squat', 'One foot forward, one back. Lower straight down with the dumbbell at your chest. Do all reps, then change legs.']],
    rdl: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 at the stretch.'], ['Staggered stance', 'Slide one foot back on its toes for balance so the front leg does the work. Do all reps, then change legs.']],
    reverseLunge: [['Slow lowering', 'Lower for 3 seconds on every rep.'], ['Slow lowering and pause', 'Lower for 3 seconds, then pause for 2 just above the floor.'], ['Rear foot stays back', 'Stay in the split position for the whole set, without stepping back up.']],
    gluteBridge: [['Pause at the top', 'Hold the top for 2 seconds.'], ['Pause and slow lowering', 'Hold the top for 3 seconds, then lower for 3.'], ['Single-leg bridge', 'Lift one foot and push with the other leg. Start without the dumbbell if you need to. Do all reps, then change legs.']],
    sideLegRaise: [['Pause at the top', 'Hold the top for 2 seconds.'], ['Pause and slow lowering', 'Hold the top for 3 seconds, then lower for 3.'], ['No rest at the bottom', 'Hold for 3 seconds, lower for 3, and stop just above your lower leg.']],
    calfRaise: [['Pause at the top', 'Hold the top for 2 seconds.'], ['Pause and slow lowering', 'Hold the top for 2 seconds, then lower for 3.'], ['One leg at a time', 'Hold one dumbbell and touch a wall for balance. Do all reps, then change legs.']],
    deadBug: [['Slower reach', 'Take 3 seconds to reach and 3 to return.'], ['Reach and hold', 'Reach for 3 seconds and hold for 2.'], ['Long hold', 'Reach for 3 seconds and hold for 5, lower back pressed down.']],
    sidePlank: [['Reach under', 'Slowly reach your top arm under your body and back up during the hold.'], ['Hip dips', 'Lower your hips slightly and lift again, slowly, during the hold.'], ['Top leg raised', 'Lift your top leg and hold it there.']],
    plank: [['Shoulder taps', 'From your forearms, lift one hand to the opposite shoulder, switching slowly.'], ['Foot lifts', 'Lift one foot slightly, switching every 5 seconds.'], ['Long lever', 'Move your elbows a little ahead of your shoulders and keep squeezing your glutes.']]
  };

  F.technique = function (id, level) {
    var step = T[id] && T[id][level - 1];
    return step ? { name: step[0], cue: step[1] } : null;
  };
  F.TOP_TECHNIQUE = 3;
})(window.Forge);
