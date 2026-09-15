

(function () {
  var SITE_CODE = "odas";
  var local = ["localhost", "127.0.0.1", ""].indexOf(location.hostname) > -1 ||
              location.protocol === "file:";
  if (local) return;
  window.goatcounter = { endpoint: "https://" + SITE_CODE + ".goatcounter.com/count" };
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://gc.zgo.at/count.js";
  document.head.appendChild(s);
})();
