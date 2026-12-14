import { z } from "zod";
import User from "../models/User.js";
import { Otp } from "../models/Meta.js";
import { asyncHandler, ok, fail } from "../utils/asyncHandler.js";
import { signToken, setAuthCookie } from "../utils/jwt.js";

const loginSchema = z.object({
  userId: z.string().min(2).max(60),
  password: z.string().min(4).max(128),
});

export const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, "Please provide userId and password");
  const user = await User.findOne({ userId: parsed.data.userId }).select("+password");
  if (!user || !user.isActive) return fail(res, "Invalid userId or password");
  const valid = await user.comparePassword(parsed.data.password);
  if (!valid) return fail(res, "Invalid userId or password");
  const userDetails = {
    userId: user.userId,
    name: user.userName,
    email: user.email,
    userType: user.userType,
    departmentId: user.departmentId,
    subDepartmentId: user.subDepartmentId,
    postId: user.postId,
    level: user.level,
  };
  const jwtToken = signToken(userDetails);
  setAuthCookie(res, jwtToken);
  ok(res, "Login successfully", { jwtToken, userDetails });
});

const registerSchema = z.object({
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
});

/** legacy /user/registration: first-run admin bootstrap */
export const registration = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const exists = await User.findOne({ userId: parsed.data.userId });
  if (exists) return fail(res, "User with this userId already exists");
  const user = await User.create(parsed.data);
  ok(res, "Registration completed successfully", {
    userDetails: { userId: user.userId, name: user.userName, email: user.email, userType: user.userType },
  });
});

const resetSchema = z.object({
  userId: z.string().min(2).max(60),
  oldPassword: z.string().min(4).max(128),
  newPassword: z.string().min(8).max(128),
});

export const resetPassword = asyncHandler(async (req, res) => {
  const parsed = resetSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const user = await User.findOne({ userId: parsed.data.userId }).select("+password");
  if (!user) return fail(res, "User not found");
  const valid = await user.comparePassword(parsed.data.oldPassword);
  if (!valid) return fail(res, "Old password is incorrect");
  user.password = parsed.data.newPassword;
  await user.save();
  ok(res, "Password reset successfully");
});

const forgetSchema = z.object({
  mobileNumber: z.string().regex(/^\d{10}$/),
  otp: z.string().regex(/^\d{6}$/),
  newPassword: z.string().min(8).max(128),
});

export const forgetPassword = asyncHandler(async (req, res) => {
  const parsed = forgetSchema.safeParse(req.body);
  if (!parsed.success) return fail(res, parsed.error.issues[0].message, 400);
  const record = await Otp.findOne({
    mobileNumber: parsed.data.mobileNumber,
    purpose: "forget-password",
    otp: parsed.data.otp,
    consumed: false,
  }).sort({ createdAt: -1 });
  if (!record || record.expiresAt < new Date()) return fail(res, "Invalid or expired OTP");
  record.consumed = true;
  await record.save();
  const user = await User.findOne({ mobileNumber: parsed.data.mobileNumber }).select("+password");
  if (!user) return fail(res, "No account found for this mobile number");
  user.password = parsed.data.newPassword;
  await user.save();
  ok(res, "Password reset successfully");
});
