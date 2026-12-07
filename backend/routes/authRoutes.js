import express from "express";
import {
  getMe,
  loginUser,
  registerUser,
  requestPasswordResetOtp,
  requestRegistrationOtp,
  resetPassword,
  updateProfile,
  verifyPasswordResetOtp,
  verifyRegistrationOtp,
} from "../controller/authController.js";

import auth from "../middleware/auth.js";
const router = express.Router();

router.post("/register", registerUser);
router.post("/register/request-otp", requestRegistrationOtp);
router.post("/register/verify-otp", verifyRegistrationOtp);
router.post("/login", loginUser);
router.post("/forgot-password/request-otp", requestPasswordResetOtp);
router.post("/forgot-password/verify-otp", verifyPasswordResetOtp);
router.post("/forgot-password/reset", resetPassword);
router.get("/me", auth, getMe);
router.put("/profile", auth, updateProfile);

export default router;