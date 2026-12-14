/**
 * officeApi: every authenticated endpoint of the grievance backend
 * (`/user/*`, `/department/*`, `/sub-department/*`, `/post-department/*`,
 * `/user-department/*`, `/complaint-management/*`, `/data-to-export/*`).
 *
 * Paths match the legacy backend 1:1. All calls go through httpClient:
 * JWT is attached automatically (cookie `vandeMataramToken` contract kept),
 * session expiry is handled centrally, errors are uniform.
 */
import { http } from "./httpClient";
import { toFormData } from "./adapters";

const post = (path, body) => http.post(path, body ?? {});
const get = (path, options) => http.get(path, options);
/** multipart when the action carries files (max 2), plain JSON otherwise */
const postOrForm = (path, body, files) =>
  files?.length ? http.postForm(path, toFormData(body, files)) : post(path, body);

export const officeApi = {
  /* ============================= auth ============================= */
  auth: {
    login: (userData) => post("/user/login", userData), // { userId, password }
    resetPassword: (userData) => post("/user/reset-password", userData),
    forgetPassword: (userData) => post("/user/forget-password", userData),
  },

  /* ========================== department ========================== */
  department: {
    getAll: () => get("/department/get-all-department"),
    getById: (departmentId) => post("/department/get-department-by-id", { departmentId }),
    create: (data) => post("/department/create-department", data),
    update: (data) => post("/department/update-department", data),
    /** Departments the signed-in super user is allowed to access. */
    getUserAccessWise: () => get("/department/get-user-access-wise-departments"),
  },

  /* ======================= sub department ========================= */
  subDepartment: {
    getAll: () => get("/sub-department/get-all-subdepartment"),
    getById: (subDepartmentId) => post("/sub-department/get-sub-department-by-id", { subDepartmentId }),
    create: (data) => post("/sub-department/create-sub-department", data),
    update: (data) => post("/sub-department/update-sub-department", data),
    getByDepartment: (departmentId) => post("/sub-department/get-department-wise-subdepartment", { departmentId }),
    search: (searchText) => post("/sub-department/search-subDepartment", { searchText }),
  },

  /* ============================= post ============================= */
  post: {
    getAll: () => get("/post-department/get-all-post"),
    getById: (postId) => post("/post-department/get-post-by-id", { postId }),
    create: (data) => post("/post-department/create-post", data),
    update: (data) => post("/post-department/update-post", data),
    search: (searchText) => post("/post-department/search-post", { searchText }),
    getBySubDepartment: (subDepartmentId) =>
      post("/post-department/get-subdepartment-wise-post", { subDepartmentId }),
  },

  /* ============================= user ============================= */
  user: {
    getList: () => get("/user-department/get-user-list"),
    getById: (userId) => post("/user-department/get-user-by-id", { userId }),
    create: (data) => post("/user-department/create-user", data),
    update: (data) => post("/user-department/update-user", data),
    search: (searchText) => post("/user-department/search-user", { searchText }),
    getByDepartmentAndSubDepartment: (payload) =>
      post("/user-department/get-user-by-department-and-subDepartment", payload),
    editProfile: (data) => post("/user-department/edit-user-profile", data),
    editProfileImage: (formData) => http.postForm("/user-department/edit-profile-image", formData),
    getProfileImage: () => get("/user-department/get-user-profile-image", { raw: true }),
    getImage: () => get("/user-department/get-image", { raw: true }),
  },

  /* ========================== super user ========================== */
  superUser: {
    getList: () => get("/user-department/get-super-users"),
    create: (data) => post("/user-department/create-super-user", data),
    update: (data) => post("/user-department/update-super-user", data),
    search: (searchText) => post("/user-department/search-super-user", { searchText }),
  },

  /* ========================== complaints ========================== */
  complaint: {
    raise: (data, files) => postOrForm("/complaint-management/raise-complaint", data, files),
    getById: (complaintId) => post("/complaint-management/get-complaint-by-id", { complaintId }),
    assign: (data, files) => postOrForm("/complaint-management/assign-complaint", data, files),
    resolve: (data, files) => postOrForm("/complaint-management/resolve-complaint", data, files),
    reject: (data, files) => postOrForm("/complaint-management/reject-complaint", data, files),
    reOpen: (data, files) => postOrForm("/complaint-management/re-open-complaint", data, files),
    close: (data, files) => postOrForm("/complaint-management/close-complaint", data, files),
  },

  /* ==================== complaint lookups ========================= */
  lookup: {
    statusWise: (payload) => post("/complaint-management/get-status-wise-complaint", payload),
    searchStatusWise: (payload) => post("/complaint-management/search-status-wise-complaint", payload),
    departmentByStatus: (payload) => post("/complaint-management/get-department-complaint-by-status", payload),
    searchDepartmentByStatus: (payload) => post("/complaint-management/search-department-complaint-by-status", payload),
    subDepartmentByStatus: (payload) => post("/complaint-management/get-sub-department-complaint-by-status", payload),
    searchSubDepartmentByStatus: (payload) => post("/complaint-management/search-sub-department-complaint-by-status", payload),
    newAndReopenDepartmentWise: (payload) =>
      post("/complaint-management/get-all-new-and-reopen-complaint-departmentWise", payload),
    searchNewAndReopenDepartmentWise: (payload) =>
      post("/complaint-management/search-all-new-and-reopen-complaint-departmentWise", payload),
    resolved: (payload) => post("/complaint-management/get-all-resolved-complaint", payload),
    searchResolved: (payload) => post("/complaint-management/search-resolved-complaint", payload),
    byAging: (payload) => post("/complaint-management/get-complaint-by-aging", payload),
    searchByAging: (payload) => post("/complaint-management/search-complaint-by-aging", payload),
    byRating: (payload) => post("/complaint-management/get-department-complaint-by-rating", payload),
    searchByRating: (payload) => post("/complaint-management/search-department-complaint-by-rating", payload),
  },

  /* ======================== escalated ============================= */
  escalated: {
    getList: (payload) => post("/complaint-management/get-escalated-complaint", payload),
    search: (payload) => post("/complaint-management/get-escalated-complaint-by-search", payload),
    graph: () => get("/complaint-management/get-escalated-complaint-graph"),
  },

  /* ===================== graphs & reports ========================= */
  report: {
    agingGraph: (payload) => post("/complaint-management/get-aging-graph-data", payload),
    departmentWiseGraph: (payload) => post("/complaint-management/get-department-wise-graph-data", payload),
    subDepartmentWiseGraph: (payload) => post("/complaint-management/get-sub-department-wise-graph-data", payload),
    statusWiseGraph: (payload) => post("/complaint-management/get-status-wise-graph", payload),
    departmentPieChart: (payload) => post("/complaint-management/get-department-pie-chart-details", payload),
    userSatisfaction: (payload) => post("/complaint-management/get-user-satisfaction-data", payload),
    monthlyGraph: () => get("/complaint-management/get-monthly-complaint-graph"),
    talukaWiseGraph: (payload) => post("/complaint-management/get-taluka-wise-graph-data", payload || {}),
  },

  /* ======================= notifications ========================== */
  notification: {
    getAll: () => get("/complaint-management/get-notification"),
    getCounts: () => get("/complaint-management/get-notification-counts"),
    markAsSeen: (payload) => post("/complaint-management/mark-notification-as-seen", payload),
    delete: (payload) => post("/complaint-management/delete-notification", payload),
  },

  /* ========================== exports ============================= */
  export: {
    statusWiseComplaint: (payload) => post("/data-to-export/export-status-wise-complaint", payload),
    complaintByStatusForDepartment: (payload) =>
      post("/data-to-export/export-complaint-by-status-for-department", payload),
    subDepartmentComplaintByStatus: (payload) =>
      post("/data-to-export/export-sub-department-complaint-by-status", payload),
    complaintByAging: (payload) => post("/data-to-export/export-complaint-by-aging", payload),
    departmentComplaintByRating: (payload) =>
      post("/data-to-export/export-department-complaint-by-rating", payload),
    departmentWiseComplaintCount: () => get("/data-to-export/export-department-wise-complaint-count"),
    subDepartmentWiseComplaintCount: () => get("/data-to-export/export-sub-department-wise-complaint-count"),
    subdepartmentWiseComplaint: (payload) => post("/data-to-export/export-subdepartment-wise-complaint", payload),
    escalatedComplaint: () => get("/data-to-export/export-get-escalated-complaint"),
    userList: (payload) => post("/data-to-export/export-user-list", payload),
    superUserList: (payload) => post("/data-to-export/export-super-user-list", payload),
  },
};
