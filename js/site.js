/* =========================================================
   Srivardini Reddy · Portfolio scripts
   No libraries. Every component works with keyboard and screen reader.
   ========================================================= */
(function () {
  "use strict";
  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- 1. Reader preferences ---------- */
  var KEY = "sv-prefs";
  var DEFAULTS = { size: "m", contrast: "std", spacing: "std", motion: "std" };
  var PREF_KEYS = Object.keys(DEFAULTS);

  function currentPrefs() {
    var p = {};
    PREF_KEYS.forEach(function (k) { p[k] = root.dataset[k] || DEFAULTS[k]; });
    return p;
  }
  function savePrefs(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* private mode */ } }
  function setPref(k, v) {
    root.dataset[k] = v;
    savePrefs(currentPrefs());
    syncPrefControls();
  }
  function resetPrefs() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    var mq = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
    root.dataset.size = "m";
    root.dataset.contrast = mq("(prefers-contrast: more)") ? "high" : "std";
    root.dataset.spacing = "std";
    root.dataset.motion = mq("(prefers-reduced-motion: reduce)") ? "reduce" : "std";
    syncPrefControls();
  }
  function syncPrefControls() {
    var p = currentPrefs();
    $$("dialog.prefs input[type=radio]").forEach(function (r) { r.checked = p[r.name] === r.value; });
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="4.2" r="1.8"/><path d="M4.5 8.2c2.4.7 4.9 1 7.5 1s5.1-.3 7.5-1"/><path d="M12 9.2v5.3"/><path d="M8.6 21.2 12 14.5l3.4 6.7"/></svg>';

  function group(name, legend, hint, options) {
    var html = '<fieldset><legend>' + legend + '</legend>' + (hint ? '<p class="hint">' + hint + '</p>' : '') + '<div class="choices">';
    options.forEach(function (o) {
      html += '<label class="choice"><input type="radio" name="' + name + '" value="' + o[0] + '"><span class="' + (o[2] || "") + '">' + o[1] + '</span></label>';
    });
    return html + '</div></fieldset>';
  }

  function buildPrefs() {
    var fab = document.createElement("button");
    fab.type = "button";
    fab.className = "a11y-fab";
    fab.setAttribute("aria-label", "Accessibility preferences");
    fab.setAttribute("aria-haspopup", "dialog");
    fab.innerHTML = ICON + '<span class="fab-label" aria-hidden="true">Accessibility</span>';

    var dlg = document.createElement("dialog");
    dlg.className = "prefs";
    dlg.setAttribute("aria-labelledby", "prefs-title");
    dlg.innerHTML =
      '<div class="prefs-inner">' +
        '<div class="prefs-head"><div>' +
          '<p class="kicker">Accessibility · before you read</p>' +
          '<h2 id="prefs-title">Set this site up the way you read.</h2>' +
          '<p class="muted" style="margin-top:.6rem;max-width:52ch">Preferences come first, before anyone is watching. It is the same principle behind my QR Menus redesign. Changes apply right away.</p>' +
        '</div><button type="button" class="prefs-close" data-close aria-label="Close accessibility preferences">×</button></div>' +
        '<form class="prefs-grid" method="dialog">' +
          group("size", "Text size", "", [["s", "Small", "size-s"], ["m", "Medium", "size-m"], ["l", "Large", "size-l"]]) +
          group("contrast", "Contrast", "", [["std", "Standard"], ["high", "High contrast"]]) +
          group("spacing", "Text spacing", "Wider line and letter spacing. Easier for many readers with dyslexia.", [["std", "Standard"], ["relaxed", "Relaxed"]]) +
          group("motion", "Motion", "Turns off colour fades and animations.", [["std", "Standard"], ["reduce", "Reduced"]]) +
        '</form>' +
        '<div class="prefs-foot"><p>Saved on this device only.</p><div class="actions">' +
          '<button type="button" class="btn btn--ghost" data-reset>Reset</button>' +
          '<button type="button" class="btn" data-close>Done</button>' +
        '</div></div>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(dlg);

    function open() {
      syncPrefControls();
      if (typeof dlg.showModal === "function") dlg.showModal(); else dlg.setAttribute("open", "");
    }
    function close() {
      if (typeof dlg.close === "function") dlg.close(); else dlg.removeAttribute("open");
      fab.focus();
    }
    fab.addEventListener("click", open);
    $$("[data-close]", dlg).forEach(function (b) { b.addEventListener("click", close); });
    $("[data-reset]", dlg).addEventListener("click", resetPrefs);
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener("change", function (e) {
      if (e.target && e.target.type === "radio") setPref(e.target.name, e.target.value);
    });
    $$("[data-open-prefs]").forEach(function (b) { b.addEventListener("click", open); });
  }

  /* ---------- 2. Toggle groups: show one of several views ---------- */
  function initToggles() {
    $$("[data-toggle]").forEach(function (grp) {
      var name = grp.dataset.toggle;
      /* data-target can list several selectors, comma-separated */
      var targets = $$(grp.dataset.target);
      if (!targets.length) return;
      var buttons = $$("button[data-value]", grp);
      function select(val) {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.value === val)); });
        targets.forEach(function (target) {
          target.dataset[name] = val;
          $$('[data-show^="' + name + '="]', target).forEach(function (n) {
            n.hidden = n.dataset.show !== name + "=" + val;
          });
        });
      }
      buttons.forEach(function (b) { b.addEventListener("click", function () { select(b.dataset.value); }); });
      var start = buttons.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || buttons[0];
      if (start) select(start.dataset.value);
    });
  }

  /* ---------- 3. Tabs (process steppers and the campus year) ---------- */
  function initTabs() {
    $$("[data-tabs]").forEach(function (wrap) {
      var tabs = $$('[role="tab"]', wrap);
      var prev = $('[data-step="prev"]', wrap);
      var next = $('[data-step="next"]', wrap);
      var current = 0;
      function activate(tab, focus) {
        tabs.forEach(function (t, k) {
          var on = t === tab;
          if (on) current = k;
          t.setAttribute("aria-selected", String(on));
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        wrap.style.setProperty("--pos", String(current));
        if (prev) prev.disabled = current === 0;
        if (next) {
          var nt = tabs[current + 1];
          next.disabled = !nt;
          var lbl = $("[data-next-label]", next);
          if (lbl) lbl.textContent = nt ? (nt.dataset.short || nt.textContent.trim()) : "end of the year";
        }
        if (focus) tab.focus();
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { activate(t, false); });
        t.addEventListener("keydown", function (e) {
          var n = null;
          if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tabs[(i + 1) % tabs.length];
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tabs[(i - 1 + tabs.length) % tabs.length];
          if (e.key === "Home") n = tabs[0];
          if (e.key === "End") n = tabs[tabs.length - 1];
          if (n) { e.preventDefault(); activate(n, true); }
        });
      });
      if (prev) prev.addEventListener("click", function () { if (current > 0) activate(tabs[current - 1], false); });
      if (next) next.addEventListener("click", function () { if (current < tabs.length - 1) activate(tabs[current + 1], false); });
      activate(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0], false);
    });
  }

  /* ---------- 4. Reveal-on-scroll (bar charts) ---------- */
  function initReveal() {
    var els = $$(".bars, .results");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-visible"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); } });
    }, { threshold: 0.3 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- 5. Chapter bar: highlight the section you are reading ---------- */
  function initChapters() {
    var links = $$(".chapters a[href^='#']");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("is-active"); a.removeAttribute("aria-current"); });
        var a = map[en.target.id];
        if (a) { a.classList.add("is-active"); a.setAttribute("aria-current", "true"); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- 6. Work page: colour shift + preview panel ---------- */
  function initWork() {
    var list = $(".proj-list");
    if (!list) return;
    var panel = $(".proj-panel");
    var items = $$(".proj-list > li");
    var grid = $(".work-grid") || list;
    var active = null;
    var timer = null;
    /* The page opens in the site colours with no preview. A project's colours and preview appear only while you point at it. */
    function reset() {
      clearTimeout(timer);
      active = null;
      delete document.body.dataset.theme;
      $$(".proj-link", list).forEach(function (l) { l.classList.remove("is-active"); });
      if (panel) { panel.classList.add("is-empty"); panel.innerHTML = ""; }
    }
    function later() { clearTimeout(timer); timer = setTimeout(reset, 350); }
    function hold() { clearTimeout(timer); }
    function activate(li) {
      hold();
      if (!li || li === active) return;
      active = li;
      if (panel) panel.classList.remove("is-empty");
      var link = $(".proj-link", li);
      document.body.dataset.theme = li.dataset.project;
      $$(".proj-link", list).forEach(function (l) { l.classList.toggle("is-active", l === link); });
      if (panel && window.matchMedia("(min-width: 900px)").matches) {
        var clone = $(".proj-detail", li).cloneNode(true);
        clone.className = "swap";
        $$("a", clone).forEach(function (a) { a.tabIndex = -1; });
        $$("[id]", clone).forEach(function (n) { n.removeAttribute("id"); });
        panel.innerHTML = "";
        panel.appendChild(clone);
      }
    }
    items.forEach(function (li) {
      var link = $(".proj-link", li);
      link.addEventListener("mouseenter", function () { activate(li); });
      link.addEventListener("focus", function () { activate(li); });
    });
    /* Leaving the list hides the preview, unless the pointer moves on to the preview itself */
    list.addEventListener("mouseleave", later);
    if (panel) { panel.addEventListener("mouseenter", hold); panel.addEventListener("mouseleave", later); }
    grid.addEventListener("focusout", function (e) { if (!grid.contains(e.relatedTarget)) reset(); });
    reset();
    /* On phones there is no hover, so the colour follows your scroll */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (window.matchMedia("(min-width: 900px)").matches) return;
        entries.forEach(function (en) { if (en.isIntersecting) activate(en.target); });
      }, { rootMargin: "-45% 0px -50% 0px" });
      items.forEach(function (li) { io.observe(li); });
    }
  }

  /* ---------- 7. Hotspots on an annotated screen ---------- */
  function initHotspots() {
    $$("[data-hotspots]").forEach(function (wrap) {
      var note = $(".hotspot-note", wrap.parentNode) || $(".hotspot-note");
      var spots = $$(".hotspot", wrap);
      function show(s) {
        spots.forEach(function (x) { x.setAttribute("aria-pressed", String(x === s)); });
        if (!note) return;
        note.innerHTML = "";
        var h = el("h4");
        h.appendChild(el("span", "hn", s.textContent.trim()));
        h.appendChild(document.createTextNode(s.dataset.title));
        note.appendChild(h);
        note.appendChild(el("p", null, s.dataset.text));
      }
      spots.forEach(function (s) { s.addEventListener("click", function () { show(s); }); });
      if (spots[0]) show(spots[0]);
    });
  }

  /* ---------- 8. "Try the task yourself" demo ---------- */
  function initTask() {
    $$("[data-task]").forEach(function (box) {
      var cfg = JSON.parse($("script[type='application/json']", box).textContent);
      var clicks = [], found = false;
      var count = $("[data-count]", box), head = $("[data-head]", box), body = $("[data-body]", box);
      var reveal = $("[data-reveal]", box);
      var buttons = $$("[data-label]", box);
      function render() {
        var last = clicks[clicks.length - 1];
        var wrong = clicks.filter(function (c) { return c !== cfg.answer; }).length;
        count.textContent = String(clicks.length);
        var m = cfg.start;
        if (last === cfg.answer) m = cfg.found;
        else if (last && cfg.special[last]) m = cfg.special[last];
        else if (last) m = { head: "Not here.", body: wrong >= 3 ? cfg.hint : "Keep looking." };
        var gaveUp = !found && wrong >= 4;
        if (gaveUp && cfg.giveup) m = cfg.giveup;
        head.textContent = m.head;
        body.textContent = m.body;
        reveal.hidden = !(found || gaveUp);
        buttons.forEach(function (b) {
          var l = b.dataset.label;
          b.classList.toggle("is-tried", clicks.indexOf(l) > -1);
          b.classList.toggle("is-found", (found || gaveUp) && l === cfg.answer);
        });
      }
      buttons.forEach(function (b) {
        b.addEventListener("click", function () {
          clicks.push(b.dataset.label);
          if (b.dataset.label === cfg.answer) found = true;
          render();
        });
      });
      $("[data-retry]", box).addEventListener("click", function () { clicks = []; found = false; render(); buttons[0].focus(); });
      render();
    });
  }

  /* ---------- 9. Scenario walk-through (Guardian Mode) ---------- */
  function initScenario() {
    $$("[data-scenario]").forEach(function (box) {
      var steps = $$(".scn-steps li", box);
      var now = $("[data-now]", box);
      var img = $(".scn-phone img", box);
      var cap = $(".scn-phone figcaption", box);
      var back = $("[data-back]", box), next = $("[data-next]", box);
      var dismiss = $("[data-dismiss]", box), restart = $("[data-restart]", box);
      var resetTo = parseInt(box.dataset.resetTo || "0", 10);
      var i = 0;
      function render(note) {
        steps.forEach(function (li, k) {
          li.dataset.state = k < i ? "done" : (k === i ? "now" : "next");
          if (k === i) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
        });
        var s = steps[i];
        now.innerHTML = "";
        now.appendChild(el("p", "kicker", "Step " + (i + 1) + " of " + steps.length));
        now.appendChild(el("h4", null, s.dataset.title));
        now.appendChild(el("p", null, s.dataset.text));
        if (note) now.appendChild(el("p", "note", note));
        if (img && s.dataset.img && img.getAttribute("src") !== s.dataset.img) {
          img.src = s.dataset.img;
          img.alt = s.dataset.alt || "";
        }
        if (cap) cap.textContent = s.dataset.cap || "";
        back.disabled = i === 0;
        next.hidden = i === steps.length - 1;
        restart.hidden = i !== steps.length - 1;
        dismiss.hidden = s.dataset.alert !== "true";
      }
      next.addEventListener("click", function () { if (i < steps.length - 1) { i++; render(); } });
      back.addEventListener("click", function () { if (i > 0) { i--; render(); } });
      restart.addEventListener("click", function () { i = 0; render(); next.focus(); });
      dismiss.addEventListener("click", function () {
        i = resetTo;
        render("False alarm dismissed with one tap. The alert clears and the truck goes back to escorting her.");
        next.focus();
      });
      render();
    });
  }

  /* ---------- 10. Flip cards (Wicir card sort) ---------- */
  function initFlip() {
    $$("[data-flip]").forEach(function (card) {
      var btn = $("button", card);
      var front = $(".front", card), back = $(".back", card);
      var labels = [btn.textContent, btn.dataset.backLabel || "Flip back"];
      btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(open));
        card.classList.toggle("is-flipped", open);
        front.classList.toggle("is-off", open);
        back.classList.toggle("is-off", !open);
        front.setAttribute("aria-hidden", String(open));
        back.setAttribute("aria-hidden", String(!open));
        btn.textContent = open ? labels[1] : labels[0];
      });
    });
  }

  /* ---------- 11. Enlarge images in a dialog ---------- */
  function initZoom() {
    var links = $$("a.zoom");
    if (!links.length) return;
    var dlg = document.createElement("dialog");
    dlg.className = "zoom-dlg";
    dlg.setAttribute("aria-label", "Enlarged image");
    var bar = el("div", "bar");
    var cap = el("p");
    var x = el("button", "prefs-close", "×");
    x.type = "button";
    x.setAttribute("aria-label", "Close enlarged image");
    bar.appendChild(cap);
    bar.appendChild(x);
    var big = document.createElement("img");
    dlg.appendChild(bar);
    dlg.appendChild(big);
    document.body.appendChild(dlg);
    var opener = null;
    function close() {
      if (typeof dlg.close === "function") dlg.close();
      if (opener) opener.focus();
    }
    links.forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (typeof dlg.showModal !== "function") return;
        e.preventDefault();
        opener = a;
        var inner = $("img", a);
        big.src = a.getAttribute("href");
        big.alt = inner ? inner.alt : "";
        cap.textContent = inner ? inner.alt : "";
        dlg.showModal();
        x.focus();
      });
    });
    x.addEventListener("click", close);
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  }

  /* ---------- 12. Home: filter the process by tool ---------- */
  function initToolkit() {
    var bar = $("[data-toolkit]");
    var list = $(".process");
    if (!bar || !list) return;
    var live = $("[data-toolkit-status]");
    var buttons = $$("button[data-tool]", bar);
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") !== "true";
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        var hits = 0;
        $$(".process > li[data-tools]").forEach(function (li) {
          var match = on && (" " + li.dataset.tools + " ").indexOf(" " + b.dataset.tool + " ") > -1;
          li.classList.toggle("is-match", match);
          $$(".ai .tag", li).forEach(function (t) { t.classList.toggle("is-hit", match && t.textContent.trim() === b.textContent.trim()); });
          if (match) hits++;
        });
        list.classList.toggle("is-filtering", on);
        if (on) b.setAttribute("aria-pressed", "true");
        if (live) live.textContent = on ? b.textContent + " is used in " + hits + " of 6 stages." : "Showing every stage.";
      });
    });
  }

  /* ---------- 13. Connect form ---------- */
  function initForm() {
    var form = $("#connect-form");
    if (!form) return;
    var status = $("#form-status");
    var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function phoneOk(v) { return /^[+()\d\s.\-]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7; }
    function setError(field, msg) {
      var input = form.elements[field];
      var err = document.getElementById(field + "-error");
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) err.textContent = msg ? "Error: " + msg : "";
      return !msg;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var contact = form.elements.contact.value.trim();
      var message = form.elements.message.value.trim();
      var name = form.elements.name.value.trim();
      var ok1 = setError("contact", !contact ? "Add an email address or phone number so I can reply." :
        (EMAIL.test(contact) || phoneOk(contact) ? "" : "That does not look like an email address or phone number."));
      var ok2 = setError("message", message ? "" : "Write a short message.");
      if (!ok1) { form.elements.contact.focus(); return; }
      if (!ok2) { form.elements.message.focus(); return; }
      if (form.elements._gotcha && form.elements._gotcha.value) return;

      var action = form.getAttribute("action") || "";
      if (action.indexOf("YOUR_FORM_ID") > -1) {
        /* No form service connected yet: open the visitor's email app instead */
        var to = form.dataset.email;
        var subject = "Portfolio message" + (name ? " from " + name : "");
        var bodyText = message + "\n\nReach me at: " + contact + (name ? "\n" + name : "");
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyText);
        status.textContent = "Your email app should open with the message ready to send. If it does not, write to " + to + ".";
        return;
      }
      status.textContent = "Sending…";
      fetch(action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("bad");
          form.reset();
          status.textContent = "Thank you. Your message reached me, and I will reply soon.";
          status.focus();
        })
        .catch(function () {
          status.textContent = "Something went wrong sending that. Please email me directly at " + form.dataset.email + ".";
          status.focus();
        });
    });
  }

  function initCopy() {
    $$("[data-copy]").forEach(function (b) {
      var out = document.getElementById(b.getAttribute("aria-describedby"));
      b.addEventListener("click", function () {
        var text = b.dataset.copy;
        var done = function () { if (out) out.textContent = "Copied " + text + " to your clipboard."; };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { if (out) out.textContent = "Copy failed. Select the address above instead."; });
      });
    });
  }

  /* ---------- Start ---------- */
  function start() {
    buildPrefs();
    syncPrefControls();
    initToggles();
    initTabs();
    initReveal();
    initChapters();
    initWork();
    initHotspots();
    initTask();
    initScenario();
    initFlip();
    initZoom();
    initToolkit();
    initForm();
    initCopy();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
