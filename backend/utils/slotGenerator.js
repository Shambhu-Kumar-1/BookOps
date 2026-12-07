import Availibility from "../models/Availibility.js";
import Booking from "../models/Booking.js";
import { timeOverlap } from "./overLap.js";
import { getDayOfWeek, minutesToTime, timeToMinutes } from "./time.js";

export const generateSlot = async (userId, service, date) => {
  const dayOfWeek = getDayOfWeek(date);
  const availibility = await Availibility.findOne({ userId, dayOfWeek });

  if (!availibility || !availibility.slots?.length) {
    return [];
  }

  const booking = await Booking.find({
    userId,
    date,
    $or: [
      { status: "confirmed" },
      {
        status: "pending_payment",
        createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) },
      },
    ],
  });

  const slots = [];

  availibility.slots.forEach((window) => {
    let cursor = timeToMinutes(window.startTime);
    const end = timeToMinutes(window.endTime);

    while (cursor + service.duration <= end) {
      const startTime = minutesToTime(cursor);
      const endTime = minutesToTime(cursor + service.duration);
      const hasConflict = booking.some((b) =>
        timeOverlap(startTime, endTime, b.startTime, b.endTime),
      );

      if (!hasConflict) {
        slots.push({ startTime, endTime });
      }

      cursor += service.duration;
    }
  });

  return slots;
};
