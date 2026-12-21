/* TIMER: live countdown to the opening ceremony (18 Mar 2027, 09:00 IST). Update the date here. */
(function () {
  var target = new Date("2027-03-18T09:00:00+05:30").getTime();
  var box = document.querySelector(".count");
  var el = {
    d: document.getElementById("d"),
    h: document.getElementById("h"),
    m: document.getElementById("m"),
    s: document.getElementById("s"),
  };
  function pad(n, l) {
    n = String(n);
    while (n.length < l) n = "0" + n;
    return n;
  }
  /* roll the digit only when its value changes */
  function put(n, v) {
    if (n.textContent === v) return;
    n.textContent = v;
    n.classList.remove("roll");
    void n.offsetWidth;
    n.classList.add("roll");
  }
  function tick() {
    var r = Math.max(0, target - Date.now()) / 1000;
    put(el.d, pad(Math.floor(r / 86400), 3));
    put(el.h, pad(Math.floor((r % 86400) / 3600), 2));
    put(el.m, pad(Math.floor((r % 3600) / 60), 2));
    put(el.s, pad(Math.floor(r % 60), 2));
    if (box) box.style.setProperty("--sec", 1 - Math.floor(r % 60) / 60);
  }
  tick();
  setInterval(tick, 1000);
})();
