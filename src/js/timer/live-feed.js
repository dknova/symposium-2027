/* TIMER: optional live feed. Polls a JSON URL, or uses a WebSocket when socketUrl is given.
   Example: SYM.createLiveFeed({url:"/api/announcements.json",interval:30000,onUpdate:function(d){console.log(d)}}).start(); */
SYM.createLiveFeed = function (o) {
  var timer = 0,
    ws = null;
  function poll() {
    fetch(o.url, { cache: "no-store" })
      .then(function (r) {
        return r.json();
      })
      .then(o.onUpdate)
      .catch(function () {});
  }
  return {
    start: function () {
      if (o.socketUrl) {
        ws = new WebSocket(o.socketUrl);
        ws.onmessage = function (e) {
          try {
            o.onUpdate(JSON.parse(e.data));
          } catch (x) {}
        };
      } else if (o.url) {
        poll();
        timer = setInterval(poll, o.interval || 30000);
      }
    },
    stop: function () {
      clearInterval(timer);
      if (ws) ws.close();
    },
  };
};
