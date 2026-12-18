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
  { departmentName: "Public Works (PWD)", departmentCode: "PWD", head: "Demo Executive Engineer", services: ["Road repair", "Bridge damage", "Street lighting"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Water Supply & Sanitation", departmentCode: "WSS", head: "Demo Executive Engineer", services: ["Pipeline leakage", "Water quality", "New connection"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Public Health", departmentCode: "PHD", head: "Demo District Health Officer", services: ["Health-centre services", "Medicine supply"], talukas: NAGPUR_TALUKAS },
  { departmentName: "School Education", departmentCode: "SED", head: "Demo Education Officer", services: ["School facilities", "Education services"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Electricity (MSEDCL)", departmentCode: "MSEDCL", head: "Demo Superintending Engineer", services: ["Power outage", "Transformer fault", "Billing query"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Revenue & Disaster Management", departmentCode: "REV", head: "Demo Revenue Officer", services: ["Land-record query", "Revenue services", "Disaster response"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Agriculture", departmentCode: "AGR", head: "Demo Agriculture Officer", services: ["Crop-support query", "Subsidy enquiry", "Soil testing"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Transport (MSRTC)", departmentCode: "TRN", head: "Demo Divisional Controller", services: ["Bus-service query", "Route information"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Rural Development", departmentCode: "RD", head: "Demo ZP Officer", services: ["Village sanitation", "Rural infrastructure"], talukas: NAGPUR_TALUKAS },
  { departmentName: "Women & Child Development", departmentCode: "WCD", head: "Demo Program Officer", services: ["Anganwadi facilities", "Child welfare"], talukas: NAGPUR_TALUKAS },
];

// Known development-only credentials. Never use these accounts in production.
export const USER_DEFS = [
  { userId: "admin", userName: "Demo Administrator", password: "admin123", userType: "Admin", email: "admin@example.invalid", designation: "Demo District Administrator" },
  { userId: "officer", userName: "Demo Department Officer", password: "officer123", userType: "User", email: "officer@example.invalid", designation: "Demo Engineer", level: 1 },
  { userId: "care", userName: "Demo Customer Care", password: "care123", userType: "Customer Care", email: "care@example.invalid", designation: "Demo Helpdesk" },
  { userId: "super", userName: "Demo Reviewer", password: "super123", userType: "Super User", email: "reviewer@example.invalid", designation: "Demo District Reviewer", level: 2 },
];

const SAMPLE_CASES = [
  { title: "DEMO · Drinking-water pipeline leak", type: "Water Supply", dept: "Water Supply & Sanitation", detail: "DEMO RECORD: Example report of a pipeline leak near a public road. This is invented sample content, not a real complaint.", priority: "High", taluka: "Hingna", village: "Hingna", areaType: "rural", status: "New" },
  { title: "DEMO · Street lighting query", type: "Street Lighting", dept: "Electricity (MSEDCL)", detail: "DEMO RECORD: Example report of streetlights not working near a market road. No real site inspection has taken place.", priority: "Medium", taluka: "Kamptee", village: "Kamptee", areaType: "urban", status: "New" },
  { title: "DEMO · Road repair request", type: "Roads & Potholes", dept: "Public Works (PWD)", detail: "DEMO RECORD: Synthetic road-maintenance issue for testing sample assignment and escalation displays.", priority: "High", taluka: "Umred", village: "Umred", areaType: "rural", status: "In Progress" },
  { title: "DEMO · Drainage blockage query", type: "Sanitation & Drainage", dept: "Rural Development", detail: "DEMO RECORD: Example drainage query used to demonstrate status tracking. It is not a verified civic incident.", priority: "Medium", taluka: "Nagpur Urban", village: "Nagpur", areaType: "urban", status: "In Progress" },
  { title: "DEMO · Road-repair follow-up", type: "Roads & Potholes", dept: "Public Works (PWD)", detail: "DEMO RECORD: Synthetic resolved example. The text does not describe a real inspection or repair.", priority: "Medium", taluka: "Ramtek", village: "Ramtek", areaType: "rural", status: "Resolved" },
  { title: "DEMO · Water-supply schedule query", type: "Water Supply", dept: "Water Supply & Sanitation", detail: "DEMO RECORD: Example of a citizen reopening a sample complaint after an unsatisfactory response.", priority: "High", taluka: "Katol", village: "Katol", areaType: "rural", status: "Re-opened" },
  { title: "DEMO · Health-centre medicine query", type: "Health Services", dept: "Public Health", detail: "DEMO RECORD: Fictional medicine-availability query for testing the high-priority status view.", priority: "High", taluka: "Saoner", village: "Saoner", areaType: "rural", status: "In Progress" },
  { title: "DEMO · Revenue-record follow-up", type: "Revenue / 7-12 Extract", dept: "Revenue & Disaster Management", detail: "DEMO RECORD: Synthetic closed-status example; no real land record or applicant is represented.", priority: "Low", taluka: "Mouda", village: "Mouda", areaType: "rural", status: "Closed" },
  { title: "DEMO · Agriculture-support query", type: "Agriculture Support", dept: "Agriculture", detail: "DEMO RECORD: Example duplicate-check outcome; not an actual rejection or benefits decision.", priority: "Low", taluka: "Narkhed", village: "Narkhed", areaType: "rural", status: "Rejected" },
  { title: "DEMO · Public transport query", type: "Public Transport", dept: "Transport (MSRTC)", detail: "DEMO RECORD: Invented transport-service query used to demonstrate a resolution timeline.", priority: "Low", taluka: "Nagpur Rural", village: "Nagpur Rural", areaType: "rural", status: "Resolved" },
];

const daysAgo = (days) => new Date(Date.now() - days * 86400000);
const fmtDate = (date) => date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export function buildComplaints() {
  return SAMPLE_CASES.map((item, index) => {
    const createdAt = daysAgo(index * 3 + 1);
    const logs = [{ label: "Sample complaint registered", date: fmtDate(createdAt), note: "Demonstration record only" }];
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
      logs.push({ label: "Sample duplicate outcome displayed", date: fmtDate(createdAt), note: "Demonstration record only" });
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
    { title: "Sample escalation", body: "Demo complaint NGP-2026-0140 is shown past its example service timeline.", type: "escalation", complaintId: "NGP-2026-0140", read: false, time: daysAgo(0) },
    { title: "Sample assignment", body: "Demo complaint NGP-2026-0142 shows routing to Water Supply & Sanitation in Nagpur District.", type: "assignment", complaintId: "NGP-2026-0142", read: false, time: daysAgo(0) },
    { title: "Sample resolution", body: "Demo complaint NGP-2026-0138 displays a sample Public Works resolution.", type: "resolution", complaintId: "NGP-2026-0138", read: true, time: daysAgo(1) },
    { title: "Sample review reminder", body: "Example reminder only; no government meeting is scheduled by this prototype.", type: "info", read: true, time: daysAgo(1) },
    { title: "Sample reopened complaint", body: "Demo complaint NGP-2026-0137 shows the prototype reopening path.", type: "reopen", complaintId: "NGP-2026-0137", read: true, time: daysAgo(2) },
    { title: "Sample timeline reminder", body: "This is a user-interface example, not a live service-level alert.", type: "info", read: true, time: daysAgo(3) },
  ];
}

export const VISITOR_COUNTER = 0;
