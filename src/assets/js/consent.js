(function () {
  var STORAGE_KEY = "fiscalhour-analytics-consent";
  var ACCEPTED = "accepted";
  var DECLINED = "declined";
  var DENIED = {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  };

  function measurementId() {
    var node = document.querySelector("script[data-ga-measurement-id]");
    var id = node ? String(node.getAttribute("data-ga-measurement-id") || "") : "";
    return /^G-[A-Z0-9]+$/.test(id) ? id : "";
  }

  function cloudflareToken() {
    var node = document.querySelector("script[data-cf-analytics-token]");
    var token = node ? String(node.getAttribute("data-cf-analytics-token") || "") : "";
    return /^[0-9a-f]{32}$/i.test(token) ? token : "";
  }

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
      window.gtag("consent", "default", DENIED);
    }
  }

  function storedChoice() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function storeChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      /* Storage can be blocked. The visit still follows the click. */
    }
  }

  function banner() {
    return document.getElementById("consent-banner");
  }

  function hideBanner() {
    var node = banner();
    if (!node) return;
    if (document.activeElement && node.contains && node.contains(document.activeElement)) {
      var main = document.getElementById("main");
      if (main && main.focus) main.focus();
    }
    node.hidden = true;
  }

  function showBanner() {
    var node = banner();
    if (node) node.hidden = false;
  }

  function gpcEnabled() {
    try {
      if (navigator && navigator.globalPrivacyControl === true) return true;
    } catch (error) {
      /* ignore */
    }
    return false;
  }

  var loaded = false;
  var cfLoaded = false;

  function stripPersonalPageLocation() {
    try {
      var url = new URL(window.location.href);
      return url.origin + url.pathname;
    } catch (error) {
      return window.location.pathname || "/";
    }
  }

  function loadCloudflareAnalytics() {
    var token = cloudflareToken();
    if (!token || cfLoaded) return;
    var script = document.createElement("script");
    script.defer = true;
    script.src = "https://static.cloudflareinsights.com/beacon.min.js";
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: token }));
    document.body.appendChild(script);
    cfLoaded = true;
  }

  function loadAnalytics() {
    var id = measurementId();
    if (!id) return;
    ensureGtag();
    window.gtag("consent", "update", { analytics_storage: "granted" });
    if (loaded) return;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
    window.gtag("js", new Date());
    window.gtag("config", id, {
      anonymize_ip: true,
      page_location: stripPersonalPageLocation(),
    });
    loaded = true;
    loadCloudflareAnalytics();
  }

  function accept() {
    storeChoice(ACCEPTED);
    hideBanner();
    loadAnalytics();
  }

  function decline() {
    storeChoice(DECLINED);
    hideBanner();
    ensureGtag();
    window.gtag("consent", "update", DENIED);
  }

  function withdraw() {
    storeChoice(DECLINED);
    hideBanner();
    ensureGtag();
    window.gtag("consent", "update", DENIED);
  }

  ensureGtag();
  var choice = storedChoice();
  if (gpcEnabled() && choice !== ACCEPTED) {
    storeChoice(DECLINED);
    choice = DECLINED;
  }
  if (choice === ACCEPTED) {
    hideBanner();
    loadAnalytics();
  } else if (choice === DECLINED) {
    hideBanner();
  } else {
    showBanner();
  }

  document.addEventListener("click", function (event) {
    var node = event.target;
    var action = "";
    while (node) {
      if (node.id === "consent-accept" || node.id === "consent-allow") {
        action = "accept";
        break;
      }
      if (node.id === "consent-decline") {
        action = "decline";
        break;
      }
      if (node.id === "consent-withdraw") {
        action = "withdraw";
        break;
      }
      if (node.id === "consent-cookie-settings") {
        action = "settings";
        break;
      }
      node = node.parentNode;
    }
    if (action === "accept") accept();
    else if (action === "decline") decline();
    else if (action === "withdraw") withdraw();
    else if (action === "settings") {
      showBanner();
    }
  });
})();
