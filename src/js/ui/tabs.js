/* UI: programme day tabs */
(function () {
  var tabs = [].slice.call(document.querySelectorAll(".dtabs [role=tab]"));
  if (!tabs.length) return;
  function show(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i,
        p = document.getElementById(t.getAttribute("aria-controls"));
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) p.removeAttribute("data-off");
      else p.setAttribute("data-off", "");
    });
    if (focus) tabs[i].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () {
      show(i);
    });
    t.addEventListener("keydown", function (e) {
      var k = e.key,
        n = tabs.length;
      if (k === "ArrowDown" || k === "ArrowRight") {
        e.preventDefault();
        show((i + 1) % n, 1);
      } else if (k === "ArrowUp" || k === "ArrowLeft") {
        e.preventDefault();
        show((i - 1 + n) % n, 1);
      }
    });
  });
})();
