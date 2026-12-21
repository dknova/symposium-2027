/* UI: scroll reveals (headings, themes, pillars, rules, CFP timeline, programme) */
(function () {
  if (!document.documentElement.classList.contains("js")) return;
  document.querySelectorAll("h2").forEach(function (e) {
    var s = document.createElement("span"),
      i = document.createElement("span");
    s.className = "hm";
    while (e.firstChild) i.appendChild(e.firstChild);
    s.appendChild(i);
    e.appendChild(s);
  });
  document
    .querySelectorAll(".themes,.spk,.days,.pillars,.tl,.reg")
    .forEach(function (c) {
      Array.prototype.forEach.call(c.children, function (k, i) {
        k.style.setProperty("--i", i);
      });
    });
  document.querySelectorAll(".day li").forEach(function (l) {
    l.style.setProperty(
      "--j",
      Array.prototype.indexOf.call(l.parentNode.children, l),
    );
  });
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 },
  );
  document
    .querySelectorAll("h2,.themes,.spk,.days,.pillars,.tl")
    .forEach(function (e) {
      io.observe(e);
    });
})();
