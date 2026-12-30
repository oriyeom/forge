// Warm-up and cooldown moves, and which ones each training day uses.
(function (F) {
  F.moves = {
    march: { name: 'Marching in Place', seconds: 45, text: 'Lift one knee at a time to a comfortable height and swing the opposite arm. Stay tall.' },
    armCircles: { name: 'Arm Circles', seconds: 40, text: 'Make slow, controlled circles with straight arms. Change direction halfway. Keep circles small if your shoulders feel tight.' },
    shoulderRolls: { name: 'Shoulder Rotations', seconds: 40, text: 'Roll your shoulders up, back and down. Change direction halfway.' },
    torsoTurns: { name: 'Torso Rotations', seconds: 40, text: 'Fold your hands at your chest and turn gently from side to side. Let your hips follow a little.' },
    hipCircles: { name: 'Hip Circles', seconds: 40, text: 'Hands on hips, feet apart. Draw slow circles with your hips. Change direction halfway.' },
    bodySquat: { name: 'Bodyweight Squats', seconds: 45, avoid: ['knee'], text: 'Sit your hips back and down with heels on the floor, then stand tall. Go only as low as is comfortable.' },
    hipHinge: { name: 'Hip Hinges', seconds: 45, text: 'Hands on hips, knees soft. Push your hips back with a flat back, then stand tall.' },
    legSwings: { name: 'Leg Swings', seconds: 50, text: 'Hold a wall and swing one leg forward and back with control. Change legs halfway.' },

    breathing: { name: 'Controlled Breathing', seconds: 40, text: 'Breathe in for 4 seconds as your arms rise. Breathe out for 6 seconds as they lower.' },
    chestStretch: { name: 'Chest Opener', seconds: 30, text: 'Clasp your hands behind you, draw your shoulders back and gently lift your hands.' },
    crossArm: { name: 'Cross-Body Shoulder Stretch', seconds: 40, text: 'Bring one arm across your chest and support it with the other. Change sides halfway.' },
    sideReach: { name: 'Side Reach', seconds: 40, text: 'Reach one arm overhead and lean gently to the opposite side. Change sides halfway.' },
    quadStretch: { name: 'Standing Quad Stretch', seconds: 50, avoid: ['knee'], text: 'Hold a wall. Bring one heel toward your glutes, knees close together. Change legs halfway.' },
    hamstringStretch: { name: 'Hamstring Stretch', seconds: 50, text: 'One heel forward with that leg straight. Hinge forward with a flat back until you feel a mild stretch. Change legs halfway.' },
    calfStretch: { name: 'Calf Stretch', seconds: 50, text: 'Hands on a wall, one foot back with the heel down. Lean in gently. Change legs halfway.' },
    childPose: { name: 'Child\u2019s Pose', seconds: 40, avoid: ['knee'], text: 'Sit back toward your heels and reach your arms forward. Breathe slowly into your back.' }
  };

  F.warmups = {
    upper: ['march', 'shoulderRolls', 'armCircles', 'torsoTurns', 'hipHinge', 'armCircles', 'shoulderRolls', 'march'],
    lower: ['march', 'hipCircles', 'legSwings', 'hipHinge', 'bodySquat', 'torsoTurns', 'legSwings', 'march'],
    full: ['march', 'shoulderRolls', 'armCircles', 'torsoTurns', 'hipCircles', 'legSwings', 'hipHinge', 'bodySquat']
  };

  F.cooldowns = {
    upper: ['breathing', 'chestStretch', 'crossArm', 'sideReach', 'childPose'],
    lower: ['breathing', 'quadStretch', 'hamstringStretch', 'calfStretch', 'childPose'],
    full: ['breathing', 'chestStretch', 'crossArm', 'quadStretch', 'hamstringStretch', 'childPose']
  };

  F.routineFor = function (table, dayKey, limits) {
    return table[dayKey].filter(function (id) {
      return !(F.moves[id].avoid || []).some(function (a) { return limits.indexOf(a) !== -1; });
    });
  };

  F.routineSeconds = function (ids) {
    return ids.reduce(function (sum, id) { return sum + F.moves[id].seconds; }, 0);
  };
})(window.Forge);
