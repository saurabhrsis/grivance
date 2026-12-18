/**
 * Synthetic Nagpur District sample data shared by the Mongo seed script and
 * in-memory API fallback. No record represents a real citizen, officer,
 * government workload, or service outcome.
 */
export const NAGPUR_TALUKAS = [
  "Nagpur Urban", "Nagpur Rural", "Hingna", "Kamptee", "Katol", "Narkhed", "Saoner",
  "Kalmeshwar", "Ramtek", "Parseoni", "Mouda", "Umred", "Bhiwapur", "Kuhi",
];

export const DEPARTMENT_DEFS = [
  { departmentName: "Public Works (PWD)", departmentCode: "PWD", head: "Sample Executive Engineer", services: ["Road repair", "Bridge damage", "Street lighting"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Water Supply & Sanitation", departmentCode: "WSS", head: "Sample Executive Engineer", services: ["Pipeline leakage", "Water quality", "New connection"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Public Health", departmentCode: "PHD", head: "Sample District Health Officer", services: ["Health-centre services", "Medicine supply"], talukas: NAGPUR_TALUKAS },
  { departmentName: "School Education", departmentCode: "SED", head: "Sample Education Officer", services: ["School facilities", "Education services"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Electricity (MSEDCL)", departmentCode: "MSEDCL", head: "Sample Superintending Engineer", services: ["Power outage", "Transformer fault", "Billing query"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Revenue & Disaster Management", departmentCode: "REV", head: "Sample Revenue Officer", services: ["Land-record query", "Revenue services", "Disaster response"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Agriculture", departmentCode: "AGR", head: "Sample Agriculture Officer", services: ["Crop-support query", "Subsidy enquiry", "Soil testing"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Transport (MSRTC)", departmentCode: "TRN", head: "Sample Divisional Controller", services: ["Bus-service query", "Route information"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Rural Development", departmentCode: "RD", head: "Sample ZP Officer", services: ["Village sanitation", "Rural infrastructure"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Women & Child Development", departmentCode: "WCD", head: "Sample Program Officer", services: ["Anganwadi facilities", "Child welfare"], talukas: NAGPUR_TALUKAS },
];

// Known development-only credentials. Never use these accounts in production.
export const USER_DEFS = [
  { userId: "admin", userName: "Sample Administrator", password: "admin123", userType: "Admin", email: "admin@example.invalid", designation: "Sample District Administrator" },
  { userId: "officer", userName: "Sample Department Officer", password: "officer123", userType: "User", email: "officer@example.invalid", designation: "Sample Engineer", level: 1 },
  { userId: "care", userName: "Sample Customer Care", password: "care123", userType: "Customer Care", email: "care@example.invalid", designation: "Sample Helpdesk" },
  { userId: "super", userName: "Sample Reviewer", password: "super123", userType: "Super User", email: "reviewer@example.invalid", designation: "Sample District Reviewer", level: 2 },
];

const SAMPLE_CASES = [
  { title: "SAMPLE · Drinking-water pipeline leak", type: "Water Supply", dept: "Water Supply & Sanitation", detail: "SAMPLE RECORD: Example report of a pipeline leak near a public road. This is invented sample content, not a real complaint.", priority: "High", taluka: "Hingna", village: "Hingna", areaType: "rural", status: "New" },
  { title: "SAMPLE · Street lighting query", type: "Street Lighting", dept: "Electricity (MSEDCL)", detail: "SAMPLE RECORD: Example report of streetlights not working near a market road. No real site inspection has taken place.", priority: "Medium", taluka: "Kamptee", village: "Kamptee", areaType: "urban", status: "New" },
  { title: "SAMPLE · Road repair request", type: "Roads & Potholes", dept: "Public Works (PWD)", detail: "SAMPLE RECORD: Synthetic road-maintenance issue for testing sample assignment and escalation displays.", priority: "High", taluka: "Umred", village: "Umred", areaType: "rural", status: "In Progress" },
  { title: "SAMPLE · Drainage blockage query", type: "Sanitation & Drainage", dept: "Rural Development", detail: "SAMPLE RECORD: Example drainage query used to show status tracking. It is not a verified civic incident.", priority: "Medium", taluka: "Nagpur Urban", village: "Nagpur", areaType: "urban", status: "In Progress" },
  { title: "SAMPLE · Road-repair follow-up", type: "Roads & Potholes", dept: "Public Works (PWD)", detail: "SAMPLE RECORD: Synthetic resolved example. The text does not describe a real inspection or repair.", priority: "Medium", taluka: "Ramtek", village: "Ramtek", areaType: "rural", status: "Resolved" },
  { title: "SAMPLE · Water-supply schedule query", type: "Water Supply", dept: "Water Supply & Sanitation", detail: "SAMPLE RECORD: Example of a citizen reopening a sample complaint after an unsatisfactory response.", priority: "High", taluka: "Katol", village: "Katol", areaType: "rural", status: "Re-opened" },
  { title: "SAMPLE · Health-centre medicine query", type: "Health Services", dept: "Public Health", detail: "SAMPLE RECORD: Fictional medicine-availability query for testing the high-priority status view.", priority: "High", taluka: "Saoner", village: "Saoner", areaType: "rural", status: "In Progress" },
  { title: "SAMPLE · Revenue-record follow-up", type: "Revenue / 7-12 Extract", dept: "Revenue & Disaster Management", detail: "SAMPLE RECORD: Synthetic closed-status example; no real land record or applicant is represented.", priority: "Low", taluka: "Mouda", village: "Mouda", areaType: "rural", status: "Closed" },
  { title: "SAMPLE · Agriculture-support query", type: "Agriculture Support", dept: "Agriculture", detail: "SAMPLE RECORD: Example duplicate-check outcome; not an actual rejection or benefits decision.", priority: "Low", taluka: "Narkhed", village: "Narkhed", areaType: "rural", status: "Rejected" },
  { title: "SAMPLE · Public transport query", type: "Public Transport", dept: "Transport (MSRTC)", detail: "SAMPLE RECORD: Invented transport-service query used to show a resolution timeline.", priority: "Low", taluka: "Nagpur Rural", village: "Nagpur Rural", areaType: "rural", status: "Resolved" },
];

const daysAgo = (days) => new Date(Date.now() - days * 86400000);
const fmtDate = (date) => date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export function buildComplaints() {
  return SAMPLE_CASES.map((item, index) => {
    const createdAt = daysAgo(index * 3 + 1);
    const logs = [{ label: "Sample complaint registered", date: fmtDate(createdAt), note: "Prototype record only" }];
    if (item.status !== "New") {
      logs.push({ label: "Sample department assignment", date: fmtDate(daysAgo(Math.max(0, index * 3))), note: "Prototype routing example; no actual officer assigned" });
    }
    if (item.status === "Resolved" || item.status === "Closed") {
      logs.push({ label: "Sample resolution displayed", date: fmtDate(daysAgo(Math.max(0, index * 3 - 1))), note: "Prototype-only event; no government action implied" });
    }
    if (item.status === "Re-opened") {
      logs.push({ label: "Sample complaint reopened", date: fmtDate(daysAgo(1)), note: "Prototype-only event" });
    }
    if (item.status === "Rejected") {
      logs.push({ label: "Sample duplicate outcome displayed", date: fmtDate(createdAt), note: "Prototype record only" });
    }
    return {
      complaintId: `NGP-${new Date().getFullYear()}-${String(142 - index).padStart(4, "0")}`,
      personalDetail: {
        applicantName: `Sample Citizen ${index + 1}`,
        email: "sample@example.invalid",
        taluka: item.taluka,
        village: item.village,
        landmark: "Sample landmark",
      },
      mobileNumber: "0000000000",
      complaintData: {
        complaintTitle: item.title,
        complaintType: item.type,
        departmentName: item.dept,
        areaType: item.areaType,
        city: item.village,
        gramPanchayat: item.village,
        complaintDescription: item.detail,
        priority: item.priority,
      },
      complaintStatus: item.status,
      rating: item.status === "Closed" ? 4 : undefined,
      escalated: item.status === "In Progress" && index === 2,
      createdAt,
      updatedAt: createdAt,
      attachments: [],
      logs,
    };
  });
}

export function buildNotifications() {
  return [
    { title: "Sample escalation", body: "Sample complaint NGP-2026-0140 is shown past its example service timeline.", type: "escalation", complaintId: "NGP-2026-0140", read: false, time: daysAgo(0) },
    { title: "Sample assignment", body: "Sample complaint NGP-2026-0142 shows routing to Water Supply & Sanitation in Nagpur District.", type: "assignment", complaintId: "NGP-2026-0142", read: false, time: daysAgo(0) },
    { title: "Sample resolution", body: "Sample complaint NGP-2026-0138 displays a sample Public Works resolution.", type: "resolution", complaintId: "NGP-2026-0138", read: true, time: daysAgo(1) },
    { title: "Sample review reminder", body: "Example reminder only; no government meeting is scheduled by this prototype.", type: "info", read: true, time: daysAgo(1) },
    { title: "Sample reopened complaint", body: "Sample complaint NGP-2026-0137 shows the prototype reopening path.", type: "reopen", complaintId: "NGP-2026-0137", read: true, time: daysAgo(2) },
    { title: "Sample timeline reminder", body: "This is a user-interface example, not a live service-level alert.", type: "info", read: true, time: daysAgo(3) },
  ];
}

export const VISITOR_COUNTER = 0;
