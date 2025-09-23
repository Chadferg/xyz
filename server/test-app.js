// Simple test version of app.js to isolate ES module issues
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Test each import individually
console.log("Testing individual imports:");

try {
  const { default: chatbotRouter } = await import("./src/routes/chatbot-routes.js");
  console.log("✅ chatbot-routes.js loaded");
} catch (e) {
  console.log("❌ chatbot-routes.js failed:", e.message);
}

console.log("All imports tested");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Test app working" });
});

export default app;
