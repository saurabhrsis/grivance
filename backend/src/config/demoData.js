/**
 * Demo data definitions shared by the Mongo seed script (seed/seed.js) and the
 * in-memory store (config/memdb.js) that keeps the API live when MongoDB is
 * unreachable. All content is Jalgaon district edition data.
 */

export const JALGAON_TALUKAS = [
  "Jalgaon", "Bhusawal", "Chopda", "Yawal", "Raver", "Muktainagar", "Bodwad",
  "Erandol", "Dharangaon", "Amalner", "Parola", "Pachora", "Bhadgaon",
  "Chalisgaon", "Jamner",
];

export const DEPARTMENT_DEFS = [
  { departmentName: "Water Supply & Sanitation", departmentCode: "WSS", head: "Executive Engineer", services: ["Pipeline leakage", "Water quality", "New connection"], talukas: JALGAON_TALUKAS },
  { departmentName: "Roads & Infrastructure", departmentCode: "PWD", head: "Superintending Engineer", services: ["Road repair", "Bridge damage", "Street lights"], talukas: JALGAON_TALUKAS },
  { departmentName: "Health & Family Welfare", departmentCode: "MED", head: "District Health Officer", services: ["Hospital services", "Medicine supply", "Sanitation drive"], talukas: JALGAON_TALUKAS },
  { departmentName: "Electricity Distribution", departmentCode: "MSED", head: "Superintendent Engineer", services: ["Power outage", "Transformer fault", "Billing issue"], talukas: JALGAON_TALUKAS },
  { departmentName: "Agriculture & Farmers Welfare", departmentCode: "AGR", head: "District Agriculture Officer", services: ["Crop insurance", "Subsidy enquiry", "Soil testing"], talukas: JALGAON_TALUKAS },
  { departmentName: "Revenue & Land Records", departmentCode: "REV", head: "District Collector Office", services: ["7/12 extract", "Mutation entry", "Land dispute"], talukas: JALGAON_TALUKAS },
];

export const USER_DEFS = [
  { userId: "admin", userName: "System Administrator", password: "admin123", userType: "Admin", email: "admin@jalgaon.gov.in", designation: "District Admin" },
  { userId: "officer", userName: "Department Officer", password: "officer123", userType: "User", email: "officer@jalgaon.gov.in", designation: "Assistant Engineer", level: 1 },
  { userId: "care", userName: "Customer Care Executive", password: "care123", userType: "Customer Care", email: "care@jalgaon.gov.in", designation: "Helpdesk" },
  { userId: "super", userName: "Dr. S. Harkar", password: "super123", userType: "Super User", email: "collector@jalgaon.gov.in", designation: "Additional Collector", level: 2 },
];

const APPLICANTS = [
  ["Sunita Patil", "sunita.patil@example.com", "9876543210"],
  ["Ramesh Jadhav", "ramesh.jadhav@example.com", "9823012345"],
  ["Meera Kadam", "meera.kadam@example.com", "9765432101"],
  ["Amit Pawar", "amit.pawar@example.com", "9890123456"],
  ["Sagar More", "sagar.more@example.com", "9730011223"],
  ["Vaishali Bhavsar", "vaishali.bhavsar@example.com", "9422233445"],
  ["Prakash Sonawane", "prakash.sonawane@example.com", "9156677889"],
  ["Anjali Wagh", "anjali.wagh@example.com", "9970088991"],
  ["Dattatray Chaudhari", "dattatray.chaudhari@example.com", "9689900112"],
  ["Shalini Shinde", "shalini.shinde@example.com", "9021133445"],
];

const ISSUES = [
  ["Water pipeline leakage on main road", "Water Supply", "Water Supply & Sanitation", "Continuous water leakage near the main road for the last five days causing waterlogging.", "High"],
  ["Street light not working", "Electricity", "Electricity Distribution", "Three consecutive street lights on the temple road have been out for a week.", "Medium"],
  ["Potholes on approach road", "Roads", "Roads & Infrastructure", "The approach road to the primary health centre has deep potholes dangerous for two wheelers.", "High"],
  ["Hand pump water not potable", "Water Supply", "Water Supply & Sanitation", "Hand pump water has turned salty and is unfit for drinking. Villagers are walking 2 km for water.", "High"],
  ["Transformer sparking near school", "Electricity", "Electricity Distribution", "The distribution transformer near the ZP school sparks during load and needs urgent repair.", "High"],
  ["Garbage not collected for a week", "Sanitation", "Health & Family Welfare", "Community bins are overflowing and stray cattle are spreading the waste.", "Medium"],
  ["Ration card correction pending", "Revenue", "Revenue & Land Records", "Application for name correction in ration card is pending at taluka office for two months.", "Low"],
  ["Crop insurance claim not credited", "Agriculture", "Agriculture & Farmers Welfare", "Banana crop insurance claim approved in Kharif season is not yet credited to the account.", "Medium"],
  ["Damaged road divider", "Roads", "Roads & Infrastructure", "Road divider near the city bus stand is damaged and poses accident risk at night.", "Medium"],
  ["No water supply for three days", "Water Supply", "Water Supply & Sanitation", "MIDC side locality has had no tanker or pipeline supply for three consecutive days.", "High"],
  ["Anganwadi building leakages", "Health", "Health & Family Welfare", "Roof of the Anganwadi building leaks during monsoon, classes are being held outside.", "Low"],
  ["Voltage fluctuation daily", "Electricity", "Electricity Distribution", "Evening voltage fluctuation is damaging household appliances across the locality.", "Medium"],
  ["Land record mutation delayed", "Revenue", "Revenue & Land Records", "Mutation entry after inheritance is pending since last Diwali despite follow-ups.", "Low"],
  ["Subsidy for drip irrigation pending", "Agriculture", "Agriculture & Farmers Welfare", "Drip irrigation subsidy under the micro-irrigation scheme is pending for two seasons.", "Medium"],
  ["Blocked drainage line", "Sanitation", "Health & Family Welfare", "Main drainage line is blocked near the market yard, dirty water is entering households.", "High"],
  ["New water connection application", "Water Supply", "Water Supply & Sanitation", "Applied for a new household water connection two months ago, no survey has been done.", "Low"],
  ["Bridge approach damaged", "Roads", "Roads & Infrastructure", "Approach slab of the small bridge on the Raver road is damaged and sinking.", "High"],
  ["Meter reading wrong", "Electricity", "Electricity Distribution", "Electricity bill shows inflated meter reading for three months despite normal usage.", "Low"],
  ["Hospital medicine shortage", "Health", "Health & Family Welfare", "Rural hospital is out of essential medicines, patients are asked to buy outside.", "High"],
  ["7/12 extract not issued", "Revenue", "Revenue & Land Records", "Online application for 7/12 extract shows approved but the taluka office is not issuing it.", "Low"],
  ["Borewell not functioning", "Agriculture", "Agriculture & Farmers Welfare", "Community borewell is out of order for a month, farmers are unable to irrigate.", "High"],
  ["Sewage overflow near colony", "Sanitation", "Health & Family Welfare", "Sewage is overflowing on the colony road for a week and creating unhygienic conditions.", "Medium"],
  ["Pipeline burst on highway", "Water Supply", "Water Supply & Sanitation", "Pipeline burst near the highway is wasting a large quantity of treated water.", "High"],
  ["Street light pole leaning", "Electricity", "Electricity Distribution", "A leaning street light pole near the market is a danger to pedestrians.", "Medium"],
  ["Pension not credited", "Revenue", "Revenue & Land Records", "Old-age pension has not been credited for the last three months despite eligibility.", "Medium"],
  ["Farm pond subsidy pending", "Agriculture", "Agriculture & Farmers Welfare", "Farm pond construction subsidy file is pending at the sub-divisional office.", "Low"],
  ["School boundary wall collapsed", "Roads", "Roads & Infrastructure", "Boundary wall of the ZP school collapsed in the rains, entry of stray animals is a risk.", "Medium"],
  ["Medicine supply delayed", "Health", "Health & Family Welfare", "Monthly medicine supply to the primary health centre is delayed by three weeks.", "Medium"],
  ["Drinking water tanker irregular", "Water Supply", "Water Supply & Sanitation", "Water tanker for the scarcity village is arriving irregularly, once in five days.", "High"],
  ["Fertilizer shortage in society", "Agriculture", "Agriculture & Farmers Welfare", "Co-operative society is out of urea, farmers are forced to buy at premium rates.", "High"],
];

function daysAgo(n) {
  return new Date(Date.now() - n * 86400000);
}

function fmtDate(d) {
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

const STATUS_PLAN = [
  // [status, count, baseAgeDays]
  ["New", 5, 3],
  ["In Progress", 8, 14],
  ["Resolved", 7, 60],
  ["Re-opened", 3, 28],
  ["Closed", 5, 120],
  ["Rejected", 2, 40],
];

/** ~30 realistic complaint documents spread over the last six months. */
export function buildComplaints() {
  const out = [];
  let i = 0;
  let seq = 101;
  for (const [status, count, baseAge] of STATUS_PLAN) {
    for (let k = 0; k < count; k += 1) {
      const [applicantName, email, mobileNumber] = APPLICANTS[i % APPLICANTS.length];
      const [complaintTitle, complaintType, departmentName, complaintDescription, priority] = ISSUES[i % ISSUES.length];
      const taluka = JALGAON_TALUKAS[(i * 3 + k) % JALGAON_TALUKAS.length];
      const createdAt = daysAgo(baseAge + k * 4 + (i % 3));
      const logs = [{ label: "Complaint registered", date: fmtDate(createdAt), note: "Complaint registered through public portal" }];
      if (status !== "New") logs.push({ label: "Complaint assigned", date: fmtDate(daysAgo(Math.max(1, baseAge - 2 + k * 4))), note: `Assigned to ${departmentName}`, by: "District Collector Office" });
      if (status === "Resolved" || status === "Closed") {
        logs.push({ label: "Resolved", date: fmtDate(daysAgo(Math.max(0, baseAge - 8 + k * 4))), note: "Complaint resolved by the department", by: departmentName });
      }
      if (status === "Re-opened") logs.push({ label: "Complaint reopened", date: fmtDate(daysAgo(Math.max(0, baseAge - 6 + k * 4))), note: "Citizen marked the resolution as unsatisfactory" });
      if (status === "Rejected") logs.push({ label: "Complaint rejected", date: fmtDate(daysAgo(Math.max(0, baseAge - 4 + k * 4))), note: "Out of jurisdiction: forwarded to the concerned authority", by: departmentName });
      if (status === "Closed") logs.push({ label: "Complaint closed", date: fmtDate(daysAgo(Math.max(0, baseAge - 10 + k * 4))), note: "Feedback: Satisfactory" });
      const escalated = status === "In Progress" && k % 3 === 0;
      out.push({
        complaintId: `JLG-2026-${String(seq++).padStart(4, "0")}`,
        personalDetail: {
          applicantName,
          email,
          taluka,
          village: ["Nawadi", "Kol", "Kasaba", "Kingaon", "Varangaon", "Savada", "Erandol", "Pachora"][i % 8],
          landmark: ["Near bus stand", "Temple road", "Near PHC", "Main market road", "Near ZP school"][i % 5],
        },
        mobileNumber,
        complaintData: {
          complaintTitle,
          complaintType,
          departmentName,
          areaType: "rural",
          gramPanchayat: ["Nawadi", "Kol", "Kasaba", "Kingaon", "Varangaon", "Savada", "Erandol", "Pachora"][i % 8],
          complaintDescription,
          priority,
        },
        complaintStatus: status,
        rating: status === "Closed" ? 4 + (i % 2) : undefined,
        escalated,
        escalatedAt: escalated ? daysAgo(Math.max(0, baseAge - 5 + k * 4)) : undefined,
        closedAt: status === "Closed" || status === "Resolved" ? daysAgo(Math.max(0, baseAge - 10 + k * 4)) : undefined,
        createdAt,
        updatedAt: createdAt,
        attachments: [],
        logs,
      });
      i += 1;
    }
  }
  return out;
}

export function buildNotifications() {
  return [
    { title: "Escalation: complaint pending beyond SLA", body: "Complaint JLG-2026-0118 (Roads & Infrastructure, Raver) is pending beyond 30 days and has been escalated to the District Collector.", type: "escalation", complaintId: "JLG-2026-0118", read: false, time: daysAgo(0) },
    { title: "New complaint assigned", body: "Complaint JLG-2026-0122 has been assigned to Water Supply & Sanitation, Bhusawal.", type: "assignment", complaintId: "JLG-2026-0122", read: false, time: daysAgo(0) },
    { title: "Complaint resolved: feedback pending", body: "Complaint JLG-2026-0127 was marked resolved by Roads & Infrastructure, Chopda. Citizen feedback is pending.", type: "resolution", complaintId: "JLG-2026-0127", read: false, time: daysAgo(1) },
    { title: "Weekly review meeting", body: "District Grievance Redressal Committee meeting is scheduled on Monday, 10:30 AM at Collectorate, Jalgaon.", type: "info", read: true, time: daysAgo(1) },
    { title: "Complaint reopened by citizen", body: "Complaint JLG-2026-0108 was reopened: citizen marked the resolution as unsatisfactory.", type: "reopen", complaintId: "JLG-2026-0108", read: true, time: daysAgo(2) },
    { title: "SLA reminder: 2 days left", body: "8 complaints in Health & Family Welfare are approaching their service-level deadlines this week.", type: "info", read: true, time: daysAgo(3) },
    { title: "Escalation review by Collector", body: "4 escalated complaints are scheduled for review in the Monday darbar at Collectorate, Jalgaon.", type: "escalation", read: true, time: daysAgo(4) },
    { title: "Bulk resolution recorded", body: "Electricity Distribution resolved 6 complaints from Bhusawal and Raver talukas yesterday.", type: "resolution", read: true, time: daysAgo(5) },
  ];
}

export const VISITOR_COUNTER = 412856;
