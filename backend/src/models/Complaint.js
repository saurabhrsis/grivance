import mongoose from "mongoose";

const { Schema } = mongoose;

const personalDetailSchema = new Schema(
  {
    applicantName: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    taluka: { type: String, trim: true },
    village: { type: String, trim: true },
    landmark: { type: String, trim: true },
  },
  { _id: false }
);

const complaintDataSchema = new Schema(
  {
    complaintTitle: { type: String, trim: true },
    complaintType: { type: String, trim: true },
    departmentName: { type: String, trim: true },
    departmentId: { type: String, trim: true },
    subDepartmentName: { type: String, trim: true },
    subDepartmentId: { type: String, trim: true },
    areaType: { type: String, trim: true, default: "rural" },
    city: { type: String, trim: true },
    panchayatSamiti: { type: String, trim: true },
    gramPanchayat: { type: String, trim: true },
    complaintDescription: { type: String, trim: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  },
  { _id: false }
);

const logSchema = new Schema(
  {
    label: { type: String, trim: true },
    date: { type: String, trim: true },
    note: { type: String, trim: true },
    by: { type: String, trim: true },
    action: { type: String, trim: true },
    attachments: { type: [String], default: undefined },
  },
  { _id: false }
);

const complaintSchema = new Schema(
  {
    complaintId: { type: String, required: true, unique: true, index: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    personalDetail: { type: personalDetailSchema, default: () => ({}) },
    complaintData: { type: complaintDataSchema, default: () => ({}) },
    complaintStatus: {
      type: String,
      enum: ["New", "In Progress", "Resolved", "Re-opened", "Closed", "Rejected"],
      default: "New",
      index: true,
    },
    escalated: { type: Boolean, default: false, index: true },
    escalatedAt: { type: Date },
    assignedTo: { type: String, trim: true, index: true },
    assignedToName: { type: String, trim: true },
    resolutionNote: { type: String, trim: true },
    feedback: { type: String, trim: true },
    rating: { type: Number, min: 1, max: 5 },
    attachment: { type: String, trim: true },
    attachments: { type: [String], default: undefined },
    logs: { type: [logSchema], default: [] },
    closedAt: { type: Date },
  },
  { timestamps: true, collection: "complaint" }
);

// compound indexes for the list/graph queries
complaintSchema.index({ complaintStatus: 1, createdAt: -1 });
complaintSchema.index({ departmentId: 1, complaintStatus: 1, createdAt: -1 }, { sparse: true });
complaintSchema.index({ "complaintData.departmentId": 1, complaintStatus: 1, createdAt: -1 });
complaintSchema.index({ "complaintData.subDepartmentId": 1, complaintStatus: 1, createdAt: -1 });
complaintSchema.index({ mobileNumber: 1, createdAt: -1 });
complaintSchema.index({ escalated: 1, escalatedAt: -1 });
complaintSchema.index({ "complaintData.priority": 1, complaintStatus: 1 });
complaintSchema.index({ createdAt: -1 });

export default mongoose.model("Complaint", complaintSchema);
