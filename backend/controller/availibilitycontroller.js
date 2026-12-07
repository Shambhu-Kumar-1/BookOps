import Availibility from "../models/Availibility.js";
import { isValidTimeRange } from "../utils/time.js";

export const listAvailibility = async (req, res) => {
  try {
    const availability = await Availibility.find({ userId: req.user.id }).sort({
      dayOfWeek: 1,
    });
    res.json({ availability });
  } catch (error) {
    res.status(500).json({ message: "server error", error: error.message });
  }
};

export const saveAvailibility = async (req, res) => {
  try {
    const { dayOfWeek, slots } = req.body;
    if (dayOfWeek === undefined || dayOfWeek < 0 || dayOfWeek > 6) {
      return res.status(400).json({ message: "valid day of week is required" });
    }

    const cleanSlots = (slots || []).filter(
      (slots) =>
        slots.startTime &&
        slots.endTime &&
        isValidTimeRange(slots.startTime, slots.endTime),
    );

    const availability = await Availibility.findOneAndUpdate(
      { userId: req.user.id, dayOfWeek },
      { slots: cleanSlots },
      { new: true, upsert: true },
    );
    res.json({ message: "Availability saved", availability });
  } catch (error) {
    res.status(500).json({message: 'Server Error', error: error.message})
  }
};
