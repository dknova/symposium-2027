/* UI: research themes as an orbit map: six tracks around a core that shows the selected one */
(function () {
  var T = [
    [
      "Artificial Intelligence",
      "Machine learning, intelligent systems, responsible AI",
    ],
    [
      "Engineering & Technology",
      "Emerging engineering systems and advanced technologies",
    ],
    [
      "Climate & Sustainability",
      "Renewable energy, climate research, sustainable development",
    ],
    [
      "Healthcare & Life Sciences",
      "Biomedical innovation, public health, biotechnology",
    ],
    ["Data Science", "Big data, analytics, computational research"],
    [
      "Social Sciences",
      "Policy, economics, education and societal transformation",
    ],
  ];
  var TP = [
    ["Deep learning", "Generative models", "AI safety & ethics", "Robotics"],
    [
      "Smart manufacturing",
      "IoT & robotics",
      "Advanced materials",
      "Semiconductors",
    ],
    [
      "Clean energy",
      "Climate modelling",
      "Circular economy",
      "Resilient cities",
    ],
    ["Genomics", "Digital health", "Drug discovery", "Public health systems"],
    ["Big data", "Predictive analytics", "Causal inference", "Data governance"],
    [
      "Public policy",
      "Education futures",
      "Behavioural economics",
      "Inclusive growth",
    ],
  ];
  var g = document.getElementById("themeGrid");
  if (!g) return;
  function C(x, y, r, c, d) {
    return (
      '<circle class="pt ' +
      c +
      '" cx="' +
      x +
      '" cy="' +
      y +
      '" r="' +
      r +
      '" style="--d:' +
      d +
      '"/>'
    );
  }
  function L(a, b, c, e, cl, d, w) {
    return (
      '<line class="dr ' +
      cl +
      '" pathLength="600" x1="' +
      a +
      '" y1="' +
      b +
      '" x2="' +
      c +
      '" y2="' +
      e +
      '" style="--d:' +
      d +
      (w ? ";stroke-width:" + w : "") +
      '"/>'
    );
  }
  function P(p, cl, d, w) {
    return (
      '<path class="dr ' +
      cl +
      '" pathLength="600" d="' +
      p +
      '" style="--d:' +
      d +
      (w ? ";stroke-width:" + w : "") +
      '"/>'
    );
  }
  function R(cx, cy, r, cl, d) {
    return (
      '<circle class="dr ' +
      cl +
      '" pathLength="600" cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      r +
      '" style="--d:' +
      d +
      '"/>'
    );
  }
  var art = [
    function () {
      var s = "",
        xs = [70, 200, 330],
        n = [4, 5, 4],
        pts = [],
        i,
        j,
        k,
        d = 0;
      for (i = 0; i < 3; i++) {
        pts[i] = [];
        for (j = 0; j < n[i]; j++)
          pts[i].push([xs[i], 70 + (260 / (n[i] - 1)) * j]);
      }
      for (i = 0; i < 2; i++)
        for (j = 0; j < pts[i].length; j++)
          for (k = 0; k < pts[i + 1].length; k++)
            s += L(
              pts[i][j][0],
              pts[i][j][1],
              pts[i + 1][k][0],
              pts[i + 1][k][1],
              "sa lo",
              d++ % 14,
            );
      for (i = 0; i < 3; i++)
        for (j = 0; j < pts[i].length; j++)
          s +=
            i == 1 && j == 2
              ? C(pts[i][j][0], pts[i][j][1], 15, "fg", 10)
              : C(pts[i][j][0], pts[i][j][1], 10, "fa", i * 4 + j);
      return s;
    },
    function () {
      var s = R(200, 200, 90, "sa", 0) + R(200, 200, 44, "sa", 2),
        k;
      for (k = 0; k < 12; k++)
        s +=
          '<rect class="dr sa" pathLength="600" x="188" y="86" width="24" height="24" rx="3" transform="rotate(' +
          k * 30 +
          ' 200 200)" style="--d:' +
          (k + 2) +
          '"/>';
      s +=
        C(200, 200, 12, "fg", 6) +
        L(40, 360, 360, 360, "sg", 3) +
        L(40, 350, 40, 370, "sg", 3) +
        L(360, 350, 360, 370, "sg", 3);
      return s;
    },
    function () {
      var s = R(200, 140, 54, "sg", 0),
        k,
        y;
      for (k = 0; k < 12; k++) {
        var a = (k * Math.PI) / 6,
          c = Math.cos(a),
          n = Math.sin(a);
        s += L(
          200 + 72 * c,
          140 + 72 * n,
          200 + 98 * c,
          140 + 98 * n,
          "sg",
          (k % 6) + 1,
          3,
        );
      }
      for (k = 0; k < 4; k++) {
        y = 250 + k * 32;
        s += P(
          "M-20 " +
            y +
            " Q30 " +
            (y - 28) +
            " 80 " +
            y +
            " T180 " +
            y +
            " T280 " +
            y +
            " T380 " +
            y +
            " T480 " +
            y,
          "sa",
          k * 3 + 2,
          k ? 2.5 : 4,
        );
      }
      return s;
    },
    function () {
      var s = R(200, 200, 160, "sa lo", 0) + R(200, 200, 118, "sa lo", 1);
      s +=
        P("M30 210 H115 L140 140 L170 285 L200 175 L222 210 H370", "sa", 2, 5) +
        C(170, 285, 10, "fg", 12);
      s += L(200, 62, 200, 102, "sg", 4, 4) + L(180, 82, 220, 82, "sg", 4, 4);
      return s;
    },
    function () {
      var s = P("M50 350 V50", "sa lo", 0) + P("M50 350 H360", "sa lo", 0),
        k,
        x,
        y;
      for (k = 0; k < 16; k++) {
        x = 70 + ((k * 71) % 270);
        y = 330 - (x - 70) * 0.7 - ((k * 43) % 80);
        s += C(x, y, 7, k % 5 == 2 ? "fg" : "fa", k);
      }
      s += P("M60 320 L350 110", "sg", 6, 4);
      return s;
    },
    function () {
      return (
        '<circle class="dr ta" pathLength="600" cx="160" cy="170" r="92"/><circle class="dr tg" pathLength="600" cx="240" cy="170" r="92" style="--d:2"/><circle class="dr ta" pathLength="600" cx="200" cy="240" r="92" style="--d:4"/>' +
        C(200, 194, 9, "fg", 8) +
        C(72, 64, 5, "fa", 9) +
        C(338, 330, 5, "fa", 10) +
        C(342, 70, 4, "fg", 11)
      );
    },
  ];

  /* WebGL scenes behind the core text: one lit 3D model per track */
  function GL(stage, core) {
    var X = window.THREE;
    if (!X) return null;
    var cv = document.createElement("canvas"),
      r = new X.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }),
      sc = new X.Scene(),
      cam = new X.PerspectiveCamera(34, 1, 0.1, 60),
      gs = [],
      ws = [],
      ups = [],
      cur = 0,
      cx = 5,
      sc0 = 0.8,
      run = false,
      t0 = performance.now(),
      RM = matchMedia("(prefers-reduced-motion:reduce)").matches,
      V = X.Vector3;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.outputEncoding = X.sRGBEncoding;
    var DK = false;
    cam.position.set(0, 0.4, 13.4);
    cam.lookAt(0, 0, 0);
    var c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    var x = c.getContext("2d"),
      gr = x.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#269996");
    gr.addColorStop(0.5, "#81d4d1");
    gr.addColorStop(1, "#228985");
    x.fillStyle = gr;
    x.fillRect(0, 0, 512, 256);
    x.fillStyle = "#dcf6f5";
    x.fillRect(50, 50, 100, 46);
    x.fillRect(340, 40, 120, 54);
    x.fillStyle = "#F2B33D";
    x.fillRect(220, 110, 80, 34);
    var et = new X.CanvasTexture(c);
    et.mapping = X.EquirectangularReflectionMapping;
    et.encoding = X.sRGBEncoding;
    sc.environment = new X.PMREMGenerator(r).fromEquirectangular(et).texture;
    var kl = new X.DirectionalLight(0xfff1dc, 0.95);
    kl.position.set(4, 6, 8);
    sc.add(kl, new X.AmbientLight(0xa0d6d4, DK ? 1.1 : 0.7));
    var rl = new X.DirectionalLight(0xadeae8, 0.45);
    rl.position.set(-6, -2, -4);
    sc.add(rl);
    function SF(v) {
      var c = new X.Color(v),
        h = {};
      c.getHSL(h);
      c.setHSL(h.h, h.s * 0.6, Math.min(0.74, h.l * 0.85 + 0.14));
      return c.convertSRGBToLinear();
    }
    function M(col, m, ro, e) {
      return new X.MeshStandardMaterial({
        color: SF(col),
        metalness: Math.min(m, 0.2),
        roughness: Math.max(ro, 0.55),
        emissive: e ? SF(e) : 0,
        emissiveIntensity: e ? 0.12 : 0,
      });
    }
    function S(rad, mat, a, b, d) {
      var m = new X.Mesh(new X.SphereGeometry(rad, 28, 18), mat);
      m.position.set(a || 0, b || 0, d || 0);
      return m;
    }
    function tube(a, b, rad, mat) {
      var d = new V().subVectors(b, a),
        m = new X.Mesh(new X.CylinderGeometry(rad, rad, d.length(), 10), mat);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(new V(0, 1, 0), d.normalize());
      return m;
    }
    function gear(R, n, th, hole, mat) {
      var s = new X.Shape(),
        st = (Math.PI * 2) / n,
        b = R * 0.8,
        k,
        first = 1,
        h = new X.Path();
      for (k = 0; k < n; k++)
        [
          [0, b],
          [0.18, R],
          [0.52, R],
          [0.7, b],
        ].forEach(function (p) {
          var q = (k + p[0]) * st,
            px = Math.cos(q) * p[1],
            py = Math.sin(q) * p[1];
          if (first) {
            s.moveTo(px, py);
            first = 0;
          } else s.lineTo(px, py);
        });
      h.absarc(0, 0, hole, 0, Math.PI * 2, true);
      s.holes.push(h);
      var geo = new X.ExtrudeGeometry(s, {
        depth: th,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.04,
        bevelSegments: 2,
        curveSegments: 36,
      });
      geo.translate(0, 0, -th / 2);
      var m = new X.Mesh(geo, mat),
        ax = new X.Mesh(
          new X.CylinderGeometry(hole * 0.8, hole * 0.8, th * 1.5, 24),
          M(0xf2b33d, 0.9, 0.25),
        );
      ax.rotation.x = Math.PI / 2;
      m.add(ax);
      return m;
    }
    var scenes = [
      function (g) {
        var dk = M(0x279c98, 0.7, 0.35),
          pin = M(0x77cdca, 0.8, 0.3),
          tr = M(0x0f766e, 0.2, 0.4, 0x0f766e),
          gold = M(0xf2b33d, 0.4, 0.3, 0xf2b33d),
          ch = new X.Group(),
          i,
          k,
          d,
          c0,
          rings = [],
          nodes = [];
        ch.add(new X.Mesh(new X.BoxGeometry(3, 3, 0.4), dk));
        d = new X.Mesh(new X.BoxGeometry(1.4, 1.4, 0.3), M(0x259490, 0.8, 0.3));
        d.position.z = 0.3;
        ch.add(d);
        c0 = new X.Mesh(new X.BoxGeometry(0.7, 0.7, 0.2), gold);
        c0.position.z = 0.52;
        ch.add(c0);
        for (i = 0; i < 9; i++) {
          var q = -1.2 + i * 0.3;
          [
            [q, 1.7, 0.12, 0.32],
            [q, -1.7, 0.12, 0.32],
            [1.7, q, 0.32, 0.12],
            [-1.7, q, 0.32, 0.12],
          ].forEach(function (a2) {
            var m = new X.Mesh(new X.BoxGeometry(a2[2], a2[3], 0.14), pin);
            m.position.set(a2[0], a2[1], 0);
            ch.add(m);
          });
          if (i % 2 == 0) {
            ch.add(
              tube(new V(q, 0.75, 0.22), new V(q, 1.45, 0.22), 0.025, tr),
              tube(new V(q, -0.75, 0.22), new V(q, -1.45, 0.22), 0.025, tr),
              tube(new V(0.75, q, 0.22), new V(1.45, q, 0.22), 0.025, tr),
              tube(new V(-0.75, q, 0.22), new V(-1.45, q, 0.22), 0.025, tr),
            );
          }
        }
        g.add(ch);
        [
          [2.7, 1.15, 0.0, 0.0],
          [2.35, -0.85, 0.7, 0],
        ].forEach(function (o, r0) {
          var rg = new X.Group(),
            sp = new X.Group();
          sp.add(new X.Mesh(new X.TorusGeometry(o[0], 0.022, 8, 110), tr));
          for (k = 0; k < 12; k++) {
            var an = (k / 12) * Math.PI * 2,
              nd = S(
                k == 0 ? 0.17 : 0.1,
                k == 0 ? gold : M(0x52c9c5, 0.4, 0.35, 0x6ddbd7),
                Math.cos(an) * o[0],
                Math.sin(an) * o[0],
                0,
              );
            sp.add(nd);
            nodes.push(nd);
          }
          rg.rotation.set(o[1], o[3], o[2]);
          rg.add(sp);
          g.add(rg);
          rings.push(sp);
        });
        return function (t) {
          g.rotation.set(-0.55, Math.sin(t * 0.3) * 0.5, 0);
          rings[0].rotation.z = t * 0.5;
          rings[1].rotation.z = -t * 0.38;
          c0.material.emissiveIntensity = 0.15 + 0.12 * Math.sin(t * 2.6);
          ch.rotation.z = Math.sin(t * 0.2) * 0.15;
        };
      },
      function (g) {
        var A = 16,
          B = 10,
          C = 7,
          sA = (Math.PI * 2) / A,
          sB = (Math.PI * 2) / B,
          sC = (Math.PI * 2) / C,
          c = 0.35,
          f = (20 * Math.PI) / 180,
          f3 = f - 6 * sA + sA / 2,
          mA = gear(1.6, A, 0.5, 0.45, M(0x62bfbc, 0.9, 0.35)),
          mB = gear(1, B, 0.5, 0.3, M(0xd48f14, 0.85, 0.35)),
          mC = gear(0.7, C, 0.5, 0.22, M(0x52c9c5, 0.8, 0.4)),
          pA = f - c * sA,
          pB = f + Math.PI - c * sB - sB / 2,
          pC = f3 + Math.PI - c * sC;
        mA.position.set(-1.1, 0.2, 0);
        mB.position.set(-1.1 + 2.34 * Math.cos(f), 0.2 + 2.34 * Math.sin(f), 0);
        mC.position.set(
          -1.1 + 2.07 * Math.cos(f3),
          0.2 + 2.07 * Math.sin(f3),
          0,
        );
        g.add(mA, mB, mC);
        g.position.set(0.3, 0.2, 0);
        return function (t) {
          var w = 0.45 * t;
          mA.rotation.z = pA + w;
          mB.rotation.z = pB - (w * A) / B;
          mC.rotation.z = pC - (w * A) / C;
          g.rotation.set(0.25, -0.45 + Math.sin(t * 0.25) * 0.15, 0);
        };
      },
      function (g) {
        var wh = M(0x64c6c3, 0.2, 0.4),
          h = S(5, M(0x29a4a0, 0, 0.9), 0, -4.9, 0),
          cl = M(0x9bdbd9, 0, 0.9),
          rots = [],
          cs = [],
          i;
        h.scale.set(1.3, 0.55, 1);
        g.add(h);
        function tur(px, s, pz) {
          var u = new X.Group(),
            tw = new X.Mesh(new X.CylinderGeometry(0.06, 0.12, 3.2, 18), wh),
            nc = new X.Mesh(new X.BoxGeometry(0.4, 0.22, 0.22), wh),
            rt = new X.Group(),
            k;
          tw.position.y = 1.6;
          nc.position.set(0, 3.25, 0.05);
          rt.position.set(0, 3.25, 0.25);
          rt.add(S(0.13, wh, 0, 0, 0.05));
          for (k = 0; k < 3; k++) {
            var b = new X.Mesh(new X.BoxGeometry(0.13, 1.5, 0.025), wh),
              pv = new X.Group();
            b.position.y = 0.8;
            pv.rotation.z = k * 2.094;
            pv.add(b);
            rt.add(pv);
          }
          u.add(tw, nc, rt);
          u.position.set(px, -2.25, pz);
          u.scale.setScalar(s);
          g.add(u);
          rots.push(rt);
        }
        tur(-0.4, 1, 0);
        tur(1.9, 0.65, -1.5);
        tur(-2.3, 0.55, -2);
        g.add(S(0.55, M(0xf2b33d, 0, 0.4, 0xf2b33d), 2.4, 2.6, -2));
        for (i = 0; i < 3; i++) {
          var cg = new X.Group();
          [
            [0, 0, 0.5],
            [0.5, 0.1, 0.4],
            [-0.5, 0.05, 0.38],
            [0.2, 0.25, 0.34],
          ].forEach(function (q) {
            var m = S(q[2], cl, q[0], q[1], 0);
            m.scale.y = 0.6;
            cg.add(m);
          });
          cg.position.set(-2 + i * 2.1, 1.5 + (i % 2) * 1.1, -1 + i * 0.3);
          g.add(cg);
          cs.push(cg);
        }
        return function (t) {
          rots.forEach(function (r0, k) {
            r0.rotation.z = -t * (0.9 - k * 0.1);
          });
          cs.forEach(function (q, k) {
            q.position.x = -2.4 + ((t * 0.12 + k * 2.1) % 5.2);
          });
          g.rotation.y = Math.sin(t * 0.2) * 0.25;
        };
      },
      function (g) {
        var n = 26,
          i,
          p = M(0x68cecb, 0.3, 0.35, 0x2aa9a5),
          q = M(0x92e0dd, 0.2, 0.4),
          gm = M(0xd48f14, 0.4, 0.35),
          w = M(0x77cdca, 0.2, 0.5),
          pa,
          pb;
        for (i = 0; i < n; i++) {
          var y = (i - (n - 1) / 2) * 0.27,
            a = i * 0.46,
            A = new V(Math.cos(a) * 1.1, y, Math.sin(a) * 1.1),
            B = new V(-A.x, y, -A.z);
          g.add(
            S(0.15, p, A.x, A.y, A.z),
            S(0.15, q, B.x, B.y, B.z),
            tube(A, B, 0.035, i % 2 ? gm : w),
          );
          if (pa) {
            g.add(tube(pa, A, 0.05, p), tube(pb, B, 0.05, q));
          }
          pa = A;
          pb = B;
        }
        g.rotation.z = 0.35;
        return function (t) {
          g.rotation.y = t * 0.5;
        };
      },
      function (g) {
        var ed = M(0x4fbeba, 0.1, 0.6),
          nm = M(0x68cecb, 0.3, 0.4, 0x2aa9a5),
          gold = M(0xd48f14, 0.3, 0.35, 0xd48f14),
          vi = M(0x92e0dd, 0.2, 0.4),
          ys = [2.1, 0.7, -0.7, -2.1],
          P = [],
          lf = [],
          pk = [],
          l,
          j,
          n;
        function px(l, j) {
          var c = Math.pow(2, l);
          return ((j + 0.5) / c) * 5.6 - 2.8;
        }
        for (l = 0; l < 4; l++) {
          P[l] = [];
          for (j = 0; j < Math.pow(2, l); j++)
            P[l][j] = new V(px(l, j), ys[l], 0);
        }
        for (l = 0; l < 3; l++)
          for (j = 0; j < Math.pow(2, l); j++) {
            g.add(
              tube(P[l][j], P[l + 1][2 * j], 0.035, ed),
              tube(P[l][j], P[l + 1][2 * j + 1], 0.035, ed),
            );
            g.add(S(l ? 0.24 : 0.34, l ? nm : gold, P[l][j].x, P[l][j].y, 0));
          }
        for (j = 0; j < 8; j++) {
          var b = new X.Mesh(
            new X.BoxGeometry(0.36, 0.36, 0.36),
            j % 2 ? gold : vi,
          );
          b.position.copy(P[3][j]);
          b.userData.h = 0;
          g.add(b);
          lf.push(b);
        }
        for (n = 0; n < 3; n++) {
          var q = S(0.12, gold, 0, 0, 0.2);
          g.add(q);
          pk.push(q);
        }
        g.rotation.x = 0.08;
        return function (t) {
          pk.forEach(function (q, n) {
            var c = t * 0.55 + n / 3,
              cy = Math.floor(c),
              u = c - cy,
              leaf = (cy * 3 + n * 5) % 8,
              seg = Math.min(2, Math.floor(u * 3)),
              f = u * 3 - seg,
              A = P[seg][leaf >> (3 - seg)],
              B = P[seg + 1][leaf >> (2 - seg)];
            q.position.lerpVectors(A, B, f);
            q.position.z = 0.2;
            if (u > 0.85) lf[leaf].userData.h = 1;
          });
          lf.forEach(function (b) {
            b.userData.h *= 0.94;
            b.scale.setScalar(1 + 0.5 * b.userData.h);
          });
          g.rotation.y = Math.sin(t * 0.35) * 0.5;
        };
      },
      function (g) {
        var n = 8,
          pts = [],
          i,
          hd = M(0x77cdca, 0.1, 0.5),
          ln = M(0x52c9c5, 0.1, 0.5, 0x6ddbd7),
          cm = M(0xf2b33d, 0.3, 0.3, 0xf2b33d),
          ce = S(0.38, cm, 0, 0.55, 0);
        for (i = 0; i < n; i++) {
          var a = (i / n) * Math.PI * 2,
            px = Math.cos(a) * 2.5,
            pz = Math.sin(a) * 2.5,
            u = new X.Group(),
            bd = new X.Mesh(
              new X.CylinderGeometry(0.2, 0.32, 0.75, 24),
              M(i % 2 ? 0x68cecb : 0x92e0dd, 0.2, 0.45),
            );
          bd.position.y = -0.1;
          u.add(bd, S(0.2, hd, 0, 0.45, 0));
          u.position.set(px, -0.3, pz);
          g.add(u);
          pts.push(new V(px, 0.4, pz));
        }
        for (i = 0; i < n; i++) {
          var a2 = pts[i],
            b2 = pts[(i + 3) % n],
            mid = a2.clone().add(b2).multiplyScalar(0.5);
          mid.y += 1.1;
          g.add(
            new X.Mesh(
              new X.TubeGeometry(
                new X.QuadraticBezierCurve3(a2, mid, b2),
                24,
                0.02,
                6,
              ),
              ln,
            ),
          );
        }
        g.add(ce);
        g.rotation.x = 0.3;
        return function (t) {
          g.rotation.y = t * 0.25;
          ce.scale.setScalar(1 + 0.08 * Math.sin(t * 2.4));
        };
      },
    ];
    scenes.forEach(function (f, k) {
      var g = new X.Group(),
        w = new X.Group();
      w.visible = false;
      w.add(g);
      sc.add(w);
      gs.push(g);
      ws.push(w);
      try {
        ups.push(f(g));
      } catch (e) {
        ups.push(function () {});
      }
    });
    function frame(now) {
      var t = (now - t0) / 1000;
      ws.forEach(function (w, k) {
        var s = w.userData.s || 0,
          sd = k % 2 ? -1 : 1,
          e,
          tg = k == cur ? 1 : 0;
        s += (tg - s) * 0.07;
        if (Math.abs(tg - s) < 0.001) s = tg;
        w.userData.s = s;
        w.visible = s > 0.01;
        e = s * s * (3 - 2 * s);
        w.scale.setScalar(Math.max(0.001, e * sc0));
        w.position.x = sd * (cx + (1 - e) * 1.6);
        w.rotation.y = sd * (1 - e) * -1.2;
        if (w.visible) ups[k](t);
      });
      r.render(sc, cam);
    }
    function loop(now) {
      if (!run) return;
      frame(now);
      requestAnimationFrame(loop);
    }
    return {
      el: cv,
      size: function () {
        var w = stage.clientWidth || 600,
          h = stage.clientHeight || 320,
          hh = Math.tan((17 * Math.PI) / 180) * 13.4,
          hw = (hh * w) / h,
          cr = (hw * (core.clientWidth || w * 0.36)) / w + 0.3,
          fw = hw - cr;
        r.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        var L = cr + 0.1,
          Rb = hw - 0.3;
        sc0 = Math.max(0.3, Math.min(0.85, (Rb - L) / 6.4));
        cx = (L + Rb) / 2;
        if (RM) this.snap();
      },
      set: function (i) {
        cur = i;
        if (RM) this.snap();
      },
      snap: function () {
        ws.forEach(function (w, k) {
          w.userData.s = k == cur ? 1 : 0;
        });
        frame(2500);
      },
      go: function (v) {
        if (RM) return;
        if (v && !run) {
          run = true;
          requestAnimationFrame(loop);
        } else if (!v) run = false;
      },
    };
  }
  var S = document.createElement("div"),
    NS = "http://www.w3.org/2000/svg",
    nodes = [],
    arts = [],
    cur = 0,
    reduce = matchMedia("(prefers-reduced-motion:reduce)").matches,
    pos = [],
    k;
  S.className = "o-stage";
  for (k = 0; k < 6; k++) {
    var an = ((-90 + k * 60) * Math.PI) / 180;
    pos.push([500 + 400 * Math.cos(an), 265 + 235 * Math.sin(an)]);
  }
  var svg =
    '<svg class="o-svg" viewBox="0 0 1000 530" aria-hidden="true" focusable="false"><ellipse class="ring2" cx="500" cy="265" rx="300" ry="168" transform="rotate(-12 500 265)"/><ellipse class="ring2" cx="500" cy="265" rx="460" ry="262" transform="rotate(8 500 265)"/><ellipse class="ring" cx="500" cy="265" rx="400" ry="235"/><line class="o-link" pathLength="600" x1="500" y1="265" x2="500" y2="30"/>' +
    (reduce
      ? ""
      : '<circle class="sat" r="6"><animateMotion dur="36s" repeatCount="indefinite" path="M100 265 a400 235 0 1 0 800 0 a400 235 0 1 0 -800 0"/></circle>') +
    "</svg>";
  S.innerHTML =
    svg +
    '<div class="o-core" aria-live="polite"><div class="o-arts"></div><div class="o-txt"><small></small><h3></h3><p></p><div class="o-tp"></div></div></div>';
  var dots = [],
    dw = document.createElement("div"),
    link = S.querySelector(".o-link"),
    artBox = S.querySelector(".o-arts"),
    txt = S.querySelector(".o-txt"),
    core = S.querySelector(".o-core"),
    glx = null;
  T.forEach(function (t, i) {
    var b = document.createElement("button"),
      a = document.createElement("div");
    b.type = "button";
    b.className = "o-node";
    b.style.setProperty("--i", i);
    b.style.left = pos[i][0] / 10 + "%";
    b.style.top = pos[i][1] / 5.3 + "%";
    b.innerHTML = "<b>" + ("0" + (i + 1)).slice(-2) + "</b><span></span>";
    b.lastChild.textContent = t[0];
    S.appendChild(b);
    nodes.push(b);
    a.className = "o-a";
    a.innerHTML =
      '<svg viewBox="0 0 400 400" focusable="false">' + art[i]() + "</svg>";
    artBox.appendChild(a);
    arts.push(a);
    b.addEventListener("click", function () {
      on(i);
    });
    b.addEventListener("focus", function () {
      on(i);
    });
    b.addEventListener("mouseenter", function () {
      if (!b.disabled && matchMedia("(hover:hover)").matches) on(i);
    });
  });
  function intro() {
    cur = -1;
    if (glx) glx.set(-1);
    nodes.forEach(function (n) {
      n.classList.remove("on");
      n.setAttribute("aria-pressed", "false");
    });
    arts.forEach(function (a) {
      a.classList.remove("on");
    });
    dots.forEach(function (d) {
      d.classList.remove("on");
    });
    txt.firstChild.textContent = "Symposium 2027";
    txt.children[1].textContent = "Research Frontiers";
    txt.children[2].textContent =
      "Six tracks shaping the next decade of discovery. Scroll to meet them one by one.";
    txt.children[3].innerHTML = [
      "AI",
      "Engineering",
      "Climate",
      "Healthcare",
      "Data",
      "Society",
    ]
      .map(function (x) {
        return "<span>" + x + "</span>";
      })
      .join("");
    link.style.opacity = 0;
    link.classList.remove("go");
    txt.classList.remove("sw");
    void txt.offsetWidth;
    txt.classList.add("sw");
  }
  function on(i) {
    cur = i;
    link.style.opacity = "";
    if (glx) glx.set(i);
    nodes.forEach(function (n, k) {
      n.classList.toggle("on", k == i);
      n.setAttribute("aria-pressed", k == i);
    });
    arts.forEach(function (a, k) {
      a.classList.toggle("on", k == i);
    });
    txt.firstChild.textContent = "Track " + ("0" + (i + 1)).slice(-2) + " / 06";
    txt.children[1].textContent = T[i][0];
    txt.children[2].textContent = T[i][1];
    txt.children[3].innerHTML = TP[i]
      .map(function (x) {
        return "<span>" + x.replace(/&/g, "&amp;") + "</span>";
      })
      .join("");
    var tp = pinned() ? pos[0] : pos[i];
    link.setAttribute("x2", tp[0]);
    link.setAttribute("y2", tp[1]);
    dots.forEach(function (d, k) {
      d.classList.toggle("on", k == i);
    });
    link.classList.remove("go");
    txt.classList.remove("sw");
    void txt.offsetWidth;
    link.classList.add("go");
    txt.classList.add("sw");
  }
  dw.className = "o-dots";
  for (k = 0; k < 6; k++)
    (function (k) {
      var d = document.createElement("button");
      d.type = "button";
      d.setAttribute("aria-label", "Track " + (k + 1) + ": " + T[k][0]);
      d.addEventListener("click", function () {
        if (!pinned()) return;
        var R = track.offsetHeight - innerHeight,
          top = track.getBoundingClientRect().top + pageYOffset;
        scrollTo({
          top: top + (INTRO + ((1 - INTRO) * (k + 0.5)) / 6) * R,
          behavior: "smooth",
        });
      });
      dw.appendChild(d);
      dots.push(d);
    })(k);
  S.appendChild(dw);
  g.appendChild(S);
  try {
    glx = GL(S, core);
  } catch (e) {
    glx = null;
  }
  if (glx) {
    glx.el.className = "o-gl";
    S.insertBefore(glx.el, core);
    glx.size();
    addEventListener("resize", function () {
      glx.size();
    });
    if ("IntersectionObserver" in window)
      new IntersectionObserver(
        function (es) {
          glx.go(es[0].isIntersecting);
        },
        { threshold: 0.05 },
      ).observe(core);
    else glx.go(true);
  }
  on(0);
  /* scroll sequence: heading first, then each track appears in turn (circle, text, WebGL), then the page moves on */
  var track = document.querySelector(".t-track"),
    cnt = document.getElementById("tCount"),
    last = -2,
    tick = false,
    INTRO = 0.1;
  function pinned() {
    return !reduce && innerWidth > 900 && innerHeight >= 620;
  }
  function layout() {
    var pin = pinned();
    track.classList.toggle("pin", pin);
    track.style.height = pin ? Math.round(innerHeight * 5.2) + "px" : "";
    last = -2;
    if (glx) glx.size();
    sync();
  }
  function sync() {
    var i, r, R, p;
    if (!pinned()) {
      if (last !== 99) {
        nodes.forEach(function (n) {
          n.classList.add("vis");
          n.disabled = false;
        });
        cnt.textContent = "06";
        g.classList.add("go");
        last = 99;
      }
      return;
    }
    r = track.getBoundingClientRect();
    R = track.offsetHeight - innerHeight;
    p = Math.min(1, Math.max(0, -r.top / R));
    i =
      p < INTRO ? -1 : Math.min(5, Math.floor(((p - INTRO) / (1 - INTRO)) * 6));
    if (i === last) return;
    last = i;
    g.classList.toggle("go", i >= 0);
    nodes.forEach(function (n, k) {
      n.classList.toggle("vis", k == i);
      n.disabled = k != i;
    });
    cnt.textContent = "0" + Math.max(0, i + 1);
    track.classList.toggle("done", i == 5);
    if (i >= 0) on(i);
    else intro();
  }
  addEventListener(
    "scroll",
    function () {
      if (!tick) {
        tick = true;
        requestAnimationFrame(function () {
          tick = false;
          sync();
        });
      }
    },
    { passive: true },
  );
  addEventListener("resize", layout);
  layout();
})();
