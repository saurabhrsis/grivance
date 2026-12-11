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

const KEY = "rng-grievance-store-v2";

function seed() {
  return {
    complaints: seedComplaints,
    departments: seedDepartments,
    subDepartments: seedSubDepartments,
    posts: seedPosts,
    users: seedUsers,
    superUsers: seedSuperUsers,
    notifications: seedNotifications,
    visitors: 248731,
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

/* ---------------- complaint helpers ---------------- */

export function nextComplaintId() {
  const nums = state.complaints
    .map((c) => parseInt(c.id.split("-")[2], 10))
    .filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 142) + 1;
  return `RNG-2026-${String(next).padStart(4, "0")}`;
}

export function counts() {
  const c = state.complaints;
  const by = (s) => c.filter((x) => x.status === s).length;
  return {
    total: c.length + 859,
    new: by("New") + 18,
    inProgress: by("In Progress") + 48,
    resolved: by("Resolved") + 596,
    reopened: by("Re-opened") + 9,
    closed: by("Closed") + 228,
    rejected: by("Rejected") + 30,
    escalated: c.filter((x) => x.priority === "High" && x.daysElapsed > x.slaDays).length + 6,
    resolutionRate: 92.4,
  };
}

export function bumpVisitors() {
  state = { ...state, visitors: state.visitors + 1 };
  persist();
}
