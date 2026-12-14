import Complaint from "../models/Complaint.js";
import Notification from "../models/Meta.js";
import { asyncHandler, ok, fail } from "../utils/asyncHandler.js";
import { paging, dateRange } from "../utils/paging.js";
import { complaintListFilter, LOG_LABELS, todayLabel } from "../utils/complaintQuery.js";

const SORT_NEW = { createdAt: -1 };

async function pagedComplaints(filter, pg, sort = SORT_NEW) {
  const [complaints, total] = await Promise.all([
    Complaint.find(filter).sort(sort).skip(pg.skip).limit(pg.limit).lean(),
    Complaint.countDocuments(filter),
  ]);
  return { complaints, totalPages: Math.max(1, Math.ceil(total / pg.limit)) };
}

async function notify({ title, body, type, complaintId }) {
  try {
    await Notification.create({ title, body, type, complaintId });
  } catch (e) {
    console.error("[notify]", e.message);
  }
}

/* ===================== status-wise lists (with search) ==================== */
export const getStatusWiseComplaint = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = complaintListFilter({ ...req.body, searchString: req.body.searchString });
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchStatusWiseComplaint = getStatusWiseComplaint;

export const getComplaintByStatusForDepartment = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = complaintListFilter({ ...req.body, departmentId: req.body.departmentId });
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchComplaintByStatusForDepartment = getComplaintByStatusForDepartment;

export const getDepartmentComplaintByStatus = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = complaintListFilter({ ...req.body, departmentId: req.body.departmentId });
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchDepartmentComplaintByStatus = getDepartmentComplaintByStatus;

export const getSubDepartmentComplaintByStatus = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = complaintListFilter({ ...req.body, subDepartmentId: req.body.subDepartmentId });
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchSubDepartmentComplaintByStatus = getSubDepartmentComplaintByStatus;

/* ==================== new & reopen / resolved / aging ==================== */
export const getAllNewAndReopenComplaintDepartmentWise = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const base = complaintListFilter(req.body);
  const filter = { ...base, complaintStatus: { $in: ["New", "Re-opened"] } };
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchAllNewAndReopenComplaintDepartmentWise = getAllNewAndReopenComplaintDepartmentWise;

export const getAllResolvedComplaint = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const base = complaintListFilter(req.body);
  const filter = { ...base, complaintStatus: { $in: ["Resolved", "Closed"] } };
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchAllResolvedComplaint = getAllResolvedComplaint;

const AGING_BUCKETS = ["0-3 days", "4-7 days", "8-15 days", "16-30 days", "30+ days"];
function agingBucket(complaint) {
  const days = Math.floor((Date.now() - new Date(complaint.createdAt).getTime()) / 86400000);
  if (days <= 3) return AGING_BUCKETS[0];
  if (days <= 7) return AGING_BUCKETS[1];
  if (days <= 15) return AGING_BUCKETS[2];
  if (days <= 30) return AGING_BUCKETS[3];
  return AGING_BUCKETS[4];
}

export const getComplaintByAging = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = { ...complaintListFilter(req.body), complaintStatus: { $nin: ["Closed", "Rejected"] } };
  const { complaints, totalPages } = await pagedComplaints(filter, pg);
  const items = complaints.map((c) => ({ ...c, aging: agingBucket(c) }));
  ok(res, "Complaint list fetch successfully", { complaints: items, totalPages });
});

export const searchComplaintByAging = getComplaintByAging;

/* =============================== escalated =============================== */
export const getEscalatedComplaint = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = { ...complaintListFilter(req.body), escalated: true };
  const { complaints, totalPages } = await pagedComplaints(filter, pg, { escalatedAt: -1 });
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

export const searchEscalatedComplaint = getEscalatedComplaint;

export const getEscalatedComplaintGraph = asyncHandler(async (req, res) => {
  const range = dateRange(req.body) || undefined;
  const match = { escalated: true };
  if (range) match.escalatedAt = range;
  const graphData = await Complaint.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$escalatedAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  ok(res, "Graph data fetch successfully", {
    graphData: graphData.map((g) => ({ date: g._id, count: g.count })),
  });
});

/* ================================ actions ================================ */
export const getComplaintById = asyncHandler(async (req, res) => {
  const { complaintId, _id } = req.body;
  const filter = complaintId ? { complaintId: String(complaintId) } : { _id };
  const complaint = await Complaint.findOne(filter).lean();
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  ok(res, "Complaint details fetch successfully.", { complaint: { ...complaint, logs: (complaint.logs || []).slice().reverse() } });
});

/** files attached to an action (max 2) → stored names, appended to the log entry */
function actionFiles(req) {
  return (req.files || []).map((f) => f.filename);
}

function pushLog(complaint, entry, files) {
  complaint.logs.push({ ...entry, attachments: files.length ? files : undefined });
  if (files.length) complaint.attachments = [...(complaint.attachments || []), ...files];
}

export const assignComplaint = asyncHandler(async (req, res) => {
  const { complaintId, assignedTo, assignedToName, note } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) });
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  const files = actionFiles(req);
  complaint.assignedTo = assignedTo;
  complaint.assignedToName = assignedToName;
  complaint.complaintStatus = "In Progress";
  pushLog(complaint, {
    label: LOG_LABELS.ASSIGNED,
    date: todayLabel(),
    note: note || (assignedToName || assignedTo ? `Assigned to ${assignedToName || assignedTo}` : "Complaint moved to In Progress"),
    by: req.user?.name || "Office",
    action: "assign",
  }, files);
  await complaint.save();
  await notify({ title: "Complaint assigned", body: `${complaint.complaintId} assigned to ${assignedToName || assignedTo}`, type: "assignment", complaintId: complaint.complaintId });
  ok(res, "Complaint assigned successfully", { complaint });
});

export const resolveComplaint = asyncHandler(async (req, res) => {
  const { complaintId, note, resolutionNote } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) });
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  const files = actionFiles(req);
  complaint.complaintStatus = "Resolved";
  complaint.resolutionNote = resolutionNote || note || "";
  pushLog(complaint, {
    label: LOG_LABELS.RESOLVED,
    date: todayLabel(),
    note: note || resolutionNote || "Complaint resolved",
    by: req.user?.name || "Office",
    action: "resolve",
  }, files);
  await complaint.save();
  await notify({ title: "Complaint resolved", body: `${complaint.complaintId} has been resolved`, type: "resolution", complaintId: complaint.complaintId });
  ok(res, "Complaint resolved successfully", { complaint });
});

export const reOpenComplaint = asyncHandler(async (req, res) => {
  const { complaintId, note } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) });
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  const files = actionFiles(req);
  complaint.complaintStatus = "Re-opened";
  complaint.escalated = false;
  pushLog(complaint, {
    label: LOG_LABELS.REOPEN,
    date: todayLabel(),
    note: note || "Complaint reopened by citizen feedback",
    by: req.user?.name || "Citizen",
    action: "reopen",
  }, files);
  await complaint.save();
  await notify({ title: "Complaint reopened", body: `${complaint.complaintId} was reopened`, type: "reopen", complaintId: complaint.complaintId });
  ok(res, "Complaint re-open successfully", { complaint });
});

export const rejectComplaint = asyncHandler(async (req, res) => {
  const { complaintId, note } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) });
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  const files = actionFiles(req);
  complaint.complaintStatus = "Rejected";
  pushLog(complaint, {
    label: LOG_LABELS.REJECTED,
    date: todayLabel(),
    note: note || "Complaint rejected",
    by: req.user?.name || "Office",
    action: "reject",
  }, files);
  await complaint.save();
  ok(res, "Complaint rejected successfully", { complaint });
});

export const closeComplaint = asyncHandler(async (req, res) => {
  const { complaintId, note, rating, feedback } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) });
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  const files = actionFiles(req);
  complaint.complaintStatus = "Closed";
  complaint.closedAt = new Date();
  if (rating) complaint.rating = Number(rating);
  if (feedback) complaint.feedback = feedback;
  pushLog(complaint, {
    label: LOG_LABELS.CLOSED,
    date: todayLabel(),
    note: note || "Complaint closed",
    by: req.user?.name || "Office",
    action: "close",
  }, files);
  await complaint.save();
  ok(res, "Complaint closed successfully", { complaint });
});

/* ================================ graphs ================================ */
const STATUS_COLORS = { New: "#5ECBC4", "In Progress": "#FFC23C", Resolved: "#5BB435", "Re-opened": "#9B0000", Closed: "#8884d8", Rejected: "#d62728" };

export const getDepartmentPieChartDetails = asyncHandler(async (req, res) => {
  const match = {};
  if (req.body.departmentId) match["complaintData.departmentId"] = String(req.body.departmentId);
  const agg = await Complaint.aggregate([{ $match: match }, { $group: { _id: "$complaintStatus", count: { $sum: 1 } } }]);
  const total = agg.reduce((s, a) => s + a.count, 0) || 1;
  const graphData = agg.map((a) => ({
    title: a._id,
    count: a.count,
    percentage: Number(((a.count * 100) / total).toFixed(2)),
    color: STATUS_COLORS[a._id] || "#8884d8",
  }));
  ok(res, "Pie chart data fetch successfully", { graphData, result: graphData });
});

export const getStatusWiseGraph = asyncHandler(async (req, res) => {
  const match = {};
  const range = dateRange(req.body);
  if (range) match.createdAt = range;
  const agg = await Complaint.aggregate([{ $match: match }, { $group: { _id: "$complaintStatus", count: { $sum: 1 } } }]);
  const graphData = STATUS_COLORS && Object.keys(STATUS_COLORS).map((status) => ({
    title: status,
    count: agg.find((a) => a._id === status)?.count || 0,
    color: STATUS_COLORS[status],
  }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getDepartmentWiseGraphData = asyncHandler(async (req, res) => {
  const match = {};
  const range = dateRange(req.body);
  if (range) match.createdAt = range;
  const agg = await Complaint.aggregate([
    { $match: match },
    { $group: { _id: "$complaintData.departmentName", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 },
  ]);
  const graphData = agg.map((a) => ({ title: a._id || "Unassigned", count: a.count }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getSubDepartmentWiseGraphData = asyncHandler(async (req, res) => {
  const match = {};
  if (req.body.departmentId) match["complaintData.departmentId"] = String(req.body.departmentId);
  const range = dateRange(req.body);
  if (range) match.createdAt = range;
  const agg = await Complaint.aggregate([
    { $match: match },
    { $group: { _id: "$complaintData.subDepartmentName", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 },
  ]);
  const graphData = agg.map((a) => ({ title: a._id || "Unassigned", count: a.count }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getAgingGraphData = asyncHandler(async (req, res) => {
  const filter = { complaintStatus: { $nin: ["Closed", "Rejected"] } };
  const open = await Complaint.find(filter).select("createdAt").lean();
  const counts = Object.fromEntries(AGING_BUCKETS.map((b) => [b, 0]));
  for (const c of open) counts[agingBucket(c)] += 1;
  const graphData = AGING_BUCKETS.map((title) => ({ title, count: counts[title] }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getUserSatisfactionData = asyncHandler(async (req, res) => {
  const match = { rating: { $gte: 1 } };
  const range = dateRange(req.body);
  if (range) match.closedAt = range;
  const agg = await Complaint.aggregate([{ $match: match }, { $group: { _id: "$rating", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]);
  const total = agg.reduce((s, a) => s + a.count, 0) || 1;
  const graphData = agg.map((a) => ({ title: `${a._id} Star`, rating: a._id, count: a.count, percentage: Number(((a.count * 100) / total).toFixed(2)) }));
  ok(res, "Satisfaction data fetch successfully", { graphData, result: graphData });
});

export const getMonthlyComplaintGraph = asyncHandler(async (_req, res) => {
  const rows = await Complaint.find({}).select("createdAt complaintStatus closedAt").lean();
  const buckets = new Map();
  const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  const label = (key) => {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("en-IN", { month: "short" });
  };
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    buckets.set(monthKey(d), { registered: 0, resolved: 0 });
  }
  for (const c of rows) {
    const reg = c.createdAt && buckets.get(monthKey(new Date(c.createdAt)));
    if (reg) reg.registered += 1;
    const when = c.closedAt || (c.complaintStatus === "Resolved" || c.complaintStatus === "Closed" ? c.updatedAt : null);
    const res2 = when && buckets.get(monthKey(new Date(when)));
    if (res2) res2.resolved += 1;
  }
  const graphData = [...buckets.entries()].map(([key, v]) => ({ month: label(key), key, registered: v.registered, resolved: v.resolved }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getTalukaWiseGraphData = asyncHandler(async (req, res) => {
  const match = {};
  const range = dateRange(req.body);
  if (range) match.createdAt = range;
  const agg = await Complaint.aggregate([
    { $match: match },
    { $group: { _id: "$personalDetail.taluka", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 15 },
  ]);
  const graphData = agg.map((a) => ({ title: a._id || "Unassigned", count: a.count }));
  ok(res, "Graph data fetch successfully", { graphData, result: graphData });
});

export const getDepartmentComplaintByRating = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = complaintListFilter({ ...req.body, rating: req.body.rating });
  const { complaints, totalPages } = await pagedComplaints(filter, pg, { rating: -1 });
  ok(res, "Complaint list fetch successfully", { complaints, totalPages });
});

/* ============================== notifications ============================== */
export const getNotification = asyncHandler(async (_req, res) => {
  const notification = await Notification.find({}).sort({ time: -1 }).limit(50).lean();
  ok(res, "notification fetch successfully", { notification });
});

export const getNotificationCounts = asyncHandler(async (_req, res) => {
  const count = await Notification.countDocuments({ read: false });
  ok(res, "notification count fetch successfully", { count, notificationCount: count });
});

export const markNotificationAsSeen = asyncHandler(async (req, res) => {
  const { notificationId } = req.body;
  if (notificationId) await Notification.updateOne({ _id: notificationId }, { $set: { read: true } });
  else await Notification.updateMany({ read: false }, { $set: { read: true } });
  ok(res, "notification marked as seen");
});

export const deleteNotification = asyncHandler(async (req, res) => {
  const { notificationId } = req.body;
  if (!notificationId) return fail(res, "notificationId is required", 400);
  await Notification.deleteOne({ _id: notificationId });
  ok(res, "notification deleted successfully");
});
