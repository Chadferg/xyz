import express from "express";
import dotenv from "dotenv";
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

// Load environment variables
dotenv.config({ path: '../../.env' });

// Create Supabase client
let supabase = null;

function getSupabase() {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }

    supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });
  }
  return supabase;
}

// GET /api/governance-templates
// Returns all governance document templates
router.get("/governance-templates", async (req, res) => {
  try {
    console.log("[TemplateRoutes] Fetching governance templates...");
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("governance_document_templates")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[TemplateRoutes] Database error:", error);
      return res.status(500).json({
        error: "Failed to fetch templates",
        details: error.message
      });
    }

    console.log(`[TemplateRoutes] Found ${data?.length || 0} templates`);
    res.json(data || []);

  } catch (err) {
    console.error("[TemplateRoutes] Unexpected error:", err);
    res.status(500).json({
      error: "Internal server error",
      details: err.message
    });
  }
});

// GET /api/template-categories
// Returns all template categories with template counts
router.get("/template-categories", async (req, res) => {
  try {
    console.log("[TemplateRoutes] Fetching template categories...");
    const supabase = getSupabase();

    // First load template categories
    const { data: categories, error: catError } = await supabase
      .from("template_categories")
      .select("*")
      .order("name");

    if (catError) {
      console.error("[TemplateRoutes] Categories error:", catError);
      return res.status(500).json({
        error: "Failed to fetch categories",
        details: catError.message
      });
    }

    // Calculate actual template counts for each category
    const { data: templates, error: tempError } = await supabase
      .from("governance_document_templates")
      .select("category");

    if (tempError) {
      console.error("[TemplateRoutes] Templates error:", tempError);
      // Don't fail completely - just use default counts
    }

    // Calculate counts
    const categoryCounts = {};
    if (templates) {
      templates.forEach(template => {
        if (template.category) {
          categoryCounts[template.category] = (categoryCounts[template.category] || 0) + 1;
        }
      });
    }

    // Update categories with actual counts
    const categorizedCategories = categories.map(category => ({
      ...category,
      count: categoryCounts[category.id] || category.count || 0
    }));

    console.log(`[TemplateRoutes] Found ${categorizedCategories.length} categories`);
    res.json(categorizedCategories);

  } catch (err) {
    console.error("[TemplateRoutes] Unexpected error:", err);
    res.status(500).json({
      error: "Internal server error",
      details: err.message
    });
  }
});

export default router;
