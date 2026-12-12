const $ = (selector) => document.querySelector(selector);
async function request(url, options = {}) {
  const response = await fetch(url, { credentials: "same-origin", ...options });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) { location.href = "/admin"; throw new Error("Please sign in through the inbox first."); }
  if (!response.ok) throw new Error(data.error || "Could not load analytics.");
  return data;
}
function prettyProject(name) {
  return ({ "portfolio-website": "Personal Portfolio Website", "shruu-ai": "Shruu AI Assistant" })[name] || name;
}
async function loadAnalytics() {
  try {
    const data = await request("/api/admin/analytics");
    $("#visitors").textContent = data.visitors.toLocaleString();
    $("#page-views").textContent = data.pageViews.toLocaleString();
    $("#contacts").textContent = data.contacts.toLocaleString();
    const projects = Object.entries(data.projects || {}).sort((a,b) => b[1]-a[1]);
    const list = $("#popular-projects");
    list.replaceChildren();
    if (!projects.length) { const p=document.createElement("p");p.className="muted";p.textContent="No project clicks yet.";list.appendChild(p); }
    projects.forEach(([name,count]) => { const row=document.createElement("div");row.className="popular-row";const label=document.createElement("span");label.textContent=prettyProject(name);const value=document.createElement("strong");value.textContent=count+" clicks";row.append(label,value);list.appendChild(row); });
    const body=$("#daily-rows");body.replaceChildren();
    [...data.daily].reverse().forEach(day => { const tr=document.createElement("tr");[day.date,day.visitors,day.pageViews,day.contacts].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.appendChild(td);});body.appendChild(tr); });
    if (!data.daily.length) { const tr=document.createElement("tr");const td=document.createElement("td");td.colSpan=4;td.textContent="No activity yet.";tr.appendChild(td);body.appendChild(tr); }
    $("#analytics-status").textContent="Updated just now.";
  } catch(error) { $("#analytics-status").textContent=error.message; }
}
$("#logout-button").addEventListener("click", async () => { try { await request("/api/admin/logout",{method:"POST"}); } finally { location.href="/admin"; } });
loadAnalytics();