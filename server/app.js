import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// Import all routers
import deletePageRouter from "./src/routes/delete-page.js";
import enhancedRoutingRouter from "./src/routes/enhanced-routing-routes.js";
import documentRouter from "./src/routes/document-management-routes.js";
import flowiseDocumentsRouter from "./src/routes/flowise-documents-routes.js";
import chatbotRouter from "./src/routes/chatbot-routes.js";
import documentNumberingRouter from "./src/routes/document-numbering-routes.js";
import sectorsRouter from "./src/routes/sectors.js";
import organizationsRouter from "./src/routes/organizations.js";
import sectorManagementRouter from "./src/routes/sector-management-routes.js";
import pagesRouter from "./src/routes/pages-routes.js";
import pathConfigurationsRouter from "./src/routes/path-configurations-routes.js";
import disciplineDocumentPathsRouter from "./src/routes/discipline-document-paths-routes.js";
import accordionSectionsRouter from "./src/routes/accordion-sections-routes.js";
import emailSendRoutes from "./src/routes/email-send-routes.js";
import processRouter from "./src/routes/process-routes.js";
import approvalsRouter from "./src/routes/approvals-routes.js";
import drawingAnalysisRouter from "./src/routes/ai-document-analysis-routes.js";

import correspondenceAgentRouter from "./src/routes/correspondence-agent-routes.js";
import promptsRouter from "./src/routes/prompts-routes.js";
import timesheetRouter from "./src/routes/timesheet-routes.js";
import externalApiRouter from "./src/routes/external-api-routes.js";
import simpleExternalApiRouter from "./src/routes/simple-external-api-routes.js";
import testRouter from "./src/routes/test-routes.js";
import tavilyTestRouter from "./src/routes/tavily-test-routes.js";

import procurementRouter from "./src/routes/procurement-routes.js";
import procurementTemplateRouter from "./src/routes/procurement-template-routes.js";
import contractorsRouter from "./src/routes/contractors-routes.js";
import maintenanceRouter from "./src/routes/maintenance-routes.js";
import projectRouter from "./src/routes/project-routes.js";
import scopeOfWorkRouter from "./src/routes/scope-of-work-routes.js";
import agentsRouter from "./src/routes/agents-routes.js";
import travelRouter from "./src/routes/travel-routes.js";

// Import the tender integration router at the top
import tenderIntegrationRouter from "./src/routes/tender-integration-routes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from root directory
dotenv.config({ path: path.join(__dirname, "..", ".env") });

const app = express();

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] 🔗 REQUEST: ${req.method} ${req.originalUrl}`);
  console.log(`[${new Date().toISOString()}] 📡 HOSTNAME: ${req.hostname}:${process.env.PORT || 3060}`);
  console.log(`[${new Date().toISOString()}] 🌐 USER AGENT: ${req.get('User-Agent')}`);
  console.log(`[${new Date().toISOString()}] 📍 FULL URL: ${req.protocol}://${req.get('host')}${req.originalUrl}`);
  console.log(`[${new Date().toISOString()}] ===========================`);
  next();
});

// === DEV MODE AUTHENTICATION BYPASS ===
const devAuthBypass = process.env.NODE_ENV === 'development' && process.env.BYPASS_AUTH === 'true';
if (devAuthBypass) {
  console.log('🚧 DEV MODE: Authentication bypass enabled for development');
  console.log('⚠️  WARNING: This should only be used during development!');
}

// Middleware to parse JSON bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dev mode authentication bypass middleware
if (devAuthBypass) {
  app.use('/api/chat', (req, res, next) => {
    console.log(`🔓 DEV BYPASS: ${req.method} ${req.path} - Authentication bypassed`);
    req.user = {
      id: 'dev-user-001',
      email: 'dev@localhost',
      name: 'Development User'
    };
    next();
  });

  app.use('/api/flowise', (req, res, next) => {
    console.log(`🔓 DEV BYPASS: ${req.method} ${req.path} - Authentication bypassed`);
    req.user = {
      id: 'dev-user-001',
      email: 'dev@localhost',
      name: 'Development User'
    };
    next();
  });
}

// Use the new delete-page router
app.use("/api", deletePageRouter);

// Use the enhanced routing router
app.use("/api/routing", enhancedRoutingRouter);

// Use the new document router
app.use("/api/documents", documentRouter);

// Use the new flowise documents router
app.use("/api/flowise-documents", flowiseDocumentsRouter);

// Use the chatbot router
app.use("/api", chatbotRouter);

// Use the document numbering router
app.use("/api/document-numbering", documentNumberingRouter);

// Use the sectors router
app.use("/api/sectors", sectorsRouter);

// Use the organizations router (British spelling)
app.use("/api/organizations", organizationsRouter);

// Add alias for American spelling
app.use("/api/organizations", organizationsRouter);

// Use the sector management router (includes pages routes)
app.use("/api", sectorManagementRouter);

// Use the pages router
app.use("/api/pages", pagesRouter);

// Use the path configurations router
app.use("/api", pathConfigurationsRouter);

// Use the discipline-document paths router
app.use("/api", disciplineDocumentPathsRouter);

// Use the accordion sections router
app.use("/api/accordion-sections", accordionSectionsRouter);

// Email send routes (POST /api/email/send)
// Mounted to expose sending-side MVP endpoint.
app.use("/api/email", emailSendRoutes);

// Use the process router for file and email processing
app.use("/api", processRouter);

// Use the approvals router (approvals workflow)
app.use("/api", approvalsRouter);

// Use the drawing analysis router
app.use("/api", drawingAnalysisRouter);

// Use the drawing analysis router again on different path
app.use("/api/drawing-comparison", drawingAnalysisRouter);

// Use the prompts router
app.use("/api/prompts", promptsRouter);

// Use the timesheet router
app.use("/api", timesheetRouter);

// Use the external API router
app.use("/api/external-apis", externalApiRouter);

// Use the simple external API router
app.use("/api/simple-external-apis", simpleExternalApiRouter);

// Use the correspondence agent router
app.use("/api/chat/agent", correspondenceAgentRouter);

// Use the test router
app.use("/api", testRouter);

// Use the Tavily test router
app.use("/api/tavily", tavilyTestRouter);

// Use the procurement router
app.use("/api/procurement", procurementRouter);

// Use the procurement template router
app.use("/api/procurement-templates", procurementTemplateRouter);

// Use the contractors router
app.use("/api/contractors", contractorsRouter);

// Use the maintenance router
app.use("/api/maintenance", maintenanceRouter);

// Use the project router
app.use("/api", projectRouter);

// Use the scope of work router
app.use("/api", scopeOfWorkRouter);

// Use the agents router
app.use("/api/agents", agentsRouter);

// Use the travel router
app.use("/api/travel-requests", travelRouter);

// Use the tender integration router
app.use("/api/tender-integration", tenderIntegrationRouter);

// Helper function to get site URL based on environment
function getSiteUrl(req) {
  if (process.env.NODE_ENV === "production") {
    return "https://construct-ai.onrender.com";
  }
  return process.env.SITE_URL || "http://localhost:3003";
}

// Helper function to get customer ID from hostname
function getCustomerId(hostname) {
  console.log("Extracting customer ID from hostname:", hostname);

  // For local development
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    console.log("Local development detected, returning null customer ID");
    return null;
  }

  // Extract customer ID from subdomain (e.g., customer1.construct-ai.onrender.com)
  const subdomain = hostname.split(".")[0];
  console.log("Extracted subdomain:", subdomain);

  // If hostname is construct-ai.onrender.com (no subdomain), return null
  if (subdomain === "construct-ai") {
    console.log("Main domain detected, using default configuration");
    return null;
  }

  return subdomain;
}

// Helper function to get Supabase config
function getCustomerConfig(customerId, req) {
  console.log("Getting config for customer ID:", customerId);

  // Log available environment variables (safely)
  const envVars = Object.keys(process.env)
    .filter((key) => key.startsWith("SUPABASE_"))
    .map((key) => {
      return {
        name: key,
        exists: true,
        hasValue: !!process.env[key],
        valuePrefix: process.env[key]
          ? `${process.env[key].substring(0, 10)}...`
          : "undefined",
      };
    });
  console.log("Available Supabase environment variables:", envVars);

  // Get the appropriate site URL
  const siteUrl = getSiteUrl(req);
  console.log("Using site URL:", siteUrl);

  // For the main domain or no customer ID, use default configuration
  if (!customerId) {
    console.log("Using default Supabase configuration");
    const config = {
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
      siteUrl: siteUrl,
    };
    console.log("Configuration check:", {
      hasUrl: !!config.url,
      hasAnonKey: !!config.anonKey,
      siteUrl: config.siteUrl,
      urlPrefix: config.url ? `${config.url.substring(0, 10)}...` : "undefined",
      keyPrefix: config.anonKey
        ? `${config.anonKey.substring(0, 5)}...`
        : "undefined",
    });
    return config;
  }

  // Get customer-specific configuration
  const customerUrlKey = `SUPABASE_URL_${customerId.toUpperCase()}`;
  const customerAnonKey = `SUPABASE_ANON_KEY_${customerId.toUpperCase()}`;

  console.log("Looking for customer-specific keys:", {
    urlKey: customerUrlKey,
    anonKey: customerAnonKey,
    urlExists: !!process.env[customerUrlKey],
    anonKeyExists: !!process.env[customerAnonKey],
  });

  // If customer-specific config not found, fall back to default
  if (!process.env[customerUrlKey] || !process.env[customerAnonKey]) {
    console.log("Customer-specific configuration not found, using default");
    return {
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
      siteUrl: siteUrl,
    };
  }

  return {
    url: process.env[customerUrlKey],
    anonKey: process.env[customerAnonKey],
    siteUrl: siteUrl,
  };
}

// Serve static files from client build directory
// When running from server directory (blueprint), client files are at ../client/dist2
app.use(express.static(path.join(__dirname, "../client/dist2")));

// Serve static assets from client public directory (images, etc.)
app.use(express.static(path.join(__dirname, "../client/public")));

// Fallback for React Router - serve index.html for non-API routes
app.get(/.*/, (req, res, next) => {
  // Skip API routes
  if (req.path.startsWith("/api")) {
    return next();
  }

  // Serve index.html for all other routes (React Router)
  res.sendFile(path.join(__dirname, "../client/dist2/index.html"), (err) => {
    if (err) {
      console.error("Error serving index.html:", err);
      res.status(500).send("Server Error");
    }
  });
});

export { app, getCustomerConfig, getCustomerId, getSiteUrl };
