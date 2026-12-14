import { z } from "zod";
import Complaint from "../models/Complaint.js";
import Department from "../models/Department.js";
import { SubDepartment } from "../models/Department.js";
import { WebsiteVisitor, Otp } from "../models/Meta.js";
import { asyncHandler, ok, fail } from "../utils/asyncHandler.js";
import { issueOtp, verifyOtp, OTP_PURPOSE } from "../utils/otp.js";
import { generateComplaintId, LOG_LABELS, todayLabel } from "../utils/complaintQuery.js";

/* --------------------------- website visitor --------------------------- */
export const websiteVisitor = asyncHandler(async (_req, res) => {
  await WebsiteVisitor.findOneAndUpdate(
    { key: "total" },
    { $inc: { counter: 1 } },
    { upsert: true }
  );
  ok(res, "Visitor Counter updated successfully");
});

/* -------------------------------- counts -------------------------------- */
export const getCount = asyncHandler(async (_req, res) => {
  const [total, inProgress, resolved, reopened, visitor] = await Promise.all([
    Complaint.countDocuments({}),
    Complaint.countDocuments({ complaintStatus: "In Progress" }),
    Complaint.countDocuments({ complaintStatus: "Resolved" }),
    Complaint.countDocuments({ complaintStatus: "Re-opened" }),
    WebsiteVisitor.findOne({ key: "total" }).lean(),
  ]);
  const pct = (n) => (total ? Number(((n * 100) / total).toFixed(2)) : 0);
  const [fresh, closed, rejected, escalated] = await Promise.all([
    Complaint.countDocuments({ complaintStatus: "New" }),
    Complaint.countDocuments({ complaintStatus: "Closed" }),
    Complaint.countDocuments({ complaintStatus: "Rejected" }),
    Complaint.countDocuments({ escalated: true }),
  ]);
  ok(res, "Data fetch successfully", {
    countsArray: [
      { title: "Total Complaints", count: total, percentage: 100, color: "#5ECBC4" },
      { title: "In Process", count: inProgress, percentage: pct(inProgress), color: "#FFC23C" },
      { title: "Resolved", count: resolved, percentage: pct(resolved), color: "#5BB435" },
      { title: "ReOpened", count: reopened, percentage: pct(reopened), color: "#9B0000" },
    ],
    extra: {
      new: fresh,
      closed,
      rejected,
      escalated,
      resolutionRate: pct(resolved + closed),
    },
    websiteVisitor: visitor?.counter ?? 0,
  });
});

/* ------------------------------ departments ----------------------------- */
export const getAllDepartment = asyncHandler(async (_req, res) => {
  const department = await Department.find({ isActive: true }).sort({ creationDate: -1 }).lean();
  ok(res, "Department fetch successfully", { department, result: department });
});

export const getDepartmentListWithSubDepartment = asyncHandler(async (_req, res) => {
  const departments = await Department.find({ isActive: true }).sort({ creationDate: -1 }).lean();
  const subs = await SubDepartment.find({ isActive: true }).lean();
  const result = departments.map((d) => ({
    ...d,
    subDepartmentList: subs.filter(
      (s) => String(s.departmentId) === String(d._id) || String(s.departmentId) === String(d.departmentId)
    ),
  }));
  ok(res, "Department fetch successfully", { department: result, result });
});

export const getDepartmentWiseSubDepartment = asyncHandler(async (req, res) => {
  const { departmentId } = req.body;
  if (!departmentId) return fail(res, "departmentId is required", 400);
  const list = await SubDepartment.find({
    $or: [{ departmentId: String(departmentId) }],
    isActive: true,
  }).lean();
  ok(res, "Sub department fetch successfully", { subDepartment: list, result: list });
});

/* ------------------------------ otp flows ------------------------------- */
const mobileSchema = z.object({ mobileNumber: z.string().regex(/^\d{10}$/, "10-digit mobile required") });

export const mobileVerification = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.RAISE);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP send on your mobile number.");
});

export const resendOtp = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.RAISE);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP resend on your mobile number.");
});

export const otpVerify = asyncHandler(async (req, res) => {
  const { mobileNumber, otp } = req.body;
  const valid = await verifyOtp(String(mobileNumber || ""), String(otp || ""), OTP_PURPOSE.RAISE);
  if (!valid) return fail(res, "Invalid OTP, please check and try again.");
  ok(res, "OTP verify Successfully");
});

export const sendOtpForTrackComplaint = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.TRACK);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP send on your mobile number.");
});

export const resendOtpForTrackComplaint = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.TRACK);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP resend on your mobile number.");
});

export const sendOtpForForgetPassword = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.FORGOT);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP send on your mobile number.");
});

export const resendOtpForForgetPassword = asyncHandler(async (req, res) => {
  const parsed = mobileSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide a valid 10-digit mobile number");
  const result = await issueOtp(parsed.data.mobileNumber, OTP_PURPOSE.FORGOT);
  if (!result.ok) return fail(res, result.message);
  ok(res, "OTP resend on your mobile number.");
});

/* ----------------------------- raise complaint --------------------------- */
const raiseSchema = z.object({
  personalDetail: z
    .object({
      applicantName: z.string().min(2).max(120),
      email: z.string().email().optional().or(z.literal("")),
      taluka: z.string().min(2).max(80),
      village: z.string().min(2).max(120),
      landmark: z.string().max(200).optional().default(""),
    })
    .optional(),
  mobileNumber: z.string().regex(/^\d{10}$/, "10-digit mobile required"),
  complaintData: z.object({
    complaintTitle: z.string().min(4).max(200),
    complaintType: z.string().min(2).max(120),
    departmentName: z.string().max(120).optional().default(""),
    departmentId: z.string().max(60).optional().default(""),
    subDepartmentName: z.string().max(120).optional().default(""),
    subDepartmentId: z.string().max(60).optional().default(""),
    areaType: z.string().max(40).optional().default("rural"),
    city: z.string().max(120).optional().default(""),
    panchayatSamiti: z.string().max(120).optional().default(""),
    gramPanchayat: z.string().max(120).optional().default(""),
    complaintDescription: z.string().min(10).max(4000),
    priority: z.enum(["Low", "Medium", "High"]).optional().default("Medium"),
  }),
});

/** multipart bodies carry nested objects as JSON strings: normalise before zod */
function parseJsonFields(body = {}) {
  for (const k of ["personalDetail", "complaintData"]) {
    if (typeof body[k] === "string") {
      try {
        body[k] = JSON.parse(body[k]);
      } catch {
        /* leave as-is; zod will reject with a clear message */
      }
    }
  }
  return body;
}

export const raiseComplaint = asyncHandler(async (req, res) => {
  const parsed = raiseSchema.safeParse(parseJsonFields(req.body));
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const files = (req.files || []).map((f) => f.filename);
  const complaintId = await generateComplaintId();
  const complaint = await Complaint.create({
    complaintId,
    mobileNumber: parsed.data.mobileNumber,
    personalDetail: parsed.data.personalDetail || {},
    complaintData: parsed.data.complaintData,
    complaintStatus: "New",
    logs: [{ label: LOG_LABELS.NEW, date: todayLabel(), note: "Complaint registered through public portal", attachments: files.length ? files : undefined }],
    attachment: files[0],
    attachments: files.length ? files : undefined,
  });
  ok(res, `Complaint is raised successfully. complaintId is ${complaintId}`, {
    complaintId,
    complaint,
  });
});

/* ------------------------- track / get complaint ------------------------- */
export const trackComplaint = asyncHandler(async (req, res) => {
  const { mobileNumber, complaintId } = req.body;
  const filter = {};
  if (complaintId) filter.complaintId = String(complaintId);
  if (mobileNumber) filter.mobileNumber = new RegExp(String(mobileNumber).replace(/\D/g, ""));
  if (!Object.keys(filter).length) return fail(res, "Complaint not available,Please check mobile number!");
  const complaint = await Complaint.findOne(filter).sort({ createdAt: -1 }).lean();
  if (!complaint) return fail(res, "Complaint not available,Please check mobile number!");
  ok(res, "Complaint track successfully", { complaint });
});

export const getComplaintById = asyncHandler(async (req, res) => {
  const { complaintId } = req.body;
  const complaint = await Complaint.findOne({ complaintId: String(complaintId) }).lean();
  if (!complaint) return fail(res, "Complaint not available, Please check complaintId !");
  ok(res, "Complaint details fetch successfully.", { complaint });
});

/* -------------------------------- get file ------------------------------- */
export const getFile = asyncHandler(async (req, res) => {
  // legacy callers used ?fileUrl=, the current UI uses ?fileName=
  const { fileName, fileUrl } = req.query;
  const requested = fileName || fileUrl;
  if (!requested) return fail(res, "fileName is required", 400);
  const safe = String(requested).replace(/[^a-zA-Z0-9._-]/g, "");
  const path = await import("node:path");
  const fs = await import("node:fs");
  const { env } = await import("../config/env.js");
  const filePath = path.resolve(process.cwd(), env.UPLOAD_DIR, safe);
  if (!filePath.startsWith(path.resolve(process.cwd(), env.UPLOAD_DIR)) || !fs.existsSync(filePath)) {
    return fail(res, "File not found", 404);
  }
  res.sendFile(filePath);
});
