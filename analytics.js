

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

  function pageName(pathname) {
    var path = pathname.replace(/\/index\.html$/, "/").replace(/^\/|\/$/g, "");
    if (path === "Orpita_Das_Resume.pdf") return "resume";
    return path.replace(/\.html$/, "") || "home";
  }

  function linkDestination(link) {
    if (link.protocol === "mailto:") return "email";
    if (link.protocol !== "https:" && link.protocol !== "http:") return "";

    // The event name describes the destination without its query string.
    if (link.origin !== location.origin) {
      return link.hostname.replace(/^www\./, "") + link.pathname.replace(/\/$/, "");
    }
    var page = pageName(link.pathname);
    if (!link.hash) return page;
    var section = "section/" + link.hash.slice(1);
    return page === pageName(location.pathname) ? section : page + "/" + section;
  }

  // One listener per activation type also covers links rendered by the career map.
  function countLinkClick(event) {
    if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    var link = event.target.closest?.("a[href]");
    if (!link || link.hasAttribute("data-goatcounter-click")) return;

    var destination = linkDestination(link);
    if (!destination || typeof window.goatcounter.count !== "function") return;

    window.goatcounter.count({
      path: "click/" + pageName(location.pathname) + "/" + destination,
      title: destination + " from " + pageName(location.pathname),
      event: true,
      no_session: true,
    });
  }

  document.addEventListener("click", countLinkClick, true);
  document.addEventListener("auxclick", countLinkClick, true);
})();
