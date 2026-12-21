/* SCROLL: scroll progress through the hero (0 to 1) and easing */
SYM.ss = function (a) {
  a = Math.min(1, Math.max(0, a));
  return a * a * (3 - 2 * a);
};
SYM.createScrollEngine = function (hero) {
  var s = { progress: 0 };
  function on() {
    var r = hero.getBoundingClientRect();
    s.progress = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", on, { passive: true });
  on();
  SYM.onDispose(function () {
    removeEventListener("scroll", on);
  });
  return s;
};
