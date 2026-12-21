/* UI: Publications. A pinned, scroll-driven WebGL scene. The section sticks to the viewport while the page scrolls:
   headline, then intro, then the channel list and 3D stage appear; four stages then play in turn, tied to scroll:
   1 papers are selected into a Word file that closes, 2 ring of selected papers, 3 partner network, 4 scanned archive.
   After the last stage the section releases and the page moves on. */
(function () {
  var sec = document.getElementById("publications"),
    cv = document.getElementById("pubCanvas");
  if (!sec || !cv) return;
  var track = sec.querySelector(".pubtrack"),
    tabs = [].slice.call(sec.querySelectorAll(".pubtabs [role=tab]")),
    stage = document.getElementById("pubStage"),
    capN = sec.querySelector(".pubcap b"),
    capT = sec.querySelector(".pubcap span"),
    capS = sec.querySelector(".pubcap em"),
    stepTxt = "";
  var S0 = 0.12,
    L = 0.2,
    PHMAX = 7.4,
    cur = -1,
    gu = 0,
    pT = 0,
    sp = 0,
    visible = false,
    switchT = performance.now(),
    snap = SYM.reduce,
    ti = 0,
    bv = [-1, -1, -1, -1],
    cls = {};
  var STEPS = [
    "",
    "Highlighting selected work",
    "",
    "Scanning the digital archive",
  ];

  function flag(n, on) {
    if (cls[n] !== on) {
      cls[n] = on;
      sec.classList.toggle(n, on);
    }
  }
  function readScroll() {
    var r = track.getBoundingClientRect(),
      vh = innerHeight,
      tot = Math.max(1, r.height - vh);
    pT = Math.min(1, Math.max(0, -r.top / tot));
    flag("head-on", r.top < vh * 0.6);
    flag("p-on", pT > 0.02);
    flag("s-on", pT > 0.045);
    flag("l-on", pT > 0.07);
    flag("scrolled", pT > 0.02);
  }
  function stageOf(p) {
    var q = (p - S0) / L,
      i = Math.floor(q);
    if (q <= 0) return [0, 0];
    if (i > 3) return [3, 1];
    return [i, q - i];
  }
  function setCur(i) {
    cur = i;
    switchT = performance.now();
    tabs.forEach(function (t, k) {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
    });
    capN.textContent = "0" + (i + 1);
    capT.textContent = tabs[i].getAttribute("data-t");
  }
  /* advances smoothed progress, stage, tab bars and caption; shared by the WebGL and fallback paths */
  function logic(dt) {
    sp = snap ? pT : sp + (pT - sp) * (1 - Math.exp(-dt * 6));
    var st = stageOf(sp);
    if (st[0] !== cur) setCur(st[0]);
    gu = st[1];
    var ph = gu * PHMAX;
    for (var k = 0; k < 4; k++) {
      var v = k < cur ? 1 : k === cur ? gu : 0;
      if (Math.abs(v - bv[k]) > 0.003) {
        bv[k] = v;
        tabs[k].style.setProperty("--u", v);
      }
    }
    var tx =
      cur === 2
        ? gu < 0.3
          ? "Submitting papers"
          : gu < 0.62
            ? "Peer review in progress"
            : "Accepted papers reach channels"
        : cur === 0
          ? ph < 1.6
            ? "Gathering papers"
            : ph < 3
              ? "Selecting papers"
              : ph < 5.5
                ? "Adding to the Word file"
                : "File closed"
          : cur === 3
            ? gu > 0.93
              ? "Archive searchable"
              : "Indexing " +
                Math.min(24, Math.round(gu * 26)) +
                " of 24 papers"
            : STEPS[cur];
    if (tx !== stepTxt) {
      stepTxt = tx;
      capS.textContent = tx;
    }
    return ph;
  }
  function goTo(i) {
    var r = track.getBoundingClientRect(),
      tot = r.height - innerHeight;
    scrollTo({
      top: scrollY + r.top + tot * (S0 + i * L + L * 0.9),
      behavior: SYM.reduce ? "auto" : "smooth",
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      goTo(i);
    });
    t.addEventListener("keydown", function (e) {
      var k = e.key,
        n = tabs.length,
        j = -1;
      if (k === "ArrowDown" || k === "ArrowRight") j = (i + 1) % n;
      else if (k === "ArrowUp" || k === "ArrowLeft") j = (i - 1 + n) % n;
      if (j > -1) {
        e.preventDefault();
        goTo(j);
        tabs[j].focus();
      }
    });
  });

  /* ---------- WebGL ---------- */
  var draw = null,
    rd =
      window.THREE && SYM.createRenderer && SYM.paperTex
        ? SYM.createRenderer(cv)
        : null;
  function onScroll() {
    readScroll();
    if (!rd) {
      snap = true;
      logic(0);
    } else if (SYM.reduce && draw) draw();
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", readScroll);
  SYM.onDispose(function () {
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", readScroll);
  });
  readScroll();
  sp = pT;
  if (!rd) {
    stage.classList.add("nogl");
    snap = true;
    logic(0);
    return;
  }

  var N = 24,
    V3 = THREE.Vector3,
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));
  var dl = new THREE.DirectionalLight(0xffffff, 1.5);
  dl.position.set(3, 6, 7);
  scene.add(dl);
  var pl = new THREE.PointLight(0xf2b33d, 0.9, 34);
  pl.position.set(-5, -2, 4);
  scene.add(pl);
  var pl2 = new THREE.PointLight(0x99e6e3, 0.6, 34);
  pl2.position.set(5, 3, 3);
  scene.add(pl2);
  var root = new THREE.Group();
  scene.add(root);

  var texs = [],
    s,
    i;
  for (s = 0; s < 6; s++) texs.push(SYM.paperTex(s));
  var geos = [0.03, 0.06, -0.04].map(function (c) {
    var g = new THREE.PlaneGeometry(1.5, 2, 8, 10),
      p = g.attributes.position;
    for (var j = 0; j < p.count; j++) {
      var x = p.getX(j);
      p.setZ(j, c * x * x);
    }
    g.computeVertexNormals();
    return g;
  });
  var gold = new THREE.Color(0xf2b33d),
    cyan = new THREE.Color(0x7fdfdc),
    sheets = [];
  for (i = 0; i < N; i++) {
    var m = new THREE.MeshStandardMaterial({
      map: texs[i % 6],
      roughness: 0.88,
      metalness: 0,
      side: THREE.DoubleSide,
      emissive: gold,
      emissiveIntensity: 0,
    });
    var mesh = new THREE.Mesh(geos[i % 3], m);
    mesh.position.set(
      (Math.random() - 0.5) * 12,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 6 - 2,
    );
    mesh.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    mesh.scale.setScalar(0.3);
    root.add(mesh);
    sheets.push(mesh);
  }

  /* state 1: a Word file (Proceedings.docx) that opens, receives the selected papers and closes */
  function ctex(w, h, fn) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d"), w, h);
    var tx = new THREE.CanvasTexture(c);
    tx.encoding = THREE.sRGBEncoding;
    tx.anisotropy = 8;
    return tx;
  }
  var coverTex = ctex(512, 682, function (x, w, h) {
    var g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#51d3cf");
    g.addColorStop(1, "#128690");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,255,255,.12)";
    x.fillRect(0, 0, w, 16);
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = "700 300px Arial, Helvetica, sans-serif";
    x.fillText("W", w / 2, h * 0.4);
    x.fillStyle = "rgba(255,255,255,.92)";
    for (var k = 0; k < 3; k++)
      x.fillRect(84, h * 0.66 + k * 22, w - 168 - (k === 2 ? 120 : 0), 8);
    x.font = "600 26px Arial, Helvetica, sans-serif";
    x.fillText("Proceedings.docx", w / 2, h - 48);
  });
  var pageTex = ctex(512, 682, function (x, w, h) {
    x.fillStyle = "#fcfefe";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#2bcad6";
    x.fillRect(0, 0, w, 64);
    x.fillStyle = "rgba(18,134,144,.22)";
    for (var k = 0; k < 14; k++)
      x.fillRect(48, 110 + k * 34, w - 96 - (k % 4 === 3 ? 150 : 0), 7);
  });
  var eb = new THREE.MeshStandardMaterial({
      color: 0x259490,
      roughness: 0.5,
      metalness: 0.1,
    }),
    fm = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.5 }),
    im = new THREE.MeshStandardMaterial({ color: 0xdff6f8, roughness: 0.7 }),
    dm = new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.8 });
  var file = new THREE.Group();
  file.position.y = -0.55;
  root.add(file);
  var board = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2, 0.04), [
    eb,
    eb,
    eb,
    eb,
    dm,
    eb,
  ]);
  board.position.z = 0.02;
  var wl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2, 0.2), eb);
  wl.position.set(-0.73, 0, 0.1);
  var wr = wl.clone();
  wr.position.x = 0.73;
  var wt = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.04, 0.2), eb);
  wt.position.set(0, 0.98, 0.1);
  var wb = wt.clone();
  wb.position.y = -0.98;
  var hinge = new THREE.Group();
  hinge.position.set(-0.75, 0, 0.23);
  var cover = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2, 0.06), [
    eb,
    eb,
    eb,
    eb,
    fm,
    im,
  ]);
  cover.position.x = 0.75;
  hinge.add(cover);
  file.add(board, wl, wr, wt, wb, hinge);
  var pulse = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.022, 8, 72),
    new THREE.MeshBasicMaterial({
      color: 0xf2b33d,
      transparent: true,
      opacity: 0,
    }),
  );
  pulse.position.set(0, -0.55, 0.3);
  pulse.visible = false;
  root.add(pulse);

  /* state 3: peer-review pipeline: submitted papers pass a review lens (reviewers orbit it), accepted ones reach publication channels */
  var GX = -0.5,
    CX = 2.7,
    CH_Y = [1.95, 0.65, -0.65, -1.95],
    CH_N = ["Proceedings", "Partner journal", "Special issue", "Edited volume"];
  var review = new THREE.Group();
  root.add(review);
  function lbl(text, w, h, col, font) {
    var tx = ctex(512, Math.round((512 * h) / w), function (x, W, H) {
      x.fillStyle = col;
      x.font = font(H);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillText(text, W / 2, H / 2, W - 24);
    });
    if (THREE.sRGBEncoding) tx.encoding = THREE.sRGBEncoding;
    var m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: tx,
        transparent: true,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      }),
    );
    return m;
  }
  var sans = function (H) {
    return "700 " + Math.round(H * 0.55) + "px Arial, Helvetica, sans-serif";
  };
  var l1 = lbl("SUBMITTED", 1.6, 0.3, "#ffffff", sans);
  l1.position.set(-3, 2.55, 0.1);
  var l2 = lbl("PEER REVIEW", 1.9, 0.3, "#ffe08a", sans);
  l2.position.set(GX, 2.1, 0.2);
  var l3 = lbl("PUBLICATION CHANNELS", 2.8, 0.3, "#ffffff", sans);
  l3.position.set(CX, 2.95, 0.1);
  var l4 = lbl("REVIEWERS DECIDE", 2, 0.26, "#ffffff", sans);
  l4.position.set(GX, -2.1, 0.2);
  l1.scale.set(1.5, 1.5, 1);
  l2.scale.set(1.5, 1.5, 1);
  l4.scale.set(1.5, 1.5, 1);
  l3.scale.set(1.2, 1.2, 1);
  l3.position.x = CX - 0.3;
  review.add(l1, l2, l3, l4);
  var lensGold = new THREE.MeshStandardMaterial({
    color: 0xf2b33d,
    roughness: 0.3,
    metalness: 0.7,
    emissive: gold,
    emissiveIntensity: 0.2,
  });
  var ringA = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.04, 12, 96),
    lensGold,
  );
  ringA.position.set(GX, 0, 0.2);
  var ringB = new THREE.Mesh(
    new THREE.TorusGeometry(1.25, 0.012, 8, 80),
    new THREE.MeshBasicMaterial({
      color: 0xebf6f6,
      transparent: true,
      opacity: 0.5,
    }),
  );
  ringB.position.set(GX, 0, 0.2);
  var lens = new THREE.Mesh(
    new THREE.CircleGeometry(1.52, 64),
    new THREE.MeshBasicMaterial({
      color: 0x99e6e3,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
  );
  lens.position.set(GX, 0, 0.02);
  var rbeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.04, 3),
    new THREE.MeshBasicMaterial({
      color: 0xf2b33d,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
    }),
  );
  rbeam.position.set(GX, 0, 0.16);
  review.add(lens, ringA, ringB, rbeam);
  var orbs = [],
    om = new THREE.MeshStandardMaterial({
      color: 0xb4ecea,
      emissive: 0x99e6e3,
      emissiveIntensity: 1,
      roughness: 0.3,
    });
  for (i = 0; i < 3; i++) {
    var ob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 16), om);
    review.add(ob);
    orbs.push(ob);
  }
  var tileM = new THREE.MeshBasicMaterial({
      color: 0xf4fffe,
      fog: false,
      toneMapped: false,
    }),
    strips = [],
    tiles = [];
  for (i = 0; i < 4; i++) {
    var tl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.62, 0.08), tileM);
    tl.position.set(CX, CH_Y[i], 0);
    var sm_ = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.62, 0.1),
      new THREE.MeshStandardMaterial({
        color: 0xf2b33d,
        roughness: 0.35,
        metalness: 0.5,
        emissive: gold,
        emissiveIntensity: 0.15,
      }),
    );
    sm_.position.set(CX - 0.615, CH_Y[i], 0.01);
    var tt = lbl(CH_N[i], 1.12, 0.3, "#0c3533", function (H) {
      return "700 " + Math.round(H * 0.52) + "px Georgia, serif";
    });
    tt.position.set(CX + 0.06, CH_Y[i] - 0.05, 0.06);
    var tn = lbl("CHANNEL 0" + (i + 1), 1, 0.16, "#7a4600", function (H) {
      return "700 " + Math.round(H * 0.65) + "px Arial, sans-serif";
    });
    tn.position.set(CX + 0.06, CH_Y[i] + 0.18, 0.06);
    review.add(tl, sm_, tt, tn);
    strips.push(sm_);
  }

  /* state 4: scan bar */
  var scan = new THREE.Group();
  root.add(scan);
  var bar = new THREE.Mesh(
      new THREE.PlaneGeometry(0.05, 5.6),
      new THREE.MeshBasicMaterial({
        color: 0xf2b33d,
        transparent: true,
        opacity: 0.95,
      }),
    ),
    glow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 5.6),
      new THREE.MeshBasicMaterial({
        color: 0xf2b33d,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
      }),
    );
  bar.position.z = 0.12;
  glow.position.z = 0.1;
  scan.add(glow, bar);
  var sweep = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 5.6),
    new THREE.MeshBasicMaterial({
      color: 0x7fdfdc,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
    }),
  );
  sweep.position.z = 0.2;
  scan.add(sweep);
  var srch = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.53),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      map: ctex(640, 100, function (x, w, h) {
        x.fillStyle = "#269894";
        x.fillRect(0, 0, w, h);
        x.strokeStyle = "#7fdfdc";
        x.lineWidth = 3;
        x.strokeRect(2, 2, w - 4, h - 4);
        x.fillStyle = "#d9f5f4";
        x.font = "500 34px Arial, sans-serif";
        x.textAlign = "left";
        x.textBaseline = "middle";
        x.fillText("\u2315  Search 24 indexed papers", 28, h / 2);
      }),
    }),
  );
  srch.position.set(0, 2.9, 0.3);
  srch.visible = false;
  root.add(srch);

  /* gold dust */
  var dn = 200,
    dp = new Float32Array(dn * 3);
  for (i = 0; i < dn * 3; i++)
    dp[i] = (Math.random() - 0.5) * (i % 3 === 2 ? 8 : 13);
  var dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  var dust = new THREE.Points(
    dg,
    new THREE.PointsMaterial({
      color: 0xf2b33d,
      size: 0.05,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    }),
  );
  scene.add(dust);

  /* ---------- layouts ---------- */
  var T = { p: new V3(), e: new THREE.Euler(), s: 1, em: 0 },
    q = new THREE.Quaternion(),
    barX = 0;
  function sm(x) {
    return x * x * (3 - 2 * x);
  }
  function c01(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function uOf(i) {
    return c01((gu - 0.06 - i * 0.019) / 0.44);
  }
  function layout(st, i, t, ph) {
    var p = T.p,
      e = T.e;
    T.em = 0;
    T.dg = 0;
    e.set(0, 0, 0);
    if (st === 0) {
      var sel = i % 3 === 0,
        ix = (i / 3) | 0;
      if (ph < 1.6) {
        p.set(
          (i - 11.5) * 0.26,
          2.35 - Math.abs(i - 11.5) * 0.02,
          0.2 + i * 0.004,
        );
        e.set(0, 0, (11.5 - i) * 0.035);
        T.s = 0.5;
      } else if (sel) {
        if (ph < 3 + ix * 0.22) {
          p.set((ix - 3.5) * 0.62, 1.35, 0.5);
          T.s = 0.5;
          T.em = 0.55;
        } else {
          p.set(0, -0.55, 0.075 + ix * 0.008);
          T.s = 1;
        }
      } else {
        p.set((i - 11.5) * 0.3, 4.6, -2.5);
        T.s = 0.01;
      }
    } else if (st === 1) {
      var ring = i % 2,
        idx = i >> 1,
        a = (idx / 12) * 6.2832 + (ring ? -1 : 1) * t * 0.22 + ring * 0.26,
        hl = idx % 4 === 0,
        R = 2.7 + (hl ? 0.4 : 0);
      p.set(Math.sin(a) * R, ring ? -1.05 : 1.05, Math.cos(a) * R);
      e.set(0, a, 0);
      T.s = hl ? 0.95 : 0.72;
      T.em = hl ? 0.32 : 0;
    } else if (st === 2) {
      var rej = i % 4 === 3,
        jj = i - ((i / 4) | 0),
        ch = jj % 4,
        kk = (jj / 4) | 0,
        u = uOf(i),
        sx = -3 + (i % 3) * 0.16,
        sy = (((i / 3) | 0) - 3.5) * 0.5,
        sz = (i % 3) * 0.02;
      if (u < 0.5) {
        var a1 = sm(u / 0.5);
        p.set(sx + (GX - sx) * a1, sy * (1 - 0.65 * a1), sz + (0.1 - sz) * a1);
        T.s = 0.3 + 0.04 * a1;
        T.em = a1 > 0.7 ? 0.55 * sm((a1 - 0.7) / 0.3) : 0;
      } else {
        var b1 = sm((u - 0.5) / 0.5),
          gy = sy * 0.35;
        if (!rej) {
          p.set(
            GX + (2.1 + kk * 0.2 - GX) * b1,
            gy + (CH_Y[ch] - gy) * b1,
            0.1 + 0.02 * kk * b1,
          );
          e.set(0, 0, (kk - 2) * 0.05 * b1);
          T.s = 0.34 - 0.14 * b1;
          T.em = 0.55 * (1 - b1);
        } else {
          p.set(
            GX + (-2.1 - GX) * b1,
            gy + (-2.8 - (i % 3) * 0.12 - gy) * b1,
            0.1,
          );
          e.set(0, 0, b1 * 0.9);
          T.s = 0.34 - 0.18 * b1;
        }
      }
    } else {
      var c = i % 6,
        rw = (i / 6) | 0;
      var d = Math.max(0, 1 - Math.abs((c - 2.5) * 1.08 - barX) / 0.9),
        dn = (c - 2.5) * 1.08 < barX - 0.15;
      p.set((c - 2.5) * 1.08, (1.5 - rw) * 1.3, 0.3 * d + (dn ? 0.12 : 0));
      T.s = 0.5 + (dn ? 0.06 : 0);
      T.dg = dn ? 1 : 0;
      T.em = Math.max(d * 0.55, dn ? 0.24 : 0);
    }
  }
  var RT = [
      [-0.08, 0.12, 1],
      [-0.26, 0, 1],
      [0, 0, 1],
      [-0.06, -0.2, 1],
    ],
    rx = RT[0][0],
    ry = RT[0][1],
    rs = RT[0][2],
    px = 0,
    py = 0,
    tx = 0,
    ty = 0,
    sB = 0,
    sN = 0,
    sS = 0,
    ca = 0,
    t = 0,
    last = performance.now(),
    raf = 0;

  function render(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    var ph = logic(dt);
    if (!SYM.reduce) ti += dt;
    t = sp * 36;
    barX = -3.4 + gu * 6.8;
    var sec_ = (now - switchT) / 1000;
    for (var i = 0; i < N; i++) {
      layout(cur, i, t, ph);
      var m = sheets[i],
        k = snap ? 1 : 1 - Math.exp(-dt * (sec_ < i * 0.018 ? 0.6 : 4.2));
      m.position.lerp(T.p, k);
      q.setFromEuler(T.e);
      m.quaternion.slerp(q, k);
      m.scale.setScalar(m.scale.x + (T.s - m.scale.x) * k);
      m.material.emissiveIntensity += (T.em - m.material.emissiveIntensity) * k;
      m.material.emissive.lerp(T.dg ? cyan : gold, k);
    }
    var k2 = snap ? 1 : 1 - Math.exp(-dt * 2.6);
    px += (tx - px) * k2;
    py += (ty - py) * k2;
    rx += (RT[cur][0] - rx) * k2;
    ry += (RT[cur][1] - ry) * k2;
    rs += (RT[cur][2] - rs) * k2;
    root.rotation.x = rx + py * 0.09;
    root.rotation.y =
      ry + px * 0.22 + (cur === 0 ? Math.sin(ti * 0.45) * 0.07 : 0);
    root.scale.setScalar(rs);
    root.position.y = Math.sin(ti * 0.8) * 0.07;
    sB += ((cur === 0 ? 1 : 0.001) - sB) * k2;
    sN += ((cur === 2 ? 1 : 0.001) - sN) * k2;
    sS += ((cur === 3 ? 1 : 0.001) - sS) * k2;
    file.scale.setScalar(1.1 * sB);
    file.visible = sB > 0.03;
    var cta = cur === 0 && ph > 0.5 && ph < 5.5 ? -2.35 : 0;
    ca += (cta - ca) * (snap ? 1 : 1 - Math.exp(-dt * 4.5));
    hinge.rotation.y = ca;
    if (cur === 0 && ph > 5.7 && ph < 6.9) {
      var u = (ph - 5.7) / 1.2;
      pulse.visible = true;
      pulse.scale.setScalar(0.7 + u * 1.5);
      pulse.material.opacity = (1 - u) * 0.9;
    } else pulse.visible = false;
    review.scale.setScalar(sN);
    review.visible = sN > 0.03;
    if (cur === 2) {
      var arr = [0, 0, 0, 0],
        gate = 0,
        o;
      for (o = 0; o < N; o++) {
        var uo = uOf(o);
        if (o % 4 !== 3)
          arr[(o - ((o / 4) | 0)) % 4] += sm(c01((uo - 0.8) / 0.2));
        gate += Math.max(0, 1 - Math.abs(uo - 0.5) / 0.12);
      }
      for (o = 0; o < 4; o++)
        strips[o].material.emissiveIntensity = 0.15 + (arr[o] / 5) * 1.1;
      lensGold.emissiveIntensity = 0.2 + Math.min(1, gate / 3) * 0.9;
      rbeam.material.opacity = 0.35 + Math.min(1, gate / 3) * 0.5;
    }
    for (var q2 = 0; q2 < 3; q2++) {
      var oa = ti * 0.9 + q2 * 2.094 + gu * 5;
      orbs[q2].position.set(GX + Math.cos(oa) * 1.55, Math.sin(oa) * 1.55, 0.2);
    }
    scan.scale.setScalar(sS);
    scan.visible = sS > 0.03;
    scan.position.x = barX;
    sweep.scale.x = barX + 3.401;
    sweep.position.x = (-barX - 3.4) / 2;
    var so = cur === 3 ? sm(c01((gu - 0.8) / 0.15)) : 0;
    srch.visible = so > 0.01;
    srch.material.opacity = so;
    srch.scale.setScalar(0.9 + 0.1 * so);
    dust.rotation.y = ti * 0.03 + t * 0.02;
    dust.rotation.x = ti * 0.015;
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
  draw = function () {
    render(performance.now());
  };

  function resize() {
    var w = stage.clientWidth || 600,
      h = stage.clientHeight || 600,
      asp = w / h;
    rd.setSize(w, h, false);
    cam.aspect = asp;
    cam.position.set(0, 1.1, Math.max(11.5, 11.4 / asp));
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
    if (SYM.reduce) draw();
  }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(resize);
    ro.observe(stage);
    SYM.onDispose(function () {
      ro.disconnect();
    });
  }
  addEventListener("resize", resize);
  resize();

  stage.addEventListener("pointermove", function (e) {
    var r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  stage.addEventListener("pointerleave", function () {
    tx = ty = 0;
  });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (es) {
        visible = es[0].isIntersecting;
        if (visible) {
          readScroll();
          sp = pT;
          start();
          if (SYM.reduce) draw();
        } else stop();
      },
      { threshold: 0 },
    );
    io.observe(sec);
    SYM.onDispose(function () {
      io.disconnect();
    });
  } else {
    visible = true;
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });

  SYM.onDispose(function () {
    stop();
    sheets.forEach(function (m) {
      m.material.dispose();
    });
    geos.forEach(function (g) {
      g.dispose();
    });
    texs.forEach(function (x) {
      x.dispose();
    });
    rd.dispose();
  });
  snap = SYM.reduce;
  draw();
})();
