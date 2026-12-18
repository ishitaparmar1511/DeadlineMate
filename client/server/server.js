import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import assignmentRoutes from "./routes/assignmentRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Assignment API routes
app.use("/api/assignments", assignmentRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("DeadlineMate backend is working! 🌿");
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully! 🌿");
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });

// Start server
app.listen(PORT, () => {
  console.log(`DeadlineMate server running on port ${PORT}`);
});