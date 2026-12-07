import user from "../models/user.js";
import { getGoogleAuthUrl, getGoogleTokens } from "../utils/googlecalendar.js";

export const getGoogleConnectUrl = async (req, res) => {
  if (
    !process.env.GOOGLE_CLIENT_ID ||
    !process.env.GOOGLE_CLIENT_SECRET ||
    !process.env.GOOGLE_REDIRECT_URI
  ) {
    return res
      .status(503)
      .json({ message: "Google calendar is not Configured Yet" });
  }

  res.json({ url: getGoogleAuthUrl(req.user.id) });
};

export const handleGoogleCallback = async (req, res) => {
  const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
  try {
    const { code, state } = req.query;
    if (!code || !state) {
      return res.redirect(`${clientUrl}/profile?calendar=failed`);
    }

    const tokens = await getGoogleTokens(code);
    if (!tokens.refresh_token) {
      return res.redirect(
        `${clientUrl}/profile?calendar=missing-refresh-token`,
      );
    }

    await user.findByIdAndUpdate(state, {
      googleRefreshToken: tokens.refresh_token,
      googleCalendarConnected: true,
      googleCalendarId: "primary",
    });

    return res.redirect(`${clientUrl}/profile?calendar=connected`);
  } catch (error) {
    console.error("Google Calendar callback error:", error.message);
    return res.redirect(`${clientUrl}/profile?calendar=failed`);
  }
};
