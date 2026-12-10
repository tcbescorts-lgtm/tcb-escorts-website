/* TCB Escorts: consent-gated Google Analytics 4 (single install point).
   - Google Analytics only loads after the visitor clicks "I agree" on the cookie bar.
   - A browser Global Privacy Control signal is treated as "no": analytics stay off.
   - The Measurement ID is a public identifier (it is visible in any site's
     page source) and is not a secret. */
(function () {
  var MEASUREMENT_ID = "G-G45DSEGPS2";
  var KEY = "tcb-analytics-consent"; // "granted" | "denied"
  var pre = "";
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;
    window["ga-disable-" + MEASUREMENT_ID] = false;
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", MEASUREMENT_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    document.head.appendChild(s);
  }

  function disableAnalytics() {
    window["ga-disable-" + MEASUREMENT_ID] = true;
    if (!loaded) return;
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (n === "_ga" || n.indexOf("_ga_") === 0) {
        document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      }
    });
  }

  function track(name, params) {
    if (loaded && read() === "granted") gtag("event", name, params || {});
  }
  window.tcbTrack = track;

  // Full-width cookie bar at the bottom of the screen (owner, 12/10/2026).
  // "I agree" turns analytics on and is remembered. The x closes it for this visit only,
  // with analytics off, so it shows again the next time the site is opened.
  var CLOSED = "tcb-cookie-bar-closed";
  function closedThisVisit() { try { return sessionStorage.getItem(CLOSED) === "1"; } catch (e) { return false; } }
  function closeThisVisit() { try { sessionStorage.setItem(CLOSED, "1"); } catch (e) {} }

  function fitBody() {
    var b = document.querySelector(".cookie-notice");
    if (b) {
      document.body.classList.add("has-cookie-bar");
      document.body.style.setProperty("--cookie-bar-h", b.offsetHeight + "px");
    } else {
      document.body.classList.remove("has-cookie-bar");
      document.body.style.removeProperty("--cookie-bar-h");
    }
  }

  function hideBanner() {
    var b = document.querySelector(".cookie-notice");
    if (b) b.remove();
    fitBody();
  }

  function showBanner() {
    if (document.querySelector(".cookie-notice")) return;
    var on = read() === "granted";
    var b = document.createElement("div");
    b.className = "cookie-notice";
    b.setAttribute("role", "region");
    b.setAttribute("aria-label", "Cookie notice");
    // Google Analytics still loads only after "I agree" (see the Cookie Policy). Scrolling is not consent.
    b.innerHTML =
      "<p class=\"cookie-text\">" + (on
        ? "Google Analytics cookies are on. You can turn them off at any time. See our "
        : "By continuing to use the website, you will be agreeing to our ") +
      "<a href=\"" + pre + "/privacy\">Privacy Policy</a> and <a href=\"" + pre + "/cookie-policy\">Cookie Policy</a></p>" +
      (on
        ? "<button type=\"button\" class=\"cookie-agree cookie-off\" data-consent=\"denied\">Turn off</button>"
        : "<button type=\"button\" class=\"cookie-agree\" data-consent=\"granted\">I agree</button>") +
      "<button type=\"button\" class=\"cookie-close\" aria-label=\"Close\" data-consent=\"close\"><svg viewBox=\"0 0 24 24\" width=\"20\" height=\"20\" aria-hidden=\"true\"><path d=\"M6 6l12 12M18 6L6 18\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg></button>";
    document.body.appendChild(b);
    fitBody();
    b.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-consent]");
      if (!btn) return;
      var v = btn.getAttribute("data-consent");
      if (v === "granted") { write("granted"); loadAnalytics(); }
      else if (v === "denied") { write("denied"); disableAnalytics(); closeThisVisit(); }
      else { closeThisVisit(); }
      hideBanner();
    });
  }
  window.addEventListener("resize", fitBody);

  document.addEventListener("DOMContentLoaded", function () {
    var gpc = navigator.globalPrivacyControl === true;
    var stored = read();
    if (gpc) { disableAnalytics(); }
    else if (stored === "granted") { loadAnalytics(); }
    else { disableAnalytics(); if (!closedThisVisit()) showBanner(); }

    // Footer link to change the choice later
    var legal = document.querySelector(".footer-legal-links");
    if (legal && !legal.querySelector("[data-cookie-settings]")) {
      var a = document.createElement("a");
      a.href = "#";
      a.setAttribute("data-cookie-settings", "");
      a.textContent = "Cookie Settings";
      a.addEventListener("click", function (e) { e.preventDefault(); showBanner(); });
      legal.appendChild(document.createTextNode(" · "));
      legal.appendChild(a);
    }
  });

  // Interaction events (sent only when analytics is allowed; one listener per page)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (a.hasAttribute("data-track")) {
      track(a.getAttribute("data-track"), { link_text: (a.textContent || "").trim().slice(0, 60) });
    } else if (href.indexOf("tel:") === 0) {
      track("click_to_call", { phone_number: href.replace("tel:", "") });
    } else if (href.indexOf("sms:") === 0) {
      track("click_to_text", {});
    } else if (href.indexOf("mailto:") === 0) {
      track("click_email", {});
    }
  });
  document.addEventListener("tcb:form-success", function (e) {
    track("generate_lead", { form_name: (e.detail && e.detail.form) || "form" });
  });
})();
