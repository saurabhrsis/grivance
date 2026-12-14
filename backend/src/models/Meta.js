import mongoose from "mongoose";

const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, trim: true },
    type: {
      type: String,
      enum: ["escalation", "assignment", "resolution", "reopen", "info"],
      default: "info",
      index: true,
    },
    complaintId: { type: String, trim: true, index: true },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: "time", updatedAt: "updatedAt" }, collection: "notification" }
);

notificationSchema.index({ read: 1, time: -1 });

export default mongoose.model("Notification", notificationSchema);

/* ------------------------------- otp store ------------------------------- */
const otpSchema = new Schema(
  {
    mobileNumber: { type: String, required: true, index: true },
    purpose: { type: String, required: true, enum: ["raise-complaint", "track-complaint", "forget-password"] },
    otp: { type: String, required: true },
    consumed: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: "otp" }
);

otpSchema.index({ mobileNumber: 1, purpose: 1, createdAt: -1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL: auto-purge

export const Otp = mongoose.model("Otp", otpSchema);

/* --------------------------- website visitor ---------------------------- */
const websiteVisitorSchema = new Schema(
  {
    key: { type: String, default: "total", unique: true },
    counter: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "websiteVisitor" }
);

export const WebsiteVisitor = mongoose.model("WebsiteVisitor", websiteVisitorSchema);

/* ------------------------- id sequence counters ------------------------- */
const counterSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    seq: { type: Number, default: 0 },
  },
  { collection: "idSequence" }
);

export const Counter = mongoose.model("Counter", counterSchema);

export async function nextSequence(name) {
  const doc = await Counter.findOneAndUpdate(
    { name },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  ).lean();
  return doc.seq;
}
