import express from "express";
import { getSupabaseClient } from "../src/utils/supabaseClient.js";
import configRouter from "../api/document-numbering/config.js";

const router = express.Router();

// Mount config routes
router.use('/config', configRouter);

// Initialize Supabase client
const supabase = getSupabaseClient();

/**
 * GET /api/document-numbering/types
 * Get document types for a specific discipline and organization
 */
router.get("/types", async (req, res) => {
  try {
    const { discipline_code, organization_id, company_id } = req.query;

    console.log("[document-numbering-routes] Request parameters:", {
      discipline_code,
      organization_id,
      company_id,
    });

    // Validate required parameters - now prioritize organization_id over company_id
    if (!discipline_code) {
      return res.status(400).json({
        error: "Missing required parameter: discipline_code",
      });
    }

    // Check if we have either organization_id or company_id
    if (!organization_id && !company_id) {
      return res.status(400).json({
        error:
          "Missing required parameters: either organization_id or company_id must be provided",
      });
    }

    // Prioritize organization_id over company_id for the new organization-first approach
    let effectiveOrganizationId = organization_id;
    let effectiveCompanyId = company_id;

    console.log(
      "[document-numbering-routes] ID resolution (organization-first approach):"
    );
    console.log("  - Provided organization_id:", organization_id);
    console.log("  - Provided company_id:", company_id);

    // If no organization_id but we have company_id, use company_id as organization_id for backward compatibility
    if (!effectiveOrganizationId && effectiveCompanyId) {
      console.log(
        "[document-numbering-routes] No organization_id provided, using company_id as organization_id for backward compatibility"
      );
      effectiveOrganizationId = effectiveCompanyId;
    }

    console.log("[document-numbering-routes] Final effective IDs:");
    console.log("  - effectiveOrganizationId:", effectiveOrganizationId);
    console.log("  - effectiveCompanyId:", effectiveCompanyId);

    console.log("[document-numbering-routes] Fetching document types for:", {
      discipline_code,
      effectiveOrganizationId,
      effectiveCompanyId,
    });

    // First try to get organization-specific document types using the effective organization ID
    console.log(
      "[document-numbering-routes] Executing organization-specific query..."
    );
    let { data, error } = await supabase
      .from("document_types_by_discipline")
      .select(
        `
                id,
                document_type_code,
                document_type,
                numbering_pattern,
                numbering_explanation,
                discipline_code,
                company_id,
                organization_id
            `
      )
      .eq("discipline_code", discipline_code)
      .eq("organization_id", effectiveOrganizationId);

    console.log(
      "[document-numbering-routes] Organization-specific query results:",
      { dataCount: data?.length, error }
    );
    if (error) throw error;

    // If we found organization-specific records, use them regardless of company_id
    // This allows organization-level document types to work even if they have a company_id set
    if (data && data.length > 0) {
      console.log(
        "[document-numbering-routes] Found organization-specific document types, using them"
      );
    } else {
      // If no organization-specific records found, try with company_id if we have one
      if (
        effectiveCompanyId &&
        effectiveCompanyId !== effectiveOrganizationId
      ) {
        console.log(
          "[document-numbering-routes] No organization-specific records found, trying company-specific records..."
        );
        const { data: companyData, error: companyError } = await supabase
          .from("document_types_by_discipline")
          .select(
            `
                        id,
                        document_type_code,
                        document_type,
                        numbering_pattern,
                        numbering_explanation,
                        discipline_code,
                        company_id,
                        organization_id
                    `
          )
          .eq("discipline_code", discipline_code)
          .eq("company_id", effectiveCompanyId);

        console.log(
          "[document-numbering-routes] Company-specific query results:",
          { dataCount: companyData?.length, error: companyError }
        );
        if (companyError) throw companyError;

        data = companyData;
      }
    }

    // If still no records found, fall back to global records (both company_id and organization_id = null)
    if (!data || data.length === 0) {
      console.log(
        "[document-numbering-routes] No specific records found, trying global records..."
      );
      const { data: globalData, error: globalError } = await supabase
        .from("document_types_by_discipline")
        .select(
          `
                    id,
                    document_type_code,
                    document_type,
                    numbering_pattern,
                    numbering_explanation,
                    discipline_code,
                    company_id,
                    organization_id
                `
        )
        .eq("discipline_code", discipline_code)
        .is("company_id", null)
        .is("organization_id", null);

      console.log("[document-numbering-routes] Global query results:", {
        dataCount: globalData?.length,
        error: globalError,
      });
      if (globalError) throw globalError;

      data = globalData;
    }

    // Return formatted response to match client expectations
    res.json({
      data: data.map((item) => ({
        document_type_code: item.document_type_code,
        document_type: item.document_type,
        description: item.numbering_explanation,
        numbering_pattern: item.numbering_pattern,
      })),
    });
  } catch (error) {
    console.error("Error in /types endpoint:", error);
    res.status(500).json({
      error: "Failed to fetch document types",
      details: error.message,
    });
  }
});

/**
 * POST /api/document-numbering/generate
 * Generate a new document number
 */
router.post("/generate", async (req, res) => {
  try {
    const {
      discipline_code,
      document_type,
      organization_id,
      company_id,
      context = {},
    } = req.body;

    console.log("[document-numbering-routes] Generate request parameters:", {
      discipline_code,
      document_type,
      organization_id,
      company_id,
    });

    // Validate required parameters - now prioritize organization_id over company_id
    if (!discipline_code || !document_type) {
      return res.status(400).json({
        error: "discipline_code and document_type are required",
      });
    }

    // Check if we have either organization_id or company_id
    if (!organization_id && !company_id) {
      return res.status(400).json({
        error: "Either organization_id or company_id must be provided",
      });
    }

    // Prioritize organization_id over company_id for the new organization-first approach
    let effectiveOrganizationId = organization_id;
    let effectiveCompanyId = company_id;

    console.log(
      "[document-numbering-routes] Generate ID resolution (organization-first approach):"
    );
    console.log("  - Provided organization_id:", organization_id);
    console.log("  - Provided company_id:", company_id);

    // If no organization_id but we have company_id, use company_id as organization_id for backward compatibility
    if (!effectiveOrganizationId && effectiveCompanyId) {
      console.log(
        "[document-numbering-routes] Generate: No organization_id provided, using company_id as organization_id for backward compatibility"
      );
      effectiveOrganizationId = effectiveCompanyId;
    }

    console.log("[document-numbering-routes] Generate final effective IDs:");
    console.log("  - effectiveOrganizationId:", effectiveOrganizationId);
    console.log("  - effectiveCompanyId:", effectiveCompanyId);

    // First try to get organization-specific document types using the effective organization ID
    console.log(
      "[document-numbering-routes] Generate: Executing organization-specific query..."
    );
    let { data: docType, error: docTypeError } = await supabase
      .from("document_types_by_discipline")
      .select("*")
      .eq("discipline_code", discipline_code)
      .eq("document_type", document_type)
      .eq("organization_id", effectiveOrganizationId)
      .eq("is_active", true)
      .single();

    console.log(
      "[document-numbering-routes] Generate: Organization-specific query results:",
      { found: !!docType, error: docTypeError }
    );

    // If no organization-specific record found, try with company_id if we have one
    if (
      (!docType || docTypeError) &&
      effectiveCompanyId &&
      effectiveCompanyId !== effectiveOrganizationId
    ) {
      console.log(
        "[document-numbering-routes] Generate: No organization-specific record found, trying company-specific records..."
      );
      const { data: companyDocType, error: companyError } = await supabase
        .from("document_types_by_discipline")
        .select("*")
        .eq("discipline_code", discipline_code)
        .eq("document_type", document_type)
        .eq("company_id", effectiveCompanyId)
        .eq("is_active", true)
        .single();

      console.log(
        "[document-numbering-routes] Generate: Company-specific query results:",
        { found: !!companyDocType, error: companyError }
      );

      if (companyDocType && !companyError) {
        docType = companyDocType;
        docTypeError = companyError;
      }
    }

    // If still no record found, try global records (both company_id and organization_id = null)
    if (!docType || docTypeError) {
      console.log(
        "[document-numbering-routes] Generate: No specific records found, trying global records..."
      );
      const { data: globalDocType, error: globalError } = await supabase
        .from("document_types_by_discipline")
        .select("*")
        .eq("discipline_code", discipline_code)
        .eq("document_type", document_type)
        .is("company_id", null)
        .is("organization_id", null)
        .eq("is_active", true)
        .single();

      console.log(
        "[document-numbering-routes] Generate: Global query results:",
        { found: !!globalDocType, error: globalError }
      );

      if (globalDocType && !globalError) {
        docType = globalDocType;
        docTypeError = globalError;
      }
    }

    if (docTypeError || !docType) {
      console.error(
        "[document-numbering-routes] Generate: Document type configuration not found"
      );
      return res.status(404).json({
        error: "Document type configuration not found",
      });
    }

    console.log(
      "[document-numbering-routes] Generate: Found document type:",
      docType
    );

    // Get or create sequence for this document type
    const sequenceKey = `${docType.document_type_code}-${discipline_code}-${effectiveOrganizationId}`;

    let { data: sequence, error: seqError } = await supabase
      .from("document_numbering_sequences")
      .select("*")
      .eq("document_type_id", docType.id)
      .eq("sequence_key", sequenceKey)
      .single();

    if (seqError && seqError.code === "PGRST116") {
      // Sequence doesn't exist, create it
      console.log(
        "[document-numbering-routes] Generate: Creating new sequence for:",
        sequenceKey
      );

      const { data: newSequence, error: createError } = await supabase
        .from("document_numbering_sequences")
        .insert({
          document_type_id: docType.id,
          sequence_key: sequenceKey,
          current_number: docType.auto_increment_current || 1,
        })
        .select()
        .single();

      if (createError) {
        console.error(
          "[document-numbering-routes] Generate: Error creating sequence:",
          createError
        );
        throw createError;
      }

      sequence = newSequence;
    } else if (seqError) {
      console.error(
        "[document-numbering-routes] Generate: Error fetching sequence:",
        seqError
      );
      throw seqError;
    }

    console.log(
      "[document-numbering-routes] Generate: Using sequence:",
      sequence
    );

    // Generate document number using the pattern
    let documentNumber = docType.numbering_pattern;

    // Replace pattern variables
    documentNumber = documentNumber.replace(
      /{DISCIPLINE_CODE}/g,
      discipline_code
    );
    documentNumber = documentNumber.replace(
      /{DOCUMENT_TYPE_CODE}/g,
      docType.document_type_code
    );
    documentNumber = documentNumber.replace(
      /{AUTO_INCREMENT:4}/g,
      sequence.current_number.toString().padStart(4, "0")
    );
    documentNumber = documentNumber.replace(
      /{AUTO_INCREMENT:3}/g,
      sequence.current_number.toString().padStart(3, "0")
    );
    documentNumber = documentNumber.replace(
      /{AUTO_INCREMENT}/g,
      sequence.current_number.toString()
    );

    // For company code, we need to get the organization's company code
    // For now, let's use a default company code for EPCM
    const companyCode = "EPCM"; // This should ideally come from the organization data
    documentNumber = documentNumber.replace(/{COMPANY_CODE}/g, companyCode);

    // Legacy pattern support
    documentNumber = documentNumber.replace(
      "{DISCIPLINE_CODE}",
      discipline_code
    );
    documentNumber = documentNumber.replace(
      "{DOCUMENT_TYPE_CODE}",
      docType.document_type_code
    );
    documentNumber = documentNumber.replace(
      "{AUTO_INCREMENT:4}",
      sequence.current_number.toString().padStart(4, "0")
    );
    documentNumber = documentNumber.replace(
      "{AUTO_INCREMENT}",
      sequence.current_number.toString()
    );

    // Replace context variables if provided
    if (context.package_no) {
      documentNumber = documentNumber.replace(
        "{PACKAGE_NO}",
        context.package_no
      );
    }
    if (context.contract_no) {
      documentNumber = documentNumber.replace(
        "{CONTRACT_NO}",
        context.contract_no
      );
    }
    if (context.project_id) {
      documentNumber = documentNumber.replace(
        "{PROJECT_ID}",
        context.project_id
      );
    }

    console.log(
      "[document-numbering-routes] Generate: Generated document number:",
      documentNumber
    );

    // Update the sequence to increment for next use
    const { error: updateError } = await supabase
      .from("document_numbering_sequences")
      .update({
        current_number: sequence.current_number + 1,
        last_generated_at: new Date().toISOString(),
      })
      .eq("id", sequence.id);

    if (updateError) {
      console.error(
        "[document-numbering-routes] Generate: Error updating sequence:",
        updateError
      );
      throw updateError;
    }

    console.log(
      "[document-numbering-routes] Generate: Updated sequence to:",
      sequence.current_number + 1
    );

    res.json({
      success: true,
      document_number: documentNumber,
      document_type_id: docType.id,
      sequence_id: sequence.id,
      current_sequence: sequence.current_number,
      next_sequence_value: sequence.current_number + 1,
      pattern_used: docType.numbering_pattern,
      context: {
        discipline_code,
        document_type,
        organization_id: effectiveOrganizationId,
        company_id: effectiveCompanyId,
        generated_at: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error(
      "[document-numbering-routes] Error in /generate endpoint:",
      error
    );
    res.status(500).json({
      error: "Failed to generate document number",
      details: error.message,
    });
  }
});

/**
 * GET /api/document-numbering/methodologies
 * Get available numbering methodologies for an organization
 */
router.get("/methodologies", async (req, res) => {
  try {
    const { organization_id, company_id } = req.query;

    if (!organization_id || !company_id) {
      return res.status(400).json({
        error: "Missing required parameters: organization_id, company_id",
      });
    }

    const { data, error } = await supabase
      .from("document_numbering_methodologies")
      .select("*")
      .eq("organization_id", organization_id)
      .eq("company_id", company_id)
      .eq("is_active", true)
      .order("is_default", { ascending: false })
      .order("methodology_name");

    if (error) {
      console.error("Error fetching methodologies:", error);
      return res.status(500).json({ error: "Failed to fetch methodologies" });
    }

    res.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error("Error in /methodologies endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /api/document-numbering/document-types
 * Create a new document type configuration
 */
router.post("/document-types", async (req, res) => {
  try {
    const {
      discipline_code,
      discipline_name,
      document_type,
      document_type_code,
      numbering_pattern,
      numbering_explanation,
      organization_id,
      company_id,
      auto_increment_start = 1,
    } = req.body;

    // Validate required fields
    const requiredFields = [
      "discipline_code",
      "discipline_name",
      "document_type",
      "document_type_code",
      "numbering_pattern",
      "numbering_explanation",
      "organization_id",
      "company_id",
    ];

    const missingFields = requiredFields.filter((field) => !req.body[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    const { data, error } = await supabase
      .from("document_types_by_discipline")
      .insert([
        {
          discipline_code,
          discipline_name,
          document_type,
          document_type_code,
          numbering_pattern,
          numbering_explanation,
          organization_id,
          company_id: company_id, // Now expects UUID, not integer
          auto_increment_start: parseInt(auto_increment_start),
          auto_increment_current: parseInt(auto_increment_start),
          is_active: true,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error creating document type:", error);
      return res.status(500).json({
        error: "Failed to create document type",
        details: error.message,
      });
    }

    res.json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error("Error in POST /document-types endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * PUT /api/document-numbering/document-types/:id
 * Update a document type configuration
 */
router.put("/document-types/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.auto_increment_current; // This should only be updated by the system

    const { data, error } = await supabase
      .from("document_types_by_discipline")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating document type:", error);
      return res.status(500).json({
        error: "Failed to update document type",
        details: error.message,
      });
    }

    if (!data) {
      return res.status(404).json({ error: "Document type not found" });
    }

    res.json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error("Error in PUT /document-types endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /api/document-numbering/temporary-upload
 * Register a temporary upload
 */
router.post("/temporary-upload", async (req, res) => {
  try {
    const {
      document_id,
      document_type,
      discipline_code,
      organization_id,
      company_id,
      user_id,
      file_path,
      file_name,
      file_size,
      mime_type,
      auto_delete_weeks = 4,
      metadata = {},
    } = req.body;

    const requiredFields = [
      "document_id",
      "document_type",
      "discipline_code",
      "organization_id",
      "company_id",
      "user_id",
    ];

    const missingFields = requiredFields.filter((field) => !req.body[field]);
    if (missingFields.length > 0) {
      return res.status(400).json({
        error: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    const { data, error } = await supabase
      .from("temporary_uploads")
      .insert([
        {
          document_id,
          document_type,
          discipline_code,
          organization_id,
          company_id: company_id, // Now expects UUID, not integer
          user_id,
          file_path,
          file_name,
          file_size: file_size ? parseInt(file_size) : null,
          mime_type,
          auto_delete_weeks: parseInt(auto_delete_weeks),
          metadata,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error registering temporary upload:", error);
      return res.status(500).json({
        error: "Failed to register temporary upload",
        details: error.message,
      });
    }

    res.json({
      success: true,
      data: data,
    });
  } catch (error) {
    console.error("Error in POST /temporary-upload endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/document-numbering/temporary-uploads
 * Get temporary uploads for a user
 */
router.get("/temporary-uploads", async (req, res) => {
  try {
    const { user_id, organization_id, company_id } = req.query;

    if (!user_id) {
      return res.status(400).json({
        error: "Missing required parameter: user_id",
      });
    }

    let query = supabase
      .from("temporary_uploads")
      .select("*")
      .eq("user_id", user_id)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false });

    if (organization_id) {
      query = query.eq("organization_id", organization_id);
    }

    if (company_id) {
      query = query.eq("company_id", company_id);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching temporary uploads:", error);
      return res
        .status(500)
        .json({ error: "Failed to fetch temporary uploads" });
    }

    res.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error("Error in GET /temporary-uploads endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * POST /api/document-numbering/cleanup-expired
 * Manually trigger cleanup of expired temporary uploads
 */
router.post("/cleanup-expired", async (req, res) => {
  try {
    const { data, error } = await supabase.rpc(
      "cleanup_expired_temporary_uploads"
    );

    if (error) {
      console.error("Error cleaning up expired uploads:", error);
      return res.status(500).json({
        error: "Failed to cleanup expired uploads",
        details: error.message,
      });
    }

    res.json({
      success: true,
      deleted_count: data,
      message: `Successfully cleaned up ${data} expired temporary uploads`,
    });
  } catch (error) {
    console.error("Error in POST /cleanup-expired endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/document-numbering/patterns
 * Get saved patterns for current context
 */
router.get("/patterns", async (req, res) => {
  try {
    const { organization_id, company_id } = req.query;
    
    console.log('[document-numbering-routes] GET patterns request parameters:');
    console.log('  - organization_id:', organization_id);
    console.log('  - company_id:', company_id);

    // For now, return empty array since we don't have a patterns table yet
    // This will prevent the error and allow the page to load
    console.log('[document-numbering-routes] Returning empty patterns array (table not implemented yet)');
    
    res.json({
      data: []
    });
  } catch (error) {
    console.error('[document-numbering-routes] Error in GET /patterns endpoint:', error);
    res.status(500).json({ 
      error: 'Failed to fetch patterns',
      details: error.message 
    });
  }
});

/**
 * POST /api/document-numbering/patterns
 * Save a new pattern
 */
router.post("/patterns", async (req, res) => {
  try {
    console.log('[document-numbering-routes] POST patterns request');
    console.log('[document-numbering-routes] Pattern data:', req.body);

    // For now, return success without actually saving
    // This will prevent errors when trying to save patterns
    console.log('[document-numbering-routes] Pattern save simulated (table not implemented yet)');
    
    res.json({
      success: true,
      message: 'Pattern saved successfully (simulated)',
      data: {
        id: Date.now().toString(),
        ...req.body
      }
    });
  } catch (error) {
    console.error('[document-numbering-routes] Error in POST /patterns endpoint:', error);
    res.status(500).json({ 
      error: 'Failed to save pattern',
      details: error.message 
    });
  }
});

/**
 * GET /api/document-numbering/patterns/:id
 * Get a specific pattern by ID
 */
router.get("/patterns/:id", async (req, res) => {
  try {
    const { id } = req.params;
    console.log('[document-numbering-routes] GET pattern by ID:', id);

    // For now, return a mock pattern since we don't have a patterns table yet
    const mockPattern = {
      id: id,
      name: 'Sample Pattern',
      documentTypeId: 'DOC001',
      components: [
        {
          type: 'discipline-code',
          config: {},
          order: 0
        },
        {
          type: 'separator',
          config: { type: 'hyphen' },
          order: 1
        },
        {
          type: 'auto-increment',
          config: { padding: 4, startFrom: 1 },
          order: 2
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('[document-numbering-routes] Returning mock pattern:', mockPattern);
    
    res.json({
      data: mockPattern
    });
  } catch (error) {
    console.error('[document-numbering-routes] Error in GET /patterns/:id endpoint:', error);
    res.status(500).json({ 
      error: 'Failed to fetch pattern',
      details: error.message 
    });
  }
});

/**
 * POST /api/document-numbering/patterns/preview
 * Generate a pattern preview
 */
router.post("/patterns/preview", async (req, res) => {
  try {
    const { documentTypeId, pattern, organization_id, company_id } = req.body;
    
    console.log('[document-numbering-routes] Pattern preview request parameters:');
    console.log('  - documentTypeId:', documentTypeId);
    console.log('  - pattern:', pattern);
    console.log('  - organization_id:', organization_id);
    console.log('  - company_id:', company_id);

    // Generate a simple preview based on the pattern components
    let previewParts = [];
    
    if (pattern && Array.isArray(pattern)) {
      pattern.forEach((component, index) => {
        switch (component.type) {
          case 'discipline-code':
            previewParts.push('02050');
            break;
          case 'document-type-code':
            previewParts.push(documentTypeId || 'DOC');
            break;
          case 'auto-increment':
            const padding = component.config?.padding || 4;
            const startFrom = component.config?.startFrom || 1;
            const prefix = component.config?.prefix || '';
            const suffix = component.config?.suffix || '';
            const number = startFrom.toString().padStart(padding, '0');
            previewParts.push(`${prefix}${number}${suffix}`);
            break;
          case 'year':
            const yearFormat = component.config?.format || 'YYYY';
            const currentYear = new Date().getFullYear();
            previewParts.push(yearFormat === 'YY' ? currentYear.toString().slice(-2) : currentYear.toString());
            break;
          case 'month':
            const monthFormat = component.config?.format || 'MM';
            const currentMonth = new Date().getMonth() + 1;
            if (monthFormat === 'MM') {
              previewParts.push(currentMonth.toString().padStart(2, '0'));
            } else if (monthFormat === 'MMM') {
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              previewParts.push(monthNames[currentMonth - 1]);
            } else {
              const fullMonthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
              previewParts.push(fullMonthNames[currentMonth - 1]);
            }
            break;
          case 'separator':
            const sepType = component.config?.type || 'hyphen';
            const separators = {
              hyphen: '-',
              underscore: '_',
              slash: '/',
              dot: '.',
              space: ' ',
              custom: component.config?.customChar || '|'
            };
            previewParts.push(separators[sepType]);
            break;
          case 'organization-id':
            previewParts.push('ORG001');
            break;
          case 'project-number':
            previewParts.push('PROJ001');
            break;
          case 'revision-number':
            const revFormat = component.config?.format || 'numeric';
            const startFromRev = component.config?.startFrom || 1;
            if (revFormat === 'numeric') {
              previewParts.push(startFromRev.toString());
            } else if (revFormat === 'alphabetic') {
              previewParts.push(String.fromCharCode(64 + startFromRev)); // A, B, C...
            } else {
              previewParts.push('I'); // Roman numeral
            }
            break;
          case 'unique-document-id':
            const idFormat = component.config?.format || 'uuid';
            if (idFormat === 'uuid') {
              previewParts.push('abc123...');
            } else if (idFormat === 'timestamp') {
              previewParts.push(Date.now().toString());
            } else {
              previewParts.push('CUSTOM');
            }
            break;
          default:
            previewParts.push(`[${component.type}]`);
        }
      });
    }

    const previewNumber = previewParts.join('');
    
    const mockPreview = {
      preview: previewNumber,
      components: pattern || [],
      documentType: documentTypeId,
      explanation: `This is a preview of the document number that would be generated using the current pattern. The actual number may vary based on existing documents and auto-increment values.`,
      nextNumber: previewNumber,
      isValid: true
    };

    console.log('[document-numbering-routes] Generated preview:', mockPreview);
    
    res.json({
      data: mockPreview
    });
  } catch (error) {
    console.error('[document-numbering-routes] Error in POST /patterns/preview endpoint:', error);
    res.status(500).json({ 
      error: 'Failed to generate pattern preview',
      details: error.message 
    });
  }
});

/**
 * GET /api/document-numbering/preview
 * Preview what the next document number would be without generating it
 */
router.get("/preview", async (req, res) => {
  try {
    const {
      discipline_code,
      document_type,
      organization_id,
      company_id,
      context,
    } = req.query;

    console.log("[document-numbering-routes] Preview request parameters:", {
      discipline_code,
      document_type,
      organization_id,
      company_id,
    });

    // Validate required parameters - now prioritize organization_id over company_id
    if (!discipline_code || !document_type) {
      return res.status(400).json({
        error: "discipline_code and document_type are required",
      });
    }

    // Check if we have either organization_id or company_id
    if (!organization_id && !company_id) {
      return res.status(400).json({
        error: "Either organization_id or company_id must be provided",
      });
    }

    // Prioritize organization_id over company_id for the new organization-first approach
    let effectiveOrganizationId = organization_id;
    let effectiveCompanyId = company_id;

    console.log(
      "[document-numbering-routes] Preview ID resolution (organization-first approach):"
    );
    console.log("  - Provided organization_id:", organization_id);
    console.log("  - Provided company_id:", company_id);

    // If no organization_id but we have company_id, use company_id as organization_id for backward compatibility
    if (!effectiveOrganizationId && effectiveCompanyId) {
      console.log(
        "[document-numbering-routes] Preview: No organization_id provided, using company_id as organization_id for backward compatibility"
      );
      effectiveOrganizationId = effectiveCompanyId;
    }

    console.log("[document-numbering-routes] Preview final effective IDs:");
    console.log("  - effectiveOrganizationId:", effectiveOrganizationId);
    console.log("  - effectiveCompanyId:", effectiveCompanyId);

    // First try to get organization-specific document types using the effective organization ID
    console.log(
      "[document-numbering-routes] Preview: Executing organization-specific query..."
    );
    let { data: docType, error: docTypeError } = await supabase
      .from("document_types_by_discipline")
      .select("*")
      .eq("discipline_code", discipline_code)
      .eq("document_type", document_type)
      .eq("organization_id", effectiveOrganizationId)
      .eq("is_active", true)
      .single();

    console.log(
      "[document-numbering-routes] Preview: Organization-specific query results:",
      { found: !!docType, error: docTypeError }
    );

    // If no organization-specific record found, try with company_id if we have one
    if (
      (!docType || docTypeError) &&
      effectiveCompanyId &&
      effectiveCompanyId !== effectiveOrganizationId
    ) {
      console.log(
        "[document-numbering-routes] Preview: No organization-specific record found, trying company-specific records..."
      );
      const { data: companyDocType, error: companyError } = await supabase
        .from("document_types_by_discipline")
        .select("*")
        .eq("discipline_code", discipline_code)
        .eq("document_type", document_type)
        .eq("company_id", effectiveCompanyId)
        .eq("is_active", true)
        .single();

      console.log(
        "[document-numbering-routes] Preview: Company-specific query results:",
        { found: !!companyDocType, error: companyError }
      );

      if (companyDocType && !companyError) {
        docType = companyDocType;
        docTypeError = companyError;
      }
    }

    // If still no record found, try global records (both company_id and organization_id = null)
    if (!docType || docTypeError) {
      console.log(
        "[document-numbering-routes] Preview: No specific records found, trying global records..."
      );
      const { data: globalDocType, error: globalError } = await supabase
        .from("document_types_by_discipline")
        .select("*")
        .eq("discipline_code", discipline_code)
        .eq("document_type", document_type)
        .is("company_id", null)
        .is("organization_id", null)
        .eq("is_active", true)
        .single();

      console.log(
        "[document-numbering-routes] Preview: Global query results:",
        { found: !!globalDocType, error: globalError }
      );

      if (globalDocType && !globalError) {
        docType = globalDocType;
        docTypeError = globalError;
      }
    }

    if (docTypeError || !docType) {
      console.error(
        "[document-numbering-routes] Preview: Document type configuration not found"
      );
      return res.status(404).json({
        error: "Document type configuration not found",
      });
    }

    console.log(
      "[document-numbering-routes] Preview: Found document type:",
      docType
    );

    // Create a preview number (simplified version of the generation logic)
    const contextObj = context ? JSON.parse(context) : {};
    const nextNumber =
      docType.auto_increment_current || docType.auto_increment_start || 1;

    let previewNumber = `${docType.document_type_code}${String(
      nextNumber
    ).padStart(3, "0")}-${discipline_code}`;

    if (contextObj.package_no) {
      previewNumber += `-PKG${contextObj.package_no}`;
    }

    if (contextObj.contract_no) {
      previewNumber = `CONTRACT${contextObj.contract_no}-${previewNumber}`;
    }

    console.log(
      "[document-numbering-routes] Preview: Generated preview number:",
      previewNumber
    );

    res.json({
      success: true,
      preview_number: previewNumber,
      document_type: docType.document_type,
      document_type_code: docType.document_type_code,
      numbering_explanation: docType.numbering_explanation,
      next_sequence: nextNumber,
    });
  } catch (error) {
    console.error(
      "[document-numbering-routes] Error in /preview endpoint:",
      error
    );
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
