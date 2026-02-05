import dns from "node:dns/promises";

// Force Node to use public DNS servers
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { serve } from "inngest/express";
import dotenv from "dotenv";

// Routes
import userRoutes from "./routes/user.js";
import ticketRoutes from "./routes/ticket.js";

// Inngest
import { inngest } from "./inngest/client.js";
import { onUserSignup } from "./inngest/functions/on-signup.js";
import { onTicketCreated } from "./inngest/functions/on-ticket-create.js";

dotenv.config();

// ⚠️ Safety checks for critical env variables
if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not defined");
if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not defined");
if (!process.env.GEMINI_API_KEY) console.warn("GEMINI_API_KEY not set. AI will not work.");
if (!process.env.MAILTRAP_SMTP_HOST) console.warn("Mailtrap env not set. Email will fail.");

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", userRoutes);
app.use("/api/tickets", ticketRoutes);

// Inngest webhook endpoint
app.use(
  "/api/inngest",
  serve({
    client: inngest,
    functions: [onUserSignup, onTicketCreated],
  })
);

// MongoDB connection and server start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// Optional: basic health check
app.get("/", (req, res) => res.send("🎫 Ticketing System API is running"));
