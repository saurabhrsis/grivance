/**
 * Optional API-compatible store hydration retained for isolated contract work.
 * The shipped Nagpur UI has prototype mode enabled and never hydrates live data;
 * all displayed users, complaints, metrics and outcomes remain synthetic.
 */
import { publicApi } from "./publicApi";
import { config } from "./httpClient";
import { officeApi } from "./officeApi";
import {
  toViewComplaint,
  toViewNotification,
  toViewDepartment,
  toViewSubDepartment,
  toViewPost,
  toViewUser,
  toViewSuperUser,
} from "./adapters";
import { replace, setLiveCounts } from "../data/store";

/** unwrap an envelope response: null unless status === "SUCCESS" */
function payload(res) {
  const d = res?.data;
  return d && d.status === "SUCCESS" ? d : null;
}

export async function syncLiveData() {
  if (config.PROTOTYPE_MODE) return; // the prototype uses only bundled synthetic fixtures
  /* ---- counts (also feeds visitors + resolution rate) ---- */
  try {
    const d = payload(await publicApi.fetchCounts());
    if (d && (d.countsArray || []).length > 0) {
      const byTitle = Object.fromEntries((d.countsArray || []).map((c) => [c.title, c.count]));
      const extra = d.extra || {};
      setLiveCounts({
        total: byTitle["Total Complaints"] ?? 0,
        inProgress: byTitle["In Process"] ?? 0,
        resolved: byTitle["Resolved"] ?? 0,
        reopened: byTitle["ReOpened"] ?? 0,
        new: extra.new ?? 0,
        closed: extra.closed ?? 0,
        rejected: extra.rejected ?? 0,
        escalated: extra.escalated ?? 0,
        resolutionRate: extra.resolutionRate ?? 0,
        visitors: d.websiteVisitor,
      });
    }
  } catch { /* sample data stays */ }

  /* ---- complaints ---- */
  try {
    const d = payload(await officeApi.complaint.statusWise({ page: 1, limit: 100 }));
    if (d && Array.isArray(d.complaints)) {
      replace("complaints", d.complaints.map(toViewComplaint).filter(Boolean));
    }
  } catch { /* sample data stays */ }

  /* ---- notifications ---- */
  try {
    const d = payload(await officeApi.notification.getAll());
    if (d && Array.isArray(d.notification)) {
      replace("notifications", d.notification.map(toViewNotification));
    }
  } catch { /* sample data stays */ }

  /* ---- departments + sub-departments (one call carries both) ---- */
  try {
    const d = payload(await publicApi.fetchDepartment());
    const list = d?.departmentList || d?.department || d?.result || [];
    if (Array.isArray(list) && list.length) {
      const deptNameById = {};
      for (const raw of list) {
        deptNameById[String(raw._id)] = raw.departmentName;
        if (raw.departmentId) deptNameById[String(raw.departmentId)] = raw.departmentName;
      }
      replace("departments", list.map(toViewDepartment));
      replace(
        "subDepartments",
        list
          .flatMap((raw) => (raw.subDepartmentList || []).map((s) => toViewSubDepartment(s, raw.departmentName)))
      );
    }
  } catch { /* sample data stays */ }

  /* ---- posts ---- */
  try {
    const d = payload(await officeApi.post.getAll());
    const list = d?.post || d?.posts || d?.result || [];
    if (Array.isArray(list) && list.length) replace("posts", list.map(toViewPost));
  } catch { /* sample data stays */ }

  /* ---- users + super users ---- */
  try {
    const d = payload(await officeApi.user.getList());
    const list = d?.user || d?.users || d?.result || [];
    if (Array.isArray(list) && list.length) replace("users", list.map((u) => toViewUser(u)));
  } catch { /* sample data stays */ }
  try {
    const d = payload(await officeApi.superUser.getList());
    const list = d?.superUser || d?.superUsers || d?.result || [];
    if (Array.isArray(list) && list.length) replace("superUsers", list.map(toViewSuperUser));
  } catch { /* sample data stays */ }
}
