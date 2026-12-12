/**
 * adapters: bridge the legacy backend response shapes to the UI view models.
 * The demo store uses a flat view model ({ id, title, timeline, ... }); the
 * backend returns ({ complaintId, personalDetail, complaintData, logs, ... }).
 * All API results are normalised through here so live and demo data look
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
