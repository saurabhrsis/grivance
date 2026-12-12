/**
 * publicApi: every `/public-portal/*` endpoint of the grievance backend.
 * Paths match the legacy backend 1:1 (Vande-Matram Node API) so the existing
 * server works unchanged; calling code benefits from the new httpClient.
 */
import { http, withFallback, mockResponse } from "./httpClient";
import { counts as mockCounts, list as mockList, find as mockFind, createDemoComplaint } from "../data/store";
import { departments as mockDepartments } from "../data/mock";
import { toViewComplaint } from "./adapters";

export const publicApi = {
  /* ------------ site stats ------------ */
  webSiteVisitors: () =>
    withFallback(
      () => http.post("/public-portal/website-visitor", {}, { auth: false }),
      () => mockResponse({ websiteVisitor: 248731 })
    ),

  fetchCounts: () =>
    withFallback(
      () => http.get("/public-portal/get-count", { auth: false }),
      () => mockResponse({ ...mockCounts(), countsArray: [] })
    ),

  /* ------------ departments ------------ */
  fetchDepartment: () =>
    withFallback(
      () => http.get("/public-portal/get-department-list-with-subdepartment", { auth: false }),
      () => mockResponse({ departmentList: mockDepartments })
    ),

  getAllDepartment: () =>
    withFallback(
      () => http.get("/public-portal/get-all-department", { auth: false }),
      () => mockResponse({ departmentList: mockDepartments })
    ),

  getDepartmentWiseSubDepartment: (departmentId) =>
    http.post("/public-portal/get-department-wise-subdepartment", { departmentId }, { auth: false }),

  /* ------------ OTP flows ------------ */
  sendOTP: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/mobile-verification", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP sent (demo)" })
    ),

  resendOTP: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/resend-otp", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP resent (demo)" })
    ),

  verifyOTP: (mobileNumber, otp) =>
    withFallback(
      () => http.post("/public-portal/otp-verify", { mobileNumber, otp }, { auth: false }),
      () => mockResponse({ message: "OTP verified (demo)" })
    ),

  sendOTPToTrackComplaint: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/send-otp-for-track-complaint", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP sent (demo)" })
    ),

  resendOTPToTrackComplaint: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/resend-otp-for-track-complaint", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP resent (demo)" })
    ),

  sendOTPToForgetPassword: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/send-otp-for-forget-password", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP sent (demo)" })
    ),

  resendOTPToForgetPassword: (mobileNumber) =>
    withFallback(
      () => http.post("/public-portal/resend-otp-for-forget-password", { mobileNumber }, { auth: false }),
      () => mockResponse({ message: "OTP resent (demo)" })
    ),

  /* ------------ complaints ------------ */
  raiseComplaint: (isFileAttached, payload) =>
    withFallback(
      () =>
        isFileAttached
          ? http.postForm(`/public-portal/raise-complaint?isFileAttached=true`, payload, { auth: false })
          : http.post(`/public-portal/raise-complaint?isFileAttached=false`, payload, { auth: false }),
      () => {
        // demo: persist into the local store so tracking & dashboards see it.
        // Accepts the legacy payload shape: { personalDetail, mobileNumber, complaintData }
        const f = payload || {};
        const cd = f.complaintData || f;
        const pd = f.personalDetail || {};
        const id = createDemoComplaint({
          title: cd.complaintTitle || String(cd.complaintDescription || "New complaint").slice(0, 70),
          category: cd.complaintType || "Other",
          department: cd.departmentName || "Revenue & Disaster Management",
          subDepartment: cd.subDepartmentName || "",
          taluka: cd.panchayatSamiti || pd.taluka || "Ratnagiri",
          village: cd.city || cd.gramPanchayat || pd.village || "",
          applicant: pd.applicantName || pd.name || "Citizen",
          mobile: f.mobileNumber || pd.mobileNumber || "",
          priority: cd.priority || "Medium",
          description: cd.complaintDescription || "",
        });
        return mockResponse({ complaintId: id, message: "Complaint registered (demo)" });
      }
    ),

  fetchAllComplaints: (mobileNumber) =>
    withFallback(
      () =>
        http
          .post("/public-portal/track-complaint", { mobileNumber }, { auth: false })
          .then((res) => ({
            ...res,
            data: {
              ...res.data,
              complaintList: [toViewComplaint(res.data?.complaint)].filter(Boolean),
            },
          })),
      () => mockResponse({ complaintList: mockList("complaints") })
    ),

  getComplaintById: (complaintId) =>
    withFallback(
      () =>
        http
          .post("/public-portal/get-complaint-by-id", { complaintId }, { auth: false })
          .then((res) => ({
            ...res,
            data: {
              ...res.data,
              // normalise backend {complaint} -> UI view model {complaintDetails}
              complaintDetails: toViewComplaint(res.data?.complaint),
            },
          })),
      () => {
        const found = mockFind("complaints", complaintId);
        return found
          ? mockResponse({ complaintDetails: found })
          : mockResponse({ status: "NOT_FOUND", complaintDetails: null });
      }
    ),

  previewComplaintAttachment: (fileName) =>
    http.get("/public-portal/get-file", { query: { fileName }, raw: true, auth: false }),
};
