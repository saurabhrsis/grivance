import { z } from "zod";
import Department, { SubDepartment, Post } from "../models/Department.js";
import { asyncHandler, ok, fail } from "../utils/asyncHandler.js";

/* ================================ department =============================== */
const deptSchema = z.object({
  departmentName: z.string().min(2).max(160),
  departmentCode: z.string().max(30).optional().default(""),
  head: z.string().max(120).optional().default(""),
  location: z.string().max(160).optional().default(""),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(20).optional().default(""),
  talukas: z.array(z.string()).optional().default([]),
  services: z.array(z.string()).optional().default([]),
  description: z.string().max(2000).optional().default(""),
});

export const createDepartment = asyncHandler(async (req, res) => {
  const parsed = deptSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const dup = await Department.findOne({ departmentName: parsed.data.departmentName });
  if (dup) return fail(res, "Department with this name already exists");
  const dept = await Department.create(parsed.data);
  ok(res, "Department created successfully", { result: dept, department: dept });
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const { _id, departmentId } = req.body;
  const filter = _id ? { _id } : { departmentId };
  const dept = await Department.findOneAndUpdate(filter, { $set: req.body }, { new: true, runValidators: true });
  if (!dept) return fail(res, "Department not found");
  ok(res, "Department updated successfully", { result: dept, department: dept });
});

export const getDepartmentById = asyncHandler(async (req, res) => {
  const { _id, departmentId } = req.body;
  const filter = _id ? { _id } : { departmentId };
  const dept = await Department.findOne(filter).lean();
  if (!dept) return fail(res, "Department not found");
  ok(res, "Department fetch successfully", { result: dept, department: dept });
});

export const getAllDepartment = asyncHandler(async (_req, res) => {
  const result = await Department.find({}).sort({ creationDate: -1 }).lean();
  ok(res, "Department fetch successfully", { result, department: result });
});

export const getUserAccessWiseDepartments = asyncHandler(async (req, res) => {
  const { departmentIds, userType } = req.body;
  let filter = { isActive: true };
  if (Array.isArray(departmentIds) && departmentIds.length) {
    filter.$or = [{ _id: { $in: departmentIds } }, { departmentId: { $in: departmentIds.map(String) } }];
  }
  if (userType && userType !== "Admin" && userType !== "Super User" && req.user?.departmentId) {
    filter.$or = [{ _id: req.user.departmentId }, { departmentId: String(req.user.departmentId) }];
  }
  const result = await Department.find(filter).sort({ departmentName: 1 }).lean();
  ok(res, "Department fetch successfully", { result });
});

/* ============================== sub department ============================= */
const subDeptSchema = z.object({
  subDepartmentName: z.string().min(2).max(160),
  departmentId: z.string().min(1).max(60),
  location: z.string().max(160).optional().default(""),
  head: z.string().max(120).optional().default(""),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(20).optional().default(""),
});

export const createSubDepartment = asyncHandler(async (req, res) => {
  const parsed = subDeptSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const dup = await SubDepartment.findOne({
    subDepartmentName: parsed.data.subDepartmentName,
    departmentId: parsed.data.departmentId,
  });
  if (dup) return fail(res, "Sub department with this name already exists");
  const result = await SubDepartment.create(parsed.data);
  ok(res, "Sub department created successfully", { result });
});

export const updateSubDepartment = asyncHandler(async (req, res) => {
  const { _id, subDepartmentId } = req.body;
  const filter = _id ? { _id } : { subDepartmentId };
  const result = await SubDepartment.findOneAndUpdate(filter, { $set: req.body }, { new: true, runValidators: true });
  if (!result) return fail(res, "Sub department not found");
  ok(res, "Sub department updated successfully", { result });
});

export const getAllSubDepartment = asyncHandler(async (_req, res) => {
  const result = await SubDepartment.find({}).sort({ creationDate: -1 }).lean();
  ok(res, "Sub department fetch successfully", { result });
});

export const getSubDepartmentById = asyncHandler(async (req, res) => {
  const { _id, subDepartmentId } = req.body;
  const filter = _id ? { _id } : { subDepartmentId };
  const result = await SubDepartment.findOne(filter).lean();
  if (!result) return fail(res, "Sub department not found");
  ok(res, "Sub department fetch successfully", { result });
});

export const getDepartmentWiseSubDepartment = asyncHandler(async (req, res) => {
  const { departmentId } = req.body;
  if (!departmentId) return fail(res, "departmentId is required", 400);
  const result = await SubDepartment.find({ departmentId: String(departmentId), isActive: true }).lean();
  ok(res, "Sub department fetch successfully", { result });
});

export const searchSubDepartment = asyncHandler(async (req, res) => {
  const { searchString } = req.body;
  const rx = { $regex: String(searchString || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const result = await SubDepartment.find({
    $or: [{ subDepartmentName: rx }, { location: rx }, { head: rx }],
  }).lean();
  ok(res, "Sub department fetch successfully", { result });
});

/* ================================== post ================================= */
const postSchema = z.object({
  postName: z.string().min(2).max(160),
  departmentId: z.string().min(1).max(60),
  subDepartmentId: z.string().min(1).max(60),
  level: z.coerce.number().optional().default(0),
});

export const createPost = asyncHandler(async (req, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const dup = await Post.findOne({
    postName: parsed.data.postName,
    subDepartmentId: parsed.data.subDepartmentId,
  });
  if (dup) return fail(res, "Post with this name already exists");
  const result = await Post.create(parsed.data);
  ok(res, "Post created successfully", { result });
});

export const updatePost = asyncHandler(async (req, res) => {
  const { _id, postId } = req.body;
  const filter = _id ? { _id } : { postId };
  const result = await Post.findOneAndUpdate(filter, { $set: req.body }, { new: true, runValidators: true });
  if (!result) return fail(res, "Post not found");
  ok(res, "Post updated successfully", { result });
});

export const getAllPost = asyncHandler(async (_req, res) => {
  const result = await Post.find({}).sort({ creationDate: -1 }).lean();
  ok(res, "Post fetch successfully", { result });
});

export const getPostById = asyncHandler(async (req, res) => {
  const { _id, postId } = req.body;
  const filter = _id ? { _id } : { postId };
  const result = await Post.findOne(filter).lean();
  if (!result) return fail(res, "Post not found");
  ok(res, "Post fetch successfully", { result });
});

export const getSubDepartmentWisePost = asyncHandler(async (req, res) => {
  const { subDepartmentId } = req.body;
  if (!subDepartmentId) return fail(res, "subDepartmentId is required", 400);
  const result = await Post.find({ subDepartmentId: String(subDepartmentId), isActive: true }).lean();
  ok(res, "Post fetch successfully", { result });
});

export const searchPost = asyncHandler(async (req, res) => {
  const { searchString } = req.body;
  const rx = { $regex: String(searchString || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const result = await Post.find({ $or: [{ postName: rx }, { departmentId: rx }, { subDepartmentId: rx }] }).lean();
  ok(res, "Post fetch successfully", { result });
});
