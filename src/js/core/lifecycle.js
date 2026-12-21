/* CORE: shared namespace, reduced-motion flag, cleanup registry */
window.SYM = window.SYM || {};
SYM.reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
SYM.disposers = [];
SYM.onDispose = function (fn) {
  SYM.disposers.push(fn);
};
SYM.dispose = function () {
  SYM.disposers.splice(0).forEach(function (f) {
    try {
      f();
    } catch (e) {}
  });
};
addEventListener("pagehide", SYM.dispose);
