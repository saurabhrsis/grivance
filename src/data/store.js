// Lightweight client-side store for the Nagpur District prototype.
// Persisted records are synthetic sample data; no live government dataset is implied.
import {
  complaints as seedComplaints,
  departments as seedDepartments,
  subDepartments as seedSubDepartments,
  posts as seedPosts,
  users as seedUsers,
  superUsers as seedSuperUsers,
  notifications as seedNotifications,
} from "./mock";

const KEY = "ngp-grievance-store-v3";

function seed() {
  return {
    complaints: seedComplaints,
    departments: seedDepartments,
    subDepartments: seedSubDepartments,
    posts: seedPosts,
    users: seedUsers,
    superUsers: seedSuperUsers,
    notifications: seedNotifications,
    visitors: 0,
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
    // Malformed browser storage falls back to the bundled prototype data.
  }
  return seed();
}

let state = load();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // The interface remains usable when storage is disabled or full.
  }
  notify();
}

const listeners = new Set();
function notify() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

export function resetStore() {
  state = seed();
  persist();
}

const collections = {
  complaints: ["complaints", "setComplaints"],
  departments: ["departments", "setDepartments"],
  subDepartments: ["subDepartments", "setSubDepartments"],
  posts: ["posts", "setPosts"],
  users: ["users", "setUsers"],
  superUsers: ["superUsers", "setSuperUsers"],
  notifications: ["notifications", "setNotifications"],
};

export function list(collection) {
  return state[collection] || [];
}

export function create(collection, item) {
  state = { ...state, [collection]: [{ ...item }, ...(state[collection] || [])] };
  persist();
}

export function update(collection, id, patch) {
  state = {
    ...state,
    [collection]: (state[collection] || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
  };
  persist();
}

export function remove(collection, id) {
  state = { ...state, [collection]: (state[collection] || []).filter((item) => item.id !== id) };
  persist();
}

export function find(collection, id) {
  return (state[collection] || []).find((item) => item.id === id);
}

/** Replace a whole collection with API data; only do this after a successful response. */
export function replace(collection, items) {
  state = { ...state, [collection]: items };
  persist();
}

let liveCounts = null;
export function setLiveCounts(counts) {
  liveCounts = counts;
  notify();
}

export function nextComplaintId() {
  const year = new Date().getFullYear();
  const nums = state.complaints
    .map((complaint) => Number.parseInt(String(complaint.id || "").split("-")[2], 10))
    .filter(Number.isFinite);
  const next = (nums.length ? Math.max(...nums) : 142) + 1;
  return `NGP-${year}-${String(next).padStart(4, "0")}`;
}

/** Create a synthetic local sample complaint used by the mock API fallback. */
export function createSampleComplaint(form = {}) {
  const id = form.id || nextComplaintId();
  const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  create("complaints", {
    id,
    sample: true,
    title: `SAMPLE · ${form.title || "New sample complaint"}`,
    category: form.category || "Other",
    department: form.department || "Revenue & Disaster Management",
    subDepartment: form.subDepartment || "Sample routing",
    taluka: form.taluka || "Nagpur Urban",
    village: form.village || "Nagpur",
    applicant: "Sample Citizen",
    mobile: "SAMPLE",
    status: "New",
    priority: form.priority || "Medium",
    createdAt: new Date().toISOString().slice(0, 10),
    slaDays: form.priority === "High" ? 7 : 14,
    daysElapsed: 0,
    description: `SAMPLE RECORD: ${form.description || "Synthetic sample content for the Nagpur District prototype."}`,
    timeline: [
      { label: "Sample complaint registered", date: today, note: form.registeredBy || "Prototype record only" },
      { label: "Sample routing", date: today, note: `Prototype-only example for ${form.department || "a sample department"}` },
    ],
  });
  return id;
}

export function counts() {
  if (liveCounts) return liveCounts;
  const complaints = state.complaints || [];
  const byStatus = (status) => complaints.filter((complaint) => complaint.status === status).length;
  const total = complaints.length;
  const resolved = byStatus("Resolved");
  const closed = byStatus("Closed");
  return {
    total,
    new: byStatus("New"),
    inProgress: byStatus("In Progress"),
    resolved,
    reopened: byStatus("Re-opened"),
    closed,
    rejected: byStatus("Rejected"),
    escalated: complaints.filter((complaint) => complaint.escalated || (complaint.priority === "High" && complaint.daysElapsed > complaint.slaDays)).length,
    resolutionRate: total ? Math.round(((resolved + closed) / total) * 1000) / 10 : 0,
    visitors: 0,
  };
}

export function bumpVisitors() {
  // Visitor metrics are disabled in this prototype build.
  return state.visitors;
}
