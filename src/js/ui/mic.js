/* UI: Call for papers. A procedural vintage microphone (Three.js r128): chrome grille bars over black foam, slotted caps,
   swivel yoke, ON/OFF switch plate, stand tube and XLR cable, lit by a studio reflection map.
   Pointer and scroll turn it; clicking the mic flips the switch, which turns the "on air" waves on and off. */
(function () {
  var st = document.getElementById("micStage"),
    cv = document.getElementById("micCanvas");
  if (!st || !cv || !window.THREE || !SYM.createRenderer) return;
  var rd = SYM.createRenderer(cv);
  if (!rd) {
    st.classList.add("nogl");
    return;
  }
  var X = THREE,
    V3 = X.Vector3,
    scene = new X.Scene(),
    cam = new X.PerspectiveCamera(27, 1, 0.1, 60);
  rd.toneMappingExposure = 1.15;
  function cnv(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  /* studio reflections: dark room, bright softboxes, a gold and a violet strip */
  var ec = cnv(1024, 512),
    ex = ec.getContext("2d"),
    g = ex.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#228985");
  g.addColorStop(0.45, "#405554");
  g.addColorStop(0.52, "#e0e9e9");
  g.addColorStop(0.6, "#3c8d8a");
  g.addColorStop(1, "#21827f");
  ex.fillStyle = g;
  ex.fillRect(0, 0, 1024, 512);
  [
    [120, 90, 150, 170, "#fff"],
    [420, 60, 200, 60, "#fff6e6"],
    [700, 100, 120, 200, "#fff"],
    [880, 150, 60, 260, "#F2B33D"],
    [20, 170, 50, 200, "#b4ecea"],
    [540, 300, 260, 26, "#fff"],
  ].forEach(function (b) {
    ex.fillStyle = b[4];
    ex.fillRect(b[0], b[1], b[2], b[3]);
  });
  var et = new X.CanvasTexture(ec);
  et.mapping = X.EquirectangularReflectionMapping;
  et.encoding = X.sRGBEncoding;
  scene.environment = new X.PMREMGenerator(rd).fromEquirectangular(et).texture;
  var kl = new X.DirectionalLight(0xfff1dc, 1.1);
  kl.position.set(3, 4, 6);
  scene.add(kl);
  var rl = new X.DirectionalLight(0xadeae8, 0.9);
  rl.position.set(-5, 1, -3);
  scene.add(rl);

  /* head: a superellipsoid capsule, parametrised by height so the alpha map can be painted in y */
  var P = 3.3,
    E2 = 2.5,
    A = 0.75,
    B = 1.45,
    D = 0.58,
    NU = 96,
    NV = 90;
  function prof(Y) {
    return Math.pow(Math.max(0, 1 - Math.pow(Math.abs(Y), P)), 1 / P);
  }
  function sc(v) {
    return Math.sign(v) * Math.pow(Math.abs(v), 2 / E2);
  }
  function pt(y, th, k, off) {
    var mm = prof(y / (B * k)),
      c = sc(Math.cos(th)),
      s = sc(Math.sin(th));
    return new V3((A * k * mm + off) * c, y, (D * k * mm + off) * s);
  }
  function thOf(u) {
    return Math.PI / 2 + (u - 0.5) * Math.PI * 2;
  }
  function shell(k) {
    var pos = [],
      uv = [],
      ix = [],
      i,
      j;
    for (j = 0; j <= NV; j++) {
      var t = -Math.PI / 2 + (Math.PI * j) / NV,
        Y = Math.sin(t);
      for (i = 0; i <= NU; i++) {
        var p = pt(Y * B * k, thOf(i / NU), k, 0);
        pos.push(p.x, p.y, p.z);
        uv.push(i / NU, (Y + 1) / 2);
      }
    }
    for (j = 0; j < NV; j++)
      for (i = 0; i < NU; i++) {
        var a = j * (NU + 1) + i,
          b = a + NU + 1;
        ix.push(a, b, a + 1, b, b + 1, a + 1);
      }
    var ge = new X.BufferGeometry();
    ge.setAttribute("position", new X.Float32BufferAttribute(pos, 3));
    ge.setAttribute("uv", new X.Float32BufferAttribute(uv, 2));
    ge.setIndex(ix);
    ge.computeVertexNormals();
    var n = ge.attributes.normal;
    for (j = 0; j <= NV; j++) {
      var s0 = j * (NU + 1),
        s1 = s0 + NU,
        nx = n.getX(s0) + n.getX(s1),
        ny = n.getY(s0) + n.getY(s1),
        nz = n.getZ(s0) + n.getZ(s1),
        l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      n.setXYZ(s0, nx / l, ny / l, nz / l);
      n.setXYZ(s1, nx / l, ny / l, nz / l);
    }
    return ge;
  }
  /* alpha map: carves the grille window and the slots in the top and bottom caps */
  var ac = cnv(1024, 1024),
    ax = ac.getContext("2d");
  ax.fillStyle = "#fff";
  ax.fillRect(0, 0, 1024, 1024);
  ax.fillStyle = "#000";
  function py(y) {
    return (1 - (y + B) / (2 * B)) * 1024;
  }
  ax.fillRect(0.126 * 1024, py(1.13), 0.748 * 1024, py(-0.85) - py(1.13));
  function slot(cu, wu, y0, y1) {
    var w = wu * 1024,
      x0 = cu * 1024 - w / 2,
      t = py(y1),
      b = py(y0),
      r = w / 2;
    ax.beginPath();
    ax.moveTo(x0, b);
    ax.lineTo(x0, t + r);
    ax.arc(x0 + r, t + r, r, Math.PI, 0);
    ax.lineTo(x0 + w, b);
    ax.closePath();
    ax.fill();
  }
  var i;
  for (i = -3; i <= 3; i++) slot(0.5 + i * 0.062, 0.04, -1.33, -0.97);
  for (i = -2; i <= 2; i++) slot(0.5 + i * 0.07, 0.05, 1.22, 1.38);
  var chrome = new X.MeshStandardMaterial({
      color: 0xd5e0e0,
      metalness: 1,
      roughness: 0.3,
      side: X.DoubleSide,
      alphaMap: new X.CanvasTexture(ac),
      alphaTest: 0.5,
    }),
    bar = new X.MeshStandardMaterial({
      color: 0xeef4f4,
      metalness: 1,
      roughness: 0.14,
    }),
    satin = new X.MeshStandardMaterial({
      color: 0x7d8491,
      metalness: 1,
      roughness: 0.42,
      envMapIntensity: 0.32,
    });
  /* foam: dark speckle, also used as a bump map */
  var fc = cnv(256, 256),
    fx = fc.getContext("2d");
  fx.fillStyle = "#08080a";
  fx.fillRect(0, 0, 256, 256);
  for (i = 0; i < 5000; i++) {
    fx.fillStyle = i % 3 ? "#293b3b" : "#1b1b1f";
    fx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  var ft = new X.CanvasTexture(fc);
  ft.wrapS = ft.wrapT = X.RepeatWrapping;
  ft.repeat.set(10, 6);
  var foam = new X.MeshStandardMaterial({
    color: 0x9a9a9a,
    map: ft,
    bumpMap: ft,
    bumpScale: 2,
    roughness: 1,
    metalness: 0,
    side: X.DoubleSide,
  });
  var mic = new X.Group();
  scene.add(mic);
  var head = new X.Group();
  mic.add(head);
  head.add(new X.Mesh(shell(1), chrome), new X.Mesh(shell(0.955), foam));
  function tube(pts, r, mat) {
    var m = new X.Mesh(
      new X.TubeGeometry(
        new X.CatmullRomCurve3(pts),
        pts.length * 3,
        r,
        10,
        false,
      ),
      mat,
    );
    head.add(m);
  }
  var k, y, n;
  for (k = 0; k < 9; k++) {
    y = -0.85 + k * (1.98 / 8);
    var pts = [];
    for (n = 0; n <= 44; n++)
      pts.push(pt(y, thOf(0.126 + (0.748 * n) / 44), 1, 0.012));
    tube(pts, 0.068, bar);
  }
  [0.126, 0.874].forEach(function (u) {
    var pts = [];
    for (n = 0; n <= 16; n++)
      pts.push(pt(-0.85 + (1.98 * n) / 16, thOf(u), 1, 0.012));
    tube(pts, 0.05, satin);
  });
  var cs = [];
  for (n = 0; n <= 40; n++)
    cs.push(pt(-1.37 + (2.74 * n) / 40, Math.PI / 2, 1, 0.03));
  tube(cs, 0.048, bar);
  /* everything below the head hangs from one group */
  var below = new X.Group();
  below.position.y = -0.25;
  mic.add(below);
  function box(w, h, d, mat, x, yy, z, par) {
    var m = new X.Mesh(new X.BoxGeometry(w, h, d), mat);
    m.position.set(x, yy, z || 0);
    (par || below).add(m);
    return m;
  }
  function cyl(r1, r2, h, seg, mat, x, yy, z, par) {
    var m = new X.Mesh(new X.CylinderGeometry(r1, r2, h, seg), mat);
    m.position.set(x, yy, z || 0);
    (par || below).add(m);
    return m;
  }
  box(0.8, 0.3, 0.44, satin, 0, -1.28, 0);
  box(0.2, 0.86, 0.3, satin, 0, -1.74, 0);
  box(0.15, 0.66, 0.3, satin, -0.4, -1.55, 0);
  box(0.15, 0.66, 0.3, satin, 0.4, -1.55, 0);
  var kn = cyl(0.2, 0.2, 0.16, 32, bar, -0.52, -1.62, 0);
  kn.rotation.z = Math.PI / 2;
  var nut = cyl(0.22, 0.22, 0.14, 6, satin, 0.52, -1.62, 0);
  nut.rotation.z = Math.PI / 2;
  box(
    0.04,
    0.3,
    0.05,
    new X.MeshStandardMaterial({ color: 0x222, roughness: 0.6 }),
    0.6,
    -1.62,
    0,
  );
  /* switch housing: black body, ribbed side, silver plate with ON / OFF */
  var blk = new X.MeshStandardMaterial({
    color: 0x060607,
    roughness: 0.7,
    metalness: 0,
    envMapIntensity: 0.25,
  });
  box(0.74, 1.34, 0.5, blk, 0, -2.72, 0);
  for (i = 0; i < 26; i++)
    box(
      0.05,
      0.035,
      0.54,
      new X.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.4 }),
      0.385,
      -2.1 - i * 0.047 - 0.6 + 0.6,
      0,
    );
  var pc = cnv(256, 512),
    px = pc.getContext("2d");
  px.fillStyle = "#e6ecec";
  px.fillRect(0, 0, 256, 512);
  px.strokeStyle = "#a9abb3";
  px.lineWidth = 6;
  px.strokeRect(3, 3, 250, 506);
  [50, 462].forEach(function (yy) {
    px.fillStyle = "#9a9ca5";
    px.beginPath();
    px.arc(128, yy, 16, 0, 7);
    px.fill();
    px.fillStyle = "#555";
    px.fillRect(112, yy - 2, 32, 4);
  });
  px.fillStyle = "#222";
  px.font = "600 34px Arial, sans-serif";
  px.textAlign = "center";
  px.fillText("ON", 128, 108);
  px.fillText("OFF", 128, 448);
  px.fillStyle = "#111";
  px.fillRect(86, 150, 84, 212);
  var plate = new X.Mesh(
    new X.PlaneGeometry(0.5, 1.0),
    new X.MeshStandardMaterial({
      map: (function (t) {
        t.encoding = X.sRGBEncoding;
        t.anisotropy = 8;
        return t;
      })(new X.CanvasTexture(pc)),
      roughness: 0.5,
      metalness: 0.3,
    }),
  );
  plate.position.set(-0.02, -2.72, 0.256);
  below.add(plate);
  var slider = box(0.24, 0.22, 0.1, blk, -0.02, -2.72, 0.3);
  box(0.8, 0.34, 0.54, satin, 0, -3.54, 0);
  cyl(0.17, 0.17, 0.08, 32, bar, 0, -3.78, 0);
  /* stand tube and XLR cable */
  cyl(0.14, 0.14, 8, 32, satin, -0.06, -7.75, 0);
  cyl(0.12, 0.12, 0.5, 24, bar, 0.3, -3.95, 0.02);
  cyl(0.075, 0.075, 7.5, 16, blk, 0.3, -8.1, 0.02);
  var ring = cyl(0.15, 0.15, 0.07, 24, bar, 0.3, -4.22, 0.02);
  /* motion and the switch */
  var on = true,
    sy = -2.72 + 0.09,
    tx = 0,
    ty = 0,
    ti = 0,
    last = performance.now(),
    raf = 0,
    vis = false;
  cam.position.set(0, -3.6, 13.2);
  cam.lookAt(0, -1.7, 0);
  function render(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!SYM.reduce) ti += dt;
    var r = st.getBoundingClientRect(),
      p = (innerHeight - r.top) / (innerHeight + r.height);
    mic.rotation.y = SYM.reduce
      ? 0.35
      : Math.sin(ti * 0.5) * 0.28 + tx * 0.45 + (p - 0.5) * 1.1;
    mic.rotation.x = ty * 0.06;
    sy += ((on ? -2.72 + 0.09 : -2.72 - 0.09) - sy) * Math.min(1, dt * 14 || 1);
    slider.position.y = sy;
    rd.render(scene, cam);
  }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    render(now);
  }
  function start() {
    if (!raf && !SYM.reduce) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  }
  function stop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  function size() {
    var w = st.clientWidth || 300,
      h = st.clientHeight || 420;
    rd.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    if (SYM.reduce) render(performance.now());
  }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(size);
    ro.observe(st);
    SYM.onDispose(function () {
      ro.disconnect();
    });
  }
  addEventListener("resize", size);
  size();
  function toggle() {
    on = !on;
    st.classList.toggle("on", on);
    st.setAttribute("aria-pressed", on);
    if (SYM.reduce) {
      sy = on ? -2.72 + 0.09 : -2.72 - 0.09;
      render(performance.now());
    }
  }
  st.addEventListener("click", toggle);
  st.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  });
  st.addEventListener("pointermove", function (e) {
    var b = st.getBoundingClientRect();
    tx = ((e.clientX - b.left) / b.width - 0.5) * 2;
    ty = ((e.clientY - b.top) / b.height - 0.5) * 2;
  });
  st.addEventListener("pointerleave", function () {
    tx = ty = 0;
  });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        vis = es[0].isIntersecting;
        if (vis) {
          start();
          if (SYM.reduce) render(performance.now());
        } else stop();
      },
      { threshold: 0 },
    );
    io.observe(st);
    SYM.onDispose(function () {
      io.disconnect();
    });
  } else start();
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (vis) start();
  });
  SYM.onDispose(function () {
    stop();
    rd.dispose();
  });
  render(performance.now());
})();
