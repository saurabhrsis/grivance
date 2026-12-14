/**
 * exports: live file downloads from /data-to-export.
 *
 * Every endpoint streams a real ExcelJS workbook (xlsx) as an attachment;
 * `downloadExport` saves it through the browser. Callers fall back to the
 * client-side CSV helpers when the backend is unreachable.
 */
import { http, ApiError } from "./httpClient";

/** Save a Blob as a browser download. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/** Fetch a workbook from /data-to-export and save it; returns the filename. */
export async function downloadExport(path, { body, filename } = {}) {
  const res = body ? await http.post(path, body, { raw: true }) : await http.get(path, { raw: true });
  const blob = res?.data;
  if (typeof Blob !== "undefined" && !(blob instanceof Blob)) {
    throw new ApiError("Unexpected export response", { status: 0 });
  }
  downloadBlob(blob, filename);
  return filename;
}

/* the /data-to-export surface, one call per documented workbook */
export const exportApi = {
  statusWiseComplaint: (body) =>
    downloadExport("/data-to-export/export-status-wise-complaint", { body: body || {}, filename: "status-wise-complaints.xlsx" }),
  complaintByStatusForDepartment: (body) =>
    downloadExport("/data-to-export/export-complaint-by-status-for-department", { body: body || {}, filename: "department-status-complaints.xlsx" }),
  departmentComplaintByStatus: (body) =>
    downloadExport("/data-to-export/export-department-complaint-by-status", { body: body || {}, filename: "department-complaints.xlsx" }),
  subDepartmentComplaintByStatus: (body) =>
    downloadExport("/data-to-export/export-sub-department-complaint-by-status", { body: body || {}, filename: "sub-department-complaints.xlsx" }),
  subdepartmentWiseComplaint: (body) =>
    downloadExport("/data-to-export/export-subdepartment-wise-complaint", { body: body || {}, filename: "subdepartment-wise-complaints.xlsx" }),
  complaintByAging: (body) =>
    downloadExport("/data-to-export/export-complaint-by-aging", { body: body || {}, filename: "aging-complaints.xlsx" }),
  departmentComplaintByRating: (body) =>
    downloadExport("/data-to-export/export-department-complaint-by-rating", { body: body || {}, filename: "rating-complaints.xlsx" }),
  escalatedComplaint: () =>
    downloadExport("/data-to-export/export-get-escalated-complaint", { filename: "escalated-complaints.xlsx" }),
  newAndReopenComplaints: () =>
    downloadExport("/data-to-export/export-all-new-and-reopen-complaint-departmentWise", { filename: "new-and-reopen-complaints.xlsx" }),
  resolvedComplaints: () =>
    downloadExport("/data-to-export/export-all-resolved-complaint", { filename: "resolved-complaints.xlsx" }),
  departmentWiseCount: () =>
    downloadExport("/data-to-export/export-department-wise-complaint-count", { filename: "department-wise-count.xlsx" }),
  subDepartmentWiseCount: () =>
    downloadExport("/data-to-export/export-sub-department-wise-complaint-count", { filename: "sub-department-wise-count.xlsx" }),
  userList: (body) =>
    downloadExport("/data-to-export/export-user-list", { body: body || {}, filename: "user-list.xlsx" }),
  superUserList: (body) =>
    downloadExport("/data-to-export/export-super-user-list", { body: body || {}, filename: "super-user-list.xlsx" }),
};

/** Map the Reports period selector to a complaint date range body fragment. */
export function periodRange(period) {
  const start = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  if (period === "Last 6 months") {
    start.setMonth(start.getMonth() - 6);
    return { startDate: iso(start) };
  }
  if (period === "Current quarter") {
    const q = Math.floor(start.getMonth() / 3) * 3;
    return { startDate: iso(new Date(start.getFullYear(), q, 1)) };
  }
  if (period === "Financial year 2026-27") {
    return { startDate: "2026-04-01", endDate: "2027-03-31" };
  }
  return {};
}
