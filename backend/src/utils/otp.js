import crypto from "node:crypto";
import { Otp } from "../models/Meta.js";

export const OTP_PURPOSE = {
  RAISE: "raise-complaint",
  TRACK: "track-complaint",
  FORGOT: "forget-password",
};

/** per-mobile daily attempt limit, mirroring the legacy behaviour */
const MAX_ATTEMPTS_PER_DAY = 5;

export async function issueOtp(mobileNumber, purpose) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const issued = await Otp.countDocuments({ mobileNumber, purpose, createdAt: { $gte: since } });
  if (issued >= MAX_ATTEMPTS_PER_DAY) {
    return { ok: false, message: "You have been already used all otp attempt, Please try again after 24 Hours" };
  }
  const otp = String(crypto.randomInt(100000, 1000000));
  await Otp.create({ mobileNumber, purpose, otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) });
  // In production, hand this to an SMS gateway. The legacy backend logged it too.
  console.info(`[otp] ${purpose} → +91${mobileNumber}: ${otp}`);
  return { ok: true, otp };
}

export async function verifyOtp(mobileNumber, otp, purpose) {
  const record = await Otp.findOne({ mobileNumber, purpose, otp, consumed: false })
    .sort({ createdAt: -1 })
    .exec();
  if (!record || record.expiresAt < new Date()) return false;
  record.consumed = true;
  await record.save();
  return true;
}
