import Express from "express";
import {
  getPaymentOverview,
  requestWithdrawal,
  updatePayoutDetails,
} from "../controller/paymentController.js";
import auth from "../middleware/auth.js";

const router = Express.Router();

router.get("/", auth, getPaymentOverview);
router.put("/payout-details", auth, updatePayoutDetails);
router.post("/withdrawal", auth, requestWithdrawal);

export default router;
