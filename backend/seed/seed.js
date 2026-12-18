/**
 * Development-only Nagpur prototype seed. Requires NODE_ENV=development and
 * ALLOW_SAMPLE_SEED=true. All inserted complaints/accounts are synthetic samples.
 */
import "../src/config/env.js";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Department, { SubDepartment, Post } from "../src/models/Department.js";
import Complaint from "../src/models/Complaint.js";
import { WebsiteVisitor } from "../src/models/Meta.js";
import { env, isProd } from "../src/config/env.js";
import { DEPARTMENT_DEFS, USER_DEFS, buildComplaints } from "../src/config/sampleData.js";

if (env.NODE_ENV !== "development" || isProd || !env.ALLOW_SAMPLE_SEED) {
  console.error("[seed] refusing to seed: requires NODE_ENV=development and ALLOW_SAMPLE_SEED=true");
  process.exit(1);
}

async function seedDepartments() {
  for (const definition of DEPARTMENT_DEFS) {
    const doc = await Department.findOneAndUpdate(
      { departmentName: definition.departmentName },
      { $set: definition },
      { upsert: true, new: true }
    );
    for (const name of ["Head Office", "Taluka Office"]) {
      const subDepartmentName = `${definition.departmentName} ${name} (sample)`;
      await SubDepartment.findOneAndUpdate(
        { subDepartmentName, departmentId: String(doc._id) },
        { $set: { subDepartmentName, departmentId: String(doc._id), head: definition.head, location: "Nagpur District" } },
        { upsert: true }
      );
    }
    await Post.findOneAndUpdate(
      { postName: "Sample Engineer", departmentId: String(doc._id) },
      { $set: { postName: "Sample Engineer", departmentId: String(doc._id), level: 1 } },
      { upsert: true }
    );
  }
}

async function seedUsers() {
  for (const user of USER_DEFS) {
    if (await User.findOne({ userId: user.userId })) continue;
    await User.create(user);
    console.info(`[seed] development sample account created: ${user.userId}`);
  }
}

async function seedComplaints() {
  if (await Complaint.countDocuments({})) return;
  const samples = buildComplaints();
  await Complaint.insertMany(samples);
  console.info(`[seed] ${samples.length} synthetic Nagpur prototype complaints created`);
}

async function main() {
  await mongoose.connect(env.MONGO_URI, { dbName: env.MONGO_DB });
  await seedDepartments();
  await seedUsers();
  await seedComplaints();
  await WebsiteVisitor.findOneAndUpdate({ key: "total" }, { $setOnInsert: { counter: 0 } }, { upsert: true });
  console.info("[seed] sample seed complete");
  await mongoose.connection.close(false);
}

main().catch((error) => {
  console.error("[seed] failed:", error);
  process.exit(1);
});
