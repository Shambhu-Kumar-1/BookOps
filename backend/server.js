import express from "express";
import cors from "cors";
import "dotenv/config";
import http from "http";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import availibilityRoutes from "./routes/availibilityRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";
import adminRoutes from './routes/adminRoutes.js'

const PORT = process.env.PORT || 5000;
const app = express();

//Middleware

app.use(cors());
app.use(express.json());

//DB

app.use(async (req, res, next) => {
  if (req.path === "/") return next();
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    res.status(500).json({ message: "Database connection error", error: error.message });
  }
});

//Routes

app.get("/", (req, res) => {
  res.send("API WORKING");
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/availability", availibilityRoutes);
app.use("/api/availibility", availibilityRoutes);
app.use("/api/integration", integrationRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/public", publicRoutes);
app.use("/public", publicRoutes);

const server = http.createServer(app);

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`port ${PORT} is already in use`);
    process.exit(1);
  }
  throw error;
});

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`server started on http://localhost:${PORT}`);
  });
}

export default app;
