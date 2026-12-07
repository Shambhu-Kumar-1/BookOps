import client from "./client";

export const register = (data) => client.post("/auth/register", data);
export const requestRegistrationOtp = (email) =>
  client.post("/auth/register/request-otp", { email });
export const verifyRegistrationOtp = (data) =>
  client.post("/auth/register/verify-otp", data);
export const login = (data) => client.post("/auth/login", data);
export const requestPasswordResetOtp = (email) =>
  client.post("/auth/forgot-password/request-otp", { email });
export const verifyPasswordResetOtp = (data) =>
  client.post("/auth/forgot-password/verify-otp", data);
export const resetPassword = (data) =>
  client.post("/auth/forgot-password/reset", data);
export const getMe = () => client.get("/auth/me");
export const updateProfile = (data) => client.put("/auth/profile", data);