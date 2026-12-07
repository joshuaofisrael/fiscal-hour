(function () {
  var STORAGE_KEY = "fiscalhour-analytics-consent";
  var ACCEPTED = "accepted";
  var DECLINED = "declined";

  function callGtag(command, action, params) {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () {
        window.dataLayer.push(arguments);
      };
    }
    window.gtag(command, action, params);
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

  function accept() {
    storeChoice(ACCEPTED);
    hideBanner();
    callGtag("consent", "update", { analytics_storage: "granted" });
  }

  function decline() {
    storeChoice(DECLINED);
    hideBanner();
    callGtag("consent", "update", { analytics_storage: "denied" });
  }

  var choice = storedChoice();
  if (choice === ACCEPTED || choice === DECLINED) {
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
      if (node.id === "consent-decline" || node.id === "consent-withdraw") {
        action = "decline";
        break;
      }
      node = node.parentNode;
    }
    if (action === "accept") accept();
    else if (action === "decline") decline();
  });
})();
