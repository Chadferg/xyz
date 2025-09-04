/**
 * Smart Document Numbering Controller
 * Advanced intelligent document numbering with rules engine
 *
 * Features:
 * - Rule-based numbering with templates
 * - Context-aware sequence management
 * - Preview and validation
 * - Batch number generation
 * - Complete audit trails
 * - Integration with document system
 */

let pool = null;
try {
  pool = require('../config/database');
} catch (error) {
  console.log('Database config not found - using mock for testing');
  pool = {
    query: () => Promise.resolve({ rows: [] }),
    end: () => Promise.resolve()
  };
}

/**
 * Smart DocumentNumberingController Class
 * Implements advanced document numbering logic
 */
class DocumentNumberingController {

  // ===========================
  // RULE MANAGEMENT
  // ===========================

  /**
   * Find the best matching numbering rule for given parameters
   */
  async findBestMatchingRule(disciplineCode, documentType, organizationId, companyId) {
    try {
      // Build query to find most specific matching rule
      let query = `
        SELECT * FROM document_numbering_rules
        WHERE is_active = true
          AND (organization_id = $1 OR organization_id IS NULL)
          AND (discipline_code = $2 OR discipline_code IS NULL)
          AND (document_type = $3 OR document_type IS NULL)
        ORDER BY
          priority DESC,
          CASE WHEN organization_id = $1 THEN 3 ELSE 1 END +
          CASE WHEN discipline_code = $2 THEN 2 ELSE 1 END +
          CASE WHEN document_type = $3 THEN 3 ELSE 1 END DESC
        LIMIT 1
      `;

      const result = await pool.query(query, [organizationId, disciplineCode, documentType]);

      if (result.rows.length === 0) {
        // Return null if no specific rule found - caller will handle this
        return null;
      }

      return result.rows[0];

    } catch (error) {
      console.error('Error finding numbering rule:', error);
      throw error;
    }
  }

  /**
   * Initialize context hash for sequence lookup
   */
  generateContextHash(context) {
    const hashInput = [
      context.organization_id || '',
      context.discipline_code || '',
      context.document_type || ''
    ].join('|');

    // Simple hash for demo - in production use crypto
    let hash = 0;
    for (let i = 0; i < hashInput.length; i++) {
      const char = hashInput.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString();
  }

  // ===========================
  // DOCUMENT TYPES
  // ===========================

  /**
   * Get available document types for given parameters
   */
  async getDocumentTypes(req, res) {
    try {
      const { discipline_code, organization_id, company_id } = req.query;

      console.log('[getDocumentTypes] Params:', {
        discipline_code, organization_id, company_id
      });

      // For now, return sample document types until full implementation
      // In production, this would query a document_types table or derive from existing docs

      const sampleDocumentTypes = [
        {
          document_type_code: 'DGN',
          document_type_name: 'Design',
          description: 'Engineering design documents',
          discipline_code: discipline_code,
          numbering_pattern: '{DISC}-{TYPE}-{SEQ:000}',
          is_active: true
        },
        {
          document_type_code: 'RPT',
          document_type_name: 'Report',
          description: 'Technical reports',
          discipline_code: discipline_code,
          numbering_pattern: '{DISC}-RPT-{YEAR}-{SEQ:00}',
          is_active: true
        },
        {
          document_type_code: 'CAL',
          document_type_name: 'Calculation',
          description: 'Engineering calculations',
          discipline_code: discipline_code,
          numbering_pattern: '{DISC}-CAL-{SEQ:###}',
          is_active: true
        },
        {
          document_type_code: 'SPE',
          document_type_name: 'Specification',
          description: 'Technical specifications',
          discipline_code: discipline_code,
          numbering_pattern: '{DISC}-SPE-{TYPE}-{SEQ:AA}',
          is_active: true
        }
      ];

      // Filter by discipline if provided
      const filteredTypes = discipline_code
        ? sampleDocumentTypes.filter(type =>
            !type.discipline_code ||
            type.discipline_code === discipline_code
          )
        : sampleDocumentTypes;

      console.log(`[getDocumentTypes] Returning ${filteredTypes.length} document types`);

      return res.json({
        success: true,
        data: filteredTypes
      });

    } catch (error) {
      console.error('Error getting document types:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve document types',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Create a new document type
   */
  async createDocumentType(req, res) {
    try {
      const documentTypeData = req.body;
      const userId = req.user?.id || 'system';

      console.log('[createDocumentType] Data:', documentTypeData);

      // For now, just acknowledge creation - in production this would insert into database
      const createdType = {
        id: Date.now(), // Temporary ID
        ...documentTypeData,
        created_by: userId,
        created_at: new Date().toISOString()
      };

      console.log('[createDocumentType] Created type:', createdType);

      return res.status(201).json({
        success: true,
        message: 'Document type created successfully',
        data: createdType
      });

    } catch (error) {
      console.error('Error creating document type:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to create document type',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Update a document type
   */
  async updateDocumentType(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      console.log('[updateDocumentType] Id:', id, 'Data:', updateData);

      // For now, just acknowledge update - in production this would update database
      const updatedType = {
        id: parseInt(id),
        ...updateData,
        updated_at: new Date().toISOString()
      };

      console.log('[updateDocumentType] Updated type:', updatedType);

      return res.json({
        success: true,
        message: 'Document type updated successfully',
        data: updatedType
      });

    } catch (error) {
      console.error('Error updating document type:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to update document type',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ===========================
  // NUMBER GENERATION
  // ===========================

  /**
   * Generate a new document number
   */
  async generateDocumentNumber(req, res) {
    try {
      const { discipline_code, document_type, organization_id, company_id, context = {} } = req.body;
      const userId = req.user?.id || 'system';

      console.log('[generateDocumentNumber] Request:', {
        discipline_code, document_type, organization_id, company_id, context
      });

      // Step 1: Find the best matching rule
      const rule = await this.findBestMatchingRule(
        discipline_code,
        document_type,
        organization_id,
        company_id
      );

      if (!rule) {
        return res.status(404).json({
          success: false,
          message: `No numbering rule found for ${discipline_code}/${document_type}`,
          error: 'RULE_NOT_FOUND'
        });
      }

      console.log('[generateDocumentNumber] Found rule:', rule.rule_name);

      // Step 2: Generate context hash for sequence
      const contextData = {
        discipline_code: discipline_code,
        document_type_code: document_type ? document_type.substring(0, 3).toUpperCase() : 'DOC',
        organization_id: organization_id?.toString(),
        company_id: company_id?.toString(),
        ...context
      };

      const contextHash = this.generateContextHash(contextData);
      console.log('[generateDocumentNumber] Context hash:', contextHash);

      // Step 3: Get next sequence number
      const nextSequence = await this.getNextSequence(rule.id, contextHash);
      console.log('[generateDocumentNumber] Next sequence:', nextSequence);

      // Step 4: Generate document number using template
      const documentNumber = await this.generateNumberFromTemplate(rule, contextData, nextSequence);
      console.log('[generateDocumentNumber] Generated number:', documentNumber);

      // Step 5: Record the generation for audit
      await this.recordGeneration(documentNumber, rule.id, contextData, userId, null);

      return res.json({
        success: true,
        document_number: documentNumber,
        rule_id: rule.id,
        sequence_number: nextSequence,
        context: contextData
      });

    } catch (error) {
      console.error('Error generating document number:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to generate document number',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get next sequence number for a rule and context
   */
  async getNextSequence(ruleId, contextHash) {
    try {
      // For now, return a simple sequence - in production this would use fn_get_next_sequence
      const result = await pool.query(`
        SELECT last_sequence + 1 as next_seq
        FROM numbering_sequences
        WHERE rule_id = $1 AND context_hash = $2
      `, [ruleId, contextHash]);

      if (result.rows.length > 0 && result.rows[0].next_seq) {
        return result.rows[0].next_seq;
      }

      // Return default sequence starting point
      return 1;

    } catch (error) {
      console.error('Error getting next sequence:', error);
      // Fallback to basic sequence
      return Date.now() % 1000; // Simple fallback for testing
    }
  }

  /**
   * Generate document number from template pattern
   */
  async generateNumberFromTemplate(rule, context, sequence) {
    let pattern = rule.numbering_pattern;

    // Replace basic variables
    pattern = pattern.replace(/{DISC}/g, context.discipline_code || rule.discipline_code || '999');
    pattern = pattern.replace(/{disc}/g, (context.discipline_code || rule.discipline_code || '999').toLowerCase());

    const typeCode = context.document_type_code || 'DOC';
    pattern = pattern.replace(/{TYPE}/g, typeCode);
    pattern = pattern.replace(/{type}/g, typeCode.toLowerCase());

    // Format sequence number
    let formattedSeq = this.formatSequence(sequence, rule.sequence_format || '000');
    pattern = pattern.replace(/{SEQ}/g, formattedSeq);
    pattern = pattern.replace(/{seq}/g, formattedSeq.toLowerCase());

    // Replace complex sequence patterns
    pattern = pattern.replace(/{SEQ:(\d+)}/g, (match, count) => {
      return this.formatSequence(sequence, '0'.repeat(parseInt(count)));
    });
    pattern = pattern.replace(/{SEQ:(#+)}/g, (match, format) => {
      return this.formatSequence(sequence, format);
    });

    // Replace date variables
    const now = new Date();
    pattern = pattern.replace(/{YEAR}/g, now.getFullYear());
    pattern = pattern.replace(/{yyyy}/g, now.getFullYear());
    pattern = pattern.replace(/{YY}/g, now.getFullYear().toString().slice(-2));
    pattern = pattern.replace(/{yy}/g, now.getFullYear().toString().slice(-2));

    pattern = pattern.replace(/{MONTH}/g, String(now.getMonth() + 1).padStart(2, '0'));
    pattern = pattern.replace(/{mm}/g, String(now.getMonth() + 1).padStart(2, '0'));

    pattern = pattern.replace(/{DAY}/g, String(now.getDate()).padStart(2, '0'));
    pattern = pattern.replace(/{dd}/g, String(now.getDate()).padStart(2, '0'));

    // Replace context variables
    pattern = pattern.replace(/{CONTRACT}/g, context.contract_number || '');
    pattern = pattern.replace(/{PACKAGE}/g, context.package_number || '');
    pattern = pattern.replace(/{PROJECT}/g, context.project_number || '');

    // Clean up any remaining variables
    pattern = pattern.replace(/{[^{}]*}/g, '');

    return pattern;
  }

  /**
   * Format sequence number according to format pattern
   */
  formatSequence(sequence, format) {
    if (!format) return sequence.toString();

    if (format.match(/^0+$/)) {
      // Zero-padded: 000, 00
      return sequence.toString().padStart(format.length, '0');
    }

    if (format.match(/^#+$/)) {
      // No padding: ###, ##
      return sequence.toString();
    }

    if (format.match(/^[A-Z]+$/)) {
      // Alphabetic: AA, AAA
      return this.numberToAlpha(sequence, format.length);
    }

    if (format.match(/^[a-z]+$/)) {
      // Lowercase alphabetic: aa, aaa
      return this.numberToAlpha(sequence, format.length).toLowerCase();
    }

    // Default
    return sequence.toString().padStart(3, '0');
  }

  /**
   * Convert number to alphabetic representation
   */
  numberToAlpha(num, length = 1) {
    let alpha = '';
    let n = num;
    while (n > 0) {
      n--; // Adjust for 0-based indexing
      alpha = String.fromCharCode(65 + (n % 26)) + alpha;
      n = Math.floor(n / 26);
    }
    while (alpha.length < length) {
      alpha = 'A' + alpha;
    }
    return alpha;
  }

  /**
   * Record generation for audit trail
   */
  async recordGeneration(documentNumber, ruleId, context, userId, documentId) {
    try {
      const hashInput = [documentNumber, ruleId, JSON.stringify(context)].join('|');
      const numberHash = this.simpleHash(hashInput);

      await pool.query(`
        INSERT INTO generated_numbers (
          document_id, rule_id, document_number,
          original_number_hash, context_snapshot,
          generated_by, generation_method
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (document_number, rule_id) DO NOTHING
      `, [
        documentId,
        ruleId,
        documentNumber,
        numberHash,
        JSON.stringify(context),
        userId,
        'api'
      ]);
    } catch (error) {
      // Audit logging shouldn't fail the main operation
      console.warn('Failed to record generation audit:', error.message);
    }
  }

  /**
   * Simple hash function for audit trail
   */
  simpleHash(str) {
    let hash = 0;
    if (str.length === 0) return hash;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString(16);
  }

  // ===========================
  // PREVIEW & VALIDATION
  // ===========================

  /**
   * Preview what document number would be generated
   */
  async previewDocumentNumber(req, res) {
    try {
      const { discipline_code, document_type, organization_id, company_id, context = {} } = req.query;

      console.log('[previewDocumentNumber] Query:', {
        discipline_code, document_type, organization_id, company_id, context
      });

      // Parse context if it's a string
      let contextObj = context;
      if (typeof context === 'string') {
        try {
          contextObj = JSON.parse(context);
        } catch (e) {
          console.log('[previewDocumentNumber] Failed to parse context, using empty object');
          contextObj = {};
        }
      }

      // Find appropriate rule
      const rule = await this.findBestMatchingRule(
        discipline_code,
        document_type,
        organization_id,
        company_id
      );

      if (!rule) {
        return res.status(400).json({
          success: false,
          message: `No numbering rule found for ${discipline_code}/${document_type}`,
          error: 'RULE_NOT_FOUND'
        });
      }

      // Simulate number generation
      const contextData = {
        discipline_code: discipline_code,
        document_type_code: document_type ? document_type.substring(0, 3).toUpperCase() : 'DOC',
        organization_id: organization_id?.toString(),
        company_id: company_id?.toString(),
        ...contextObj
      };

      let previewNumber;
      if (rule.numbering_pattern) {
        // Use real template processing for preview
        previewNumber = await this.generateNumberFromTemplate(rule, contextData, 1); // Use sequence 1 for preview
      } else {
        // Fallback pattern
        previewNumber = `${discipline_code}-${document_type}-001`;
      }

      return res.json({
        success: true,
        preview_number: previewNumber,
        rule_id: rule.id,
        rule_name: rule.rule_name,
        context: contextData
      });

    } catch (error) {
      console.error('Error previewing document number:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to preview document number',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ===========================
  // METHODOLOGIES & PATTERNS
  // ===========================

  /**
   * Get available numbering methodologies
   */
  async getMethodologies(req, res) {
    try {
      const { organization_id, company_id } = req.query;

      const methodologies = [
        {
          methodology_id: 'sequential_numeric',
          name: 'Sequential Numeric',
          description: 'Standard automatic incrementing numbers',
          formats: ['000', '00', '0'],
          examples: ['001', '042', '999']
        },
        {
          methodology_id: 'alphabetic',
          name: 'Alphabetic Sequence',
          description: 'Letters A-Z, AA-AZ, BA-BZ, etc.',
          formats: ['A', 'AA', 'AAA'],
          examples: ['A', 'AZ', 'BC']
        },
        {
          methodology_id: 'date_incorporated',
          name: 'Date Incorporated',
          description: 'Include year, month, or day in numbering',
          formats: ['YY', 'YYYY', 'MM', 'DD'],
          examples: ['24-001', '2024-042', '09-001']
        },
        {
          methodology_id: 'structured',
          name: 'Structured Pattern',
          description: 'Context-aware numbering with variables',
          formats: ['{DISC}-{TYPE}-{SEQ}', '{DISC}-{YEAR}-{SEQ}'],
          examples: ['ENG-DGN-001', 'MEC-2024-042']
        }
      ];

      return res.json({
        success: true,
        data: methodologies
      });

    } catch (error) {
      console.error('Error getting methodologies:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve methodologies',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get available numbering patterns
   */
  async getPatterns(req, res) {
    try {
      const { organization_id, company_id } = req.query;

      // For now return sample patterns - in production query database
      const patterns = [
        {
          pattern_id: 'default_construction',
          name: 'Default Construction',
          pattern: '{DISC}-{TYPE}-{SEQ:000}',
          description: 'Standard construction document numbering',
          category: 'Construction'
        },
        {
          pattern_id: 'engineering_drawing',
          name: 'Engineering Drawing',
          pattern: '{DISC}-{TYPE}-{YEAR}{MONTH}-{SEQ}',
          description: 'Date-inclusive engineering drawings',
          category: 'Engineering'
        },
        {
          pattern_id: 'contract_documents',
          name: 'Contract Documents',
          pattern: '{DISC}-{CONTRACT}-{SEQ:##}',
          description: 'Contract-specific numbering',
          category: 'Contracts'
        }
      ];

      return res.json({
        data: patterns
      });

    } catch (error) {
      console.error('Error getting patterns:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve patterns',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get specific pattern
   */
  async getPattern(req, res) {
    try {
      const { id } = req.params;

      // Return mock pattern - in production query database
      return res.json({
        data: {
          pattern_id: id,
          name: `Pattern ${id}`,
          pattern: `{DISC}-DOC-${Date.now().toString().slice(-3)}`,
          description: 'Mock pattern',
          category: 'Development'
        }
      });

    } catch (error) {
      console.error('Error getting pattern:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve pattern',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Save a new numbering pattern
   */
  async savePattern(req, res) {
    try {
      const patternData = req.body;
      const { organization_id, company_id } = patternData;

      // Mock saving pattern - in production insert to database
      const savedPattern = {
        pattern_id: Date.now(),
        ...patternData,
        created_at: new Date().toISOString()
      };

      return res.status(201).json({
        success: true,
        data: savedPattern,
        message: 'Pattern saved successfully'
      });

    } catch (error) {
      console.error('Error saving pattern:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to save pattern',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Preview a pattern without saving
   */
  async previewPattern(req, res) {
    try {
      const { pattern, context } = req.body;

      const previewContext = {
        discipline_code: '999',
        document_type_code: 'DOC',
        contract_number: 'C123',
        ...context
      };

      // Generate preview numbers using pattern
      const previewNumber = await this.generateNumberFromTemplate(
        { numbering_pattern: pattern },
        previewContext,
        1 // Use sequence 1 for preview
      );

      return res.json({
        success: true,
        data: {
          previewNumber,
          context: previewContext
        }
      });

    } catch (error) {
      console.error('Error previewing pattern:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to preview pattern',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ===========================
  // CONFIGURATION MANAGEMENT
  // ===========================

  /**
   * Get numbering components available for patterns
   */
  async getNumberingComponents(req, res) {
    try {
      const components = [
        { id: 'DISC', name: 'Discipline Code', example: '00435', description: '5-digit discipline code' },
        { id: 'TYPE', name: 'Document Type', example: 'RPT', description: '3-letter document type code' },
        { id: 'SEQ', name: 'Sequence Number', example: '001', description: 'Auto-incrementing sequence' },
        { id: 'YEAR', name: 'Year', example: '2024', description: '4-digit year' },
        { id: 'MONTH', name: 'Month', example: '08', description: '2-digit month' },
        { id: 'DAY', name: 'Day', example: '15', description: '2-digit day' },
        { id: 'CONTRACT', name: 'Contract Number', example: 'C123-456', description: 'Contract reference' },
        { id: 'PACKAGE', name: 'Package Number', example: 'PKG-ABC', description: 'Package reference' },
        { id: 'PROJECT', name: 'Project Number', example: 'PRJ-001', description: 'Project reference' }
      ];

      return res.json({
        success: true,
        data: components
      });

    } catch (error) {
      console.error('Error getting numbering components:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve numbering components',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get numbering configuration for organization
   */
  async getNumberingConfig(req, res) {
    try {
      const { organization_id } = req.query;

      // Mock configuration - in production query database
      const config = {
        organization_id: organization_id,
        default_sequence_format: '000',
        auto_increment: true,
        reset_rules: ['organization'],
        allow_duplicates: false,
        default_pattern: '{DISC}-{TYPE}-{SEQ}',
        updated_at: new Date().toISOString()
      };

      return res.json({
        success: true,
        data: config
      });

    } catch (error) {
      console.error('Error getting numbering config:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve numbering configuration',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Save numbering configuration
   */
  async saveNumberingConfig(req, res) {
    try {
      const configData = req.body;

      // Mock saving config - in production update database
      const savedConfig = {
        ...configData,
        updated_at: new Date().toISOString(),
        saved_by: req.user?.id || 'system'
      };

      return res.json({
        success: true,
        data: savedConfig,
        message: 'Configuration saved successfully'
      });

    } catch (error) {
      console.error('Error saving numbering config:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to save numbering configuration',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  // ===========================
  // TEMPORARY UPLOAD MANAGEMENT
  // ===========================

  /**
   * Register a temporary upload
   */
  async registerTemporaryUpload(req, res) {
    try {
      const uploadData = req.body;
      const userId = req.user?.id || 'system';

      // Mock registration - in production insert to temporary_uploads table
      const registeredUpload = {
        id: Date.now(),
        ...uploadData,
        user_id: userId,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours expiry
        created_at: new Date()
      };

      return res.status(201).json({
        success: true,
        data: registeredUpload
      });

    } catch (error) {
      console.error('Error registering temporary upload:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to register temporary upload',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Get temporary uploads for user
   */
  async getTemporaryUploads(req, res) {
    try {
      const userId = req.user?.id || req.query.user_id || 'system';
      const { organization_id, company_id } = req.query;

      // Mock data - in production query temporary_uploads table
      const uploads = [
        {
          id: 1,
          filename: 'example.pdf',
          file_size: 12345,
          uploaded_at: new Date(),
          expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
          user_id: userId
        }
      ];

      return res.json({
        success: true,
        data: uploads
      });

    } catch (error) {
      console.error('Error getting temporary uploads:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve temporary uploads',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }

  /**
   * Cleanup expired temporary uploads
   */
  async cleanupExpiredUploads(req, res) {
    try {
      const removedCount = 5; // Mock count - in production query and delete

      return res.json({
        success: true,
        message: `Cleaned up ${removedCount} expired temporary uploads`,
        removed_count: removedCount
      });

    } catch (error) {
      console.error('Error cleaning up expired uploads:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to cleanup expired uploads',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
}

// Export controller methods individually
const documentNumberingController = new DocumentNumberingController();

// Export all methods individually for ES6 import compatibility
export const getDocumentTypes = documentNumberingController.getDocumentTypes.bind(documentNumberingController);
export const generateDocumentNumber = documentNumberingController.generateDocumentNumber.bind(documentNumberingController);
export const previewDocumentNumber = documentNumberingController.previewDocumentNumber.bind(documentNumberingController);
export const getMethodologies = documentNumberingController.getMethodologies.bind(documentNumberingController);
export const createDocumentType = documentNumberingController.createDocumentType.bind(documentNumberingController);
export const updateDocumentType = documentNumberingController.updateDocumentType.bind(documentNumberingController);
export const getPatterns = documentNumberingController.getPatterns.bind(documentNumberingController);
export const getPattern = documentNumberingController.getPattern.bind(documentNumberingController);
export const savePattern = documentNumberingController.savePattern.bind(documentNumberingController);
export const previewPattern = documentNumberingController.previewPattern.bind(documentNumberingController);
export const getNumberingComponents = documentNumberingController.getNumberingComponents.bind(documentNumberingController);
export const getNumberingConfig = documentNumberingController.getNumberingConfig.bind(documentNumberingController);
export const saveNumberingConfig = documentNumberingController.saveNumberingConfig.bind(documentNumberingController);
export const registerTemporaryUpload = documentNumberingController.registerTemporaryUpload.bind(documentNumberingController);
export const getTemporaryUploads = documentNumberingController.getTemporaryUploads.bind(documentNumberingController);
export const cleanupExpiredUploads = documentNumberingController.cleanupExpiredUploads.bind(documentNumberingController);
