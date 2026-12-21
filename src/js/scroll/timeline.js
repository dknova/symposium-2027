/* SCROLL: CFP date trail, live next-deadline card and ribbon. Replace the dates with the confirmed schedule. */
(function () {
  var ms = [
    ["01 Nov 2026", "Call for papers opens"],
    ["15 Jan 2027", "Abstract deadline"],
    ["31 Jan 2027", "Full paper deadline"],
    ["20 Feb 2027", "Acceptance notifications"],
    ["05 Mar 2027", "Camera-ready deadline"],
    ["18 Mar 2027", "Conference begins"],
  ];
  var tl = document.getElementById("tl"),
    card = document.getElementById("cfpNext"),
    mq = document.querySelector(".mq-track"),
    now = Date.now(),
    D = 864e5,
    nx = -1;
  if (!tl) return;
  var ts = ms.map(function (m) {
    return new Date(m[0] + " 00:00 GMT+0530").getTime();
  });
  ts.forEach(function (t, i) {
    if (nx < 0 && t >= now) nx = i;
  });
  function days(i) {
    return Math.max(0, Math.ceil((ts[i] - now) / D));
  }
  ms.forEach(function (m, i) {
    var p = m[0].split(" "),
      li = document.createElement("li"),
      done = nx < 0 || i < nx;
    li.className = done ? "done" : i == nx ? "next" : "";
    li.innerHTML =
      '<span class="nd"></span><time class="dd"><i></i><span></span></time><div class="tt"><b></b><em></em></div>';
    li.querySelector("i").textContent = p[0];
    li.querySelector(".dd span").textContent = p[1] + " " + p[2];
    li.querySelector("b").textContent = m[1];
    li.querySelector("em").textContent = done
      ? "Completed"
      : i == nx
        ? "Next \u00b7 in " + days(i) + " days"
        : "Upcoming";
    tl.appendChild(li);
  });
  if (card) {
    if (nx >= 0) {
      card.innerHTML =
        '<small>Next deadline</small><strong></strong><div class="cd"><i></i><span>days to go</span></div><em></em>';
      card.querySelector("strong").textContent = ms[nx][1];
      card.querySelector("i").textContent = days(nx);
      card.querySelector("em").textContent = ms[nx][0];
    } else {
      card.innerHTML =
        "<small>Status</small><strong>All milestones are complete</strong>";
    }
  }
  if (mq) {
    var set = mq.firstElementChild,
      k,
      c;
    for (k = 0; k < 3; k++) {
      c = set.cloneNode(true);
      c.setAttribute("aria-hidden", "true");
      mq.appendChild(c);
    }
  }
  function place() {
    var L = tl.children,
      y = function (i) {
        return L[i].offsetTop + L[i].offsetHeight / 2;
      },
      y0 = y(0),
      yN = y(L.length - 1),
      f;
    if (nx < 0) f = yN - y0;
    else if (nx == 0) f = 0;
    else
      f =
        y(nx - 1) -
        y0 +
        (y(nx) - y(nx - 1)) *
          Math.min(1, Math.max(0, (now - ts[nx - 1]) / (ts[nx] - ts[nx - 1])));
    tl.style.setProperty("--y0", y0 + "px");
    tl.style.setProperty("--yN", yN + "px");
    tl.style.setProperty("--fill", f + "px");
  }
  place();
  addEventListener("resize", place);
  addEventListener("load", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
})();
