// Draws and animates the exercise figure from the key positions in data/poses.js.
(function (F) {
  var TORSO = 44, LEG = 32, ARM = 21, RAD = Math.PI / 180;

  function mix(a, b, k) {
    if (Array.isArray(a)) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
    return typeof a === 'number' ? a + (b - a) * k : a;
  }

  function mixFrame(a, b, k) {
    var out = {};
    Object.keys(a).forEach(function (key) { out[key] = mix(a[key], b[key], k); });
    return out;
  }

  function byAngles(from, angles, len) {
    var mid = [from[0] + len * Math.sin(angles[0] * RAD), from[1] + len * Math.cos(angles[0] * RAD)];
    return [from, mid, [mid[0] + len * Math.sin(angles[1] * RAD), mid[1] + len * Math.cos(angles[1] * RAD)]];
  }

  // Places the elbow or knee so both limb segments keep their length.
  function byTarget(from, to, len, bend) {
    var dx = to[0] - from[0], dy = to[1] - from[1];
    var d = Math.hypot(dx, dy) || 0.01;
    if (d >= len * 2) {
      return [from, [from[0] + dx / d * len, from[1] + dy / d * len], [from[0] + dx / d * len * 2, from[1] + dy / d * len * 2]];
    }
    var h = Math.sqrt(len * len - d * d / 4) * bend;
    return [from, [from[0] + dx / 2 - dy / d * h, from[1] + dy / 2 + dx / d * h], to];
  }

  function line(points, cls) {
    return '<polyline class="' + cls + '" points="' + points.map(function (p) {
      return p[0].toFixed(1) + ',' + p[1].toFixed(1);
    }).join(' ') + '"/>';
  }

  function bell(p, kind) {
    var x = p[0].toFixed(1), y = p[1].toFixed(1), body;
    if (kind === 'end') {
      body = '<circle r="6.5"/><circle r="2" class="fig-hole"/>';
    } else {
      body = '<g' + (kind === 'up' ? ' transform="rotate(90)"' : '') + '><rect x="-9" y="-1.5" width="18" height="3"/>' +
        '<rect x="-10" y="-5.5" width="5" height="11" rx="1.5"/><rect x="5" y="-5.5" width="5" height="11" rx="1.5"/></g>';
    }
    return '<g class="fig-bell" transform="translate(' + x + ' ' + y + ')">' + body + '</g>';
  }

  function mirror(points) {
    return points.map(function (p) { return [-p[0], p[1]]; });
  }

  function shift(points, x) {
    return points.map(function (p) { return [p[0] + x, p[1]]; });
  }

  function drawFront(pose, f) {
    var len = f.tl || TORSO, sw = f.sw || 13, hipX = f.hip[0], hipY = f.hip[1];
    var s = f.s || [0, 0];
    var neck = [hipX + len * Math.sin(f.t * RAD) + s[0], hipY - len * Math.cos(f.t * RAD) + s[1]];
    var neckLen = f.neck || 15;
    var head = [neck[0] - s[0] + neckLen * Math.sin(f.t * RAD), neck[1] - neckLen * Math.cos(f.t * RAD)];
    var tilt = [sw * Math.cos(f.t * RAD), sw * Math.sin(f.t * RAD)];
    var right = [neck[0] + tilt[0], neck[1] + tilt[1]], left = [neck[0] - tilt[0], neck[1] - tilt[1]];
    // Limbs are worked out on the right-hand side; the left is a mirror image.
    var armR = byAngles([0, right[1]], f.arm, ARM);
    var armL = mirror(byAngles([0, left[1]], f.arm2 || f.arm, ARM));
    var legR = byTarget([hipX + 7, hipY], [100 + f.foot[0], f.foot[1]], LEG, -1);
    var legL = byTarget([hipX - 7, hipY], [100 - f.foot[0], f.foot[1]], LEG, 1);
    armR = shift(armR, right[0]);
    armL = shift(armL, left[0]);
    var out = line(legL, 'fig-near') + line(legR, 'fig-near') +
      line([legL[2], [legL[2][0] - 5, legL[2][1] + 2]], 'fig-near') + line([legR[2], [legR[2][0] + 5, legR[2][1] + 2]], 'fig-near') +
      '<polygon class="fig-torso" points="' + [left, right, [hipX + 7, hipY], [hipX - 7, hipY]].join(' ') + '"/>' +
      line(armL, 'fig-edge') + line(armL, 'fig-near') + line(armR, 'fig-edge') + line(armR, 'fig-near') +
      '<circle class="fig-head" cx="' + head[0].toFixed(1) + '" cy="' + head[1].toFixed(1) + '" r="9"/>';
    if (pose.bell) { out += bell(armL[2], pose.bell) + bell(armR[2], pose.bell); }
    return out;
  }

  function drawSide(pose, f) {
    var s = f.s || [0, 0];
    var top = [f.hip[0] + TORSO * Math.sin(f.t * RAD), f.hip[1] - TORSO * Math.cos(f.t * RAD)];
    var shoulder = [top[0] + s[0], top[1] + s[1]];
    var ha = (f.head === undefined ? f.t : f.head) * RAD;
    var head = [top[0] + 15 * Math.sin(ha), top[1] - 15 * Math.cos(ha)];
    var elbow = pose.elbow || 1, knee = pose.knee || -1;

    function limb(root, angles, target, len, bend) {
      return target ? byTarget(root, target, len, bend) : byAngles(root, angles, len);
    }
    function foot(leg, toe, cls) {
      var d = toe || [9, 2];
      return line(leg.concat([[leg[2][0] + d[0], leg[2][1] + d[1]]]), cls);
    }

    var out = '';
    if (f.leg2 || f.foot2) { out += foot(limb(f.hip, f.leg2, f.foot2, LEG, knee), f.toe2, 'fig-far'); }
    if (f.arm2 || f.hand2) { out += line(limb(shoulder, f.arm2, f.hand2, ARM, elbow), 'fig-far'); }
    var arm = limb(shoulder, f.arm, f.hand, ARM, elbow);
    out += foot(limb(f.hip, f.leg, f.foot, LEG, knee), f.toe, 'fig-near') + line([f.hip, top], 'fig-spine') +
      '<circle class="fig-head" cx="' + head[0].toFixed(1) + '" cy="' + head[1].toFixed(1) + '" r="9"/>' + line(arm, 'fig-edge') + line(arm, 'fig-near');
    if (pose.bell) { out += bell(arm[2], pose.bell); }
    return out;
  }

  function prop(p) {
    if (!p) { return ''; }
    if (p.type === 'wall') { return '<path class="fig-prop" d="M' + p.x + ' -12V150"/>'; }
    return '<path class="fig-prop" d="M' + (p.x - 14) + ' ' + p.y + 'h30M' + (p.x - 11) + ' ' + p.y + 'V150M' +
      (p.x + 13) + ' ' + (p.y - 38) + 'V150"/>';
  }

  function draw(pose, frame) {
    return pose.view === 'front' ? drawFront(pose, frame) : drawSide(pose, frame);
  }

  function ease(k) { return k * k * (3 - 2 * k); }

  // Works out the in-between position at a moment in time, resting briefly at each end.
  function frameAt(pose, ms) {
    var frames = pose.frames.length === 2 ? [pose.frames[0], pose.frames[1], pose.frames[0]] : pose.frames;
    var step = pose.slow ? 4000 : pose.smooth ? 700 : 1500;
    var pos = (ms / step) % (frames.length - 1);
    var i = Math.floor(pos), k = pos - i;
    if (!pose.smooth) { k = ease(F.util.clamp((k - 0.12) / 0.76, 0, 1)); }
    return mixFrame(frames[i], frames[i + 1], k);
  }

  function svg(id, inner, label, extra) {
    var pose = F.poses[id];
    return '<svg class="figure" viewBox="10 -20 180 176" role="img" aria-label="' + F.util.esc(label) + '"' + (extra || '') + '>' +
      '<path class="fig-floor" d="M14 151H186"/>' + prop(pose.prop) + '<g>' + inner + '</g></svg>';
  }

  function calm() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

  // Start and finish positions side by side.
  function stills(id, name) {
    var pose = F.poses[id], pick = pose.still || [0, 1];
    return '<div class="stills">' + ['Start', 'Finish'].map(function (word, i) {
      return '<figure>' + svg(id, draw(pose, pose.frames[pick[i]]), name + ', ' + word.toLowerCase() + ' position') +
        '<figcaption>' + word + '</figcaption></figure>';
    }).join('') + '</div>';
  }

  function animate(ms) {
    document.querySelectorAll('svg[data-pose]').forEach(function (el) {
      var pose = F.poses[el.getAttribute('data-pose')];
      el.lastElementChild.innerHTML = draw(pose, frameAt(pose, ms));
    });
    window.requestAnimationFrame(animate);
  }

  F.figure = {
    stills: stills,
    // One small picture of the working position, hidden from screen readers.
    thumb: function (id) {
      var pose = F.poses[id], i = (pose.still || [0, 1])[1];
      return '<span class="thumb" aria-hidden="true">' + svg(id, draw(pose, pose.frames[i]), '') + '</span>';
    },
    demo: function (id, name) {
      if (calm()) { return stills(id, name); }
      return svg(id, draw(F.poses[id], F.poses[id].frames[0]), name + ' demonstration', ' data-pose="' + id + '"');
    },
    begin: function () { window.requestAnimationFrame(animate); }
  };
})(window.Forge);
