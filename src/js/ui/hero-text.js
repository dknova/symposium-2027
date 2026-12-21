/* UI: hero headline letters, and scroll drift (--p = hero scroll progress) */
(function () {
  var h = document.querySelector("#hero h1"),
    box = document.querySelector(".hero-txt"),
    hero = document.getElementById("hero");
  if (!h || !box) return;
  if (!SYM.reduce) {
    h.setAttribute("aria-label", h.textContent);
    h.classList.add("split");
    h.querySelectorAll(".ln>span").forEach(function (s) {
      var txt = s.textContent;
      s.textContent = "";
      s.setAttribute("aria-hidden", "true");
      txt.split("").forEach(function (ch, i) {
        var e = document.createElement("i");
        e.textContent = ch === " " ? "\u00a0" : ch;
        e.style.setProperty("--c", i);
        s.appendChild(e);
      });
    });
  }
  function on() {
    var r = hero.getBoundingClientRect(),
      p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    box.style.setProperty("--p", p.toFixed(3));
  }
  addEventListener("scroll", on, { passive: true });
  on();
})();
