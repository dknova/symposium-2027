/* HERO: wires renderer, scene, papers, scroll and the render loop together */
SYM.initHero = function () {
  if (typeof THREE === "undefined") return;
  var cv = document.getElementById("gl"),
    hero = document.getElementById("hero");
  var rd = SYM.createRenderer(cv);
  if (!rd) return;
  var sc = SYM.createScene(),
    cam = SYM.createCamera();
  var root = new THREE.Group();
  sc.add(root);
  var globe = SYM.createPaperGlobe(root),
    orbit = SYM.createOrbitSystem(root, sc),
    scroll = SYM.createScrollEngine(hero);
  var reduce = SYM.reduce,
    ss = SYM.ss;
  function size() {
    var w = cv.clientWidth,
      h = cv.clientHeight;
    rd.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  size();
  var visible = true,
    stopped = false,
    raf = 0,
    t0 = performance.now();
  function narrow() {
    return innerWidth < 900;
  }
  function frame(t) {
    var prog = scroll.progress;
    var sep = reduce ? 1 : ss((t - 2) / 2),
      orb = reduce ? 1 : ss((t - 4) / 2),
      a = ss(prog * 1.4);
    var W = innerWidth,
      pxw = Math.max(1, cv.clientHeight) / 6.91,
      s0 = Math.min(1, (narrow() ? W * 0.9 : W * 0.4) / (5.1 * pxw)),
      Rp = s0 * 2.55 * pxw,
      cx = Math.min(W - 1.45 * Rp - W * 0.015, W * 0.68),
      shift = narrow() ? 0 : (cx - W / 2) / (0.6 * pxw);
    root.scale.setScalar(s0 * (1 + 0.1 * a));
    root.position.x = shift * (1 - a);
    root.position.y = narrow() ? 1.6 * (1 - a) : 0;
    cam.position.set(0, 0.3, 9 - prog * 3.2);
    cam.lookAt(root.position.x * 0.4, 0, 0);
    globe.update(t, a);
    orbit.rings.forEach(function (r, k) {
      r.rotation.z = t * (0.05 + k * 0.03);
      r.material.opacity = 0.5 * (1 - a) * sep;
    });
    rd.render(sc, cam);
  }
  /* render only while the hero is on screen, one rAF chain at a time */
  function loop() {
    if (stopped || !visible || reduce || raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      frame((performance.now() - t0) / 1000);
      loop();
    });
  }
  function still() {
    frame(0);
  }
  var io = new IntersectionObserver(function (e) {
    visible = e[0].isIntersecting;
    if (visible) loop();
  });
  io.observe(hero);
  addEventListener("resize", size);
  if (reduce) {
    still();
    addEventListener("scroll", still, { passive: true });
    addEventListener("resize", still);
  } else loop();
  SYM.onDispose(function () {
    stopped = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    removeEventListener("resize", size);
    removeEventListener("scroll", still);
    removeEventListener("resize", still);
    sc.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        var m = o.material;
        if (m.map) m.map.dispose();
        if (m.bumpMap) m.bumpMap.dispose();
        m.dispose();
      }
    });
    rd.dispose();
  });
};
