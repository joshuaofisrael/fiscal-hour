(function () {
  var controls = document.getElementById("tracker-controls");
  if (!controls) return;
  controls.hidden = false;

  var params = new URLSearchParams(window.location.search);
  var series = params.get("series") || "all";
  var period = params.get("period") || "";
  var buttons = controls.querySelectorAll("button[data-series]");
  var sections = document.querySelectorAll(".tracker-series");
  var status = document.getElementById("share-status");

  function setSeries(next) {
    series = next === "gdp" || next === "payrolls" ? next : "all";
    sections.forEach(function (section) {
      var match = series === "all" || section.getAttribute("data-series") === series;
      section.hidden = !match;
    });
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-series") === series ? "true" : "false");
    });
  }

  function highlight() {
    document.querySelectorAll(".tracker-table tr.is-target").forEach(function (row) {
      row.classList.remove("is-target");
    });
    if (!period) return;
    var id = (series === "payrolls" ? "payrolls-" : "gdp-") + period;
    if (series === "all") {
      var gdpRow = document.getElementById("gdp-" + period);
      var payRow = document.getElementById("payrolls-" + period);
      if (gdpRow) gdpRow.classList.add("is-target");
      if (payRow) payRow.classList.add("is-target");
      return;
    }
    var row = document.getElementById(id);
    if (row) row.classList.add("is-target");
  }

  function shareUrl() {
    var url = new URL(window.location.href);
    if (series === "all") url.searchParams.delete("series");
    else url.searchParams.set("series", series);
    if (period) url.searchParams.set("period", period);
    else url.searchParams.delete("period");
    if (period && series !== "all") url.hash = (series === "payrolls" ? "payrolls-" : "gdp-") + period;
    else url.hash = series === "payrolls" ? "payrolls" : series === "gdp" ? "gdp" : "";
    return url.toString();
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      period = "";
      setSeries(button.getAttribute("data-series"));
      highlight();
      history.replaceState(null, "", shareUrl());
    });
  });

  document.querySelectorAll(".tracker-table a").forEach(function (link) {
    link.addEventListener("click", function () {
      var href = new URL(link.href, window.location.origin);
      series = href.searchParams.get("series") || "all";
      period = href.searchParams.get("period") || "";
    });
  });

  var copy = document.getElementById("copy-share");
  if (copy) {
    copy.addEventListener("click", function () {
      var text = shareUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            if (status) status.textContent = "Share link copied.";
          },
          function () {
            if (status) status.textContent = text;
          },
        );
      } else if (status) {
        status.textContent = text;
      }
    });
  }

  setSeries(series);
  highlight();
})();
