/* HERO: a globe built from research pages, with collaboration arcs converging on Bengaluru */
SYM.createPaperGlobe = function (root) {
  var R = 2.5,
    ss = SYM.ss,
    reduce = SYM.reduce,
    g = new THREE.Group();
  root.add(g);
  var mats = [0, 1, 2, 3, 4, 5].map(function (k) {
    return SYM.paperMaterial(k);
  });
  var geo = new THREE.PlaneGeometry(1, 1),
    dummy = new THREE.Object3D(),
    ident = new THREE.Quaternion();
  var tiles = [],
    rows = 10,
    gi = 0,
    n = 0;
  function vec(lat, lon, r) {
    var p = (lat * Math.PI) / 180,
      l = (lon * Math.PI) / 180;
    return new THREE.Vector3(
      Math.cos(p) * Math.sin(l),
      Math.sin(p),
      Math.cos(p) * Math.cos(l),
    ).multiplyScalar(r);
  }
  function rnd() {
    return Math.random();
  }
  for (var r = 0; r < rows; r++) {
    var lat = -81 + ((r + 0.5) * 162) / rows,
      cl = Math.cos((lat * Math.PI) / 180),
      cnt = Math.max(5, Math.round(26 * cl));
    for (var c = 0; c < cnt; c++) {
      var P = vec(lat, ((c + (r % 2) * 0.5) / cnt) * 360, R);
      dummy.position.copy(P);
      dummy.lookAt(P.clone().multiplyScalar(2));
      var m = new THREE.Mesh(geo, mats[n % 6]);
      g.add(m);
      var k = {
        m: m,
        P: P,
        eq: dummy.quaternion.clone(),
        sq: new THREE.Quaternion().setFromEuler(
          new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6),
        ),
        S: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5)
          .normalize()
          .multiplyScalar(7 + rnd() * 5),
        d: rnd() * 1.3,
        w: ((2 * Math.PI * R * cl) / cnt) * 0.94,
        h: ((Math.PI * R) / rows) * 0.94,
        G: null,
      };
      /* 21 of the pages fly on into the publication grid on scroll */
      if (n % 7 === 0 && gi < 21) {
        k.G = new THREE.Vector3(
          ((gi % 7) - 3) * 1.5,
          (1 - Math.floor(gi / 7)) * 1.8,
          -gi * 0.01,
        );
        gi++;
      }
      tiles.push(k);
      n++;
    }
  }
  /* collaboration arcs: Bengaluru is the destination */
  var cities = [
    [51.5, -0.1],
    [40.7, -74],
    [35.7, 139.7],
    [-33.9, 151.2],
    [-23.5, -46.6],
    [-1.3, 36.8],
    [52.5, 13.4],
    [1.35, 103.8],
    [43.7, -79.4],
    [37.8, -122.4],
  ];
  var home = vec(13, 77.6, R + 0.03),
    arcs = [];
  var lm = new THREE.LineBasicMaterial({
    color: 0xf2b33d,
    transparent: true,
    opacity: 0,
  });
  cities.forEach(function (c, i) {
    var a = vec(c[0], c[1], R + 0.03),
      mid = a.clone().add(home).multiplyScalar(0.5);
    mid.setLength(R * (1.2 + (a.distanceTo(home) / R) * 0.2));
    var curve = new THREE.QuadraticBezierCurve3(a, mid, home);
    var line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
      lm,
    );
    var pulse = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xf2b33d }),
    );
    g.add(line);
    g.add(pulse);
    arcs.push({ curve: curve, pulse: pulse, ph: i / cities.length });
  });
  var mk = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xf2b33d }),
  );
  mk.position.copy(home);
  g.add(mk);
  var ring = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.16, 32),
    new THREE.MeshBasicMaterial({
      color: 0xf2b33d,
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  ring.position.copy(home);
  ring.lookAt(home.clone().multiplyScalar(2));
  g.add(ring);
  var tmp = new THREE.Vector3(),
    q = new THREE.Quaternion();
  /* t = seconds, a = scroll blend into the publication grid */
  function update(t, a) {
    g.rotation.y = (-1.354 + ((t * 0.1) % 6.2832)) * (1 - a);
    tiles.forEach(function (k) {
      var e = reduce ? 1 : ss((t - k.d) / 2.4);
      tmp.copy(k.S).lerp(k.P, e);
      q.copy(k.sq).slerp(k.eq, e);
      var sx = k.w * (0.4 + 0.6 * e),
        sy = k.h * (0.4 + 0.6 * e);
      if (k.G) {
        tmp.lerp(k.G, a);
        q.slerp(ident, a);
        sx += (1.1 - sx) * a;
        sy += (1.45 - sy) * a;
      } else {
        tmp.multiplyScalar(1 + a * 1.2);
        sx *= 1 - a;
        sy *= 1 - a;
      }
      k.m.position.copy(tmp);
      k.m.quaternion.copy(q);
      k.m.scale.set(Math.max(sx, 0.0001), Math.max(sy, 0.0001), 1);
    });
    var ao = (reduce ? 1 : ss((t - 3.4) / 1.6)) * (1 - a);
    lm.opacity = 0.85 * ao;
    mk.visible = ring.visible = ao > 0.01;
    ring.material.opacity = ao * (0.5 + 0.5 * Math.sin(t * 3));
    ring.scale.setScalar(1 + ((t * 0.8) % 1) * 1.2);
    arcs.forEach(function (r) {
      r.pulse.position.copy(r.curve.getPoint((t * 0.18 + r.ph) % 1));
      r.pulse.scale.setScalar(ao + 0.0001);
    });
  }
  return { update: update };
};
