import ExcelJS from "exceljs";
import Complaint from "../models/Complaint.js";
import User from "../models/User.js";
import { asyncHandler, fail } from "../utils/asyncHandler.js";
import { complaintListFilter } from "../utils/complaintQuery.js";

const COLUMNS = [
  { header: "Complaint ID", key: "complaintId" },
  { header: "Applicant", key: "applicantName" },
  { header: "Mobile", key: "mobileNumber" },
  { header: "Taluka", key: "taluka" },
  { header: "Village", key: "village" },
  { header: "Title", key: "complaintTitle" },
  { header: "Type", key: "complaintType" },
  { header: "Department", key: "departmentName" },
  { header: "Sub Department", key: "subDepartmentName" },
  { header: "Priority", key: "priority" },
  { header: "Status", key: "complaintStatus" },
  { header: "Assigned To", key: "assignedToName" },
  { header: "Rating", key: "rating" },
  { header: "Raised On", key: "createdAt" },
];

function toRow(c) {
  return {
    complaintId: c.complaintId,
    applicantName: c.personalDetail?.applicantName || "",
    mobileNumber: c.mobileNumber,
    taluka: c.personalDetail?.taluka || "",
    village: c.personalDetail?.village || c.complaintData?.gramPanchayat || "",
    complaintTitle: c.complaintData?.complaintTitle || "",
    complaintType: c.complaintData?.complaintType || "",
    departmentName: c.complaintData?.departmentName || "",
    subDepartmentName: c.complaintData?.subDepartmentName || "",
    priority: c.complaintData?.priority || "",
    complaintStatus: c.complaintStatus,
    assignedToName: c.assignedToName || "",
    rating: c.rating ?? "",
    createdAt: c.createdAt ? new Date(c.createdAt).toLocaleString("en-IN") : "",
  };
}

async function sendWorkbook(res, sheetName, columns, rows, filename) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Nagpur Grievance Workflow Prototype";
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = columns.map((c) => ({ header: c.header, key: c.key, width: 22 }));
  rows.forEach((r) => sheet.addRow(r));
  sheet.getRow(1).font = { bold: true };
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  await workbook.xlsx.write(res);
  res.end();
}

async function exportComplaints(req, res, extraFilter, filename) {
  const filter = { ...complaintListFilter(req.body), ...extraFilter };
  const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).limit(20000).lean();
  await sendWorkbook(res, "Complaints", COLUMNS, complaints.map(toRow), filename);
}

const noExtra = {};

export const exportStatusWiseComplaint = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "status-wise-complaints.xlsx"));

export const exportComplaintByStatusForDepartment = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "department-status-complaints.xlsx"));

export const exportDepartmentComplaintByStatus = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "department-complaints.xlsx"));

export const exportSubDepartmentComplaintByStatus = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "sub-department-complaints.xlsx"));

export const exportSubDepartmentWiseComplaint = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "subdepartment-wise-complaints.xlsx"));

export const exportComplaintByAging = asyncHandler((req, res) =>
  exportComplaints(req, res, { complaintStatus: { $nin: ["Closed", "Rejected"] } }, "aging-complaints.xlsx"));

export const exportDepartmentComplaintByRating = asyncHandler((req, res) =>
  exportComplaints(req, res, noExtra, "rating-complaints.xlsx"));

export const exportEscalatedComplaint = asyncHandler((req, res) =>
  exportComplaints(req, res, { escalated: true }, "escalated-complaints.xlsx"));

export const exportAllNewAndReopenComplaintDepartmentWise = asyncHandler((req, res) =>
  exportComplaints(req, res, { complaintStatus: { $in: ["New", "Re-opened"] } }, "new-and-reopen-complaints.xlsx"));

export const exportAllResolvedComplaint = asyncHandler((req, res) =>
  exportComplaints(req, res, { complaintStatus: { $in: ["Resolved", "Closed"] } }, "resolved-complaints.xlsx"));

/* ------------------------- count summary exports ------------------------- */
async function exportCounts(req, res, groupField, filename) {
  const match = {};
  const agg = await Complaint.aggregate([
    { $match: match },
    { $group: { _id: `$${groupField}`, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  const rows = agg.map((a) => ({ title: a._id || "Unassigned", count: a.count }));
  await sendWorkbook(
    res,
    "Counts",
    [
      { header: groupField.includes("sub") ? "Sub Department" : "Department", key: "title" },
      { header: "Complaint Count", key: "count" },
    ],
    rows,
    filename
  );
}

export const exportDepartmentWiseComplaintCount = asyncHandler((req, res) =>
  exportCounts(req, res, "complaintData.departmentName", "department-wise-count.xlsx"));

export const exportSubDepartmentWiseComplaintCount = asyncHandler((req, res) =>
  exportCounts(req, res, "complaintData.subDepartmentName", "sub-department-wise-count.xlsx"));

/* ----------------------------- user exports ----------------------------- */
const USER_COLUMNS = [
  { header: "User ID", key: "userId" },
  { header: "Name", key: "userName" },
  { header: "Email", key: "email" },
  { header: "Mobile", key: "mobileNumber" },
  { header: "Type", key: "userType" },
  { header: "Department", key: "departmentId" },
  { header: "Sub Department", key: "subDepartmentId" },
  { header: "Designation", key: "designation" },
  { header: "Active", key: "isActive" },
];

export const exportUserList = asyncHandler(async (req, res) => {
  const users = await User.find({ userType: { $in: ["User", "Customer Care"] } }).select("-password").lean();
  await sendWorkbook(res, "Users", USER_COLUMNS, users, "user-list.xlsx");
});

export const exportSuperUserList = asyncHandler(async (req, res) => {
  const users = await User.find({ userType: "Super User" }).select("-password").lean();
  await sendWorkbook(res, "Super Users", USER_COLUMNS, users, "super-user-list.xlsx");
});
