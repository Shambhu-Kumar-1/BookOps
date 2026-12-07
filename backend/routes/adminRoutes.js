import express from "express";
import {
  getAdminDashboard,
  loginAdmin,
  updateWithdrawalStatus,
} from "../controller/adminController.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.get("/dashboard", adminAuth, getAdminDashboard);
router.patch("/withdrawal/:id", adminAuth, updateWithdrawalStatus);
router.patch("/withdrawals/:id", adminAuth, updateWithdrawalStatus);

export default router;
