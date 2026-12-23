import {
  uid,
  dayKey,
  shiftDay,
  monday,
  duration,
  parseHours,
  amount,
  sample,
  stopTimer,
  createInvoice,
  invoiceEmail,
  isOverdue,
  subtotal,
  taxCents,
  taxPercent,
  termDays,
  voidInvoice,
  csvCell,
  validateState,
} from "./model.js";
const KEY = "hourmark.workspace.v1";
let state,
  view = "time",
  selected = dayKey(),
  mode = "day",
  query = "",
  projectFilter = "",
  invoiceFilter = "all";
let storageFailed = false;
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const icons = {
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
  projects: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18M9 5V3h6v2"/>',
  clients:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
  reports: '<path d="M4 20V10m8 10V4m8 16v-7"/>',
  invoices: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6"/>',
  settings:
    '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="m9 5 11 7-11 7V5Z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  edit: '<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  leaf: '<path d="M20 4C9 2 3 7 5 14s12 7 15-10ZM5 20 16 9"/>',
  external: '<path d="M14 3h7v7m0-7L10 14M10 4H4v16h16v-6"/>',
};
const icon = (n, c = "") =>
  `<svg class="icon ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n] || icons.clock}</svg>`;
const money = (c, currency = state.settings.currency) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(c / 100);
const dateText = (d, options = { month: "short", day: "numeric" }) =>
  new Date(d + "T12:00:00").toLocaleDateString("en-US", options);
const project = (id) => state.projects.find((p) => p.id === id);
const client = (id) => state.clients.find((c) => c.id === id);
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $("#toast").classList.remove("show"), 4200);
}
try {
  const raw = localStorage.getItem(KEY);
  state = raw ? validateState(JSON.parse(raw)) : sample();
  if (!raw) localStorage.setItem(KEY, JSON.stringify(state));
} catch (error) {
  state = sample();
  storageFailed = true;
}
function mutate(fn) {
  try {
    if (storageFailed)
      throw new Error("Your browser storage is blocked or damaged. Download a backup first.");
    const raw = localStorage.getItem(KEY);
    const next = raw ? validateState(JSON.parse(raw)) : structuredClone(state);
    fn(next);
    next.revision++;
    validateState(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    state = next;
    render();
    return true;
  } catch (error) {
    toast(error.message);
    return false;
  }
}
addEventListener("storage", (e) => {
  if (e.key === KEY) {
    try {
      if (e.newValue) {
        state = validateState(JSON.parse(e.newValue));
        render();
        toast("Workspace updated from another tab.");
      } else {
        storageFailed = true;
        render();
      }
    } catch {
      storageFailed = true;
      render();
    }
  }
});
function total(entries) {
  return entries.reduce((n, e) => n + e.seconds, 0);
}
function filteredEntries(range) {
  return state.entries.filter(
    (e) =>
      e.date >= range[0] &&
      e.date <= range[1] &&
      (!projectFilter || e.projectId === projectFilter) &&
      (!query ||
        `${project(e.projectId)?.name} ${client(project(e.projectId)?.clientId)?.name} ${e.task} ${e.notes}`
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
}
function weekDays() {
  const start = monday(selected);
  return Array.from({ length: 7 }, (_, i) => shiftDay(start, i));
}
function runningSeconds() {
  return state.timer ? Math.max(0, Math.floor((Date.now() - state.timer.startedAt) / 1000)) : 0;
}
function nav() {
  return `<aside class="sidebar"><a class="brand" href="#time"><span class="brandmark">h</span>hourmark<span class="brand-dot">.</span></a><div class="workspace"><span class="avatar studio">${esc(state.settings.name.slice(0, 1).toUpperCase() || "S")}</span><div><strong>${esc(state.settings.name)}</strong><small>Personal workspace</small></div></div><div class="nav-label">WORKSPACE</div><nav aria-label="Workspace">${[
    ["time", "clock", "Time"],
    ["projects", "projects", "Projects"],
    ["clients", "clients", "Clients"],
    ["reports", "reports", "Reports"],
    ["invoices", "invoices", "Invoices"],
  ]
    .map(
      ([key, i, label]) =>
        `<button aria-label="${label}" data-view="${key}" class="nav-item ${view === key ? "active" : ""}">${icon(i)}${label}${key === "invoices" ? `<span class="nav-count">${state.invoices.filter((i) => i.status === "draft").length}</span>` : ""}</button>`,
    )
    .join(
      "",
    )}</nav><div class="sidebar-bottom"><div class="quiet-card">${icon("leaf")}<strong>No account needed</strong><p>Your data stays in this browser.</p></div><button class="nav-item ${view === "settings" ? "active" : ""}" data-view="settings">${icon("settings")}Settings and backups</button><div class="profile"><span class="avatar">Y</span><div><strong>Your workspace</strong><small>Saved on this browser</small></div><span class="online-dot"></span></div></div></aside>`;
}
function header() {
  return `<header class="topbar"><div><span class="crumb">Workspace</span><span class="slash">/</span><strong>${view === "time" ? "Time tracking" : view.charAt(0).toUpperCase() + view.slice(1)}</strong></div><div class="topbar-right"><span class="save-state"><span class="online-dot"></span>${storageFailed ? "Storage unavailable" : "Saved locally"}</span><button class="icon-button" data-action="settings" aria-label="Open workspace settings">${icon("settings")}</button><span class="avatar small">Y</span></div></header>`;
}
function hero(title, sub, action = "") {
  return `<div class="page-heading"><div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`;
}
function stat(label, value, foot, style = "") {
  return `<div class="stat ${style}"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><small>${foot}</small></div>`;
}
function timePage() {
  const days = weekDays(),
    week = filteredEntries([days[0], days[6]]),
    daily = filteredEntries([selected, selected]),
    billable = week.filter((e) => e.billable),
    unbilled = state.entries.filter((e) => e.billable && !e.invoiceId);
  const todayLabel = selected === dayKey() ? "Today" : dateText(selected, { weekday: "long" });
  return (
    hero(
      
      "Time",
      "Track your work by project.",
      `<button class="button primary" data-action="new-entry">${icon("plus")}Track time</button>`,
    ) +
    `<div class="stats">${stat("THIS WEEK", duration(total(week)), `${(total(week) / 3600).toFixed(1)} of ${state.settings.goal} hours`)}${stat("BILLABLE HOURS", duration(total(billable)), `${total(week) ? Math.round((total(billable) / total(week)) * 100) : 0}% of this week`)}${stat("NOT BILLED YET", money(unbilled.reduce((n, e) => n + amount(e), 0)), "Ready to invoice", "accent-stat")}</div><div class="time-layout"><section class="panel timesheet"><div class="panel-toolbar"><div class="segmented"><button data-mode="day" class="${mode === "day" ? "selected" : ""}">Day</button><button data-mode="week" class="${mode === "week" ? "selected" : ""}">Week</button></div><div class="date-controls"><button class="icon-button" data-action="previous" aria-label="Previous ${mode}">${icon("arrow", "rotate")}</button><strong>${dateText(days[0])} – ${dateText(days[6])}, ${selected.slice(0, 4)}</strong><button class="icon-button" data-action="next" aria-label="Next ${mode}">${icon("arrow")}</button><button class="button tiny" data-action="today">Today</button></div></div><div class="week-strip">${days
      .map((d) => {
        const secs = total(filteredEntries([d, d]));
        return `<button data-day="${d}" class="day ${d === selected ? "chosen" : ""} ${d === dayKey() ? "is-today" : ""}"><small>${dateText(d, { weekday: "short" })}</small><span>${new Date(d + "T12:00:00").getDate()}</span><div class="day-bar"><i style="height:${Math.min(100, (secs / 28800) * 100)}%"></i></div><strong>${duration(secs)}</strong></button>`;
      })
      .join(
        "",
      )}</div><div class="section-top"><div><h2>${mode === "day" ? `${todayLabel} <span>${dateText(selected, { month: "long", day: "numeric" })}</span>` : "Your week <span>All entries</span>"}</h2></div><button class="text-button" data-action="export-time">${icon("download")}Export CSV</button></div><div class="filter-row"><label class="search-box">${icon("search")}<input id="entry-search" aria-label="Search time entries" placeholder="Search entries…" value="${esc(query)}"></label><select id="project-filter" aria-label="Filter by project"><option value="">All projects</option>${state.projects.map((p) => `<option value="${p.id}" ${p.id === projectFilter ? "selected" : ""}>${esc(p.name)}</option>`).join("")}</select></div><div class="entry-list">${
      (mode === "day" ? daily : week)
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(entryRow)
        .join("") ||
      `<div class="empty">${icon("clock")}<h3>No entries</h3><p>Nothing here for these dates.</p><button class="button" data-action="new-entry">Add an entry</button></div>`
    }</div><div class="sheet-total"><span>${mode === "day" ? "Day" : "Week"} total</span><strong>${duration(total(mode === "day" ? daily : week))}<small>hours</small></strong></div><button class="add-entry" data-action="new-entry">${icon("plus")}Add a time entry</button></section><aside class="right-rail"><div class="panel focus-card"><h2>Timer</h2><p>Start it when you start working.</p><button class="button dark" data-action="new-timer">${icon("play")}Start a timer</button><div class="focus-art" aria-hidden="true"><div class="orbit one"></div><div class="orbit two"></div><div class="art-center">h</div><span class="spark a">✦</span><span class="spark b">✦</span></div></div><div class="panel project-summary"><div class="section-top"><h2>Project budgets</h2><button class="text-button" data-view="projects">View all ${icon("arrow")}</button></div>${
      state.projects
        .filter((p) => !p.archived)
        .slice(0, 3)
        .map(projectMini)
        .join("") || '<p class="muted">Your projects will appear here.</p>'
    }</div><div class="local-note">${icon("check")}Saved in this browser only.<br><button class="text-button" data-view="settings">Download a backup ${icon("arrow")}</button></div></aside></div>`
  );
}
function entryRow(e) {
  const p = project(e.projectId),
    c = client(p.clientId);
  return `<div class="entry-row"><div class="project-line" style="background:${p.color}"></div><div class="entry-main"><div><strong>${esc(p.name)}</strong><span class="client-name">${esc(c.name)}</span></div><p><span class="task-tag">${esc(e.task)}</span>${esc(e.notes) || "No notes"}${mode === "week" ? ` <span class="muted">· ${dateText(e.date)}</span>` : ""}</p></div><span class="billable-badge ${e.billable ? "" : "nonbillable"}" title="${e.billable ? "Billable" : "Non-billable"}">${e.invoiceId ? icon("invoices") : e.billable ? "$" : "–"}</span><strong class="entry-duration">${duration(e.seconds)}</strong><button class="icon-button row-start" data-resume="${e.id}" aria-label="Start timer for ${esc(p.name)}" ${e.invoiceId || state.timer || p.archived ? "disabled" : ""}>${icon("play")}</button><button class="icon-button" data-edit-entry="${e.id}" aria-label="Edit ${esc(e.task)} entry" ${e.invoiceId ? 'disabled title="Invoiced entries are locked"' : ""}>${icon("edit")}</button></div>`;
}
function projectMini(p) {
  const secs = total(state.entries.filter((e) => e.projectId === p.id));
  const pct = p.budget ? Math.round((secs / 3600 / p.budget) * 100) : 0;
  return `<div class="mini-project"><div><span class="color-dot" style="background:${p.color}"></span><strong>${esc(p.name)}</strong></div><p>${esc(client(p.clientId)?.name)}<span>${p.budget ? `${pct}%` : "No budget"}</span></p><div class="progress"><i style="width:${Math.min(100, pct)}%;background:${p.color}"></i></div><small>${(secs / 3600).toFixed(1)}${p.budget ? ` / ${p.budget}` : ""} hours${pct > 100 ? " · Over budget" : ""}</small></div>`;
}
function projectsPage() {
  return (
    hero(
      
      "Projects",
      "Rates, budgets and hours for each project.",
      `<button class="button primary" data-action="new-project">${icon("plus")}New project</button>`,
    ) +
    `<div class="project-grid">${state.projects.map((p) => `<article class="panel project-card"><div class="card-heading"><span class="project-avatar" style="color:${p.color};background:${p.color}18">${icon("projects")}</span><button class="icon-button" data-edit-project="${p.id}" aria-label="Edit ${esc(p.name)}">${icon("edit")}</button></div><p class="eyebrow">${esc(client(p.clientId)?.name)}</p><h2>${esc(p.name)}</h2>${p.archived ? '<span class="status-badge">Archived</span>' : ""}${projectMini(p)}<div class="card-footer"><span>${money(p.rateCents)} <small>/ hour</small></span><button class="text-button" data-project-time="${p.id}">View time ${icon("arrow")}</button></div></article>`).join("") || empty("Your next project starts here.", "Add a client, then create a project.")}</div>`
  );
}
function clientsPage() {
  return (
    hero(
      
      "Clients",
      "The people you work for.",
      `<button class="button primary" data-action="new-client">${icon("plus")}New client</button>`,
    ) +
    `<section class="panel"><div class="table-scroll"><table><thead><tr><th>Client</th><th>Contact</th><th>Projects</th><th>Unbilled</th><th></th></tr></thead><tbody>${state.clients.map((c) => `<tr><td><div class="client-cell"><span class="avatar client-avatar">${esc(c.name.slice(0, 2).toUpperCase())}</span><strong>${esc(c.name)}</strong></div></td><td>${esc(c.email) || '<span class="muted">No email added</span>'}</td><td>${state.projects.filter((p) => p.clientId === c.id).length}</td><td>${money(state.entries.filter((e) => project(e.projectId)?.clientId === c.id && !e.invoiceId).reduce((n, e) => n + amount(e), 0))}</td><td><button class="icon-button" data-edit-client="${c.id}" aria-label="Edit ${esc(c.name)}">${icon("edit")}</button></td></tr>`).join("")}</tbody></table></div>${state.clients.length ? "" : empty("Meet your next client.", "Add your first client to get started.")}</section>`
  );
}
function reportsPage() {
  const days = weekDays(),
    entries = filteredEntries([days[0], days[6]]),
    hours = total(entries) / 3600,
    billable = entries.filter((e) => e.billable);
  return (
    hero(
      
      "Reports",
      "Your hours for each week.",
      `<button class="button" data-action="export-time">${icon("download")}Export CSV</button>`,
    ) +
    `<div class="panel-toolbar report-controls"><button class="button" data-action="previous">${icon("arrow", "rotate")}Previous week</button><strong>${dateText(days[0])} – ${dateText(days[6])}</strong><button class="button" data-action="next">Next week${icon("arrow")}</button></div><div class="stats">${stat("TOTAL TRACKED", duration(total(entries)), `${entries.length} time entries`)}${stat("BILLABLE VALUE", money(billable.reduce((n, e) => n + amount(e), 0)), "At your saved rates")}${stat("WEEKLY GOAL", `${Math.round((hours / (state.settings.goal || 1)) * 100)}%`, `${hours.toFixed(1)} / ${state.settings.goal} hours`, "accent-stat")}</div><div class="report-grid"><section class="panel chart-panel"><h2>Hours by day</h2><div class="bar-chart">${days
      .map((d) => {
        const h = total(entries.filter((e) => e.date === d)) / 3600;
        return `<div class="chart-column"><strong>${h.toFixed(1)}h</strong><div class="chart-track"><i style="height:${Math.max(h ? 3 : 0, (h / Math.max(8, ...days.map((x) => total(entries.filter((e) => e.date === x)) / 3600))) * 100)}%"></i></div><small>${dateText(d, { weekday: "short" })}</small></div>`;
      })
      .join(
        "",
      )}</div></section><section class="panel breakdown"><h2>Time by project</h2>${
      state.projects
        .map((p) => {
          const h = total(entries.filter((e) => e.projectId === p.id)) / 3600;
          return h
            ? `<div class="breakdown-row"><span class="color-dot" style="background:${p.color}"></span><strong>${esc(p.name)}</strong><span>${h.toFixed(1)}h</span><div class="progress"><i style="width:${(h / (hours || 1)) * 100}%;background:${p.color}"></i></div></div>`
            : "";
        })
        .join("") || '<p class="muted">No time tracked this week.</p>'
    }</section></div>`
  );
}
const invoiceStatus = (i) => (isOverdue(i) ? "overdue" : i.status);
const statusBadge = (i) => `<span class="status-badge ${invoiceStatus(i)}">${invoiceStatus(i)}</span>`;
function invoicesPage() {
  const invoices = state.invoices.filter((i) => invoiceFilter === "all" || invoiceStatus(i) === invoiceFilter);
  const open = state.invoices.filter((i) => i.status === "draft");
  const late = open.filter((i) => isOverdue(i));
  const paid = state.invoices.filter((i) => i.status === "paid");
  // Each invoice keeps its own currency, so only the workspace currency is added up.
  const sum = (list) =>
    money(list.filter((i) => i.currency === state.settings.currency).reduce((n, i) => n + i.totalCents, 0));
  const count = (list) => `${list.length} ${list.length === 1 ? "invoice" : "invoices"}`;
  return (
    hero(
      
      "Invoices",
      "Turn your unbilled hours into invoices.",
      `<button class="button primary" data-action="new-invoice">${icon("plus")}Create invoice</button>`,
    ) +
    `<div class="stats">${stat("NOT PAID YET", sum(open), count(open))}${stat("OVERDUE", sum(late), count(late))}${stat("PAID", sum(paid), count(paid), "accent-stat")}</div><div class="notice">${icon("invoices")}You send the invoices and mark them as paid yourself.</div><section class="panel"><div class="section-top"><h2>Your invoices</h2><select id="invoice-filter" aria-label="Invoice status"><option value="all">All statuses</option>${["draft", "overdue", "paid", "void"].map((v) => `<option ${invoiceFilter === v ? "selected" : ""} value="${v}">${v.charAt(0).toUpperCase() + v.slice(1)}</option>`).join("")}</select></div><div class="table-scroll"><table><thead><tr><th>Invoice</th><th>Client</th><th>Issued / due</th><th>Status</th><th>Amount</th><th></th></tr></thead><tbody>${invoices
      .slice()
      .reverse()
      .map(
        (i) =>
          `<tr><td><strong>${esc(i.number)}</strong></td><td>${esc(i.client.name)}</td><td>${dateText(i.date)}<small class="cell-small">Due ${dateText(i.due)}</small></td><td>${statusBadge(i)}</td><td><strong>${money(i.totalCents, i.currency)}</strong></td><td><button class="button tiny" data-invoice="${i.id}">Open ${icon("arrow")}</button></td></tr>`,
      )
      .join(
        "",
      )}</tbody></table></div>${invoices.length ? "" : empty("No invoices yet", "Create one from a client’s hours.")}</section>`
  );
}
function settingsPage() {
  return (
    hero("Settings and backups", "Your details, your weekly goal and your data.") +
    `<div class="settings-grid"><form class="panel settings-form" id="settings-form"><h2>Studio details</h2><p class="muted">Shown on new invoices.</p><label>Studio name<input name="name" value="${esc(state.settings.name)}" required maxlength="120"></label><label>Email<input type="email" name="email" maxlength="200" value="${esc(state.settings.email)}"></label><label>Address<textarea name="address" maxlength="2000">${esc(state.settings.address)}</textarea></label><div class="form-grid"><label>Currency<select name="currency" ${state.entries.length || state.invoices.length || state.timer ? "disabled" : ""}>${["USD", "EGP", "EUR", "GBP"].map((c) => `<option ${c === state.settings.currency ? "selected" : ""}>${c}</option>`).join("")}</select></label><label>Weekly goal (hours)<input name="goal" type="number" min="1" max="168" required value="${state.settings.goal}"></label><label>Tax on invoices (%)<input name="taxPercent" type="number" min="0" max="100" step="0.01" required value="${taxPercent(state.settings)}"></label><label>Days to pay<input name="termDays" type="number" min="0" max="365" required value="${termDays(state.settings)}"></label></div><label>How clients pay you<textarea name="payment" maxlength="2000" placeholder="Bank account, InstaPay or wallet number">${esc(state.settings.payment ?? "")}</textarea></label><small class="muted">You can change the currency only in an empty workspace.</small><button class="button primary" type="submit">Save</button></form><div><section class="panel settings-form"><h2>Your data</h2><p>Everything is saved in this browser only. Download a backup from time to time.</p><button class="button" data-action="backup">${icon("download")}Download backup</button><label class="import-label">Restore a backup<input type="file" id="import-backup" accept="application/json,.json"></label><small class="muted">This replaces everything here now.</small></section><section class="panel settings-form danger-zone"><h2>Start over</h2><p>${state.demo ? "Remove the sample clients and entries." : "Remove all clients, projects, entries and invoices."}</p><button class="button danger" data-action="clear">Clear everything</button></section><p class="build-note">Hourmark, inspired by Harvest.<br>Not connected to Harvest.</p></div></div>`
  );
}
function empty(title, sub) {
  return `<div class="empty">${icon("leaf")}<h3>${title}</h3><p>${sub}</p></div>`;
}
function render() {
  document.title = `${view === "time" ? "Time" : view[0].toUpperCase() + view.slice(1)} | Hourmark`;
  $("#app").innerHTML =
    `${nav()}<div class="shell">${header()}<main id="main" tabindex="-1">${storageFailed ? '<div class="notice error">Your browser blocked storage or the saved data is damaged, so nothing can be changed. Download a backup before you clear it.</div>' : ""}${state.demo ? '<div class="sample-banner"><span><span class="sample-dot"></span>Sample workspace <span class="sample-detail">· These clients and entries are made up.</span></span><button data-action="clear">Start fresh ' + icon("arrow") + "</button></div>" : ""}${{ time: timePage, projects: projectsPage, clients: clientsPage, reports: reportsPage, invoices: invoicesPage, settings: settingsPage }[view]()}<footer class="page-footer"><span>Hourmark</span><span>Saved in this browser only</span></footer></main></div>${state.timer ? `<div class="running-timer"><span class="live-dot"></span><div><small>TIMER RUNNING · ${esc(project(state.timer.projectId)?.name)}</small><strong>${esc(state.timer.task)} <span id="running-clock">${clock(runningSeconds())}</span></strong></div><button class="button primary" data-action="stop-timer">${icon("stop")}Stop & save</button></div>` : ""}`;
  bind();
}
function clock(s) {
  return `${duration(s)}:${String(s % 60).padStart(2, "0")}`;
}
function go(v) {
  view = v;
  query = "";
  projectFilter = "";
  location.hash = v;
  render();
  window.scrollTo(0, 0);
}
function bind() {
  $$("[data-view]").forEach((b) => (b.onclick = () => go(b.dataset.view)));
  $$("[data-action]").forEach((b) => (b.onclick = () => action(b.dataset.action)));
  $$("[data-mode]").forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.mode;
        render();
      }),
  );
  $$("[data-day]").forEach(
    (b) =>
      (b.onclick = () => {
        selected = b.dataset.day;
        render();
      }),
  );
  $$("[data-edit-entry]").forEach((b) => (b.onclick = () => entryDialog(b.dataset.editEntry)));
  $$("[data-resume]").forEach(
    (b) =>
      (b.onclick = () => {
        const e = state.entries.find((e) => e.id === b.dataset.resume);
        startTimer(e);
      }),
  );
  $$("[data-edit-project]").forEach((b) => (b.onclick = () => projectDialog(b.dataset.editProject)));
  $$("[data-edit-client]").forEach((b) => (b.onclick = () => clientDialog(b.dataset.editClient)));
  $$("[data-project-time]").forEach(
    (b) =>
      (b.onclick = () => {
        view = "time";
        projectFilter = b.dataset.projectTime;
        mode = "week";
        render();
      }),
  );
  $$("[data-invoice]").forEach((b) => (b.onclick = () => invoiceDialog(b.dataset.invoice)));
  const search = $("#entry-search");
  if (search)
    search.oninput = () => {
      const pos = search.selectionStart;
      query = search.value;
      render();
      $("#entry-search").focus();
      $("#entry-search").setSelectionRange(pos, pos);
    };
  const pf = $("#project-filter");
  if (pf)
    pf.onchange = () => {
      projectFilter = pf.value;
      render();
    };
  const inf = $("#invoice-filter");
  if (inf)
    inf.onchange = () => {
      invoiceFilter = inf.value;
      render();
    };
  const sf = $("#settings-form");
  if (sf)
    sf.onsubmit = (e) => {
      e.preventDefault();
      const f = new FormData(sf);
      if (
        mutate((s) => {
          s.settings = {
            ...s.settings,
            name: f.get("name").trim(),
            email: f.get("email").trim(),
            address: f.get("address").trim(),
            goal: Number(f.get("goal")),
            taxPercent: Number(f.get("taxPercent")),
            termDays: Number(f.get("termDays")),
            payment: f.get("payment").trim(),
            currency: f.get("currency") || s.settings.currency,
          };
        })
      )
        toast("Saved.");
    };
  const file = $("#import-backup");
  if (file) file.onchange = () => restore(file.files[0]);
}
function action(a) {
  if (a === "new-entry") entryDialog();
  if (a === "new-timer") entryDialog(null, true);
  if (a === "new-client") clientDialog();
  if (a === "new-project") projectDialog();
  if (a === "new-invoice") newInvoiceDialog();
  if (a === "settings") go("settings");
  if (a === "previous" || a === "next") {
    selected = shiftDay(
      selected,
      (a === "previous" ? -1 : 1) * (mode === "week" || view === "reports" ? 7 : 1),
    );
    render();
  }
  if (a === "today") {
    selected = dayKey();
    render();
  }
  if (a === "stop-timer") {
    if (mutate((s) => stopTimer(s))) toast("Time saved.");
  }
  if (a === "export-time") exportTime();
  if (a === "backup") backup();
  if (a === "clear")
    confirmDialog(
      "Clear everything?",
      "This deletes every client, project, entry and invoice here. Download a backup first. Your settings stay.",
      "Clear everything",
      () =>
        mutate((s) => {
          s.clients = [];
          s.projects = [];
          s.entries = [];
          s.invoices = [];
          s.timer = null;
          s.demo = false;
        }),
    );
}
const modal = $("#modal");
function showDialog(title, body, wide = false) {
  modal.className = wide ? "wide" : "";
  modal.innerHTML = `<div class="modal-heading"><h2>${title}</h2><button class="icon-button" id="close-dialog" aria-label="Close dialog">${icon("close")}</button></div>${body}`;
  $("#close-dialog", modal).onclick = () => modal.close();
  if (!modal.open) modal.showModal();
}
modal.addEventListener("click", (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
function confirmDialog(title, body, button, fn) {
  showDialog(
    title,
    `<p>${body}</p><div class="modal-actions"><button class="button" id="cancel-confirm">Cancel</button><button class="button danger" id="confirm">${button}</button></div>`,
  );
  $("#cancel-confirm").onclick = () => modal.close();
  $("#confirm").onclick = () => {
    if (fn() !== false) modal.close();
  };
}
function entryDialog(id = null, timerMode = false) {
  const e = state.entries.find((e) => e.id === id);
  if (e?.invoiceId) return toast("Invoiced entries are locked.");
  const available = state.projects.filter((p) => !p.archived || p.id === e?.projectId);
  if (!available.length) {
    showDialog(
      "Add a project first",
      `<p>Every time entry belongs to a project.</p><div class="modal-actions"><button class="button primary" id="setup-project">Create project</button></div>`,
    );
    $("#setup-project").onclick = () => projectDialog();
    return;
  }
  showDialog(
    e ? "Edit time entry" : timerMode ? "Start a timer" : "Add time",
    `<form id="entry-form"><label>Project<select name="projectId" required>${available.map((p) => `<option value="${p.id}" ${p.id === (e?.projectId || projectFilter) ? "selected" : ""}>${esc(p.name)} · ${esc(client(p.clientId)?.name)}</option>`).join("")}</select></label><label>Task<input name="task" value="${esc(e?.task || "Design")}" required maxlength="120" list="tasks"></label><datalist id="tasks"><option>Design</option><option>Development</option><option>Research</option><option>Strategy</option><option>Admin</option></datalist><label>Notes<textarea name="notes" placeholder="What are you working on?" maxlength="2000">${esc(e?.notes || "")}</textarea></label>${timerMode ? "" : `<div class="form-grid"><label>Date<input name="date" type="date" value="${e?.date || selected}" required></label><label>Duration<input name="hours" placeholder="1:30 or 1.5" value="${e ? (e.seconds / 3600).toFixed(4) : ""}" required inputmode="decimal"></label></div>`}<label class="checkbox"><input type="checkbox" name="billable" ${!e || e.billable ? "checked" : ""}>Billable time</label><p class="form-error" id="form-error" role="alert"></p><div class="modal-actions">${e ? `<button class="icon-button delete-entry" type="button" id="delete-entry" aria-label="Delete entry">${icon("trash")}</button>` : ""}${!e && !timerMode ? `<button type="button" class="button" id="start-instead" ${state.timer ? "disabled" : ""}>${icon("play")}Start timer instead</button>` : ""}<button class="button primary" type="submit" ${timerMode && state.timer ? "disabled" : ""}>${timerMode ? `${icon("play")}Start timer` : "Save entry"}</button></div></form>`,
  );
  const form = $("#entry-form");
  const values = () => {
    const f = new FormData(form);
    return {
      projectId: f.get("projectId"),
      task: f.get("task").trim(),
      notes: f.get("notes").trim(),
      billable: f.has("billable"),
    };
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    const v = values();
    if (!v.task) return ($("#form-error").textContent = "Add a task name.");
    if (timerMode) {
      if (startTimer(v)) modal.close();
      return;
    }
    const f = new FormData(form),
      seconds = parseHours(f.get("hours"));
    if (!seconds) return ($("#form-error").textContent = "Enter a time like 1:30 or 1.5.");
    if (
      mutate((s) => {
        const old = s.entries.find((x) => x.id === id);
        if (id && (!old || old.invoiceId)) throw new Error("This entry changed in another tab. Open it again.");
        const p = s.projects.find((p) => p.id === v.projectId);
        const data = {
          ...v,
          seconds,
          date: f.get("date"),
          rateCents: old && old.projectId === v.projectId ? old.rateCents : p.rateCents,
          invoiceId: null,
        };
        if (old) Object.assign(old, data);
        else s.entries.push({ id: uid(), ...data });
      })
    ) {
      modal.close();
      toast("Time entry saved.");
    }
  };
  if ($("#start-instead"))
    $("#start-instead").onclick = () => {
      if (form.elements.task.reportValidity() && startTimer(values())) modal.close();
    };
  if (e)
    $("#delete-entry").onclick = () =>
      confirmDialog(
        "Delete this time entry?",
        "You cannot undo this.",
        "Delete entry",
        () =>
          mutate((s) => {
            const current = s.entries.find((x) => x.id === id);
            if (current?.invoiceId) throw new Error("This entry is now invoiced and locked.");
            s.entries = s.entries.filter((x) => x.id !== id);
          }),
      );
}
function startTimer(v) {
  return mutate((s) => {
    if (s.timer) throw new Error("Stop your current timer before starting another.");
    const p = s.projects.find((p) => p.id === v.projectId);
    if (!p || p.archived) throw new Error("Choose an active project.");
    s.timer = {
      projectId: p.id,
      task: v.task,
      notes: v.notes,
      billable: v.billable,
      rateCents: p.rateCents,
      startedAt: Date.now(),
    };
  });
}
function clientDialog(id) {
  const c = state.clients.find((c) => c.id === id);
  showDialog(
    c ? "Edit client" : "New client",
    `<form id="client-form"><label>Client name<input name="name" required maxlength="120" value="${esc(c?.name || "")}" placeholder="e.g. Studio North"></label><label>Email<input name="email" type="email" maxlength="200" value="${esc(c?.email || "")}"></label><label>Billing address<textarea name="address" maxlength="2000">${esc(c?.address || "")}</textarea></label><div class="modal-actions"><button class="button primary">Save client</button></div></form>`,
  );
  $("#client-form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (
      mutate((s) => {
        const data = {
          name: f.get("name").trim(),
          email: f.get("email").trim(),
          address: f.get("address").trim(),
        };
        const old = s.clients.find((c) => c.id === id);
        if (old) Object.assign(old, data);
        else s.clients.push({ id: uid(), ...data });
      })
    ) {
      modal.close();
      toast("Client saved.");
    }
  };
}
function projectDialog(id) {
  const p = state.projects.find((p) => p.id === id);
  if (!state.clients.length) {
    showDialog(
      "Add a client first",
      `<p>Every project belongs to a client.</p><div class="modal-actions"><button class="button primary" id="setup-client">Add client</button></div>`,
    );
    $("#setup-client").onclick = () => clientDialog();
    return;
  }
  showDialog(
    p ? "Edit project" : "New project",
    `<form id="project-form"><label>Project name<input name="name" required maxlength="120" value="${esc(p?.name || "")}"></label><label>Client<select name="clientId" ${p && state.entries.some((e) => e.projectId === p.id) ? "disabled" : ""}>${state.clients.map((c) => `<option value="${c.id}" ${c.id === p?.clientId ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label><div class="form-grid"><label>Hourly rate (${state.settings.currency})<input name="rate" type="number" min="0" max="1000000" step="0.01" value="${p ? p.rateCents / 100 : 65}" required></label><label>Budget in hours<input name="budget" type="number" min="0" max="100000" step="0.25" value="${p?.budget || 0}" required></label></div><label>Project color<input name="color" type="color" value="${p?.color || "#df734f"}"></label>${p ? `<label class="checkbox"><input type="checkbox" name="archived" ${p.archived ? "checked" : ""}>Archive project</label><small class="muted">A new rate applies to new entries only.</small>` : ""}<div class="modal-actions"><button class="button primary">Save project</button></div></form>`,
  );
  $("#project-form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (
      mutate((s) => {
        const old = s.projects.find((p) => p.id === id);
        const data = {
          name: f.get("name").trim(),
          clientId: old && s.entries.some((e) => e.projectId === old.id) ? old.clientId : f.get("clientId"),
          rateCents: Math.round(Number(f.get("rate")) * 100),
          budget: Number(f.get("budget")),
          color: f.get("color"),
          archived: f.has("archived"),
        };
        if (data.archived && s.timer?.projectId === id)
          throw new Error("Stop this project’s timer first.");
        if (old) Object.assign(old, data);
        else s.projects.push({ id: uid(), ...data });
      })
    ) {
      modal.close();
      toast("Project saved.");
    }
  };
}
function newInvoiceDialog() {
  if (!state.clients.length) return toast("Track some billable time first.");
  const dates = state.entries.map((e) => e.date).sort();
  showDialog(
    "New invoice",
    `<form id="invoice-form"><label>Client<select name="clientId">${state.clients.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></label><div class="form-grid"><label>From<input name="from" type="date" required value="${dates[0] || dayKey()}"></label><label>Through<input name="to" type="date" required value="${dates.at(-1) || dayKey()}"></label></div><div class="notice">This adds all unbilled hours for these dates. Those entries are then locked.</div><p class="form-error" id="form-error" role="alert"></p><div class="modal-actions"><button class="button primary">Create draft invoice</button></div></form>`,
  );
  $("#invoice-form").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    let invoice;
    const ok = mutate((s) => (invoice = createInvoice(s, f.get("clientId"), f.get("from"), f.get("to"))));
    if (ok) {
      view = "invoices";
      render();
      invoiceDialog(invoice.id);
      toast("Draft created.");
    }
  };
}
function invoiceHtml(i) {
  return `<article class="invoice-paper"><div class="invoice-head"><div><div class="invoice-logo">hourmark<span>.</span></div><h3>${esc(i.sender.name)}</h3><p>${esc(i.sender.address).replaceAll("\n", "<br>")}<br>${esc(i.sender.email)}</p></div><div><div class="eyebrow">INVOICE</div><h2>${esc(i.number)}</h2>${statusBadge(i)}</div></div><div class="invoice-meta"><div><small>BILL TO</small><strong>${esc(i.client.name)}</strong><p>${esc(i.client.address).replaceAll("\n", "<br>")}<br>${esc(i.client.email)}</p></div><div><small>ISSUED</small><strong>${dateText(i.date, { year: "numeric", month: "long", day: "numeric" })}</strong><small>DUE DATE</small><strong>${dateText(i.due, { year: "numeric", month: "long", day: "numeric" })}</strong></div></div><table class="invoice-lines"><thead><tr><th>Description</th><th>Hours</th><th>Rate</th><th>Amount</th></tr></thead><tbody>${i.lines.map((l) => `<tr><td>${esc(l.description)}<small class="cell-small">${dateText(l.date)}</small></td><td>${(l.seconds / 3600).toFixed(2)}</td><td>${money(l.rateCents, i.currency)}</td><td>${money(l.totalCents, i.currency)}</td></tr>`).join("")}</tbody></table>${taxPercent(i) ? `<dl class="invoice-sums"><dt>Subtotal</dt><dd>${money(subtotal(i), i.currency)}</dd><dt>Tax ${taxPercent(i)}%</dt><dd>${money(taxCents(i), i.currency)}</dd></dl>` : ""}<div class="invoice-total"><span>Total due <small>${i.currency}</small></span><strong>${money(i.totalCents, i.currency)}</strong></div>${i.sender.payment ? `<div class="invoice-pay"><small>HOW TO PAY</small><p>${esc(i.sender.payment).replaceAll("\n", "<br>")}</p></div>` : ""}<p class="invoice-thanks">Thank you for your business.</p><small class="muted">${taxPercent(i) ? "" : "Tax is not included. "}Each line is rounded.</small></article>`;
}
function invoiceDialog(id) {
  const i = state.invoices.find((i) => i.id === id);
  showDialog(
    `${esc(i.number)} · ${esc(i.client.name)}`,
    `<div class="invoice-actions"><button class="button" id="print-invoice">${icon("download")}Print / Save PDF</button>${i.status === "draft" && i.client.email ? `<a class="button" id="email-invoice" href="${esc(invoiceEmail(i, money(i.totalCents, i.currency), dateText(i.due, { year: "numeric", month: "long", day: "numeric" })))}">${isOverdue(i) ? "Email a reminder" : "Email client"}</a>` : ""}${i.status === "draft" ? '<button class="button primary" id="pay-invoice">Mark as paid</button><button class="text-button danger-text" id="void-invoice">Void invoice</button>' : ""}</div>${invoiceHtml(i)}`,
    true,
  );
  $("#print-invoice").onclick = () => {
    $("#print-area").innerHTML = invoiceHtml(i);
    window.print();
  };
  if ($("#pay-invoice"))
    $("#pay-invoice").onclick = () =>
      confirmDialog(
        "Mark as paid?",
        "Do this after the money arrives.",
        "Mark as paid",
        () => {
          const ok = mutate((s) => {
            const current = s.invoices.find((i) => i.id === id);
            if (current.status !== "draft") throw new Error("This invoice changed. Open it again.");
            current.status = "paid";
          });
          if (ok) setTimeout(() => invoiceDialog(id), 0);
          return ok;
        },
      );
  if ($("#void-invoice"))
    $("#void-invoice").onclick = () =>
      confirmDialog(
        "Void this invoice?",
        "Its hours can be invoiced again. The old invoice stays in your list.",
        "Void invoice",
        () => mutate((s) => voidInvoice(s, id)),
      );
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function backup() {
  download(`hourmark-backup-${dayKey()}.json`, JSON.stringify(state, null, 2), "application/json");
  toast("Backup downloaded.");
}
async function restore(file) {
  if (!file) return;
  try {
    if (file.size > 10000000) throw new Error("This file is too large. The limit is 10 MB.");
    const restored = validateState(JSON.parse(await file.text()));
    confirmDialog(
      "Restore this backup?",
      "This replaces everything here now. Download a backup first.",
      "Restore backup",
      () => {
        try {
          restored.revision = state.revision + 1;
          localStorage.setItem(KEY, JSON.stringify(restored));
          state = restored;
          storageFailed = false;
          render();
          toast("Backup restored.");
          return true;
        } catch {
          toast("Could not save. Your browser blocked storage.");
          return false;
        }
      },
    );
  } catch (e) {
    toast(e.message);
  }
}
function exportTime() {
  const days = weekDays();
  const rows = filteredEntries(mode === "day" && view === "time" ? [selected, selected] : [days[0], days[6]]);
  const csv = [
    [
      "Date",
      "Client",
      "Project",
      "Task",
      "Notes",
      "Hours",
      "Billable",
      "Rate",
      "Value",
      "Currency",
      "Invoice",
    ],
    ...rows.map((e) => {
      const p = project(e.projectId);
      return [
        e.date,
        client(p.clientId).name,
        p.name,
        e.task,
        e.notes,
        (e.seconds / 3600).toFixed(4),
        e.billable ? "Yes" : "No",
        (e.rateCents / 100).toFixed(2),
        (amount(e) / 100).toFixed(2),
        state.settings.currency,
        state.invoices.find((i) => i.id === e.invoiceId)?.number || "",
      ];
    }),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  download(`hourmark-time-${selected}.csv`, "\uFEFF" + csv, "text/csv;charset=utf-8");
  toast(`${rows.length} entries exported.`);
}
setInterval(() => {
  const el = $("#running-clock");
  if (el) el.textContent = clock(runningSeconds());
}, 1000);
addEventListener("hashchange", () => {
  const next = location.hash.slice(1);
  if (["time", "projects", "clients", "reports", "invoices", "settings"].includes(next) && next !== view) {
    view = next;
    render();
  }
});
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    go("time");
    $("#entry-search")?.focus();
  }
  if (e.key.toLowerCase() === "n" && !modal.open && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    entryDialog();
  }
});
if (["time", "projects", "clients", "reports", "invoices", "settings"].includes(location.hash.slice(1)))
  view = location.hash.slice(1);
render();
