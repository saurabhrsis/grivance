import { dateRange, searchFilter } from "./paging.js";
import { nextSequence } from "../models/Meta.js";

/** shared mongo filter for complaint list/search endpoints */
export function complaintListFilter({
  complaintStatus,
  departmentId,
  subDepartmentId,
  startDate,
  endDate,
  searchString,
  priority,
  rating,
} = {}) {
  const filter = {};
  if (complaintStatus) filter.complaintStatus = complaintStatus;
  if (departmentId) {
    filter.$or = [
      { "complaintData.departmentId": String(departmentId) },
      { "complaintData.departmentName": String(departmentId) },
    ];
  }
  if (subDepartmentId) filter["complaintData.subDepartmentId"] = String(subDepartmentId);
  if (priority) filter["complaintData.priority"] = priority;
  if (rating) filter.rating = Number(rating);
  const range = dateRange({ startDate, endDate });
  if (range) filter.createdAt = range;
  const search = searchFilter(searchString);
  if (search) {
    if (filter.$or) filter.$and = [search];
    else Object.assign(filter, search);
  }
  return filter;
}

/** Nagpur prototype complaint id: NGP-YYYY-#### (sample format). */
export async function generateComplaintId() {
  const seq = await nextSequence(`complaint-${new Date().getFullYear()}`);
  return `NGP-${new Date().getFullYear()}-${String(seq).padStart(4, "0")}`;
}

export const LOG_LABELS = {
  NEW: "Complaint registered",
  ASSIGNED: "Complaint assigned",
  RESOLVED: "Resolved",
  REOPEN: "Complaint reopened",
  REJECTED: "Complaint rejected",
  CLOSED: "Complaint closed",
  ESCALATED: "Escalated: SLA exceeded",
};

export function todayLabel() {
  return new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
