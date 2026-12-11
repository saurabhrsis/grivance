import { z } from "zod";
import User from "../models/User.js";
import { asyncHandler, ok, fail } from "../utils/asyncHandler.js";
import { paging, pagedResult } from "../utils/paging.js";

const userSchema = z.object({
  userName: z.string().min(2).max(120),
  userId: z.string().min(2).max(60),
  password: z.string().min(8).max(128),
  email: z.string().email().optional().or(z.literal("")),
  mobileNumber: z.string().regex(/^\d{10}$/).optional().or(z.literal("")),
  userType: z.enum(["Admin", "User", "Customer Care", "Super User"]).default("User"),
  departmentId: z.string().optional().default(""),
  subDepartmentId: z.string().optional().default(""),
  postId: z.string().optional().default(""),
  level: z.coerce.number().optional().default(0),
  designation: z.string().max(120).optional().default(""),
});

export const createUser = asyncHandler(async (req, res) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const exists = await User.findOne({ userId: parsed.data.userId });
  if (exists) return fail(res, "User with this userId already exists");
  const result = await User.create({ ...parsed.data, userType: "User" });
  ok(res, "User created successfully", { result: stripPassword(result) });
});

export const createSuperUser = asyncHandler(async (req, res) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const exists = await User.findOne({ userId: parsed.data.userId });
  if (exists) return fail(res, "User with this userId already exists");
  const result = await User.create({ ...parsed.data, userType: "Super User" });
  ok(res, "Super user created successfully", { result: stripPassword(result) });
});

export const getSuperUsers = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = { userType: "Super User" };
  const { items, totalPages } = await pagedResult(User, filter, "-password", pg);
  ok(res, "User list fetch successfully", { result: items, totalPages, users: items });
});

export const searchSuperUser = asyncHandler(async (req, res) => {
  const { searchString } = req.body;
  const rx = { $regex: String(searchString || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const result = await User.find({ userType: "Super User", $or: [{ userName: rx }, { userId: rx }, { email: rx }] })
    .select("-password")
    .lean();
  ok(res, "User list fetch successfully", { result, users: result });
});

export const updateSuperUser = asyncHandler(async (req, res) => {
  const { _id, userId } = req.body;
  const body = { ...req.body };
  delete body.password;
  const result = await User.findOneAndUpdate(_id ? { _id } : { userId }, { $set: body }, { new: true });
  if (!result) return fail(res, "User not found");
  ok(res, "Super user updated successfully", { result: stripPassword(result) });
});

export const getUserList = asyncHandler(async (req, res) => {
  const pg = paging(req.body);
  const filter = { userType: { $in: ["User", "Customer Care"] } };
  if (req.body.departmentId) filter.departmentId = String(req.body.departmentId);
  const { items, totalPages } = await pagedResult(User, filter, "-password", pg);
  ok(res, "User list fetch successfully", { result: items, totalPages, users: items });
});

export const getUserById = asyncHandler(async (req, res) => {
  const { _id, userId } = req.body;
  const result = await User.findOne(_id ? { _id } : { userId }).select("-password").lean();
  if (!result) return fail(res, "User not found");
  ok(res, "User fetch successfully", { result, user: result });
});

export const getUserByDepartmentAndSubDepartment = asyncHandler(async (req, res) => {
  const { departmentId, subDepartmentId } = req.body;
  const filter = { isActive: true };
  if (departmentId) filter.departmentId = String(departmentId);
  if (subDepartmentId) filter.subDepartmentId = String(subDepartmentId);
  const result = await User.find(filter).select("-password").sort({ level: 1, userName: 1 }).lean();
  ok(res, "User list fetch successfully", { result, users: result });
});

export const searchUser = asyncHandler(async (req, res) => {
  const { searchString, userType } = req.body;
  const rx = { $regex: String(searchString || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const filter = { $or: [{ userName: rx }, { userId: rx }, { email: rx }, { designation: rx }] };
  if (userType) filter.userType = userType;
  const result = await User.find(filter).select("-password").lean();
  ok(res, "User list fetch successfully", { result, users: result });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { _id, userId } = req.body;
  const body = { ...req.body };
  if (!body.password) delete body.password;
  const result = await User.findOneAndUpdate(
    _id ? { _id } : { userId },
    { $set: body },
    { new: true, runValidators: true }
  ).select("-password");
  if (!result) return fail(res, "User not found");
  ok(res, "User updated successfully", { result });
});

export const editUserProfile = asyncHandler(async (req, res) => {
  const { userId, userName, email, mobileNumber, designation } = req.body;
  const result = await User.findOneAndUpdate(
    { userId },
    { $set: { userName, email, mobileNumber, designation } },
    { new: true }
  ).select("-password");
  if (!result) return fail(res, "User not found");
  ok(res, "Profile updated successfully", { result });
});

export const editProfileImage = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!req.file) return fail(res, "Only image and pdf are allowed");
  const result = await User.findOneAndUpdate(
    { userId },
    { $set: { profileImage: req.file.filename } },
    { new: true }
  ).select("-password");
  if (!result) return fail(res, "User not found");
  ok(res, "Profile image updated successfully", { result, imageUrl: req.file.filename });
});

export const getUserProfileImage = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const user = await User.findOne({ userId }).select("profileImage").lean();
  if (!user?.profileImage) return fail(res, "Profile image not found", 404);
  ok(res, "Profile image fetch successfully", { imageUrl: user.profileImage });
});

/** GET /get-image — serve the authenticated user's profile picture file */
export const getProfileImageFile = asyncHandler(async (req, res) => {
  const path = await import("node:path");
  const fs = await import("node:fs");
  const { env } = await import("../config/env.js");
  const user = await User.findOne({ userId: req.user?.userId }).select("profileImage").lean();
  const name = user?.profileImage || String(req.query.fileName || "").replace(/[^a-zA-Z0-9._-]/g, "");
  if (!name) return fail(res, "Profile image not found", 404);
  const root = path.resolve(process.cwd(), env.UPLOAD_DIR);
  const filePath = path.resolve(root, name);
  if (!filePath.startsWith(root) || !fs.existsSync(filePath)) return fail(res, "File not found", 404);
  res.sendFile(filePath);
});

function stripPassword(doc) {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  delete obj.password;
  return obj;
}
