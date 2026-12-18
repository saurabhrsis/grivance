/**
 * adapters: bridge the legacy backend response shapes to the UI view models.
 * The sample store uses a flat view model ({ id, title, timeline, ... }); the
 * backend returns ({ complaintId, personalDetail, complaintData, logs, ... }).
 * All API results are normalised through here so live and sample data look
 * identical to the components.
 */
import { isImageName, filePreviewUrl, displayName } from "../components/attachments";

export { isImageName, filePreviewUrl, displayName };

function shortDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export function daysSince(value) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return 0;
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
}

/** backend complaint doc -> UI view model (id/title/timeline/...) */
export function toViewComplaint(c) {
  if (!c) return null;
  if (c.id && (c.timeline || c.title)) return c; // already a view model
  const pd = c.personalDetail || {};
  const cd = c.complaintData || {};
  const logs = c.logs || c.timeline || [];
  return {
    id: c.complaintId || c._id || "",
    title: cd.complaintTitle || "Complaint",
    category: cd.complaintType || "Other",
    department: cd.departmentName || "",
    subDepartment: cd.subDepartmentName || "",
    taluka: pd.taluka || cd.panchayatSamiti || "",
    village: pd.village || cd.gramPanchayat || cd.city || "",
    applicant: pd.applicantName || "",
    mobile: c.mobileNumber || "",
    email: pd.email || "",
    landmark: pd.landmark || "",
    description: cd.complaintDescription || "",
    priority: cd.priority || "Medium",
    status: c.complaintStatus || "New",
    createdAt: shortDate(c.createdAt),
    slaDays: 30,
    daysElapsed: daysSince(c.createdAt),
    attachments: (c.attachments || (c.attachment ? [c.attachment] : [])).map((name) => ({ name, url: filePreviewUrl(name) })),
    timeline: (logs || []).map((l) => ({
      label: l.label,
      date: l.date || shortDate(l.createdAt),
      note: l.note,
      by: l.by,
      attachments: (l.attachments || []).map((name) => (typeof name === "string" ? { name, url: filePreviewUrl(name) } : name)),
    })),
  };
}

/** attach files (File[]) to a payload for multipart endpoints */
export function toFormData(payload, files = []) {
  const fd = new FormData();
  Object.entries(payload || {}).forEach(([k, v]) => {
    fd.append(k, typeof v === "object" ? JSON.stringify(v) : String(v ?? ""));
  });
  files.forEach((f) => fd.append("files", f.file || f));
  return fd;
}

/* ------------------------- live data view mappers ------------------------ */

/** Date|string -> short relative label ("12 min ago", "Yesterday", "3 days ago") */
export function relativeTime(value) {
  if (!value) return "";
  if (typeof value === "string" && !/^\d{4}-\d{2}-\d{2}/.test(value)) return value;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return shortDate(d);
}

export function toViewNotification(n, index) {
  return {
    id: n._id || n.id || `N${index}`,
    title: n.title || "",
    body: n.body || "",
    type: n.type || "info",
    read: !!n.read,
    time: relativeTime(n.time || n.createdAt),
    complaintId: n.complaintId || "",
  };
}

export function toViewDepartment(d) {
  const subs = d.subDepartmentList || [];
  return {
    id: d._id || d.departmentId || d.id,
    name: d.departmentName || d.name || "",
    code: d.departmentCode || d.code || "",
    head: d.head || "",
    talukas: Array.isArray(d.talukas) ? d.talukas.length : (d.talukas ?? 15),
    status: d.isActive === false ? "Inactive" : "Active",
    services: d.services || [],
    subDepartmentList: subs,
    creationDate: d.creationDate,
  };
}

export function toViewSubDepartment(s, deptName = "") {
  return {
    id: s._id || s.subDepartmentId || s.id,
    department: deptName,
    name: s.subDepartmentName || s.name || "",
    code: s.code || (s.subDepartmentName || "").split(" ").map((w) => w[0]).join("").slice(0, 6).toUpperCase(),
    incharge: s.head || s.incharge || "",
    status: s.isActive === false ? "Inactive" : "Active",
  };
}

export function toViewPost(p) {
  return {
    id: p._id || p.postId || p.id,
    name: p.postName || p.name || "",
    level: typeof p.level === "number" ? (p.level >= 2 ? "District" : "Taluka") : (p.level || "Taluka"),
    description: p.description || p.postName || "",
    status: p.isActive === false ? "Inactive" : "Active",
  };
}

export function toViewUser(u, deptName = "") {
  return {
    id: u.userId || u._id || u.id,
    name: u.userName || u.name || "",
    role: u.userType === "User" ? "Department User" : (u.userType || u.role || "User"),
    department: deptName,
    post: u.designation || u.post || "",
    taluka: u.taluka || "",
    mobile: u.mobileNumber ? `${u.mobileNumber.slice(0, 2)}••••${u.mobileNumber.slice(-4)}` : (u.mobile || ""),
    email: u.email || "",
    status: u.isActive === false ? "Inactive" : "Active",
  };
}

export function toViewSuperUser(u) {
  return {
    id: u.userId || u._id || u.id,
    name: u.userName || u.name || "",
    post: u.designation || u.post || "",
    scope: u.scope || "All Departments · All Talukas",
    mobile: u.mobileNumber ? `${u.mobileNumber.slice(0, 2)}••••${u.mobileNumber.slice(-4)}` : (u.mobile || ""),
    email: u.email || "",
    status: u.isActive === false ? "Inactive" : "Active",
  };
}

/** backend graphData ({title,count}) -> UI ({name,value}) */
export function toNameValueGraph(graphData = []) {
  return graphData.map((g) => ({ name: g.title || g.name || "", value: Number(g.count ?? g.value ?? 0) }));
}

/** backend graphData ({title,count,color}) -> UI status summary ({label,value,color}) */
export function toStatusGraph(graphData = []) {
  return graphData.map((g) => ({ label: g.title || g.label || "", value: Number(g.count ?? g.value ?? 0), color: g.color || "#8884d8" }));
}

/** backend graphData ({month,registered,resolved}) -> UI trend */
export function toTrendGraph(graphData = []) {
  return graphData.map((g) => ({ month: g.month, registered: Number(g.registered || 0), resolved: Number(g.resolved || 0) }));
}
