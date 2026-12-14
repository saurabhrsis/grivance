// Lightweight client-side store: seeds mock data and persists edits in localStorage
// so every panel behaves like a real CRUD app during the demo.

import {
  complaints as seedComplaints,
  departments as seedDepartments,
  subDepartments as seedSubDepartments,
  posts as seedPosts,
  users as seedUsers,
  superUsers as seedSuperUsers,
  notifications as seedNotifications,
} from "./mock";

const KEY = "jlg-grievance-store-v2";

function seed() {
  return {
    complaints: seedComplaints,
    departments: seedDepartments,
    subDepartments: seedSubDepartments,
    posts: seedPosts,
    users: seedUsers,
    superUsers: seedSuperUsers,
    notifications: seedNotifications,
    visitors: 412856,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...seed(), ...parsed };
    }
  } catch {
    /* ignore */
  }
  return seed();
}

let state = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  notify();
}

const listeners = new Set();
function notify() {
  listeners.forEach((l) => l());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function resetStore() {
  state = seed();
  persist();
}

/* ---------------- generic CRUD ---------------- */

const collections = {
  complaints: ["complaints", "setComplaints"],
  departments: ["departments", "setDepartments"],
  subDepartments: ["subDepartments", "setSubDepartments"],
  posts: ["posts", "setPosts"],
  users: ["users", "setUsers"],
  superUsers: ["superUsers", "setSuperUsers"],
  notifications: ["notifications", "setNotifications"],
};

export function list(coll) {
  return state[coll] || [];
}

export function create(coll, item) {
  state = { ...state, [coll]: [{ ...item }, ...state[coll]] };
  persist();
}

export function update(coll, id, patch) {
  state = {
    ...state,
    [coll]: state[coll].map((x) => (x.id === id ? { ...x, ...patch } : x)),
  };
  persist();
}

export function remove(coll, id) {
  state = { ...state, [coll]: state[coll].filter((x) => x.id !== id) };
  persist();
}

export function find(coll, id) {
  return state[coll].find((x) => x.id === id);
}

/** Replace a whole collection with live API data (keeps demo data as fallback). */
export function replace(coll, items) {
  state = { ...state, [coll]: items };
  persist();
}

/** Live counts from the API (memory only; demo offsets apply when absent). */
let liveCounts = null;
export function setLiveCounts(c) {
  liveCounts = c;
  notify();
}

/* ---------------- complaint helpers ---------------- */

export function nextComplaintId() {
  const nums = state.complaints
    .map((c) => parseInt(c.id.split("-")[2], 10))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 142) + 1;
  return `JLG-2026-${String(next).padStart(4, "0")}`;
}

/** Create a complaint in the local demo store (used by API mock fallbacks). */
export function createDemoComplaint(f = {}) {
  const id = f.id || nextComplaintId();
  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const mobile = String(f.mobile || "");
  create("complaints", {
    id,
    title: f.title || "New complaint",
    category: f.category || "Other",
    department: f.department || "Revenue & Disaster Management",
    subDepartment: f.subDepartment || "",
    taluka: f.taluka || "Jalgaon",
    village: f.village || "",
    applicant: f.applicant || "Citizen",
    mobile: mobile ? mobile.slice(0, 2) + "••••" + mobile.slice(-4) : "",
    status: "New",
    priority: f.priority || "Medium",
    createdAt: new Date().toISOString().slice(0, 10),
    slaDays: f.priority === "High" ? 7 : 14,
    daysElapsed: 0,
    description: f.description || "",
    timeline: [
      { label: "Complaint registered", date: today, note: f.registeredBy || "Registered online by citizen" },
      { label: "Auto-routing in progress", date: today, note: `Queued for ${f.department || "relevant department"}` },
    ],
  });
  return id;
}

export function counts() {
  if (liveCounts) return liveCounts;
  const c = state.complaints;
  const by = (s) => c.filter((x) => x.status === s).length;
  return {
    total: c.length + 1247,
    new: by("New") + 26,
    inProgress: by("In Progress") + 73,
    resolved: by("Resolved") + 918,
    reopened: by("Re-opened") + 14,
    closed: by("Closed") + 356,
    rejected: by("Rejected") + 41,
    escalated: c.filter((x) => x.priority === "High" && x.daysElapsed > x.slaDays).length + 11,
    resolutionRate: 94.1,
  };
}

export function bumpVisitors() {
  state = { ...state, visitors: state.visitors + 1 };
  persist();
}
