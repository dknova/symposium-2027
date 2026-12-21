/* UI: lead paragraphs light up word by word as they scroll into view */
(function () {
  if (!document.documentElement.classList.contains("js") || SYM.reduce) return;
  var items = [],
    tick = false;
  document.querySelectorAll("#about .lead,#cfp .lead").forEach(function (p) {
    var ws = p.textContent
      .trim()
      .split(/\s+/)
      .map(function (w) {
        return w;
      });
    p.textContent = "";
    items.push({
      p: p,
      ws: ws.map(function (w) {
        var s = document.createElement("span");
        s.className = "w";
        s.textContent = w;
        p.appendChild(s);
        p.appendChild(document.createTextNode(" "));
        return s;
      }),
    });
  });
  function upd() {
    tick = false;
    items.forEach(function (it) {
      var r = it.p.getBoundingClientRect(),
        pr = Math.min(
          1,
          Math.max(
            0,
            (innerHeight * 0.9 - r.top) / (r.height + innerHeight * 0.4),
          ),
        ),
        n = Math.round(pr * it.ws.length);
      it.ws.forEach(function (w, i) {
        w.classList.toggle("on", i < n);
      });
    });
  }
  addEventListener(
    "scroll",
    function () {
      if (!tick) {
        tick = true;
        requestAnimationFrame(upd);
      }
    },
    { passive: true },
  );
  upd();
})();
