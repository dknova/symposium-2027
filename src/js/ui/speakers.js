/* UI: Speakers. Three physically based Three.js (r128) scenes, one per keynote row: a glass AI core with a pulsing nucleus, neural lattice and orbiting rings (AI),
   a procedural Earth-like planet with clouds, atmosphere and a moon (climate) and a ball-and-stick molecule with orbiting electrons (life sciences).
   Each scene only renders while its row is on screen; the pointer tilts it and hovering the row speeds it up.
   The inline SVG art stays underneath as the fallback when WebGL is unavailable. */
(function () {
  var arts = document.querySelectorAll(".spk .art[data-scene]");
  if (!arts.length || !window.THREE || !SYM.createRenderer) return;
  var X = THREE,
    TAU = Math.PI * 2;
  function sprite() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d"),
      r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,255,255,1)");
    r.addColorStop(0.35, "rgba(255,255,255,.8)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    return new X.CanvasTexture(c);
  }
  var spr = sprite();
  function rgb(h) {
    var c = new X.Color(h);
    return [c.r, c.g, c.b];
  }
  var GOLD = rgb(0xf2b33d),
    LIL = rgb(0xd4f4f3),
    VIO = rgb(0x99e6e3);
  function dyn(a) {
    a.setUsage(X.DynamicDrawUsage);
    return a;
  }
  function points(pos, col, size, op) {
    var g = new X.BufferGeometry();
    g.setAttribute("position", new X.BufferAttribute(pos, 3));
    if (col) g.setAttribute("color", new X.BufferAttribute(col, 3));
    return new X.Points(
      g,
      new X.PointsMaterial({
        size: size,
        map: spr,
        vertexColors: !!col,
        color: col ? 0xffffff : 0xf2b33d,
        transparent: true,
        opacity: op || 1,
        depthWrite: false,
        blending: X.AdditiveBlending,
      }),
    );
  }
  function lines(pos, col, color, op) {
    var g = new X.BufferGeometry();
    g.setAttribute("position", new X.BufferAttribute(pos, 3));
    if (col) g.setAttribute("color", new X.BufferAttribute(col, 3));
    return new X.LineSegments(
      g,
      new X.LineBasicMaterial({
        color: color || 0xffffff,
        vertexColors: !!col,
        transparent: true,
        opacity: op == null ? 1 : op,
        depthWrite: false,
        blending: X.AdditiveBlending,
      }),
    );
  }
  function rnd(n) {
    return Math.floor(Math.random() * n);
  }

  /* Studio environment: a canvas gradient with soft light boxes, prefiltered (PMREM) so glossy surfaces show real reflections */
  function envMap(rd) {
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    var g = c.getContext("2d"),
      gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#7fd9d6");
    gr.addColorStop(0.5, "#279b97");
    gr.addColorStop(1, "#218582");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 256);
    function box(x, y, w, h, col, b) {
      g.shadowColor = col;
      g.shadowBlur = b;
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    }
    box(60, 40, 110, 50, "#ffd88a", 30);
    box(290, 24, 170, 40, "#f1fbfb", 34);
    box(440, 120, 40, 70, "#f2b33d", 24);
    box(200, 150, 90, 18, "#b4ecea", 22);
    var tx = new X.CanvasTexture(c);
    tx.mapping = X.EquirectangularReflectionMapping;
    tx.encoding = X.sRGBEncoding;
    var pm = new X.PMREMGenerator(rd),
      e = pm.fromEquirectangular(tx).texture;
    tx.dispose();
    pm.dispose();
    return e;
  }
  function lights(g, k) {
    g.add(new X.AmbientLight(0x82c8c6, 0.35));
    var a = new X.DirectionalLight(0xfff0d2, k);
    a.position.set(4, 5, 5);
    g.add(a);
    var b = new X.DirectionalLight(0xadeae8, k * 0.5);
    b.position.set(-5, -2, -3);
    g.add(b);
  }
  function phys(c, o) {
    var p = {
      color: c,
      metalness: 0.1,
      roughness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.2,
    };
    for (var k in o) p[k] = o[k];
    return new X.MeshPhysicalMaterial(p);
  }
  var UP = new X.Vector3(0, 1, 0);
  function rod(a, b, r, mat, seg) {
    var d = new X.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
      m = new X.Mesh(new X.CylinderGeometry(r, r, 1, seg || 8), mat);
    m.scale.y = d.length();
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  /* procedural 3D value noise, used for brain folds and planet terrain */
  function h3(x, y, z) {
    var s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function lp(a, b, t) {
    return a + (b - a) * t;
  }
  function vn(x, y, z) {
    var xi = Math.floor(x),
      yi = Math.floor(y),
      zi = Math.floor(z),
      xf = x - xi,
      yf = y - yi,
      zf = z - zi;
    xf = xf * xf * (3 - 2 * xf);
    yf = yf * yf * (3 - 2 * yf);
    zf = zf * zf * (3 - 2 * zf);
    return lp(
      lp(
        lp(h3(xi, yi, zi), h3(xi + 1, yi, zi), xf),
        lp(h3(xi, yi + 1, zi), h3(xi + 1, yi + 1, zi), xf),
        yf,
      ),
      lp(
        lp(h3(xi, yi, zi + 1), h3(xi + 1, yi, zi + 1), xf),
        lp(h3(xi, yi + 1, zi + 1), h3(xi + 1, yi + 1, zi + 1), xf),
        yf,
      ),
      zf,
    );
  }
  function fbm(x, y, z, o) {
    var v = 0,
      a = 0.5;
    for (var i = 0; i < o; i++) {
      v += a * vn(x, y, z);
      x *= 2.03;
      y *= 2.03;
      z *= 2.03;
      a *= 0.5;
    }
    return v;
  }
  function sstep(a, b, x) {
    x = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  /* 1. AI: a glass AI core. A pulsing gold nucleus and a neural lattice sit inside a faceted glass shell, ringed by orbiting satellites */
  function core() {
    var g = new X.Group(),
      i,
      j;
    lights(g, 1.6);
    var shell = new X.Mesh(
      new X.IcosahedronGeometry(1.75, 2),
      phys(0xadeae8, {
        roughness: 0.04,
        metalness: 0,
        transparent: true,
        opacity: 0.2,
        side: X.DoubleSide,
        depthWrite: false,
        envMapIntensity: 2.4,
        flatShading: true,
      }),
    );
    g.add(shell);
    g.add(
      new X.LineSegments(
        new X.WireframeGeometry(new X.IcosahedronGeometry(1.76, 1)),
        new X.LineBasicMaterial({
          color: 0xd4f4f3,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        }),
      ),
    );
    var N = [],
      n = 44,
      E = [];
    for (i = 0; i < n; i++) {
      var y = 1 - (2 * (i + 0.5)) / n,
        r = Math.sqrt(1 - y * y),
        a = i * 2.399,
        k = 0.55 + (0.75 * ((i * 7) % 5)) / 4;
      N.push([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k]);
    }
    var cable = new X.MeshStandardMaterial({
        color: 0xbceeec,
        metalness: 0.7,
        roughness: 0.3,
        transparent: true,
        opacity: 0.55,
        envMapIntensity: 1.2,
      }),
      seen = {};
    N.forEach(function (p, a) {
      var d = N.map(function (q, b) {
        return [Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]), b];
      })
        .sort(function (u, v) {
          return u[0] - v[0];
        })
        .slice(1, 4);
      d.forEach(function (o) {
        var b = o[1],
          key = a < b ? a + "-" + b : b + "-" + a;
        if (!seen[key]) {
          seen[key] = 1;
          E.push([a, b]);
          g.add(rod(p, N[b], 0.012, cable, 6));
        }
      });
    });
    var sh = new X.SphereGeometry(1, 28, 20),
      mi = phys(0xe7f9f8, { emissive: 0x62c7c4, emissiveIntensity: 0.5 }),
      mg = phys(0xf2b33d, {
        metalness: 0.5,
        roughness: 0.2,
        emissive: 0xf2b33d,
        emissiveIntensity: 0.6,
      });
    N.forEach(function (p, i) {
      var s = new X.Mesh(sh, i % 6 == 0 ? mg : mi);
      s.scale.setScalar(i % 6 == 0 ? 0.075 : 0.055);
      s.position.set(p[0], p[1], p[2]);
      g.add(s);
    });
    var nuc = new X.Mesh(
      new X.SphereGeometry(0.34, 48, 32),
      new X.MeshStandardMaterial({
        color: 0xffd27a,
        emissive: 0xf2b33d,
        emissiveIntensity: 2.2,
        roughness: 0.4,
      }),
    );
    g.add(nuc);
    var glow = points(new Float32Array([0, 0, 0]), null, 3.2, 0.6);
    g.add(glow);
    var rings = [],
      RS = [
        [2.35, 0.3, 0, 0xf2b33d],
        [2.7, -0.6, 0.9, 0xd4f4f3],
        [3.05, 0.9, -0.7, 0xf2b33d],
      ];
    RS.forEach(function (c, i) {
      var t = new X.Group();
      t.rotation.set(c[1], c[2], 0);
      var sp = new X.Group();
      t.add(sp);
      sp.add(
        new X.Mesh(
          new X.TorusGeometry(c[0], 0.016, 16, 180),
          new X.MeshStandardMaterial({
            color: c[3],
            metalness: 0.9,
            roughness: 0.25,
            envMapIntensity: 1.6,
          }),
        ),
      );
      var m = new X.Mesh(
        new X.SphereGeometry(0.1, 28, 20),
        phys(c[3], {
          metalness: 0.6,
          roughness: 0.15,
          emissive: c[3],
          emissiveIntensity: 0.7,
        }),
      );
      m.position.set(c[0], 0, 0);
      sp.add(m);
      g.add(t);
      rings.push({ sp: sp, v: (i % 2 ? -1 : 1) * (0.5 + i * 0.18) });
    });
    var P = 30,
      pp = new Float32Array(P * 3),
      ps = [];
    function reset(s) {
      var e = E[rnd(E.length)];
      s.a = N[e[0]];
      s.b = N[e[1]];
      s.t = Math.random() * (s.init ? 1 : 0);
      s.sp = 0.5 + Math.random() * 0.7;
      s.init = 0;
    }
    for (i = 0; i < P; i++) {
      var s = { init: 1 };
      reset(s);
      ps.push(s);
    }
    var pm = points(pp, null, 0.34);
    dyn(pm.geometry.attributes.position);
    g.add(pm);
    return {
      g: g,
      cam: [0, 0, 8.4],
      fov: 40,
      update: function (t, dt) {
        ps.forEach(function (s, i) {
          s.t += dt * s.sp;
          if (s.t >= 1) reset(s);
          pp[i * 3] = lp(s.a[0], s.b[0], s.t);
          pp[i * 3 + 1] = lp(s.a[1], s.b[1], s.t);
          pp[i * 3 + 2] = lp(s.a[2], s.b[2], s.t);
        });
        pm.geometry.attributes.position.needsUpdate = true;
        var k = 1 + 0.14 * Math.sin(t * 2.2);
        nuc.scale.setScalar(k);
        nuc.material.emissiveIntensity = 1.8 + 0.8 * Math.sin(t * 2.2);
        glow.material.opacity = 0.45 + 0.2 * Math.sin(t * 2.2);
        rings.forEach(function (r) {
          r.sp.rotation.z = t * r.v;
        });
        g.rotation.y = t * 0.2 + this.px * 0.6;
        g.rotation.x = 0.25 + this.py * 0.25;
      },
    };
  }

  /* 2. Climate: a planet with procedural continents, oceans that catch the sun, drifting clouds, an atmosphere and a moon */
  function planet() {
    var g = new X.Group(),
      W = 512,
      H = 256,
      i,
      j;
    var cc = document.createElement("canvas"),
      sc = document.createElement("canvas"),
      bc = document.createElement("canvas"),
      kc = document.createElement("canvas");
    [cc, sc, bc, kc].forEach(function (c) {
      c.width = W;
      c.height = H;
    });
    var cx = cc.getContext("2d"),
      sx = sc.getContext("2d"),
      bx = bc.getContext("2d"),
      kx = kc.getContext("2d"),
      cd = cx.createImageData(W, H),
      sd = sx.createImageData(W, H),
      bd = bx.createImageData(W, H),
      kd = kx.createImageData(W, H);
    for (j = 0; j < H; j++)
      for (i = 0; i < W; i++) {
        var lon = (i / W) * TAU,
          lat = (j / H - 0.5) * Math.PI,
          x = Math.cos(lat) * Math.cos(lon),
          y = Math.sin(lat),
          z = Math.cos(lat) * Math.sin(lon),
          e = fbm(x * 2.2 + 5, y * 2.2, z * 2.2, 5),
          o = (j * W + i) * 4,
          r,
          gc,
          b,
          sp = 0,
          hh = 0;
        if (e < 0.5) {
          var d = sstep(0.28, 0.5, e);
          r = 13 + d * 30;
          gc = 27 + d * 70;
          b = 94 + d * 100;
          sp = 255;
        } else {
          var l = sstep(0.5, 0.72, e);
          r = lp(80, 160, l);
          gc = lp(138, 138, l);
          b = lp(77, 98, l);
          hh = l * 255;
        }
        var ice = sstep(0.84, 0.94, Math.abs(y) + (e - 0.5) * 0.25);
        r = lp(r, 236, ice);
        gc = lp(gc, 236, ice);
        b = lp(b, 246, ice);
        if (ice > 0.5) sp = 0;
        cd.data[o] = r;
        cd.data[o + 1] = gc;
        cd.data[o + 2] = b;
        cd.data[o + 3] = 255;
        sd.data[o] = sd.data[o + 1] = sd.data[o + 2] = sp;
        sd.data[o + 3] = 255;
        bd.data[o] = bd.data[o + 1] = bd.data[o + 2] = hh;
        bd.data[o + 3] = 255;
        var cl = sstep(0.5, 0.78, fbm(x * 3 + 11, y * 3.6, z * 3, 5));
        kd.data[o] = kd.data[o + 1] = kd.data[o + 2] = 255;
        kd.data[o + 3] = cl * 235;
      }
    cx.putImageData(cd, 0, 0);
    sx.putImageData(sd, 0, 0);
    bx.putImageData(bd, 0, 0);
    kx.putImageData(kd, 0, 0);
    var map = new X.CanvasTexture(cc);
    map.encoding = X.sRGBEncoding;
    map.anisotropy = 4;
    var earth = new X.Mesh(
      new X.SphereGeometry(1.55, 96, 64),
      new X.MeshPhongMaterial({
        map: map,
        specularMap: new X.CanvasTexture(sc),
        specular: 0xa5e9e6,
        shininess: 45,
        bumpMap: new X.CanvasTexture(bc),
        bumpScale: 1.6,
      }),
    );
    g.add(earth);
    var ck = new X.CanvasTexture(kc);
    ck.encoding = X.sRGBEncoding;
    var clouds = new X.Mesh(
      new X.SphereGeometry(1.58, 80, 56),
      new X.MeshPhongMaterial({
        map: ck,
        transparent: true,
        depthWrite: false,
        shininess: 5,
      }),
    );
    g.add(clouds);
    var atm = new X.Mesh(
      new X.SphereGeometry(1.8, 64, 48),
      new X.ShaderMaterial({
        transparent: true,
        side: X.BackSide,
        depthWrite: false,
        blending: X.AdditiveBlending,
        vertexShader:
          "varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec3 n;void main(){float k=pow(max(.0,.72-dot(n,vec3(0.,0.,1.))),3.);gl_FragColor=vec4(vec3(.42,.52,1.)*k*2.2,k);}",
      }),
    );
    g.add(atm);
    var key = new X.DirectionalLight(0xfff0cf, 2.4);
    key.position.set(5, 2.5, 4);
    g.add(key);
    g.add(new X.AmbientLight(0x60b7b4, 0.28));
    var moon = new X.Mesh(
      new X.SphereGeometry(0.2, 32, 24),
      new X.MeshStandardMaterial({
        color: 0xdcedec,
        roughness: 0.95,
        bumpMap: new X.CanvasTexture(bc),
        bumpScale: 0.04,
      }),
    );
    var orb = new X.Group();
    orb.rotation.set(0.35, 0, -0.25);
    orb.add(moon);
    g.add(orb);
    var ring = new X.Mesh(
      new X.TorusGeometry(2.55, 0.004, 8, 160),
      new X.MeshBasicMaterial({
        color: 0xf2b33d,
        transparent: true,
        opacity: 0.35,
      }),
    );
    ring.rotation.set(Math.PI / 2, 0, 0);
    orb.add(ring);
    var sp = [];
    for (i = 0; i < 80; i++) {
      var a = Math.random() * TAU,
        b = Math.random() * Math.PI,
        r = 9 + Math.random() * 4;
      sp.push(
        Math.cos(a) * Math.sin(b) * r,
        Math.cos(b) * r,
        Math.sin(a) * Math.sin(b) * r - 3,
      );
    }
    g.add(points(new Float32Array(sp), null, 0.12, 0.7));
    g.rotation.z = 0.2;
    return {
      g: g,
      cam: [0, 0, 7.4],
      fov: 40,
      update: function (t) {
        earth.rotation.y = t * 0.12 + this.px * 0.5;
        clouds.rotation.y = t * 0.16 + this.px * 0.5;
        orb.rotation.y = t * 0.2;
        moon.position.set(2.55, 0, 0);
        moon.position.applyAxisAngle(new X.Vector3(0, 1, 0), 0);
        moon.rotation.y = t * 0.3;
        g.rotation.x = this.py * 0.15;
      },
    };
  }

  /* 3. Life sciences: a ball-and-stick molecule with element-coloured atoms, double bonds and orbiting electrons */
  function molecule() {
    var g = new X.Group(),
      i;
    lights(g, 1.5);
    var A = [
        [-0.866, 1, 0, "C"],
        [-1.732, 0.5, 0, "N"],
        [-1.732, -0.5, 0, "C"],
        [-0.866, -1, 0, "C"],
        [0, -0.5, 0, "C"],
        [0, 0.5, 0, "C"],
        [0.866, -1, 0, "C"],
        [1.732, -0.5, 0, "N"],
        [1.732, 0.5, 0, "C"],
        [0.866, 1, 0, "C"],
        [-0.866, 2.15, 0, "O"],
        [-0.866, -2.15, 0, "C"],
        [0.866, 2.15, 0, "O"],
        [0.866, -2.1, 0, "H"],
        [1.5, 2.6, 0.2, "H"],
        [2.6, 1, 0, "H"],
        [-2.6, -1, 0, "H"],
        [-1.5, -2.6, 0.4, "H"],
        [-0.25, -2.6, 0.4, "H"],
        [-0.866, -2.55, -0.75, "H"],
      ],
      B = [
        [0, 1, 2],
        [1, 2],
        [2, 3, 2],
        [3, 4],
        [4, 5, 2],
        [5, 0],
        [5, 9],
        [9, 8, 2],
        [8, 7],
        [7, 6, 2],
        [6, 4],
        [0, 10, 2],
        [3, 11],
        [9, 12],
        [6, 13],
        [12, 14],
        [8, 15],
        [2, 16],
        [11, 17],
        [11, 18],
        [11, 19],
      ],
      col = { C: 0x83cbc9, N: 0x72dcd8, O: 0x70dbd8, H: 0xf4fcfc },
      rad = { C: 0.3, N: 0.3, O: 0.29, H: 0.17 },
      mats = {},
      sh = new X.SphereGeometry(1, 40, 28);
    for (var k in col)
      mats[k] = phys(col[k], {
        metalness: 0.15,
        roughness: 0.16,
        clearcoat: 1,
        emissive: col[k],
        emissiveIntensity: 0.12,
      });
    var bm = new X.MeshStandardMaterial({
      color: 0xe0f6f5,
      metalness: 0.8,
      roughness: 0.25,
      envMapIntensity: 1.4,
    });
    A.forEach(function (a) {
      var m = new X.Mesh(sh, mats[a[3]]);
      m.scale.setScalar(rad[a[3]]);
      m.position.set(a[0], a[1], a[2]);
      g.add(m);
    });
    B.forEach(function (b) {
      var p = A[b[0]],
        q = A[b[1]];
      if (b[2] == 2) {
        var dx = q[1] - p[1],
          dy = p[0] - q[0],
          l = Math.hypot(dx, dy) || 1,
          o = 0.075;
        dx = (dx / l) * o;
        dy = (dy / l) * o;
        g.add(
          rod(
            [p[0] + dx, p[1] + dy, p[2]],
            [q[0] + dx, q[1] + dy, q[2]],
            0.04,
            bm,
            10,
          ),
          rod(
            [p[0] - dx, p[1] - dy, p[2]],
            [q[0] - dx, q[1] - dy, q[2]],
            0.04,
            bm,
            10,
          ),
        );
      } else g.add(rod(p, q, 0.06, bm, 12));
    });
    var E = 44,
      ep = new Float32Array(E * 3),
      es = [];
    for (i = 0; i < E; i++)
      es.push({
        r: 2.5 + Math.random() * 1.3,
        a: Math.random() * TAU,
        sp: (0.4 + Math.random() * 0.8) * (Math.random() < 0.5 ? -1 : 1),
        tx: Math.random() * TAU,
        tz: Math.random() * TAU,
      });
    var em = points(ep, null, 0.16, 0.9);
    dyn(em.geometry.attributes.position);
    g.add(em);
    var wrap = new X.Group();
    wrap.add(g);
    g.scale.setScalar(0.95);
    return {
      g: wrap,
      cam: [0, 0, 8.6],
      fov: 40,
      update: function (t, dt) {
        es.forEach(function (s, i) {
          s.a += dt * s.sp;
          var x = Math.cos(s.a) * s.r,
            y = Math.sin(s.a) * s.r * 0.55,
            z = 0,
            c = Math.cos(s.tx),
            n = Math.sin(s.tx),
            y2 = y * c - z * n,
            z2 = y * n + z * c,
            c2 = Math.cos(s.tz),
            n2 = Math.sin(s.tz);
          ep[i * 3] = x * c2 - y2 * n2;
          ep[i * 3 + 1] = x * n2 + y2 * c2;
          ep[i * 3 + 2] = z2;
        });
        em.geometry.attributes.position.needsUpdate = true;
        g.rotation.y = t * 0.45 + this.px * 0.6;
        g.rotation.x = 0.15 + this.py * 0.25;
        g.rotation.z = 0.2;
      },
    };
  }

  var builders = { ai: core, climate: planet, life: molecule };
  arts.forEach(function (art) {
    var mk = builders[art.getAttribute("data-scene")];
    if (!mk) return;
    var cv = document.createElement("canvas");
    cv.className = "spk-gl";
    cv.setAttribute("aria-hidden", "true");
    art.appendChild(cv);
    var rd = SYM.createRenderer(cv);
    if (!rd) {
      art.removeChild(cv);
      return;
    }
    rd.outputEncoding = X.sRGBEncoding;
    rd.toneMapping = X.ACESFilmicToneMapping;
    rd.toneMappingExposure = 1.15;
    rd.shadowMap.enabled = false;
    rd.setClearColor(0x000000, 0);
    var S = mk(),
      scene = new X.Scene(),
      cam = new X.PerspectiveCamera(S.fov, 1.25, 0.1, 60),
      fig = art.closest("figure") || art;
    S.px = S.py = 0;
    scene.add(S.g);
    scene.environment = envMap(rd);
    if (S.fog) scene.fog = new X.Fog(S.fog[0], S.fog[1], S.fog[2]);
    cam.position.set(S.cam[0], S.cam[1], S.cam[2]);
    cam.lookAt(
      S.look ? S.look[0] : 0,
      S.look ? S.look[1] : 0,
      S.look ? S.look[2] : 0,
    );
    art.classList.add("gl");
    var t = Math.random() * 10,
      last = 0,
      raf = 0,
      vis = true,
      sp = 1,
      tsp = 1,
      tx = 0,
      ty = 0;
    function render(now) {
      var dt = Math.min(0.05, (now - last) / 1e3 || 0);
      last = now;
      sp += (tsp - sp) * 0.06;
      S.px += (tx - S.px) * 0.06;
      S.py += (ty - S.py) * 0.06;
      t += dt * sp;
      S.update(t, dt * sp);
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
      var w = art.clientWidth,
        h = art.clientHeight;
      if (!w || !h) return;
      rd.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      if (SYM.reduce || !raf) render(performance.now());
    }
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(size);
      ro.observe(art);
      SYM.onDispose(function () {
        ro.disconnect();
      });
    } else addEventListener("resize", size);
    size();
    fig.addEventListener("pointerenter", function () {
      tsp = 2.4;
    });
    fig.addEventListener("pointerleave", function () {
      tsp = 1;
      tx = ty = 0;
    });
    fig.addEventListener("pointermove", function (e) {
      var r = art.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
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
      io.observe(art);
      SYM.onDispose(function () {
        io.disconnect();
      });
    } else start();
    SYM.onDispose(function () {
      stop();
      rd.dispose();
    });
  });
})();
