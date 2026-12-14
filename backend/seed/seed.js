/**
 * Demo seed for local development. Refuses to run in production and unless
 * ALLOW_DEMO_SEED=true (see .env.example). Idempotent: safe to re-run.
 */
import "../src/config/env.js";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Department, { SubDepartment, Post } from "../src/models/Department.js";
import Complaint from "../src/models/Complaint.js";
import { WebsiteVisitor, nextSequence } from "../src/models/Meta.js";
import { env, isProd } from "../src/config/env.js";

if (isProd || !env.ALLOW_DEMO_SEED) {
  console.error("[seed] refusing to seed: set ALLOW_DEMO_SEED=true and NODE_ENV != production");
  process.exit(1);
}

const JALGAON_TALUKAS = [
  "Jalgaon", "Bhusawal", "Chopda", "Yawal", "Raver", "Muktainagar", "Bodwad",
  "Erandol", "Dharangaon", "Amalner", "Parola", "Pachora", "Bhadgaon",
  "Chalisgaon", "Jamner",
];

async function seedDepartments() {
  const defs = [
    { departmentName: "Water Supply & Sanitation", departmentCode: "WSS", head: "Executive Engineer", services: ["Pipeline leakage", "Water quality", "New connection"], talukas: JALGAON_TALUKAS },
    { departmentName: "Roads & Infrastructure", departmentCode: "PWD", head: "Superintending Engineer", services: ["Road repair", "Bridge damage", "Street lights"], talukas: JALGAON_TALUKAS },
    { departmentName: "Health & Family Welfare", departmentCode: "MED", head: "District Health Officer", services: ["Hospital services", "Medicine supply", "Sanitation drive"], talukas: JALGAON_TALUKAS },
    { departmentName: "Electricity Distribution", departmentCode: "MSED", head: "Superintendent Engineer", services: ["Power outage", "Transformer fault", "Billing issue"], talukas: JALGAON_TALUKAS },
    { departmentName: "Agriculture & Farmers Welfare", departmentCode: "AGR", head: "District Agriculture Officer", services: ["Crop insurance", "Subsidy enquiry", "Soil testing"], talukas: JALGAON_TALUKAS },
    { departmentName: "Revenue & Land Records", departmentCode: "REV", head: "District Collector Office", services: ["7/12 extract", "Mutation entry", "Land dispute"], talukas: JALGAON_TALUKAS },
  ];
  const created = {};
  for (const d of defs) {
    const doc = await Department.findOneAndUpdate({ departmentName: d.departmentName }, { $set: d }, { upsert: true, new: true });
    created[d.departmentCode] = doc;
    for (const name of ["Head Office", "Taluka Office"]) {
      await SubDepartment.findOneAndUpdate(
        { subDepartmentName: `${d.departmentName} ${name}`, departmentId: String(doc._id) },
        { $set: { subDepartmentName: `${d.departmentName} ${name}`, departmentId: String(doc._id), head: d.head, location: "Jalgaon" } },
        { upsert: true }
      );
    }
    await Post.findOneAndUpdate(
      { postName: "Assistant Engineer", departmentId: String(doc._id) },
      { $set: { postName: "Assistant Engineer", departmentId: String(doc._id), level: 1 } },
      { upsert: true }
    );
  }
  return created;
}

async function seedUsers() {
  const users = [
    { userId: "admin", userName: "System Administrator", password: "admin123", userType: "Admin", email: "admin@jalgaon.gov.in", designation: "District Admin" },
    { userId: "officer", userName: "Department Officer", password: "officer123", userType: "User", email: "officer@jalgaon.gov.in", designation: "Assistant Engineer", level: 1 },
    { userId: "care", userName: "Customer Care Executive", password: "care123", userType: "Customer Care", email: "care@jalgaon.gov.in", designation: "Helpdesk" },
    { userId: "super", userName: "Dr. S. Harkar", password: "super123", userType: "Super User", email: "collector@jalgaon.gov.in", designation: "Additional Collector", level: 2 },
  ];
  for (const u of users) {
    const existing = await User.findOne({ userId: u.userId });
    if (existing) continue;
    await User.create(u);
    console.info(`[seed] user ${u.userId} / ${u.password}`);
  }
}

async function seedComplaints() {
  const count = await Complaint.countDocuments({});
  if (count > 0) return;
  const samples = [
    {
      personalDetail: { applicantName: "Sunita Patil", email: "sunita@example.com", taluka: "Bhusawal", village: "Nawadi", landmark: "Near bus stand" },
      mobileNumber: "9876543210",
      complaintData: { complaintTitle: "Water pipeline leakage on main road", complaintType: "Water Supply", departmentName: "Water Supply & Sanitation", areaType: "rural", gramPanchayat: "Nawadi", complaintDescription: "Continuous water leakage near the main road for the last five days causing waterlogging.", priority: "High" },
      complaintStatus: "New",
    },
    {
      personalDetail: { applicantName: "Ramesh Sawant", email: "ramesh@example.com", taluka: "Chopda", village: "Kol", landmark: "Temple road" },
      mobileNumber: "9823012345",
      complaintData: { complaintTitle: "Street light not working", complaintType: "Electricity", departmentName: "Electricity Distribution", areaType: "rural", gramPanchayat: "Kol", complaintDescription: "Three consecutive street lights on the temple road have been out for a week.", priority: "Medium" },
      complaintStatus: "In Progress",
    },
    {
      personalDetail: { applicantName: "Meera Kadam", email: "meera@example.com", taluka: "Raver", village: "Kasaba", landmark: "Near PHC" },
      mobileNumber: "9765432101",
      complaintData: { complaintTitle: "Potholes on approach road", complaintType: "Roads", departmentName: "Roads & Infrastructure", areaType: "rural", gramPanchayat: "Kasaba", complaintDescription: "The approach road to the primary health centre has deep potholes dangerous for two wheelers.", priority: "High" },
      complaintStatus: "Resolved",
    },
  ];
  for (const [i, s] of samples.entries()) {
    const year = new Date().getFullYear();
    const seq = await nextSequence(`complaint-${year}`);
    await Complaint.create({
      complaintId: `JLG-${year}-${String(seq).padStart(4, "0")}`,
      ...s,
      logs: [{ label: "Complaint registered", date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }), note: "Complaint registered through public portal" }],
    });
  }
  console.info(`[seed] ${samples.length} demo complaints created`);
}

async function main() {
  await mongoose.connect(env.MONGO_URI, { dbName: env.MONGO_DB });
  await seedDepartments();
  await seedUsers();
  await seedComplaints();
  await WebsiteVisitor.findOneAndUpdate({ key: "total" }, { $setOnInsert: { counter: 42 } }, { upsert: true });
  console.info("[seed] done");
  await mongoose.connection.close(false);
}

main().catch((e) => {
  console.error("[seed] failed:", e);
  process.exit(1);
});
