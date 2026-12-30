// Key positions for each animated demonstration, drawn by figure.js.
// Units are SVG units; the floor is at y = 150.
//   hip: [x, y]      t: torso lean in degrees (0 upright, 90 toward the right)
//   arm / leg: [upper, lower] limb angles (0 down, 90 right or outward, 180 up)
//   hand / foot: a fixed point instead of angles; the elbow or knee is worked out
//   arm2, leg2, hand2, foot2: the far limb, when it differs
//   toe: foot direction   s: shoulder shift   sw: shoulder width   tl: torso length
//   head: fixed head direction
// "front" views are mirrored, with feet given as distance from the centre line.
// Two frames play back and forth. More than two play as a loop.
(function (F) {
  var P = F.poses;
  var STAND = [100, 83];
  var FOOT = [100, 146];
  var WALL = { type: 'wall', x: 144 };
  var CHAIR = { type: 'chair', x: 134, y: 108 };

  P.floorPress = { bell: 'end', frames: [
    { hip: [105, 143], t: -90, arm: [90, 180], foot: [137, 146] },
    { hip: [105, 143], t: -90, arm: [175, 180], foot: [137, 146] }] };
  P.kneePushup = { elbow: -1, frames: [
    { hip: [112.8, 129.2], t: -58.3, hand: [75, 147], leg: [58.3, 116], toe: [5, -7] },
    { hip: [108.3, 141.8], t: -82.4, hand: [75, 147], leg: [82.4, 116], toe: [5, -7] }] };
  P.bentRow = { bell: 'side', frames: [
    { hip: [86, 88], t: 60, arm: [0, 0], foot: FOOT },
    { hip: [86, 88], t: 60, arm: [-105, 12], foot: FOOT }] };
  P.supportedRow = { bell: 'side', oneBell: true, prop: CHAIR, frames: [
    { hip: [80, 88], t: 65, arm: [0, 0], hand2: [134, 105], foot: [92, 146], foot2: [74, 146] },
    { hip: [80, 88], t: 65, arm: [-108, 10], hand2: [134, 105], foot: [92, 146], foot2: [74, 146] }] };
  P.shoulderPress = { view: 'front', bell: 'side', frames: [
    { hip: STAND, t: 0, arm: [28, 180], foot: [10, 146] },
    { hip: STAND, t: 0, arm: [172, 184], foot: [10, 146] }] };
  P.reverseFly = { view: 'front', bell: 'side', frames: [
    { hip: [100, 88], t: 0, tl: 18, neck: 6, arm: [2, -4], foot: [10, 146] },
    { hip: [100, 88], t: 0, tl: 18, neck: 6, arm: [82, 74], foot: [10, 146] }] };
  P.curl = { bell: 'end', frames: [
    { hip: STAND, t: 0, arm: [0, 4], foot: FOOT },
    { hip: STAND, t: 0, arm: [2, 142], foot: FOOT }] };
  P.overheadTriceps = { bell: 'up', frames: [
    { hip: STAND, t: 0, arm: [168, 178], foot: FOOT },
    { hip: STAND, t: 0, arm: [170, 332], foot: FOOT }] };
  P.kickback = { bell: 'side', oneBell: true, prop: CHAIR, frames: [
    { hip: [80, 88], t: 65, arm: [-68, 0], hand2: [134, 105], foot: [92, 146], foot2: [74, 146] },
    { hip: [80, 88], t: 65, arm: [-68, -72], hand2: [134, 105], foot: [92, 146], foot2: [74, 146] }] };

  P.gobletSquat = { bell: 'up', frames: [
    { hip: [97, 83], t: 2, arm: [12, 150], foot: FOOT },
    { hip: [72, 114], t: 28, arm: [15, 150], foot: FOOT }] };
  P.rdl = { bell: 'end', frames: [
    { hip: [98, 83], t: 0, arm: [9, 9], foot: FOOT },
    { hip: [78, 88], t: 72, arm: [-18, -18], foot: FOOT }] };
  P.reverseLunge = { bell: 'side', frames: [
    { hip: [102, 83], t: 0, arm: [0, 0], foot: [108, 146], foot2: [104, 146], toe2: [9, 2] },
    { hip: [80, 116], t: 6, arm: [0, 0], foot: [108, 146], foot2: [44, 138], toe2: [5, 9] }] };
  P.gluteBridge = { bell: 'end', oneBell: true, elbow: -1, frames: [
    { hip: [105, 144], t: -90, head: -90, hand: [100, 134], foot: [128, 146] },
    { hip: [101.2, 126.1], t: -114, head: -90, hand: [96, 116], foot: [128, 146] }] };
  P.sideLegRaise = { frames: [
    { hip: [96, 142], t: -90, arm: [86, 92], arm2: [-90, -90], leg: [90, 90], leg2: [90, 90], toe: [2, -8], toe2: [2, -8] },
    { hip: [96, 142], t: -90, arm: [86, 92], arm2: [-90, -90], leg: [126, 126], leg2: [90, 90], toe: [-5, -7], toe2: [2, -8] }] };
  P.calfRaise = { bell: 'side', frames: [
    { hip: [99, 83], t: 0, arm: [0, 0], foot: FOOT, toe: [9, 2] },
    { hip: [100, 74], t: 0, arm: [0, 0], foot: [101, 137], toe: [8, 11] }] };
  var bug = { hip: [100, 143], t: -90, arm: [180, 180], arm2: [180, 180], leg: [180, 90], leg2: [180, 90], toe: [2, -8], toe2: [2, -8] };
  P.deadBug = { frames: [bug,
    { hip: [100, 143], t: -90, arm: [258, 258], arm2: [180, 180], leg: [180, 90], leg2: [106, 95], toe: [2, -8], toe2: [2, -8] },
    bug,
    { hip: [100, 143], t: -90, arm: [180, 180], arm2: [258, 258], leg: [106, 95], leg2: [180, 90], toe: [2, -8], toe2: [2, -8] },
    bug], still: [0, 1] };
  P.sidePlank = { frames: [
    { hip: [101.2, 142], t: -62.9, arm: [79, 79], arm2: [0, -90], foot: [165, 143], toe: [4, 4] },
    { hip: [105.2, 130.5], t: -78.8, arm: [180, 180], arm2: [0, -90], foot: [167, 143], toe: [4, 4] }] };
  P.plank = { knee: 1, frames: [
    { hip: [104.5, 133], t: -75.5, arm: [0, -90], foot: [163, 143], toe: [2, 6] },
    { hip: [105.2, 130.5], t: -78.8, arm: [0, -90], foot: [167, 143], toe: [0, 6] }] };

  P.march = { frames: [
    { hip: STAND, t: 0, arm: [0, 10], arm2: [0, 10], leg: [0, 0], leg2: [0, 0] },
    { hip: STAND, t: 0, arm: [-35, 20], arm2: [35, 90], leg: [82, -4], leg2: [0, 0] },
    { hip: STAND, t: 0, arm: [0, 10], arm2: [0, 10], leg: [0, 0], leg2: [0, 0] },
    { hip: STAND, t: 0, arm: [35, 90], arm2: [-35, 20], leg: [0, 0], leg2: [82, -4] },
    { hip: STAND, t: 0, arm: [0, 10], arm2: [0, 10], leg: [0, 0], leg2: [0, 0] }] };
  P.armCircles = { smooth: true, still: [0, 2], frames: [0, 90, 180, 270, 360].map(function (a) {
    return { hip: STAND, t: 0, arm: [a, a], foot: FOOT };
  }) };
  P.shoulderRolls = { view: 'front', smooth: true, still: [0, 2], frames: [[13, 0], [9, -5], [12, -10], [17, -5], [13, 0]].map(function (v) {
    return { hip: STAND, t: 0, s: [0, v[1]], sw: v[0], arm: [8, 4], foot: [10, 146] };
  }) };
  P.torsoTurns = { view: 'front', frames: [[0, 13], [-5, 6], [0, 13], [5, 6], [0, 13]].map(function (v) {
    return { hip: STAND, t: 0, s: [v[0], 0], sw: v[1], arm: [38, 232], foot: [13, 146] };
  }) };
  P.hipCircles = { view: 'front', smooth: true, still: [0, 2], frames: [[8, 85], [0, 88], [-8, 85], [0, 83], [8, 85]].map(function (v) {
    return { hip: [100 + v[0], v[1]], t: -v[0] * 1.3, arm: [42, -45], foot: [14, 146] };
  }) };
  P.bodySquat = { frames: [
    { hip: [97, 83], t: 2, arm: [12, 12], foot: FOOT },
    { hip: [72, 114], t: 28, arm: [88, 88], foot: FOOT }] };
  P.hipHinge = { frames: [
    { hip: [98, 83], t: 0, arm: [-45, 35], foot: FOOT },
    { hip: [78, 88], t: 68, arm: [-113, -33], foot: FOOT }] };
  P.legSwings = { prop: WALL, frames: [
    { hip: STAND, t: 0, arm: [10, 10], arm2: [84, 84], leg: [-32, -38], leg2: [0, 0] },
    { hip: STAND, t: 0, arm: [-10, -10], arm2: [84, 84], leg: [42, 36], leg2: [0, 0] }] };

  P.breathing = { view: 'front', slow: true, frames: [
    { hip: STAND, t: 0, arm: [12, 6], foot: [10, 146] },
    { hip: STAND, t: 0, arm: [135, 165], foot: [10, 146] }] };
  P.chestStretch = { slow: true, frames: [
    { hip: STAND, t: 0, arm: [-22, -22], foot: FOOT },
    { hip: STAND, t: -4, arm: [-52, -52], foot: FOOT }] };
  P.crossArm = { view: 'front', slow: true, frames: [
    { hip: STAND, t: 0, arm: [-50, -60], arm2: [10, -125], foot: [10, 146] },
    { hip: STAND, t: 0, arm: [-82, -88], arm2: [10, -150], foot: [10, 146] }] };
  P.sideReach = { view: 'front', slow: true, frames: [
    { hip: STAND, t: 0, arm: [165, 178], arm2: [42, -45], foot: [12, 146] },
    { hip: [103, 83], t: -18, arm: [190, 208], arm2: [55, -32], foot: [12, 146] }] };
  P.quadStretch = { slow: true, prop: WALL, frames: [
    { hip: STAND, t: 0, arm: [-8, -8], arm2: [84, 84], leg: [6, -110], leg2: [0, 0], toe: [-3, 8] },
    { hip: STAND, t: 0, arm: [-9, -9], arm2: [84, 84], leg: [0, -165], leg2: [0, 0], toe: [-8, -3] }] };
  P.hamstringStretch = { slow: true, frames: [
    { hip: [88, 90], t: 12, arm: [0, 0], foot: [120, 146], foot2: [90, 146], toe: [5, -8] },
    { hip: [84, 93], t: 50, arm: [-20, -20], foot: [120, 146], foot2: [90, 146], toe: [5, -8] }] };
  P.calfStretch = { slow: true, prop: { type: 'wall', x: 148 }, frames: [
    { hip: [92, 87], t: 6, arm: [105, 75], foot: [114, 146], foot2: [70, 146] },
    { hip: [98, 91], t: 12, arm: [95, 90], foot: [114, 146], foot2: [70, 146] }] };
  P.childPose = { slow: true, frames: [
    { hip: [118, 117], t: -20, arm: [-14, -14], leg: [-25, 90], toe: [9, 1] },
    { hip: [130, 129], t: -103, arm: [-80, -90], leg: [-57, 90], toe: [9, 1] }] };
})(window.Forge);
