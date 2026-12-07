import bcrypt from "bcryptjs";
import crypto from "crypto";
import EmailOtp from "../models/EmailOtp.js";
import { sendOtpNotification } from "./bookingnotifications.js";

const OTP_TTL_MINUTES = 10;
const MAX_ATTEMPT = 5;
const normalizeEmail = (email = "") => email.toLowerCase().trim();

const createCode = () => crypto.randomInt(100000, 1000000).toString();

export const requestEmailOtp = async ({ email, purpose }) => {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    throw new Error("Email is required");
  }

  const code = createCode();
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
  await EmailOtp.deleteMany({
    email: normalized,
    purpose,
    consumeAt: null,
  });
  await EmailOtp.create({
    email: normalized,
    purpose,
    codeHash,
    expiresAt,
  });

  await sendOtpNotification({ email: normalized, purpose, code });

  return {
    sent: true,
    email: normalized,
    expiresInMinutes: OTP_TTL_MINUTES,
  };
};

export const verifyEmailOtp = async ({
  email,
  purpose,
  code,
  consume = false,
}) => {
  const normalized = normalizeEmail(email);
  if (!normalized || !code) {
    return { verified: false, reason: "Email and OTP are required" };
  }
  const record = await EmailOtp.findOne({
    email: normalized,
    purpose,
    consumeAt: null,
    expiresAt: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  if (!record) {
    return { verified: false, reason: "OTP expired o not Found" };
  }

  if (record.attempts >= MAX_ATTEMPT) {
    return {
      verified: false,
      reason: "Too many OTP attempts. Request a new code.",
    };
  }

  const isMatch = await bcrypt.compare(String(code).trim(), record.codeHash);
  if (!isMatch) {
    record.attempts += 1;
    await record.save();
    return { verified: false, reason: "Invalid OTP" };
  }

  if (consume) {
    record.consumeAt = new Date();
    await record.save();
  }

  return { verified: true, email: normalized };
};
