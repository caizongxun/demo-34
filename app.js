/* ==========================================================================
   ALDER & NORTH MOVING — Cross-Page Theme, Volume Calculator & Dispatch
   ========================================================================== */
(function () {
  "use strict";

  var THEME_KEY = "an_theme_v1";
  var PLAN_KEY = "an_move_plan_v1";
  var VALID_THEMES = ["birch-kraft", "harbor-mist", "timber-night"];

  function applyTheme(theme) {
    if (VALID_THEMES.indexOf(theme) === -1) theme = "birch-kraft";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-choice") === theme ? "true" : "false");
    });
  }

  function initTheme() {
    var saved = "birch-kraft";
    try {
      var s = localStorage.getItem(THEME_KEY);
      if (s && VALID_THEMES.indexOf(s) !== -1) saved = s;
    } catch (e) {}
    applyTheme(saved);

    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-theme-choice"));
      });
    });
  }

  function initMobileDrawer() {
    var btn = document.getElementById("an-menu-btn");
    var drawer = document.getElementById("an-mobile-drawer");
    if (!btn || !drawer) return;

    btn.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });

    drawer.querySelectorAll("a, [data-view-target]").forEach(function (el) {
      el.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function switchStandaloneView(viewName) {
    var views = document.querySelectorAll("[data-view]");
    if (!views.length) return;
    views.forEach(function (v) {
      v.hidden = v.getAttribute("data-view") !== viewName;
    });
    document.querySelectorAll("[data-view-target]").forEach(function (btn) {
      var active = btn.getAttribute("data-view-target") === viewName;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function initStandaloneViews() {
    if (!document.body.hasAttribute("data-standalone")) return;
    document.querySelectorAll("[data-view-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchStandaloneView(btn.getAttribute("data-view-target"));
      });
    });
  }

  function initPlanFilter() {
    var btns = document.querySelectorAll("[data-plan-filter]");
    var cards = document.querySelectorAll("[data-plan-cat]");
    if (!btns.length) return;

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.getAttribute("data-plan-filter");
        btns.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        cards.forEach(function (card) {
          card.hidden = !(cat === "all" || card.getAttribute("data-plan-cat") === cat);
        });
      });
    });
  }

  function initCalculator() {
    var elPrice = document.getElementById("an-quote-price");
    if (!elPrice) return;

    var state = {
      distance: "local",
      access: "elevator",
      rooms: { bedrooms: 2, living: 1, study: 1, kitchen: 1, specialty: 0 },
      addons: { packing: false, crating: false, storage: false }
    };

    var DIST = {
      local: { label: "Local Metro (<40 mi)", base: 320, perCuft: 0.72 },
      regional: { label: "Regional (40-250 mi)", base: 680, perCuft: 1.15 },
      interstate: { label: "Interstate (250-800 mi)", base: 1450, perCuft: 1.85 },
      crosscountry: { label: "Cross-Country (800+ mi)", base: 2400, perCuft: 2.55 }
    };

    var ROOM_CUFT = { bedrooms: 220, living: 180, study: 120, kitchen: 140, specialty: 110 };
    var ADDON_COST = { packing: 420, crating: 290, storage: 260 };

    function compute() {
      var cuft =
        state.rooms.bedrooms * ROOM_CUFT.bedrooms +
        state.rooms.living * ROOM_CUFT.living +
        state.rooms.study * ROOM_CUFT.study +
        state.rooms.kitchen * ROOM_CUFT.kitchen +
        state.rooms.specialty * ROOM_CUFT.specialty;
      if (cuft < 180) cuft = 180;

      var d = DIST[state.distance] || DIST.local;
      var accessFee = state.access === "stairs" ? Math.round(cuft * 0.24) : 0;
      var addonSum = 0;
      var addonLabels = [];
      if (state.addons.packing) { addonSum += ADDON_COST.packing; addonLabels.push("Full Packing"); }
      if (state.addons.crating) { addonSum += ADDON_COST.crating; addonLabels.push("Wood Art Crating"); }
      if (state.addons.storage) { addonSum += ADDON_COST.storage; addonLabels.push("30-Day Climate Storage"); }

      var estMid = Math.round((d.base + cuft * d.perCuft + accessFee + addonSum) / 10) * 10;
      var estLow = Math.round((estMid * 0.92) / 10) * 10;
      var estHigh = Math.round((estMid * 1.08) / 10) * 10;

      var truck = "16-ft Sprinter Box";
      var crew = "2 Movers";
      if (cuft > 1150) { truck = "26-ft + Support Van"; crew = "5 Movers"; }
      else if (cuft > 760) { truck = "26-ft Air-Ride Truck"; crew = "4 Movers"; }
      else if (cuft > 440) { truck = "20-ft Air-Ride Truck"; crew = "3 Movers"; }

      var boxes = Math.max(18, Math.round(cuft / 16));
      var lbs = cuft * 7;

      document.getElementById("an-quote-price").textContent = "$" + estLow.toLocaleString() + " – $" + estHigh.toLocaleString();
      document.getElementById("an-quote-cuft").textContent = cuft.toLocaleString() + " cu. ft. (~" + lbs.toLocaleString() + " lbs)";
      document.getElementById("an-quote-truck").textContent = truck;
      document.getElementById("an-quote-crew").textContent = crew;
      document.getElementById("an-quote-boxes").textContent = boxes + " Eco-Crates";

      Object.keys(state.rooms).forEach(function (k) {
        var el = document.getElementById("an-val-" + k);
        if (el) el.textContent = String(state.rooms[k]);
      });

      return (
        d.label +
        " | " +
        cuft +
        " cu. ft. (" +
        truck +
        ", " +
        crew +
        ") | Est. $" +
        estLow +
        "-$" +
        estHigh +
        " | " +
        boxes +
        " Eco-Crates" +
        (state.access === "stairs" ? " | Stair Carry" : " | Ground/Elevator") +
        (addonLabels.length ? " | Add-ons: " + addonLabels.join(", ") : "")
      );
    }

    document.querySelectorAll("[data-dist]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.distance = btn.getAttribute("data-dist");
        document.querySelectorAll("[data-dist]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        compute();
      });
    });

    document.querySelectorAll("[data-access]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.access = btn.getAttribute("data-access");
        document.querySelectorAll("[data-access]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        compute();
      });
    });

    document.querySelectorAll("[data-room][data-delta]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var room = btn.getAttribute("data-room");
        var delta = parseInt(btn.getAttribute("data-delta"), 10);
        var next = (state.rooms[room] || 0) + delta;
        if (next < 0) next = 0;
        if (next > 8) next = 8;
        state.rooms[room] = next;
        compute();
      });
    });

    document.querySelectorAll("[data-move-addon]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var k = btn.getAttribute("data-move-addon");
        state.addons[k] = !state.addons[k];
        btn.setAttribute("aria-pressed", state.addons[k] ? "true" : "false");
        compute();
      });
    });

    var carryBtn = document.getElementById("an-carry-move");
    if (carryBtn) {
      carryBtn.addEventListener("click", function () {
        var summary = compute();
        try {
          localStorage.setItem(PLAN_KEY, summary);
        } catch (e) {}
        if (document.body.hasAttribute("data-standalone")) {
          hydrateBookingPlan();
          switchStandaloneView("book");
        } else {
          window.location.href = "book.html";
        }
      });
    }

    compute();
  }

  function hydrateBookingPlan() {
    var banner = document.getElementById("an-carried-banner");
    var notes = document.getElementById("an-book-notes");
    if (!banner || !notes) return;
    try {
      var saved = localStorage.getItem(PLAN_KEY);
      if (saved) {
        banner.textContent = "Move Estimate Carried from Calculator: " + saved;
        banner.hidden = false;
        if (!notes.value) notes.value = saved;
      }
    } catch (e) {}
  }

  function initBookingPage() {
    hydrateBookingPlan();

    var checkBtns = document.querySelectorAll("[data-prep-check]");
    var progText = document.getElementById("an-prep-progress-text");
    var progFill = document.getElementById("an-prep-progress-fill");
    if (checkBtns.length) {
      checkBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var next = btn.getAttribute("aria-pressed") !== "true";
          btn.setAttribute("aria-pressed", next ? "true" : "false");
          var box = btn.querySelector(".an-check-box");
          if (box) box.textContent = next ? "✓" : "";
          var done = document.querySelectorAll('[data-prep-check][aria-pressed="true"]').length;
          var total = checkBtns.length;
          if (progText) progText.textContent = done + " / " + total + " Ready for Crew Arrival";
          if (progFill) progFill.style.width = Math.round((done / total) * 100) + "%";
        });
      });
    }

    var selectedWindow = "08:00 AM First-Light Crew";
    var slotBtns = document.querySelectorAll("[data-arrival-slot]");
    slotBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectedWindow = btn.getAttribute("data-arrival-slot");
        slotBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
      });
    });

    var form = document.getElementById("an-book-form");
    var status = document.getElementById("an-book-status");
    if (!form || !status) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("an-client-name").value || "").trim();
      var email = (document.getElementById("an-client-email").value || "").trim();
      var origin = (document.getElementById("an-origin-zip").value || "").trim();
      var dest = (document.getElementById("an-dest-zip").value || "").trim();
      var date = (document.getElementById("an-move-date").value || "").trim();

      if (!name || !email || !origin || !dest || !date) {
        status.hidden = false;
        status.textContent = "Please complete your name, email, origin ZIP, destination ZIP, and target move date.";
        return;
      }

      var ticket = "AN-" + String(1000 + ((name.length * 311 + origin.length * 149) % 8999));
      status.hidden = false;
      status.textContent =
        "Dispatch Hold " +
        ticket +
        " confirmed for " +
        name +
        " (" +
        origin +
        " -> " +
        dest +
        ") on " +
        date +
        " (" +
        selectedWindow +
        "). Written binding quote sent to " +
        email +
        ".";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMobileDrawer();
    initStandaloneViews();
    initPlanFilter();
    initCalculator();
    initBookingPage();
  });
})();
