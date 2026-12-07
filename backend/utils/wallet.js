import walletTransaction from "../models/walletTransaction.js";
import Withdrawal from "../models/withdrawal.js";

export const createBookingPayoutTransaction = async (booking, description) => {
  if (!booking?.providerPayoutAmount) {
    return null;
  }

  try {
    return await walletTransaction.create({
      userId: booking.user.id,
      bookingId: booking._id,
      type: "booking_payout",
      amount: booking.providerPayoutAmount,
      currency: booking.currency,
      status: "available",
      description: description || "Booking payout after platform fee",
    });
  } catch (error) {
    if (error.code === 11000) {
      return walletTransaction.findOne({
        bookingId: booking._id,
        type: "booking_payout",
      });
    }

    throw error;
  }
};

export const getWalletSummary = async (userId) => {
  const [rows, WithdrawalRows] = await Promise.all([
    walletTransaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]),

    Withdrawal.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$status",
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const totals = rows.reduce(
    (acc, row) => ({ ...acc, [row._id]: row.total }),
    {},
  );
  const withdrawalTotals = WithdrawalRows.reduce(
    (acc, row) => ({ ...acc, [row._id]: row.total }),
    {},
  );
  const earned = totals.booking_payout || 0;
  const held = totals.withdrawal_hold || 0;
  const reversed = totals.withdrawal_reversal || 0;
  const pendingWithdrawals =
    (withdrawalTotals.pending || 0) + (withdrawalTotals.processing || 0);
  const paidWithdrawals = withdrawalTotals.paid || 0;

  return {
    earned,
    withdrawnOrPending: held - reversed,
    pendingWithdrawals,
    paidWithdrawals,
    available: Math.max(0, earned - held + reversed),
  };
};
