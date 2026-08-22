

(function () {
  var SITE_CODE = "odas";

  // Where the one-line answers should go. Leave "" to use email (works with no setup
  // at all); paste a Google Form URL to switch to a form — nothing else needs changing.
  // A form is the better mobile experience, since mailto: is unreliable in the
  // Instagram in-app browser, which is where a lot of this traffic arrives from.
  var FORM_URL = "";
  var EMAIL = "orpita.d@gmail.com";

  var configured = SITE_CODE !== "REPLACE_ME";
  var local = ["localhost", "127.0.0.1", ""].indexOf(location.hostname) > -1 ||
              location.protocol === "file:";

  if (configured && !local) {
    window.goatcounter = { endpoint: "https://" + SITE_CODE + ".goatcounter.com/count" };
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    document.head.appendChild(s);
  }

  
  function track(key) {
    if (!window.goatcounter || !window.goatcounter.count) return;
    try {
      window.goatcounter.count({
        path: "why/" + key,
        title: "What brought you here: " + key,
        event: true
      });
    } catch (e) {  }
  }

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  
  var REMEMBER = "odas.ask.v1";
  function seen() {
    try { return localStorage.getItem(REMEMBER); } catch (e) { return null; }
  }
  function remember(v) {
    try { localStorage.setItem(REMEMBER, v); } catch (e) {  }
  }

  ready(function () {
    
    var ask = document.getElementById("ask");
    var pill = document.getElementById("ask-pill");
    var panelEl = document.getElementById("ask-panel");
    var closeBtn = document.getElementById("ask-close");

    if (ask && pill && panelEl) {
      var opened = false;

      function openAsk(auto) {
        if (ask.classList.contains("is-open")) return;
        panelEl.hidden = false;
        // let the browser paint hidden=false before transitioning, or there is no animation
        requestAnimationFrame(function () { ask.classList.add("is-open"); });
        pill.setAttribute("aria-expanded", "true");
        opened = true;
        if (auto) track("panel/auto-shown");
      }

      function closeAsk(permanent) {
        ask.classList.remove("is-open");
        pill.setAttribute("aria-expanded", "false");
        var done = function () { panelEl.hidden = true; };
        setTimeout(done, 220);
        if (permanent) remember("dismissed");
        try { pill.focus(); } catch (e) {}
      }

      pill.addEventListener("click", function () { openAsk(false); });
      if (closeBtn) closeBtn.addEventListener("click", function () { closeAsk(true); });

      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && ask.classList.contains("is-open")) closeAsk(true);
      });

      
      if (!seen()) {
        var fired = false;
        var maybe = function () {
          if (fired || opened || seen()) return;
          fired = true;
          openAsk(true);
        };
        var onScroll = function () {
          var h = document.documentElement;
          var max = h.scrollHeight - h.clientHeight;
          if (max > 0 && (h.scrollTop || document.body.scrollTop) / max > 0.5) {
            window.removeEventListener("scroll", onScroll);
            maybe();
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        setTimeout(maybe, 30000);
      }
    }

    var chips = [].slice.call(document.querySelectorAll("[data-why]"));
    var panel = document.getElementById("why-followup");
    var box = document.getElementById("why-line");
    var send = document.getElementById("why-send");
    var copy = document.getElementById("why-copy");
    var done = document.getElementById("why-done");
    if (!chips.length || !panel) return;

    var chosen = "";
    var chosenLabel = "";

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("is-on"); });
        chip.classList.add("is-on");
        chosen = chip.getAttribute("data-why");
        chosenLabel = chip.textContent.trim();
        track(chosen);
        remember("answered");

        if (FORM_URL) {
          window.open(FORM_URL + (FORM_URL.indexOf("?") > -1 ? "&" : "?") +
                      "usp=pp_url&entry.reason=" + encodeURIComponent(chosenLabel), "_blank");
          return;
        }
        panel.hidden = false;
        if (box) box.focus();
      });
    });

    function line() { return (box && box.value.trim()) || ""; }

    if (send) {
      send.addEventListener("click", function () {
        track(chosen + "/sent");
        var subject = "From odas.github.io — " + (chosenLabel || "hello");
        var body = (line() || "(no note)") + "\n\n— sent from odas.github.io";
        location.href = "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent(subject) +
          "&body=" + encodeURIComponent(body);
      });
    }

    // Mail clients don't always open, especially inside the Instagram browser.
    // Copying is the fallback that always works.
    if (copy) {
      copy.addEventListener("click", function () {
        var text = chosenLabel + (line() ? " — " + line() : "") + "\n" + EMAIL;
        var show = function () {
          track(chosen + "/copied");
          if (done) { done.hidden = false; }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(show, show);
        } else {
          var t = document.createElement("textarea");
          t.value = text; document.body.appendChild(t); t.select();
          try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(t);
          show();
        }
      });
    }
  });
})();
