import { Router } from "express";
import * as auth from "../controllers/authController.js";
import * as dept from "../controllers/departmentController.js";
import * as user from "../controllers/userController.js";
import * as publicCtrl from "../controllers/publicController.js";
import * as complaint from "../controllers/complaintController.js";
import * as exportCtrl from "../controllers/exportController.js";
import { upload, validate } from "../middleware/validate.js";
import { requireAuth, requireAuthSoft, authLimiter, otpLimiter } from "../middleware/security.js";

/** multer.any() wrapper: expose the single file as req.file like the legacy code */
const file = [
  upload.any(),
  (req, _res, next) => {
    req.file = req.files?.[0];
    next();
  },
];

/* =============================== /user =============================== */
const userRouter = Router();
userRouter.post("/registration", auth.registration);
userRouter.post("/login", authLimiter, auth.login);
userRouter.post("/reset-password", auth.resetPassword);
userRouter.post("/forget-password", auth.forgetPassword);

/* ============================ /department ============================ */
const departmentRouter = Router();
departmentRouter.post("/create-department", dept.createDepartment);
departmentRouter.post("/get-department-by-id", dept.getDepartmentById);
departmentRouter.get("/get-all-department", dept.getAllDepartment);
departmentRouter.get("/get-user-access-wise-departments", requireAuthSoft, dept.getUserAccessWiseDepartments);
departmentRouter.post("/update-department", dept.updateDepartment);

/* ========================== /sub-department ========================== */
const subDepartmentRouter = Router();
subDepartmentRouter.post("/create-sub-department", dept.createSubDepartment);
subDepartmentRouter.get("/get-all-subdepartment", dept.getAllSubDepartment);
subDepartmentRouter.post("/get-sub-department-by-id", dept.getSubDepartmentById);
subDepartmentRouter.post("/get-department-wise-subdepartment", dept.getDepartmentWiseSubDepartment);
subDepartmentRouter.post("/search-subDepartment", dept.searchSubDepartment);
subDepartmentRouter.post("/update-sub-department", dept.updateSubDepartment);

/* ========================== /post-department ========================= */
const postRouter = Router();
postRouter.post("/create-post", dept.createPost);
postRouter.post("/get-post-by-id", dept.getPostById);
postRouter.get("/get-all-post", dept.getAllPost);
postRouter.post("/get-subdepartment-wise-post", dept.getSubDepartmentWisePost);
postRouter.post("/search-post", dept.searchPost);
postRouter.post("/update-post", dept.updatePost);

/* ========================== /user-department ========================= */
const usersManagementRouter = Router();
usersManagementRouter.post("/create-user", user.createUser);
usersManagementRouter.post("/create-super-user", user.createSuperUser);
usersManagementRouter.get("/get-super-users", user.getSuperUsers);
usersManagementRouter.post("/search-super-user", user.searchSuperUser);
usersManagementRouter.post("/update-super-user", user.updateSuperUser);
usersManagementRouter.get("/get-user-list", user.getUserList);
usersManagementRouter.post("/get-user-by-id", user.getUserById);
usersManagementRouter.post("/get-user-by-department-and-subDepartment", user.getUserByDepartmentAndSubDepartment);
usersManagementRouter.post("/search-user", user.searchUser);
usersManagementRouter.post("/update-user", user.updateUser);
usersManagementRouter.post("/edit-user-profile", user.editUserProfile);
usersManagementRouter.post("/edit-profile-image", file, user.editProfileImage);
usersManagementRouter.get("/get-image", requireAuth, user.getProfileImageFile);
usersManagementRouter.get("/get-user-profile-image", requireAuth, user.getUserProfileImage);

/* ======================= /complaint-management ======================= */
const complaintRouter = Router();
complaintRouter.post("/raise-complaint", file, publicCtrl.raiseComplaint);
complaintRouter.post("/get-complaint-by-id", complaint.getComplaintById);
complaintRouter.post("/get-status-wise-complaint", complaint.getStatusWiseComplaint);
complaintRouter.post("/search-status-wise-complaint", complaint.searchStatusWiseComplaint);
complaintRouter.post("/get-complaint-by-status-for-department", complaint.getComplaintByStatusForDepartment);
complaintRouter.post("/search-complaint-by-status-for-department", complaint.searchComplaintByStatusForDepartment);
complaintRouter.post("/get-department-complaint-by-status", complaint.getDepartmentComplaintByStatus);
complaintRouter.post("/search-department-complaint-by-status", complaint.searchDepartmentComplaintByStatus);
complaintRouter.post("/get-sub-department-complaint-by-status", complaint.getSubDepartmentComplaintByStatus);
complaintRouter.post("/search-sub-department-complaint-by-status", complaint.searchSubDepartmentComplaintByStatus);
complaintRouter.get("/get-all-new-and-reopen-complaint-departmentWise", complaint.getAllNewAndReopenComplaintDepartmentWise);
complaintRouter.post("/search-all-new-and-reopen-complaint-departmentWise", complaint.searchAllNewAndReopenComplaintDepartmentWise);
complaintRouter.get("/get-all-resolved-complaint", complaint.getAllResolvedComplaint);
complaintRouter.post("/search-resolved-complaint", complaint.searchAllResolvedComplaint);
complaintRouter.post("/get-complaint-by-aging", complaint.getComplaintByAging);
complaintRouter.post("/search-complaint-by-aging", complaint.searchComplaintByAging);
complaintRouter.post("/get-escalated-complaint", complaint.getEscalatedComplaint);
complaintRouter.post("/get-escalated-complaint-by-search", complaint.searchEscalatedComplaint);
complaintRouter.get("/get-escalated-complaint-graph", complaint.getEscalatedComplaintGraph);
complaintRouter.post("/assign-complaint", file, complaint.assignComplaint);
complaintRouter.post("/resolve-complaint", file, complaint.resolveComplaint);
complaintRouter.post("/re-open-complaint", file, complaint.reOpenComplaint);
complaintRouter.post("/reject-complaint", file, complaint.rejectComplaint);
complaintRouter.post("/close-complaint", file, complaint.closeComplaint);
complaintRouter.post("/get-department-pie-chart-details", complaint.getDepartmentPieChartDetails);
complaintRouter.post("/get-status-wise-graph", complaint.getStatusWiseGraph);
complaintRouter.post("/get-department-wise-graph-data", complaint.getDepartmentWiseGraphData);
complaintRouter.post("/get-sub-department-wise-graph-data", complaint.getSubDepartmentWiseGraphData);
complaintRouter.post("/get-aging-graph-data", complaint.getAgingGraphData);
complaintRouter.get("/get-monthly-complaint-graph", complaint.getMonthlyComplaintGraph);
complaintRouter.post("/get-taluka-wise-graph-data", complaint.getTalukaWiseGraphData);
complaintRouter.post("/get-user-satisfaction-data", complaint.getUserSatisfactionData);
complaintRouter.post("/get-department-complaint-by-rating", complaint.getDepartmentComplaintByRating);
complaintRouter.post("/search-department-complaint-by-rating", complaint.getDepartmentComplaintByRating);
complaintRouter.get("/get-notification", complaint.getNotification);
complaintRouter.get("/get-notification-counts", complaint.getNotificationCounts);
complaintRouter.post("/mark-notification-as-seen", complaint.markNotificationAsSeen);
complaintRouter.post("/delete-notification", complaint.deleteNotification);

/* =========================== /public-portal =========================== */
const publicRouter = Router();
publicRouter.post("/website-visitor", publicCtrl.websiteVisitor);
publicRouter.get("/get-count", publicCtrl.getCount);
publicRouter.get("/get-department-list-with-subdepartment", publicCtrl.getDepartmentListWithSubDepartment);
publicRouter.get("/get-all-department", publicCtrl.getAllDepartment);
publicRouter.post("/mobile-verification", otpLimiter, publicCtrl.mobileVerification);
publicRouter.post("/otp-verify", publicCtrl.otpVerify);
publicRouter.post("/resend-otp", otpLimiter, publicCtrl.resendOtp);
publicRouter.post("/send-otp-for-track-complaint", otpLimiter, publicCtrl.sendOtpForTrackComplaint);
publicRouter.post("/resend-otp-for-track-complaint", otpLimiter, publicCtrl.resendOtpForTrackComplaint);
publicRouter.post("/send-otp-for-forget-password", otpLimiter, publicCtrl.sendOtpForForgetPassword);
publicRouter.post("/resend-otp-for-forget-password", otpLimiter, publicCtrl.resendOtpForForgetPassword);
publicRouter.post("/raise-complaint", file, publicCtrl.raiseComplaint);
publicRouter.post("/track-complaint", publicCtrl.trackComplaint);
publicRouter.post("/get-complaint-by-id", publicCtrl.getComplaintById);
publicRouter.get("/get-file", publicCtrl.getFile);
publicRouter.post("/get-department-wise-subdepartment", publicCtrl.getDepartmentWiseSubDepartment);

/* =========================== /data-to-export ========================== */
const dataToExportRouter = Router();
dataToExportRouter.post("/export-status-wise-complaint", exportCtrl.exportStatusWiseComplaint);
dataToExportRouter.post("/export-complaint-by-status-for-department", exportCtrl.exportComplaintByStatusForDepartment);
dataToExportRouter.post("/export-department-complaint-by-status", exportCtrl.exportDepartmentComplaintByStatus);
dataToExportRouter.post("/export-sub-department-complaint-by-status", exportCtrl.exportSubDepartmentComplaintByStatus);
dataToExportRouter.post("/export-subdepartment-wise-complaint", exportCtrl.exportSubDepartmentWiseComplaint);
dataToExportRouter.post("/export-complaint-by-aging", exportCtrl.exportComplaintByAging);
dataToExportRouter.post("/export-department-complaint-by-rating", exportCtrl.exportDepartmentComplaintByRating);
dataToExportRouter.get("/export-get-escalated-complaint", exportCtrl.exportEscalatedComplaint);
dataToExportRouter.get("/export-all-new-and-reopen-complaint-departmentWise", exportCtrl.exportAllNewAndReopenComplaintDepartmentWise);
dataToExportRouter.get("/export-all-resolved-complaint", exportCtrl.exportAllResolvedComplaint);
dataToExportRouter.get("/export-department-wise-complaint-count", exportCtrl.exportDepartmentWiseComplaintCount);
dataToExportRouter.get("/export-sub-department-wise-complaint-count", exportCtrl.exportSubDepartmentWiseComplaintCount);
dataToExportRouter.post("/export-user-list", exportCtrl.exportUserList);
dataToExportRouter.post("/export-super-user-list", exportCtrl.exportSuperUserList);

const router = Router();
router.use("/user", userRouter);
router.use("/department", departmentRouter);
router.use("/sub-department", subDepartmentRouter);
router.use("/post-department", postRouter);
router.use("/user-department", usersManagementRouter);
router.use("/complaint-management", complaintRouter);
router.use("/public-portal", publicRouter);
router.use("/data-to-export", dataToExportRouter);

export default router;
