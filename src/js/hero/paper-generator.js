/* HERO: procedural paper content, grain and curved sheet geometry */
SYM.paperTex = function (seed) {
  var W = 512,
    H = 680,
    c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  var x = c.getContext("2d");
  x.fillStyle = "#f9fdfd";
  x.fillRect(0, 0, W, H);
  var gd = x.createLinearGradient(0, 0, W, H);
  gd.addColorStop(0, "rgba(255,255,255,.5)");
  gd.addColorStop(1, "rgba(198,222,221,.18)");
  x.fillStyle = gd;
  x.fillRect(0, 0, W, H);
  var r = seed * 7919 + 104729;
  function rnd() {
    r = (r * 9301 + 49297) % 233280;
    return r / 233280;
  }
  function lines(x0, y0, w, n, lh) {
    for (var i = 0; i < n; i++) {
      var ww = w * (i === n - 1 ? 0.4 + rnd() * 0.3 : 0.92 + rnd() * 0.08),
        yy = y0 + i * lh,
        cx = x0;
      x.fillStyle = "rgba(30,120,117,.92)";
      while (cx < x0 + ww) {
        var wl = 6 + rnd() * 22;
        if (cx + wl > x0 + ww) wl = x0 + ww - cx;
        x.fillRect(cx, yy, wl, 5.6);
        cx += wl + 4;
      }
    }
  }
  var tt = [
    ["Deep Learning for", "Climate Systems"],
    ["Quantum Materials", "and Devices"],
    ["Public Health", "Analytics"],
    ["Sustainable Energy", "Engineering"],
    ["Neural Interfaces", "in Practice"],
    ["Data Science for", "Policy Design"],
  ][seed % 6];
  x.fillStyle = "#1e7875";
  x.font = "800 33px Georgia, serif";
  x.fillText(tt[0], 40, 62);
  x.fillText(tt[1], 40, 100);
  x.font = "700 15px Arial, sans-serif";
  x.fillStyle = "rgba(30,120,117,.9)";
  x.fillText("Symposium 2027, Bengaluru", 40, 126);
  x.fillStyle = "rgba(30,120,117,.6)";
  x.fillRect(40, 136, W - 80, 2);
  lines(40, 150, W - 80, 3, 12);
  var fy = 196,
    k = seed % 3;
  x.strokeStyle = "rgba(30,120,117,.45)";
  x.lineWidth = 1.2;
  x.strokeRect(40, fy, W - 80, 150);
  x.strokeStyle = "rgba(30,120,117,.12)";
  for (var g = 1; g < 5; g++) {
    x.beginPath();
    x.moveTo(40, fy + g * 30);
    x.lineTo(W - 40, fy + g * 30);
    x.stroke();
  }
  if (k === 0) {
    x.strokeStyle = "#0f766e";
    x.lineWidth = 2.4;
    x.beginPath();
    for (var i = 0; i < 14; i++) {
      var yy = fy + 120 - Math.abs(Math.sin(i * 0.7 + seed)) * 85 - i * 2;
      i ? x.lineTo(56 + i * 31, yy) : x.moveTo(56, yy);
    }
    x.stroke();
    x.strokeStyle = "#F2B33D";
    x.beginPath();
    for (i = 0; i < 14; i++) {
      yy = fy + 130 - i * 6 - rnd() * 14;
      i ? x.lineTo(56 + i * 31, yy) : x.moveTo(56, yy);
    }
    x.stroke();
  } else if (k === 1) {
    for (i = 0; i < 9; i++) {
      var bh = 25 + rnd() * 95;
      x.fillStyle = i % 3 ? "#0f766e" : "#F2B33D";
      x.fillRect(58 + i * 46, fy + 138 - bh, 30, bh);
    }
  } else {
    for (i = 0; i < 70; i++) {
      x.fillStyle = "rgba(58,198,193,.75)";
      x.beginPath();
      x.arc(60 + rnd() * (W - 120), fy + 16 + rnd() * 118, 2.6, 0, 6.28);
      x.fill();
    }
    x.strokeStyle = "#F2B33D";
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(56, fy + 130);
    x.lineTo(W - 56, fy + 30);
    x.stroke();
  }
  x.font = "700 15px Arial, sans-serif";
  x.fillStyle = "rgba(30,120,117,.9)";
  x.fillText("Figure 1. Key results", 40, fy + 174);
  lines(40, fy + 196, 210, 12, 13);
  lines(262, fy + 196, 210, 12, 13);
  x.fillStyle = "rgba(51,149,146,.4)";
  x.fillRect(W / 2 - 8, H - 34, 16, 4);
  for (i = 0; i < 5000; i++) {
    x.fillStyle = "rgba(124,160,159," + rnd() * 0.05 + ")";
    x.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
  }
  var t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  t.encoding = THREE.sRGBEncoding;
  return t;
};
SYM.grain = (function () {
  var c = document.createElement("canvas");
  c.width = c.height = 128;
  var x = c.getContext("2d"),
    d = x.createImageData(128, 128);
  for (var i = 0; i < d.data.length; i += 4) {
    var v = 110 + Math.random() * 60;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 4);
  return t;
})();
SYM.bentGeometry = function (i) {
  var g = new THREE.PlaneGeometry(1.5, 2, 14, 18),
    p = g.attributes.position,
    k = (0.14 + (i % 4) * 0.05) * (i % 2 ? 1 : -1),
    tw = ((i % 3) - 1) * 0.07;
  for (var j = 0; j < p.count; j++) {
    var x = p.getX(j),
      y = p.getY(j);
    p.setZ(j, k * x * x + tw * x * y + 0.035 * Math.sin(y * 2.2 + i));
  }
  g.computeVertexNormals();
  return g;
};
