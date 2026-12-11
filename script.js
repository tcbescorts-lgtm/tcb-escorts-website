/* =========================================================================
   TCB ESCORTS LLC - Site Scripts
   Handles: mobile nav, FAQ accordion, quote/careers form submission
   (Web3Forms), pickup-location prefill, back-to-top, active nav link.
   ========================================================================= */

document.addEventListener("DOMContentLoaded", function () {
  /* ---------------- Mobile navigation ---------------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  var scrim = document.querySelector(".nav-scrim");

  /* Dropdown menus (Services, About, Service Area) */
  var dropItems = document.querySelectorAll(".main-nav .has-dropdown");
  function closeDropdowns(except) {
    dropItems.forEach(function (item) {
      if (item === except) return;
      item.classList.remove("open");
      var b = item.querySelector(".nav-sub-toggle");
      if (b) b.setAttribute("aria-expanded", "false");
    });
  }
  dropItems.forEach(function (item) {
    var btn = item.querySelector(".nav-sub-toggle");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !item.classList.contains("open");
      closeDropdowns(item);
      item.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".has-dropdown")) closeDropdowns();
  });
  /* Pointing at one menu closes any other that was opened by click or keyboard */
  dropItems.forEach(function (item) {
    item.addEventListener("mouseenter", function () {
      if (window.innerWidth > 992) closeDropdowns(item);
    });
  });

  function closeNav() {
    closeDropdowns();
    if (nav) nav.classList.remove("open");
    if (scrim) scrim.classList.remove("open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  }

  function openNav() {
    if (nav) nav.classList.add("open");
    if (scrim) scrim.classList.add("open");
    if (toggle) toggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("nav-open");
  }

  /* Escape closes the open menu and returns focus to the menu button */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var openDrop = document.querySelector(".main-nav .has-dropdown.open");
      if (openDrop) {
        closeDropdowns();
        var t = openDrop.querySelector(".nav-sub-toggle");
        if (t) t.focus();
        return;
      }
    }
    if (e.key === "Escape" && nav && nav.classList.contains("open")) {
      closeNav();
      if (toggle) toggle.focus();
    }
  });
  /* If the window grows past the mobile breakpoint, never leave the page locked */
  window.addEventListener("resize", function () {
    if (window.innerWidth > 992 && nav && nav.classList.contains("open")) closeNav();
  });

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("open");
      if (isOpen) {
        closeNav();
      } else {
        openNav();
      }
    });
  }

  if (scrim) {
    scrim.addEventListener("click", closeNav);
  }

  document.querySelectorAll(".main-nav a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  /* ---------------- FAQ accordion ---------------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var question = item.querySelector(".faq-q");
    var answer = item.querySelector(".faq-a");
    if (!question || !answer) return;
    question.setAttribute("aria-expanded", item.classList.contains("open") ? "true" : "false");

    question.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");

      document.querySelectorAll(".faq-item.open").forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove("open");
          openItem.querySelector(".faq-a").style.maxHeight = null;
          var oq = openItem.querySelector(".faq-q"); if (oq) oq.setAttribute("aria-expanded", "false");
        }
      });

      if (isOpen) {
        item.classList.remove("open");
        answer.style.maxHeight = null;
      } else {
        item.classList.add("open");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
      question.setAttribute("aria-expanded", isOpen ? "false" : "true");
    });
  });

  /* ---------------- Forms (Web3Forms - no backend required) ----------------
     The access key is a public identifier stored in each form's hidden
     "access_key" input (contact.html and careers.html).
  ------------------------------------------------------------------------- */
  /* Pick-all-that-apply checkboxes (careers: Certified Positions). The ticked values are joined
     into one hidden field ("Lead, Chase") so the email and the portal copy get a single value. */
  function syncMulti(fs) {
    var vals = Array.prototype.map.call(fs.querySelectorAll('input[type="checkbox"]:checked'), function (c) { return c.value; });
    var hidden = fs.querySelector('input[type="hidden"]');
    if (hidden) hidden.value = vals.join(", ");
    if (vals.length) { var er = fs.querySelector(".check-error"); if (er) er.hidden = true; fs.classList.remove("has-error"); }
    return vals.length;
  }
  document.querySelectorAll("fieldset[data-multi]").forEach(function (fs) {
    fs.addEventListener("change", function () { syncMulti(fs); });
  });

  /* A follow-up box shown only for some answers (careers: Referral asks who, Other asks where).
     All optional. Hidden boxes are emptied and switched off, so they never send a stale answer. */
  function syncReveal(sel) {
    if (!sel.id) return;
    document.querySelectorAll('[data-show-for="' + sel.id + '"]').forEach(function (box) {
      var on = (box.getAttribute("data-values") || "").split("|").indexOf(sel.value) !== -1;
      box.hidden = !on;
      box.querySelectorAll("input, textarea, select").forEach(function (el) {
        el.disabled = !on;
        if (!on) el.value = "";
      });
    });
  }
  document.querySelectorAll("select[data-reveal]").forEach(function (sel) {
    sel.addEventListener("change", function () { syncReveal(sel); });
    syncReveal(sel);
  });

  /* Careers form in two short steps (About you, then Your experience). Without JavaScript both
     steps show as one form. Next checks the first step's boxes before moving on. */
  function showStep(form, n) {
    form.querySelectorAll(".form-step").forEach(function (st) { st.classList.toggle("is-current", st.getAttribute("data-step") === String(n)); });
    form.querySelectorAll("[data-step-dot]").forEach(function (d) {
      var k = +d.getAttribute("data-step-dot");
      d.classList.toggle("is-current", k === n);
      d.classList.toggle("is-done", k < n);
    });
  }
  document.querySelectorAll("form[data-form]").forEach(function (form) {
    if (!form.querySelector(".form-step")) return;
    form.classList.add("is-stepped");
    var next = form.querySelector("[data-step-next]");
    var back = form.querySelector("[data-step-back]");
    if (next) next.addEventListener("click", function () {
      var bad = Array.prototype.filter.call(form.querySelectorAll('[data-step="1"] input, [data-step="1"] select, [data-step="1"] textarea'), function (el) { return !el.checkValidity(); });
      if (bad.length) { bad[0].reportValidity(); return; }
      showStep(form, 2);
      var first = form.querySelector('[data-step="2"] input:not([type=hidden]), [data-step="2"] select');
      form.scrollIntoView({ block: "start", behavior: "smooth" });
      if (first) first.focus({ preventScroll: true });
    });
    if (back) back.addEventListener("click", function () { showStep(form, 1); });
  });

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var missing = null;
      form.querySelectorAll("fieldset[data-multi]").forEach(function (fs) {
        if (!syncMulti(fs) && fs.getAttribute("data-required") === "true" && !missing) missing = fs;
      });
      if (missing) {
        var er = missing.querySelector(".check-error");
        if (er) er.hidden = false;
        missing.classList.add("has-error");
        var first = missing.querySelector('input[type="checkbox"]');
        if (first) first.focus();
        return;
      }

      // Copy for the TCB portal (Quote requests page). Never blocks the email below.
      try {
        var portalCopy = new FormData(form);
        portalCopy.append("form_kind", form.getAttribute("data-form") || "quote");
        fetch("/api/quote", { method: "POST", body: portalCopy, credentials: "omit" }).catch(function () {});
      } catch (err) { /* old browser: email still goes out */ }

      var statusEl = form.querySelector(".form-status");
      var submitBtn = form.querySelector('button[type="submit"]');
      var accessKeyInput = form.querySelector('input[name="access_key"]');

      function showStatus(type, message) {
        if (!statusEl) return;
        statusEl.textContent = message;
        statusEl.className = "form-status show " + type;
      }

      if (!accessKeyInput || !accessKeyInput.value || accessKeyInput.value.indexOf("YOUR_") === 0) {
        showStatus("error", "This form is temporarily unavailable. Please call dispatch at (601) 633-9096 or email admin@tcbescorts.com.");
        return;
      }

      var formData = new FormData(form);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      })
        .then(function (response) {
          return response.json();
        })
        .then(function (data) {
          if (data.success) {
            document.dispatchEvent(new CustomEvent("tcb:form-success", { detail: { form: form.getAttribute("data-form") } }));
            form.reset();
            form.querySelectorAll("fieldset[data-multi]").forEach(syncMulti);
            form.querySelectorAll("select[data-reveal]").forEach(syncReveal);
            if (form.classList.contains("is-stepped")) showStep(form, 1);
            showStatus("success", "Thank you. Your request has been sent. Our dispatch team will follow up shortly.");
          } else {
            showStatus("error", "Something went wrong sending your request. Please call (601) 633-9096 or email admin@tcbescorts.com.");
          }
        })
        .catch(function () {
          showStatus("error", "Something went wrong sending your request. Please call (601) 633-9096 or email admin@tcbescorts.com.");
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            var i18nKey = submitBtn.getAttribute("data-i18n");
            var translated = i18nKey && window.TCB_I18N ? window.TCB_I18N.translate(i18nKey) : null;
            submitBtn.textContent = translated || submitBtn.getAttribute("data-label") || "Submit Request";
          }
        });
    });
  });

  /* ---------------- Prefill quote form from links (Coverage Map / Service cards) ----------------
     service-area.html links each state to contact.html?pickup=STATE#quote, and the homepage
     service cards link to contact.html?position=NAME#quote. On load here, we fill whichever
     field(s) are present, show a confirmation, and highlight the field(s). The page already
     scrolls to #quote via CSS scroll-behavior: smooth.
  ------------------------------------------------------------------------- */
  var quoteParams = new URLSearchParams(window.location.search);
  var pickupParam = quoteParams.get("pickup");
  var positionParam = quoteParams.get("position");
  var pickupField = document.getElementById("q-pickup");
  var positionField = document.getElementById("q-position");
  var pickupBanner = document.getElementById("pickup-confirm");
  var confirmMessages = [];

  function highlightField(field) {
    field.classList.add("field-highlight");
    setTimeout(function () {
      field.classList.remove("field-highlight");
    }, 2500);
  }

  if (pickupParam && pickupField) {
    pickupField.value = pickupParam;
    highlightField(pickupField);
    confirmMessages.push("pickup location set to " + pickupParam);
  }

  if (positionParam && positionField) {
    var positionMatches = Array.prototype.some.call(positionField.options, function (opt) {
      return opt.value === positionParam;
    });
    if (positionMatches) {
      positionField.value = positionParam;
      highlightField(positionField);
      confirmMessages.push("escort position set to " + positionParam);
    }
  }

  if (confirmMessages.length && pickupBanner) {
    pickupBanner.textContent =
      "We've " + confirmMessages.join(" and ") + ". Complete the form below to request your quote.";
    pickupBanner.hidden = false;
  }

  /* ---------------- Set active nav link ---------------- */
  /* Works with clean URLs (/about, /blog/slug) and legacy .html paths. */
  var path = window.location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/").replace(/\/+$/, "") || "/";
  var section = path === "/" ? "/" : "/" + path.split("/")[1];
  if (/^\/blog-/.test(section) || section === "/resources") section = "/blog";
  if (/^\/service-(?!area$)/.test(section)) section = "/services";
  document.querySelectorAll(".main-nav > a, .main-nav .nav-item > a").forEach(function (link) {
    var href = (link.getAttribute("href") || "").split("#")[0].split("?")[0];
    if (href === section) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
  });


  /* ---------------- Count-up numbers ---------------- */
  (function () {
    var nums = document.querySelectorAll(".stats-grid .stat b");
    if (!nums.length) return;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function run(el) {
      var txt = el.getAttribute("data-final") || el.textContent;
      el.setAttribute("data-final", txt);
      var m = txt.match(/^(\D*)([\d,]+)(.*)$/);
      if (!m || reduce) return;
      var target = parseInt(m[2].replace(/,/g, ""), 10), start = null, dur = 1600;
      function fmt(n) { return m[2].indexOf(",") > -1 ? n.toLocaleString("en-US") : String(n); }
      function step(t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = m[1] + fmt(Math.round(target * e)) + m[3];
        if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
      }
      el.textContent = m[1] + "0" + m[3];
      requestAnimationFrame(step);
    }
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ---------------- Current year in footer ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------------- Hero background photo/video loader ----------------
     The hero ships with a dark gradient + line-texture background (see
     .hero-media in style.css) so it looks intentional on its own. Drop a
     hero-bg.mp4 (muted/looped, no audio needed) and/or hero-bg.jpg into the
     project root and this fades the real media in automatically - no code
     changes required. Video is preferred over the still photo when both
     are present; if neither exists, the gradient stays exactly as-is.
  ------------------------------------------------------------------------- */
  var heroMedia = document.getElementById("hero-media");
  if (heroMedia) {
    var heroVideo = document.getElementById("hero-bg-video");
    var heroImg = document.getElementById("hero-bg-img");

    function tryHeroVideo() {
      if (!heroVideo) return;
      var source = document.createElement("source");
      source.src = "hero-bg.mp4";
      source.type = "video/mp4";
      var settled = false;
      function onReady() {
        if (settled) return;
        settled = true;
        heroVideo.classList.add("is-visible");
        heroVideo.play().catch(function () {
          /* Autoplay can be blocked in rare cases; the gradient remains a
             perfectly good background if playback doesn't start. */
        });
      }
      function onFail() {
        if (settled) return;
        settled = true;
        heroVideo.remove();
      }
      heroVideo.addEventListener("loadeddata", onReady, { once: true });
      heroVideo.addEventListener("error", onFail, { once: true });
      source.addEventListener("error", onFail, { once: true });
      heroVideo.appendChild(source);
      heroVideo.load();
    }

    function tryHeroImage() {
      if (!heroImg) return;
      heroImg.addEventListener(
        "load",
        function () {
          heroImg.classList.add("is-visible");
        },
        { once: true }
      );
      heroImg.addEventListener(
        "error",
        function () {
          heroImg.remove();
        },
        { once: true }
      );
      heroImg.srcset = "/hero-tcb-team-vans-1200.webp 1200w, /hero-tcb-team-vans.jpg 1920w";
      heroImg.sizes = "100vw";
      heroImg.src = "/hero-tcb-team-vans.jpg";
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        heroImg.classList.add("is-visible");
      }
    }

    // tryHeroVideo(); (disabled: no hero-bg.mp4 on the server, avoids a 404 on every visit)
    tryHeroImage();
  }

  /* ---------------- Certifications carousel ---------------- */
  var certTrack = document.getElementById("cert-track");
  if (certTrack) {
    var certDotsWrap = document.getElementById("cert-dots");
    var certPrev = document.getElementById("cert-prev");
    var certNext = document.getElementById("cert-next");
    var slides = Array.prototype.slice.call(certTrack.children);

    slides.forEach(function (slide, i) {
      var dot = document.createElement("button");
      dot.className = "cert-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("aria-label", "Go to slide " + (i + 1));
      dot.addEventListener("click", function () {
        slide.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      });
      if (certDotsWrap) certDotsWrap.appendChild(dot);
    });

    var certDots = certDotsWrap ? Array.prototype.slice.call(certDotsWrap.children) : [];

    function scrollStep(dir) {
      var slide = slides[0];
      if (!slide) return;
      var style = window.getComputedStyle(certTrack);
      var gap = parseFloat(style.columnGap || style.gap || "16") || 16;
      var amount = slide.getBoundingClientRect().width + gap;
      certTrack.scrollBy({ left: dir * amount, behavior: "smooth" });
    }

    if (certPrev) certPrev.addEventListener("click", function () { scrollStep(-1); });
    if (certNext) certNext.addEventListener("click", function () { scrollStep(1); });

    var scrollTimer;
    certTrack.addEventListener("scroll", function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () {
        var style = window.getComputedStyle(certTrack);
        var gap = parseFloat(style.columnGap || style.gap || "16") || 16;
        var slideWidth = slides[0].getBoundingClientRect().width + gap;
        var index = Math.round(certTrack.scrollLeft / slideWidth);
        certDots.forEach(function (d, i) {
          d.classList.toggle("active", i === index);
        });
      }, 100);
    });
  }

  /* ---------------- Service cards -> booking prefill ----------------
     Each service card's "Book This Service" link already points to
     contact.html?position=NAME#quote (handled above on that page). Making
     the whole card clickable (not just the link) gives a larger, easier
     tap target, especially on mobile, while the link itself remains the
     single source of truth for the destination URL. ---------------------- */
  document.querySelectorAll(".service-card").forEach(function (card) {
    var link = card.querySelector('a.card-link[href*="position="]');
    if (!link) return;
    card.classList.add("service-card-clickable");
    card.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      window.location.href = link.getAttribute("href");
    });
  });
});


/* Adaptive header: white while over dark areas (hero, dark bands, footer);
   turns gray with white text while over white/light sections. */
(function () {
  var header = document.querySelector(".site-header");
  if (!header || !document.elementFromPoint) return;
  var ticking = false;

  function isLightColor(bg) {
    var m = bg.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].split(",").map(function (v) { return parseFloat(v); });
    var a = p.length > 3 ? p[3] : 1;
    if (a < 0.5) return null; // transparent: keep climbing
    var lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
    return lum > 0.6;
  }

  function update() {
    ticking = false;
    var y = Math.min(window.innerHeight - 1, Math.round(header.getBoundingClientRect().bottom) + 2);
    var el = document.elementFromPoint(Math.round(window.innerWidth / 2), y);
    var light = true;
    while (el && el !== document.documentElement) {
      if (el.classList && (el.classList.contains("hero") || el.classList.contains("hero-media"))) { light = false; break; }
      var r = isLightColor(getComputedStyle(el).backgroundColor);
      if (r !== null) { light = r; break; }
      el = el.parentElement;
    }
    header.classList.toggle("is-gray", light && window.scrollY > 4);
  }

  function request() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  window.addEventListener("load", update);
  update();
})();

// Highlight video: swap the thumbnail for the YouTube player (privacy-enhanced domain) when it is pressed
(function () {
  document.querySelectorAll(".video-facade[data-yt]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var id = btn.getAttribute("data-yt");
      if (!/^[\w-]{11}$/.test(id || "")) return;
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1";
      f.title = btn.getAttribute("aria-label") || "Video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      btn.replaceWith(f);
      f.focus();
    });
  });
})();

/* Arriving on a link like /services#chase: once fonts and images have
   loaded, settle the section just below the sticky header again (late text
   reflow above can push it under the header on phones). Skipped if the
   visitor has already scrolled well away from it. */
window.addEventListener("load", function () {
  var id = decodeURIComponent((window.location.hash || "").slice(1));
  if (!id) return;
  var target = document.getElementById(id);
  if (!target) return;
  var settle = function () {
    var top = target.getBoundingClientRect().top;
    if (top < -250 || top > 250) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    target.scrollIntoView({ block: "start" });
    root.style.scrollBehavior = prev;
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(settle, 600); });
  else setTimeout(settle, 600);
});
