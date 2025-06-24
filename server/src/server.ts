import express from "express";
import cors from "cors";
import { authenticateToken } from "../middleware/auth";
import { generalLimiter } from "../middleware/rateLimiter";

// Import route modules
import stakingRoutes from "./routes/staking.routes";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(generalLimiter);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// ✅ Staking API
app.use("/api/staking", stakingRoutes);

// Protected route example
app.get("/api/protected", authenticateToken, (req, res) => {
  res.json({ message: "Access granted", user: req.user });
});

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Error:", err);
    res.status(500).json({ error: "Internal server error" });
  },
);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
