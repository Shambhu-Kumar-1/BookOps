import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import user from "../models/user.js";
import { requestEmailOtp, verifyEmailOtp } from "../utils/emailOtp.js";
import slugify from "../utils/slug.js";

const createToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const toUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  slug: user.slug,
  businessName: user.businessName,
  businessDescription: user.businessDescription,
  brandTheme: user.brandTheme,
  brandAccent: user.brandAccent,
  timezone: user.timezone,
  googleCalendarConnected: user.googleCalendarConnected,
  googleCalendarId: user.googleCalendarId,
  payoutDetails: user.payoutDetails,
  stripeConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
});

export const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      businessName,
      businessDescription,
      timezone,
      emailOtp,
    } = req.body;
    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "nme, email, and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await user.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already Exist" });
    }

    const otpResult = await verifyEmailOtp({
      email: normalizedEmail,
      purpose: "registration",
      code: emailOtp,
      consume: true,
    });

    if (!otpResult.verified) {
      return res.status(400).json({
        message: otpResult.reason || "Email Verification is required",
      });
    }

    const baseslug = slugify(businessName || name) || "business";
    let finalslug = baseslug;
    let counter = 1;

    while (await user.findOne({ slug: finalslug })) {
      finalslug = `${baseslug}-${counter}`;
      counter += 1;
    }
    const hashPassword = await bcrypt.hash(password, 10);

    const createdUser = await user.create({
      name,
      email: normalizedEmail,
      password: hashPassword,
      slug: finalslug,
      businessName: businessName || "",
      businessDescription: businessDescription || '',
      timezone: timezone || "Asia/Kolkata",
    });

    const token = createToken(createdUser._id);

    res.status(201).json({
      message: "Registered Successfully",
      token,
      user: toUserResponse(createdUser),
    });
  } catch (error) {
    res.status(500).json({ message: "server error, error: error.message" });
  }
};

export const requestRegistrationOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }
    const existingUser = await user.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exist" });
    }

    const result = await requestEmailOtp({
      email: normalizedEmail,
      purpose: "registration",
    });
    res.json({ message: "verification code set", result });
  } catch (error) {
    res.status(503).json({ message: error.message });
  }
};

export const verifyRegistrationOtp = async (req, res) => {
  try {
    const { email, emailOtp } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail || !emailOtp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const existingUser = await user.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email already exist" });
    }

    const otpResult = await verifyEmailOtp({
      email: normalizedEmail,
      purpose: "registration",
      code: emailOtp,
      consume: false,
    });

    if (!otpResult.verified) {
      return res
        .status(400)
        .json({ message: otpResult.reason || "invalid OTP" });
    }

    res.json({ message: "OTP verified" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const foundUser = await user.findOne({ email: normalizedEmail });

    if (!foundUser) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const isMatch = await bcrypt.compare(password, foundUser.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createToken(foundUser._id);

    res.json({
      message: "LoggedIn successfully",
      token,
      user: toUserResponse(foundUser),
    });
  } catch (error) {
    res.status(500).json({ message: "server error", error: error.message });
  }
};

export const requestPasswordResetOtp = async (req, res) => {
  try {
    const { email } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail) {
      return res.status(400).json({ message: "Email is required" });
    }

    const existingUser = await user.findOne({ email: normalizedEmail });
    if (!existingUser) {
      return res
        .status(404)
        .json({ message: "No account found with this email" });
    }

    const result = await requestEmailOtp({
      email: normalizedEmail,
      purpose: "password-reset",
    });
    res.json({ message: "Verification code sent", result });
  } catch (error) {
    res.status(503).json({ message: error.message });
  }
};

export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, emailOtp } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail || !emailOtp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const existingUser = await user.findOne({ email: normalizedEmail });
    if (!existingUser) {
      return res
        .status(404)
        .json({ message: "No account found with this email" });
    }

    const otpResult = await verifyEmailOtp({
      email: normalizedEmail,
      purpose: "password-reset",
      code: emailOtp,
      consume: false,
    });

    if (!otpResult.verified) {
      return res
        .status(400)
        .json({ message: otpResult.reason || "Invalid OTP" });
    }

    res.json({ message: "OTP verified" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, emailOtp, newPassword } = req.body;
    const normalizedEmail = email?.toLowerCase().trim();

    if (!normalizedEmail || !emailOtp || !newPassword) {
      return res
        .status(400)
        .json({ message: "Email, OTP, and new password are required" });
    }

    if (String(newPassword).length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const foundUser = await user.findOne({ email: normalizedEmail });
    if (!foundUser) {
      return res
        .status(404)
        .json({ message: "No account found with this email" });
    }

    const otpResult = await verifyEmailOtp({
      email: normalizedEmail,
      purpose: "password-reset",
      code: emailOtp,
      consume: true,
    });

    if (!otpResult.verified) {
      return res
        .status(400)
        .json({ message: otpResult.reason || "Invalid or expired OTP" });
    }

    foundUser.password = await bcrypt.hash(newPassword, 10);
    await foundUser.save();

    res.json({ message: "Password reset successfully. Please log in." });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const foundUser = await user.findById(req.user.id).select("-password");

    if (!foundUser) {
      return res.status(404).json({ message: "User not Found" });
    }

    res.json({ user: toUserResponse(foundUser) });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      businessName,
      businessDescription,
      timezone,
      brandTheme,
      brandAccent,
    } = req.body;

    const foundUser = await user.findById(req.user.id);
    if (!foundUser) {
      return res.status(404).json({ message: "User not found" });
    }

    if (businessName !== undefined) foundUser.businessName = businessName;
    if (businessDescription !== undefined)
      foundUser.businessDescription = businessDescription;
    if (timezone !== undefined) foundUser.timezone = timezone;
    if (brandTheme !== undefined) foundUser.brandTheme = brandTheme;
    if (brandAccent !== undefined) foundUser.brandAccent = brandAccent;

    const baseSlug =
      slugify(foundUser.businessName || foundUser.name) || "business";
    let finalSlug = baseSlug;
    let counter = 1;

    while (
      await user.findOne({ slug: finalSlug, _id: { $ne: foundUser._id } })
    ) {
      finalSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    foundUser.slug = finalSlug;

    await foundUser.save();

    res.json({
      message: "Profile updated successfully",
      user: toUserResponse(foundUser),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
