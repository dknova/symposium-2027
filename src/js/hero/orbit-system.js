/* HERO: orbit rings, particles and per-frame placement of the sheets */
SYM.createOrbitSystem = function (root, sc) {
  var i;
  var rings = [0, 1].map(function (k) {
    var r = new THREE.Mesh(
      new THREE.TorusGeometry(3 + k * 0.7, 0.012, 8, 120),
      new THREE.MeshBasicMaterial({
        color: 0xf2b33d,
        transparent: true,
        opacity: 0.5,
      }),
    );
    r.rotation.x = 1.35 + k * 0.15;
    root.add(r);
    return r;
  });
  var pg = new THREE.BufferGeometry(),
    pp = new Float32Array(300 * 3);
  for (i = 0; i < pp.length; i++) pp[i] = (Math.random() - 0.5) * 16;
  pg.setAttribute("position", new THREE.BufferAttribute(pp, 3));
  sc.add(
    new THREE.Points(
      pg,
      new THREE.PointsMaterial({
        color: 0x0f766e,
        size: 0.04,
        transparent: true,
        opacity: 0.6,
      }),
    ),
  );
  return { rings: rings };
};
