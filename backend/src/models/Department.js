import mongoose from "mongoose";

const { Schema } = mongoose;

const departmentSchema = new Schema(
  {
    departmentName: { type: String, required: true, trim: true },
    departmentCode: { type: String, trim: true, uppercase: true, index: true },
    departmentId: { type: String, trim: true, index: true },
    head: { type: String, trim: true },
    location: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    talukas: [{ type: String, trim: true }],
    services: [{ type: String, trim: true }],
    description: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "creationDate", updatedAt: "updatedAt" }, collection: "department" }
);

departmentSchema.index({ departmentName: 1 });
departmentSchema.index({ isActive: 1, creationDate: -1 });

export default mongoose.model("Department", departmentSchema);

const subDepartmentSchema = new Schema(
  {
    subDepartmentName: { type: String, required: true, trim: true },
    departmentId: { type: String, required: true, trim: true, index: true },
    subDepartmentId: { type: String, trim: true, index: true },
    location: { type: String, trim: true },
    head: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "creationDate", updatedAt: "updatedAt" }, collection: "subdepartment" }
);

subDepartmentSchema.index({ departmentId: 1, subDepartmentName: 1 });

export const SubDepartment = mongoose.model("SubDepartment", subDepartmentSchema);

const postSchema = new Schema(
  {
    postName: { type: String, required: true, trim: true },
    postId: { type: String, trim: true, index: true },
    departmentId: { type: String, required: true, trim: true, index: true },
    subDepartmentId: { type: String, required: true, trim: true, index: true },
    level: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: "creationDate", updatedAt: "updatedAt" }, collection: "postmanagement" }
);

postSchema.index({ departmentId: 1, subDepartmentId: 1, level: 1 });

export const Post = mongoose.model("Post", postSchema);
