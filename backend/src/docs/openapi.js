/**
 * OpenAPI 3.0 spec for the Nagpur Grievance Workflow Prototype API.
 *
 * The endpoint table mirrors src/routes/index.js one-to-one (101 mounted
 * endpoints / 97 unique slugs). Every response keeps the legacy envelope
 * { status: "SUCCESS" | "FAILED", message, ... }.
 */

const TAGS = [
  { name: "user", description: "Registration, login, password management" },
  { name: "department", description: "Department master data" },
  { name: "sub-department", description: "Sub-department master data" },
  { name: "post-department", description: "Post/designation master data" },
  { name: "user-department", description: "Officer, super-user and staff management" },
  { name: "complaint-management", description: "Office complaint workflow, graphs and notifications" },
  { name: "public-portal", description: "Citizen portal: OTP, raise, track, counters" },
  { name: "data-to-export", description: "Excel (xlsx) exports" },
];

/* --------------------------- schema helpers --------------------------- */
const str = { type: "string" };
const num = { type: "number" };
const bool = { type: "boolean" };
const arr = { type: "array", items: { type: "string" } };
const T = { str, num, bool, arr };

const envelope = (extraProps = {}) => ({
  type: "object",
  properties: { status: { type: "string", enum: ["SUCCESS", "FAILED"] }, message: { type: "string" }, ...extraProps },
});

const complaintSchema = {
  type: "object",
  properties: {
    complaintId: str,
    mobileNumber: str,
    personalDetail: {
      type: "object",
      properties: { applicantName: str, email: str, taluka: str, village: str, landmark: str },
    },
    complaintData: {
      type: "object",
      properties: {
        complaintTitle: str,
        complaintType: str,
        departmentName: str,
        departmentId: str,
        subDepartmentName: str,
        subDepartmentId: str,
        areaType: str,
        city: str,
        panchayatSamiti: str,
        gramPanchayat: str,
        complaintDescription: str,
        priority: { type: "string", enum: ["Low", "Medium", "High"] },
      },
    },
    complaintStatus: { type: "string", enum: ["New", "In Progress", "Resolved", "Re-opened", "Closed", "Rejected"] },
    escalated: bool,
    escalatedAt: { type: "string", format: "date-time" },
    assignedTo: str,
    assignedToName: str,
    resolutionNote: str,
    feedback: str,
    rating: num,
    attachment: str,
    logs: { type: "array", items: { type: "object" } },
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
};

const userSchema = {
  type: "object",
  properties: {
    userId: str,
    userName: str,
    email: str,
    mobileNumber: str,
    userType: { type: "string", enum: ["Admin", "User", "Customer Care", "Super User"] },
    departmentId: str,
    subDepartmentId: str,
    postId: str,
    level: num,
    designation: str,
    profileImage: str,
    isActive: bool,
  },
};

const departmentSchema = {
  type: "object",
  properties: {
    departmentName: str,
    departmentCode: str,
    head: str,
    location: str,
    email: str,
    phone: str,
    talukas: arr,
    services: arr,
    description: str,
    isActive: bool,
  },
};

const graphPoint = {
  type: "object",
  properties: { title: str, count: num, percentage: num, color: str },
};

const listResponse = envelope({
  complaints: { type: "array", items: complaintSchema },
  totalPages: num,
});

/* ------------------------- path builder helpers ------------------------- */
const paths = {};
const jsonBody = (fields, required = []) => ({
  required: required.length > 0,
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, T[v] || v])),
        ...(required.length ? { required } : {}),
      },
    },
  },
});

const OK = (description, schema = envelope()) => ({
  description,
  content: { "application/json": { schema } },
});

function add(tag, method, fullPath, summary, { body, auth = false, query, res, produces } = {}) {
  const op = {
    tags: [tag],
    summary,
    responses: {
      200: res || OK("Legacy envelope with result payload"),
      400: OK("Validation failure (status: FAILED)"),
      ...(auth ? { 401: OK("Authentication required") } : {}),
    },
  };
  if (body) op.requestBody = jsonBody(body.fields, body.required || []);
  if (query) {
    op.parameters = query.map((q) => ({ name: q, in: "query", schema: str, required: false }));
  }
  if (produces) op.responses["200"].content = produces;
  if (auth) op.security = [{ bearerAuth: [] }, { cookieAuth: [] }];
  paths[fullPath] = { ...(paths[fullPath] || {}), [method]: op };
}

const body = (fields, required) => ({ fields, required });

/* ============================== /user ============================== */
add("user", "post", "/user/registration", "Register a new user (first-run admin bootstrap)", {
  body: body({ userName: "str", userId: "str", password: "str", email: "str", mobileNumber: "str", userType: "str", departmentId: "str", subDepartmentId: "str", postId: "str", level: "num" }, ["userName", "userId", "password"]),
});
add("user", "post", "/user/login", "Login with userId + password; returns jwtToken and userDetails", {
  body: body({ userId: "str", password: "str" }, ["userId", "password"]),
  res: OK("JWT token and user details", envelope({ jwtToken: str, userDetails: userSchema })),
});
add("user", "post", "/user/reset-password", "Change password with old password", {
  body: body({ userId: "str", oldPassword: "str", newPassword: "str" }, ["userId", "oldPassword", "newPassword"]),
});
add("user", "post", "/user/forget-password", "Reset password using mobile OTP", {
  body: body({ mobileNumber: "str", otp: "str", newPassword: "str" }, ["mobileNumber", "otp", "newPassword"]),
});

/* ============================ /department ============================ */
add("department", "post", "/department/create-department", "Create a department", {
  body: body({ departmentName: "str", departmentCode: "str", head: "str", location: "str", email: "str", phone: "str", talukas: "arr", services: "arr", description: "str" }, ["departmentName"]),
  res: OK("Created department", envelope({ result: departmentSchema })),
});
add("department", "post", "/department/get-department-by-id", "Fetch one department by _id or departmentId", {
  body: body({ _id: "str", departmentId: "str" }),
});
add("department", "get", "/department/get-all-department", "List all departments", {
  res: OK("Department list", envelope({ result: { type: "array", items: departmentSchema }, department: { type: "array", items: departmentSchema } })),
});
add("department", "get", "/department/get-user-access-wise-departments", "Departments visible to the calling user", { auth: true });
add("department", "post", "/department/update-department", "Update a department", {
  body: body({ _id: "str", departmentId: "str", departmentName: "str", head: "str", location: "str", isActive: "bool" }),
});

/* ========================== /sub-department ========================== */
add("sub-department", "post", "/sub-department/create-sub-department", "Create a sub-department", {
  body: body({ subDepartmentName: "str", departmentId: "str", location: "str", head: "str", email: "str", phone: "str" }, ["subDepartmentName", "departmentId"]),
});
add("sub-department", "get", "/sub-department/get-all-subdepartment", "List all sub-departments");
add("sub-department", "post", "/sub-department/get-sub-department-by-id", "Fetch one sub-department", {
  body: body({ _id: "str", subDepartmentId: "str" }),
});
add("sub-department", "post", "/sub-department/get-department-wise-subdepartment", "Sub-departments of a department", {
  body: body({ departmentId: "str" }, ["departmentId"]),
});
add("sub-department", "post", "/sub-department/search-subDepartment", "Search sub-departments", {
  body: body({ searchString: "str" }),
});
add("sub-department", "post", "/sub-department/update-sub-department", "Update a sub-department", {
  body: body({ _id: "str", subDepartmentId: "str", subDepartmentName: "str", head: "str", isActive: "bool" }),
});

/* ========================== /post-department ========================== */
add("post-department", "post", "/post-department/create-post", "Create a post", {
  body: body({ postName: "str", departmentId: "str", subDepartmentId: "str", level: "num" }, ["postName", "departmentId", "subDepartmentId"]),
});
add("post-department", "post", "/post-department/get-post-by-id", "Fetch one post", {
  body: body({ _id: "str", postId: "str" }),
});
add("post-department", "get", "/post-department/get-all-post", "List all posts");
add("post-department", "post", "/post-department/get-subdepartment-wise-post", "Posts of a sub-department", {
  body: body({ subDepartmentId: "str" }, ["subDepartmentId"]),
});
add("post-department", "post", "/post-department/search-post", "Search posts", {
  body: body({ searchString: "str" }),
});
add("post-department", "post", "/post-department/update-post", "Update a post", {
  body: body({ _id: "str", postId: "str", postName: "str", level: "num", isActive: "bool" }),
});

/* ========================== /user-department ========================== */
add("user-department", "post", "/user-department/create-user", "Create a department user", {
  body: body({ userName: "str", userId: "str", password: "str", email: "str", mobileNumber: "str", departmentId: "str", subDepartmentId: "str", postId: "str", level: "num", designation: "str" }, ["userName", "userId", "password"]),
  res: OK("Created user", envelope({ result: userSchema })),
});
add("user-department", "post", "/user-department/create-super-user", "Create a super user", {
  body: body({ userName: "str", userId: "str", password: "str", email: "str", departmentId: "str", designation: "str" }, ["userName", "userId", "password"]),
});
add("user-department", "get", "/user-department/get-super-users", "Paginated super-user list");
add("user-department", "post", "/user-department/search-super-user", "Search super users", { body: body({ searchString: "str" }) });
add("user-department", "post", "/user-department/update-super-user", "Update a super user", { body: body({ _id: "str", userId: "str", userName: "str", email: "str", designation: "str", isActive: "bool" }) });
add("user-department", "get", "/user-department/get-user-list", "Paginated user list");
add("user-department", "post", "/user-department/get-user-by-id", "Fetch one user", { body: body({ _id: "str", userId: "str" }) });
add("user-department", "post", "/user-department/get-user-by-department-and-subDepartment", "Users of a department / sub-department", { body: body({ departmentId: "str", subDepartmentId: "str" }) });
add("user-department", "post", "/user-department/search-user", "Search users", { body: body({ searchString: "str", userType: "str" }) });
add("user-department", "post", "/user-department/update-user", "Update a user", { body: body({ _id: "str", userId: "str", userName: "str", email: "str", departmentId: "str", isActive: "bool" }) });
add("user-department", "post", "/user-department/edit-user-profile", "Edit own profile", { body: body({ userId: "str", userName: "str", email: "str", mobileNumber: "str", designation: "str" }) });
add("user-department", "post", "/user-department/edit-profile-image", "Upload a profile image (multipart/form-data, field: any file field)", {
  auth: true,
  res: OK("Updated user with imageUrl", envelope({ result: userSchema, imageUrl: str })),
});
add("user-department", "get", "/user-department/get-image", "Serve the caller's profile image file", { auth: true });
add("user-department", "get", "/user-department/get-user-profile-image", "Fetch profile image metadata", { auth: true });

/* ======================= /complaint-management ======================= */
const listOps = [
  ["get-status-wise-complaint", "Complaints filtered by status (paged)"],
  ["search-status-wise-complaint", "Search within status-wise complaints"],
  ["get-complaint-by-status-for-department", "Department complaints filtered by status"],
  ["search-complaint-by-status-for-department", "Search department complaints by status"],
  ["get-department-complaint-by-status", "Department complaint list by status"],
  ["search-department-complaint-by-status", "Search department complaints by status"],
  ["get-sub-department-complaint-by-status", "Sub-department complaints by status"],
  ["search-sub-department-complaint-by-status", "Search sub-department complaints by status"],
  ["search-all-new-and-reopen-complaint-departmentWise", "Search New + Re-opened complaints (department-wise)"],
  ["search-resolved-complaint", "Search resolved/closed complaints"],
  ["get-complaint-by-aging", "Open complaints bucketed by aging"],
  ["search-complaint-by-aging", "Search aging complaints"],
  ["get-escalated-complaint", "Escalated complaints (paged)"],
  ["get-escalated-complaint-by-search", "Search escalated complaints"],
  ["get-department-complaint-by-rating", "Complaints filtered by satisfaction rating"],
  ["search-department-complaint-by-rating", "Search complaints by rating"],
];
const listBody = body({ complaintStatus: "str", departmentId: "str", subDepartmentId: "str", startDate: "str", endDate: "str", searchString: "str", page: "num", limit: "num", priority: "str", rating: "num" });
add("complaint-management", "post", "/complaint-management/raise-complaint", "Raise a complaint (office-side; optional file upload)", {
  body: body({ personalDetail: { type: "object" }, mobileNumber: "str", complaintData: { type: "object" } }, ["mobileNumber", "complaintData"]),
  res: OK("Complaint id and record", envelope({ complaintId: str, complaint: complaintSchema })),
});
add("complaint-management", "post", "/complaint-management/get-complaint-by-id", "Fetch complaint with reversed logs", {
  body: body({ complaintId: "str", _id: "str" }, ["complaintId"]),
  res: OK("Complaint record", envelope({ complaint: complaintSchema })),
});
for (const [slug, summary] of listOps) {
  add("complaint-management", "post", `/complaint-management/${slug}`, summary, { body: listBody, res: OK("Paged complaint list", listResponse) });
}
add("complaint-management", "get", "/complaint-management/get-all-new-and-reopen-complaint-departmentWise", "All New + Re-opened complaints (department-wise, paged)", { res: OK("Paged complaint list", listResponse) });
add("complaint-management", "get", "/complaint-management/get-all-resolved-complaint", "All resolved/closed complaints (paged)", { res: OK("Paged complaint list", listResponse) });
add("complaint-management", "get", "/complaint-management/get-escalated-complaint-graph", "Escalation trend (per day)");
add("complaint-management", "get", "/complaint-management/get-monthly-complaint-graph", "Registered vs resolved complaints per month (last 6 months)");
const actionOps = [
  ["assign-complaint", "Assign complaint to an officer (status → In Progress)", { complaintId: "str", assignedTo: "str", assignedToName: "str", note: "str" }, ["complaintId"]],
  ["resolve-complaint", "Mark complaint Resolved", { complaintId: "str", note: "str", resolutionNote: "str" }, ["complaintId"]],
  ["re-open-complaint", "Re-open a complaint", { complaintId: "str", note: "str" }, ["complaintId"]],
  ["reject-complaint", "Reject a complaint", { complaintId: "str", note: "str" }, ["complaintId"]],
  ["close-complaint", "Close complaint with optional rating and feedback", { complaintId: "str", note: "str", rating: "num", feedback: "str" }, ["complaintId"]],
];
for (const [slug, summary, fields, req] of actionOps) {
  add("complaint-management", "post", `/complaint-management/${slug}`, summary, {
    body: body(fields, req),
    res: OK("Updated complaint", envelope({ complaint: complaintSchema })),
  });
}
const graphOps = [
  ["get-department-pie-chart-details", "Status distribution pie chart data"],
  ["get-status-wise-graph", "Complaint counts per status"],
  ["get-department-wise-graph-data", "Complaint counts per department"],
  ["get-sub-department-wise-graph-data", "Complaint counts per sub-department"],
  ["get-aging-graph-data", "Open complaints per aging bucket"],
  ["get-taluka-wise-graph-data", "Complaints per taluka"],
  ["get-user-satisfaction-data", "Rating distribution"],
];
for (const [slug, summary] of graphOps) {
  add("complaint-management", "post", `/complaint-management/${slug}`, summary, {
    body: body({ departmentId: "str", startDate: "str", endDate: "str" }),
    res: OK("Graph points", envelope({ graphData: { type: "array", items: graphPoint }, result: { type: "array", items: graphPoint } })),
  });
}
add("complaint-management", "get", "/complaint-management/get-notification", "Latest notifications", {
  res: OK("Notification list", envelope({ notification: { type: "array", items: { type: "object" } } })),
});
add("complaint-management", "get", "/complaint-management/get-notification-counts", "Unread notification count", {
  res: OK("Counts", envelope({ count: num, notificationCount: num })),
});
add("complaint-management", "post", "/complaint-management/mark-notification-as-seen", "Mark one or all notifications read", {
  body: body({ notificationId: "str" }),
});
add("complaint-management", "post", "/complaint-management/delete-notification", "Delete a notification", {
  body: body({ notificationId: "str" }, ["notificationId"]),
});

/* =========================== /public-portal =========================== */
add("public-portal", "post", "/public-portal/website-visitor", "Increment the website visitor counter");
add("public-portal", "get", "/public-portal/get-count", "Dashboard counts (Total / In Process / Resolved / ReOpened + visitors)", {
  res: OK("Counts", envelope({ countsArray: { type: "array", items: { type: "object", properties: { title: str, count: num, percentage: num, color: str } } }, websiteVisitor: num })),
});
add("public-portal", "get", "/public-portal/get-department-list-with-subdepartment", "Departments with their sub-departments");
add("public-portal", "get", "/public-portal/get-all-department", "All departments (citizen view)");
const otpRes = OK("OTP dispatch result");
add("public-portal", "post", "/public-portal/mobile-verification", "Send OTP for complaint raise (max 5/day per mobile)", { body: body({ mobileNumber: "str" }, ["mobileNumber"]), res: otpRes });
add("public-portal", "post", "/public-portal/otp-verify", "Verify raise-complaint OTP", { body: body({ mobileNumber: "str", otp: "str" }, ["mobileNumber", "otp"]) });
add("public-portal", "post", "/public-portal/resend-otp", "Resend raise-complaint OTP", { body: body({ mobileNumber: "str" }, ["mobileNumber"]) });
add("public-portal", "post", "/public-portal/send-otp-for-track-complaint", "Send OTP for tracking", { body: body({ mobileNumber: "str" }, ["mobileNumber"]) });
add("public-portal", "post", "/public-portal/resend-otp-for-track-complaint", "Resend tracking OTP", { body: body({ mobileNumber: "str" }, ["mobileNumber"]) });
add("public-portal", "post", "/public-portal/send-otp-for-forget-password", "Send OTP for password reset", { body: body({ mobileNumber: "str" }, ["mobileNumber"]) });
add("public-portal", "post", "/public-portal/resend-otp-for-forget-password", "Resend password-reset OTP", { body: body({ mobileNumber: "str" }, ["mobileNumber"]) });
add("public-portal", "post", "/public-portal/raise-complaint", "Raise a complaint from the citizen portal (optional file upload)", {
  body: body({ personalDetail: { type: "object" }, mobileNumber: "str", complaintData: { type: "object" } }, ["mobileNumber", "complaintData"]),
  res: OK("Complaint id and record", envelope({ complaintId: str, complaint: complaintSchema })),
});
add("public-portal", "post", "/public-portal/track-complaint", "Track by complaintId and/or mobileNumber", {
  body: body({ complaintId: "str", mobileNumber: "str" }),
  res: OK("Complaint record", envelope({ complaint: complaintSchema })),
});
add("public-portal", "post", "/public-portal/get-complaint-by-id", "Fetch complaint details", {
  body: body({ complaintId: "str" }, ["complaintId"]),
  res: OK("Complaint record", envelope({ complaint: complaintSchema })),
});
add("public-portal", "get", "/public-portal/get-file", "Serve an uploaded complaint attachment", {
  query: ["fileName"],
  produces: { "application/octet-stream": { schema: { type: "string", format: "binary" } } },
});
add("public-portal", "post", "/public-portal/get-department-wise-subdepartment", "Sub-departments for the complaint form", {
  body: body({ departmentId: "str" }, ["departmentId"]),
});

/* =========================== /data-to-export =========================== */
const exportBody = body({ complaintStatus: "str", departmentId: "str", subDepartmentId: "str", startDate: "str", endDate: "str", searchString: "str", priority: "str", rating: "num" });
const xlsx = { "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": { schema: { type: "string", format: "binary" } } };
const exportsPost = [
  ["export-status-wise-complaint", "Export status-wise complaints as xlsx"],
  ["export-complaint-by-status-for-department", "Export department complaints by status"],
  ["export-department-complaint-by-status", "Export department complaints by status"],
  ["export-sub-department-complaint-by-status", "Export sub-department complaints by status"],
  ["export-subdepartment-wise-complaint", "Export sub-department-wise complaints"],
  ["export-complaint-by-aging", "Export open complaints with aging"],
  ["export-department-complaint-by-rating", "Export complaints by rating"],
  ["export-user-list", "Export user list"],
  ["export-super-user-list", "Export super-user list"],
];
for (const [slug, summary] of exportsPost) {
  add("data-to-export", "post", `/data-to-export/${slug}`, summary, {
    body: exportBody,
    produces: xlsx,
  });
}
const exportsGet = [
  ["export-get-escalated-complaint", "Export escalated complaints"],
  ["export-all-new-and-reopen-complaint-departmentWise", "Export New + Re-opened complaints"],
  ["export-all-resolved-complaint", "Export resolved complaints"],
  ["export-department-wise-complaint-count", "Export department-wise complaint counts"],
  ["export-sub-department-wise-complaint-count", "Export sub-department-wise complaint counts"],
];
for (const [slug, summary] of exportsGet) {
  add("data-to-export", "get", `/data-to-export/${slug}`, summary, { produces: xlsx });
}

/* =============================== spec =============================== */
export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Nagpur Grievance Prototype API",
    version: "2.0.0",
    description: [
      "Nagpur District grievance-redressal prototype API (Express + Mongoose). Sample records and responses are for demonstration only; this is not an official government service.",
      "",
      "**Response envelope** (legacy compatible): every JSON response is `{ status: \"SUCCESS\" | \"FAILED\", message, ... }`.",
      "Business failures are answered with **HTTP 200 + status: FAILED** (legacy quirk preserved for frontend compatibility).",
      "",
      "**Auth**: `POST /user/login` returns `jwtToken`; send it as `Authorization: Bearer <token>` or the `ngpPrototypeToken` cookie.",
      "",
      "**File uploads**: `raise-complaint` and the five complaint actions (`assign/resolve/re-open/reject/close-complaint`) accept multipart/form-data with up to **2 files** (PDF, images, DOC/DOCX, max 5 MB each) in any file field. JSON bodies remain supported when no file is attached. Uploaded files are served via `GET /public-portal/get-file?fileName=...`.",
      "",
      "**Illustrative timing only**: this API defines no official SLA or resolution guarantee. Any displayed 30-day timeline or development escalation job is a mechanics example over synthetic data; no government office or real officer is notified by this prototype.",
    ].join("\n"),
  },
  servers: [
    { url: "http://localhost:3013", description: "Local development" },
    { url: "/", description: "Same origin (via dev proxy)" },
  ],
  tags: TAGS,
  paths,
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      cookieAuth: { type: "apiKey", in: "cookie", name: "ngpPrototypeToken" },
    },
    schemas: {
      ApiResponse: envelope(),
      Complaint: complaintSchema,
      User: userSchema,
      Department: departmentSchema,
      GraphPoint: graphPoint,
    },
  },
};
