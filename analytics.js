/* Privacy-friendly portfolio analytics: aggregate events only; no personal data. */
(() => {
  const endpoint = "/api/analytics/event";
  const send = (type, project) => {
    const payload = JSON.stringify(project ? { type, project } : { type });
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: payload, keepalive: true }).catch(() => {});
  };
  send("page_view");
  try {
    const today = new Date().toISOString().slice(0, 10);
    const key = "uj-analytics-visitor-day";
    if (localStorage.getItem(key) !== today) {
      send("visitor");
      localStorage.setItem(key, today);
    }
  } catch (_) {}
  document.addEventListener("click", (event) => {
    const card = event.target.closest("[data-analytics-project]");
    if (card) send("project_click", card.dataset.analyticsProject);
  });
})();