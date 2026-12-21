/* CORE: scene and lighting */
SYM.createScene = function () {
  var sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xf4fcfc, 0xabd1d0, 0.75));
  var fill = new THREE.DirectionalLight(0xd3f1f0, 0.25);
  fill.position.set(-5, -2, 3);
  sc.add(fill);
  var dl = new THREE.DirectionalLight(0xfff1dc, 1.1);
  dl.position.set(4, 6, 7);
  dl.castShadow = true;
  dl.shadow.mapSize.set(2048, 2048);
  dl.shadow.bias = -0.0006;
  dl.shadow.radius = 4;
  var sh = dl.shadow.camera;
  sh.left = -6;
  sh.right = 6;
  sh.top = 6;
  sh.bottom = -6;
  sh.near = 1;
  sh.far = 25;
  sc.add(dl);
  return sc;
};
