export const uid = () => crypto.randomUUID();
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function shiftDay(key, n) {
  const d = new Date(key + "T12:00:00");
  d.setDate(d.getDate() + n);
  return dayKey(d);
}
export function monday(key) {
  const d = new Date(key + "T12:00:00");
  return shiftDay(key, -((d.getDay() + 6) % 7));
}
export function duration(s) {
  s = Math.max(0, Math.floor(s));
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, "0")}`;
}
export function parseHours(value) {
  const s = String(value).trim();
  if (/^\d+:\d{2}$/.test(s)) {
    const [h, m] = s.split(":").map(Number);
    return m < 60 && h < 1000 ? h * 3600 + m * 60 : null;
  }
  if (!/^\d+(\.\d{1,4})?$/.test(s)) return null;
  const n = Number(s);
  return n > 0 && n <= 999 ? Math.round(n * 3600) : null;
}
export const amount = (e) => (e.billable ? Math.round((e.seconds * e.rateCents) / 3600) : 0);
/** Tax, payment terms and payment details came later, so older workspaces and backups do not have them. */
export const taxPercent = (from) => from.taxPercent ?? 0;
export const termDays = (settings) => settings.termDays ?? 14;
export const subtotal = (invoice) => invoice.lines.reduce((sum, line) => sum + line.totalCents, 0);
export const taxCents = (invoice) => Math.round((subtotal(invoice) * taxPercent(invoice)) / 100);
export const isOverdue = (invoice, today = dayKey()) => invoice.status === "draft" && invoice.due < today;
/** A ready email for one invoice. After the due date it becomes a reminder. */
export function invoiceEmail(invoice, total, dueText, today = dayKey()) {
  const late = isOverdue(invoice, today);
  const lines = [
    `Hi ${invoice.client.name},`,
    "",
    late
      ? `A reminder that invoice ${invoice.number} for ${total} was due on ${dueText}.`
      : `Here is invoice ${invoice.number} for ${total}. It is due on ${dueText}.`,
    ...(invoice.sender.payment ? ["", "How to pay:", invoice.sender.payment] : []),
    "",
    late ? "If you already paid, please ignore this." : "Please let me know if you have any questions.",
    "",
    invoice.sender.name,
  ];
  const subject = `${late ? "Reminder: invoice" : "Invoice"} ${invoice.number} from ${invoice.sender.name}`;
  return `mailto:${encodeURIComponent(invoice.client.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n").replaceAll("\n", "\r\n"))}`;
}
export function seed() {
  const today = dayKey();
  return {
    version: 1,
    revision: 0,
    demo: true,
    settings: { name: "Your studio", email: "", address: "", currency: "USD", goal: 35 },
    clients: [
      {
        id: "c1",
        name: "Studio North",
        email: "accounts@example.com",
        address: "Sample client",
      },
      {
        id: "c2",
        name: "Forma Collective",
        email: "hello@example.com",
        address: "Sample client",
      },
      {
        id: "c3",
        name: "Evergreen Co.",
        email: "billing@example.com",
        address: "Sample client",
      },
    ],
    projects: [
      {
        id: "p1",
        clientId: "c1",
        name: "Website redesign",
        color: "#df734f",
        rateCents: 6500,
        budget: 40,
        archived: false,
      },
      {
        id: "p2",
        clientId: "c2",
        name: "Brand & strategy",
        color: "#7d83b5",
        rateCents: 7500,
        budget: 24,
        archived: false,
      },
      {
        id: "p3",
        clientId: "c3",
        name: "Monthly retainer",
        color: "#629886",
        rateCents: 6000,
        budget: 32,
        archived: false,
      },
    ],
    entries: [
      {
        id: "e1",
        projectId: "p1",
        date: today,
        task: "Design",
        notes: "Homepage exploration & wireframes",
        seconds: 9000,
        billable: true,
        rateCents: 6500,
        invoiceId: null,
      },
      {
        id: "e2",
        projectId: "p2",
        date: today,
        task: "Strategy",
        notes: "Brand positioning workshop",
        seconds: 5400,
        billable: true,
        rateCents: 7500,
        invoiceId: null,
      },
      {
        id: "e3",
        projectId: "p1",
        date: today,
        task: "Development",
        notes: "Component library setup",
        seconds: 3600,
        billable: true,
        rateCents: 6500,
        invoiceId: null,
      },
      {
        id: "e4",
        projectId: "p3",
        date: shiftDay(today, -1),
        task: "Research",
        notes: "Content audit & recommendations",
        seconds: 7200,
        billable: true,
        rateCents: 6000,
        invoiceId: null,
      },
      {
        id: "e5",
        projectId: "p2",
        date: shiftDay(today, -2),
        task: "Admin",
        notes: "Weekly planning",
        seconds: 2700,
        billable: false,
        rateCents: 7500,
        invoiceId: null,
      },
      {
        id: "e6",
        projectId: "p1",
        date: shiftDay(today, -3),
        task: "Design",
        notes: "Design system foundations",
        seconds: 10800,
        billable: true,
        rateCents: 6500,
        invoiceId: null,
      },
    ],
    timer: null,
    invoices: [],
  };
}
/** The first-run workspace: the small seed plus three weeks of older work and two invoices, so no page starts empty. */
export function sample() {
  const state = seed(),
    today = dayKey();
  const history = [
    [1, "p1", "Design", "Navigation and mobile menu", 2.5],
    [2, "p3", "Development", "Monthly site updates", 2],
    [3, "p2", "Strategy", "Competitor review", 1.5],
    [4, "p1", "Development", "Homepage build", 4],
    [4, "p2", "Meeting", "Naming review call", 1],
    [5, "p3", "Research", "Search report", 2.25],
    [6, "p1", "Development", "Project page template", 3.5],
    [7, "p2", "Design", "Logo directions, round one", 4],
    [8, "p1", "Meeting", "Stakeholder interviews", 2],
    [8, "p3", "Development", "Newsletter template", 3],
    [9, "p2", "Strategy", "Audience notes", 2.5],
    [10, "p1", "Research", "Analytics and content inventory", 3],
    [11, "p3", "Design", "Campaign graphics", 2.75],
    [12, "p1", "Design", "Moodboard and first wireframes", 4.5],
    [13, "p3", "Admin", "Monthly report", 1.5],
    [14, "p1", "Meeting", "Kick-off workshop", 2],
    [15, "p3", "Development", "Speed fixes", 3.25],
    [16, "p1", "Research", "Site audit", 3],
  ];
  history.forEach(([daysAgo, projectId, task, notes, hours], index) => {
    const date = shiftDay(today, -daysAgo),
      weekday = new Date(date + "T12:00:00").getDay();
    if (weekday === 0 || weekday === 6) return;
    state.entries.push({
      id: `h${index}`,
      projectId,
      date,
      task,
      notes,
      seconds: hours * 3600,
      billable: task !== "Admin",
      rateCents: state.projects.find((p) => p.id === projectId).rateCents,
      invoiceId: null,
    });
  });
  const from = shiftDay(today, -16),
    to = shiftDay(today, -8);
  createInvoice(state, "c3", from, to, shiftDay(today, -7)).status = "paid";
  // Due yesterday, so the sample shows what a late invoice looks like.
  createInvoice(state, "c1", from, to, shiftDay(today, -7)).due = shiftDay(today, -1);
  return state;
}
export function stopTimer(state, now = Date.now()) {
  const t = state.timer;
  if (!t) return [];
  if (now < t.startedAt) throw new Error("Your computer clock changed. Fix it before you stop the timer.");
  const created = [];
  let cursor = t.startedAt;
  while (cursor < now) {
    const start = new Date(cursor);
    const end = new Date(start);
    end.setHours(24, 0, 0, 0);
    const until = Math.min(now, end.getTime());
    const seconds = Math.floor((until - cursor) / 1000);
    if (seconds > 0) {
      const entry = {
        id: uid(),
        projectId: t.projectId,
        date: dayKey(start),
        task: t.task,
        notes: t.notes,
        seconds,
        billable: t.billable,
        rateCents: t.rateCents,
        invoiceId: null,
      };
      state.entries.push(entry);
      created.push(entry);
    }
    cursor = until;
  }
  state.timer = null;
  return created;
}
export function createInvoice(state, clientId, from, to, now = dayKey()) {
  if (from > to) throw new Error("The end date must be after the start date.");
  const client = state.clients.find((c) => c.id === clientId);
  if (!client) throw new Error("Choose a client.");
  const entries = state.entries.filter(
    (e) =>
      !e.invoiceId &&
      e.billable &&
      e.date >= from &&
      e.date <= to &&
      state.projects.find((p) => p.id === e.projectId)?.clientId === clientId,
  );
  if (!entries.length) throw new Error("No unbilled hours for this client and these dates.");
  const max = state.invoices.reduce((n, i) => Math.max(n, i.sequence), 0);
  const invoice = {
    id: uid(),
    sequence: max + 1,
    number: `INV-${String(max + 1).padStart(3, "0")}`,
    client: { ...client },
    sender: { ...state.settings },
    date: now,
    due: shiftDay(now, termDays(state.settings)),
    taxPercent: taxPercent(state.settings),
    currency: state.settings.currency,
    status: "draft",
    lines: entries.map((e) => ({
      entryId: e.id,
      description: `${state.projects.find((p) => p.id === e.projectId).name} · ${e.task}${e.notes ? " · " + e.notes : ""}`,
      date: e.date,
      seconds: e.seconds,
      rateCents: e.rateCents,
      totalCents: amount(e),
    })),
  };
  invoice.totalCents = subtotal(invoice) + taxCents(invoice);
  entries.forEach((e) => (e.invoiceId = invoice.id));
  state.invoices.push(invoice);
  return invoice;
}
export function voidInvoice(state, id) {
  const invoice = state.invoices.find((i) => i.id === id);
  if (!invoice || invoice.status === "paid" || invoice.status === "void")
    throw new Error("This invoice cannot be voided.");
  invoice.status = "void";
  state.entries.forEach((e) => {
    if (e.invoiceId === id) e.invoiceId = null;
  });
}
export function csvCell(v) {
  let s = String(v ?? "");
  if (/^[\s]*[=+@-]/.test(s)) s = "'" + s;
  return '"' + s.replaceAll('"', '""') + '"';
}
export function validateState(s) {
  const fail = () => {
    throw new Error("This file is not a Hourmark backup.");
  };
  const str = (v, max = 2000) => typeof v === "string" && v.length <= max;
  const num = (v, max) => Number.isFinite(v) && v >= 0 && v <= max;
  const date = (v) => str(v, 10) && /^\d{4}-\d{2}-\d{2}$/.test(v) && dayKey(new Date(v + "T12:00:00")) === v;
  if (
    !s ||
    s.version !== 1 ||
    !Number.isInteger(s.revision) ||
    s.revision < 0 ||
    typeof s.demo !== "boolean" ||
    !s.settings ||
    !str(s.settings.name, 120) ||
    !str(s.settings.email, 200) ||
    !str(s.settings.address) ||
    !["USD", "EGP", "EUR", "GBP"].includes(s.settings.currency) ||
    !num(s.settings.goal, 168) ||
    !num(taxPercent(s.settings), 100) ||
    !Number.isInteger(termDays(s.settings)) ||
    !num(termDays(s.settings), 365) ||
    !str(s.settings.payment ?? "")
  )
    fail();
  for (const key of ["clients", "projects", "entries", "invoices"]) {
    if (!Array.isArray(s[key]) || s[key].length > 20000) fail();
    const ids = new Set();
    for (const row of s[key]) {
      if (!row || !str(row.id, 100) || !/^[A-Za-z0-9_-]+$/.test(row.id) || ids.has(row.id)) fail();
      ids.add(row.id);
    }
  }
  for (const c of s.clients)
    if (!str(c.name, 120) || !c.name.trim() || !str(c.email, 200) || !str(c.address)) fail();
  for (const p of s.projects)
    if (
      !s.clients.some((c) => c.id === p.clientId) ||
      !str(p.name, 120) ||
      !p.name.trim() ||
      !/^#[0-9a-f]{6}$/i.test(p.color) ||
      !Number.isInteger(p.rateCents) ||
      !num(p.rateCents, 100000000) ||
      !num(p.budget, 100000) ||
      typeof p.archived !== "boolean"
    )
      fail();
  for (const e of s.entries)
    if (
      !s.projects.some((p) => p.id === e.projectId) ||
      !date(e.date) ||
      !str(e.task, 120) ||
      !str(e.notes) ||
      !Number.isInteger(e.seconds) ||
      !num(e.seconds, 36000000) ||
      !e.seconds ||
      typeof e.billable !== "boolean" ||
      !Number.isInteger(e.rateCents) ||
      !num(e.rateCents, 100000000) ||
      (e.invoiceId !== null && !s.invoices.some((i) => i.id === e.invoiceId && i.status !== "void"))
    )
      fail();
  const sequences = new Set();
  const billed = new Set();
  for (const i of s.invoices) {
    if (
      !Number.isInteger(i.sequence) ||
      i.sequence < 1 ||
      sequences.has(i.sequence) ||
      !str(i.number, 50) ||
      !i.client ||
      !str(i.client.name, 120) ||
      !str(i.client.email, 200) ||
      !str(i.client.address) ||
      !i.sender ||
      !str(i.sender.name, 120) ||
      !str(i.sender.email, 200) ||
      !str(i.sender.address) ||
      !str(i.sender.payment ?? "") ||
      !num(taxPercent(i), 100) ||
      !date(i.date) ||
      !date(i.due) ||
      !["USD", "EGP", "EUR", "GBP"].includes(i.currency) ||
      !["draft", "paid", "void"].includes(i.status) ||
      !Array.isArray(i.lines) ||
      !i.lines.length ||
      i.lines.length > 20000
    )
      fail();
    sequences.add(i.sequence);
    for (const l of i.lines) {
      if (
        !str(l.description, 2500) ||
        !date(l.date) ||
        !Number.isInteger(l.seconds) ||
        !num(l.seconds, 36000000) ||
        !l.seconds ||
        !Number.isInteger(l.rateCents) ||
        !num(l.rateCents, 100000000) ||
        l.totalCents !== Math.round((l.seconds * l.rateCents) / 3600)
      )
        fail();
      if (i.status !== "void") {
        const e = s.entries.find((e) => e.id === l.entryId);
        if (
          !e ||
          e.invoiceId !== i.id ||
          billed.has(e.id) ||
          e.seconds !== l.seconds ||
          e.rateCents !== l.rateCents ||
          !e.billable
        )
          fail();
        billed.add(e.id);
      }
    }
    if (i.totalCents !== subtotal(i) + taxCents(i)) fail();
  }
  for (const e of s.entries) if (e.invoiceId && !billed.has(e.id)) fail();
  if (s.timer !== null) {
    const t = s.timer;
    if (
      !t ||
      !s.projects.some((p) => p.id === t.projectId) ||
      !Number.isInteger(t.startedAt) ||
      !num(t.startedAt, 8640000000000000) ||
      !str(t.task, 120) ||
      !str(t.notes) ||
      typeof t.billable !== "boolean" ||
      !Number.isInteger(t.rateCents) ||
      !num(t.rateCents, 100000000)
    )
      fail();
  }
  return s;
}
