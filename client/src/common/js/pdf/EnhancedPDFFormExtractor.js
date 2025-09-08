/**
 * Enhanced PDF Form Extractor for React
 * Extracts form fields from PDF files and converts them to structured data
 */

// Import PDF.js dynamically to avoid webpack issues
let pdfjsLib = null;

const initializePDFJS = async () => {
  if (!pdfjsLib) {
    try {
      // Dynamic import to avoid webpack Object.defineProperty conflicts
      const pdfjs = await import('pdfjs-dist');
      pdfjsLib = pdfjs.default || pdfjs;

      // Configure PDF.js worker - use CDN for consistency
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

      console.log('[PDF Extractor] PDF.js initialized with version:', pdfjsLib.version);
    } catch (error) {
      console.error('[PDF Extractor] Failed to initialize PDF.js:', error);
      throw new Error('PDF.js initialization failed');
    }
  }
  return pdfjsLib;
};

class EnhancedPDFFormExtractor {
  constructor() {
    this.isInitialized = false;
  }

  /**
   * Initialize PDF.js if not already done
   * @returns {Promise<Object>} PDF.js library
   */
  async initialize() {
    if (!this.isInitialized) {
      pdfjsLib = await initializePDFJS();
      this.pdfjsLib = pdfjsLib;
      this.isInitialized = true;
      console.log('[PDF Extractor] Initialized with PDF.js version:', pdfjsLib.version);
    }
    return this.pdfjsLib;
  }

  /**
   * Extract form fields from a PDF file
   * @param {File} file - PDF file to process
   * @returns {Promise<Object>} Extracted form data
   */
  async extractFormFields(file) {
    console.log('[PDF Extractor] Starting form field extraction for:', file.name);

    try {
      // Ensure PDF.js is initialized
      const pdfjs = await this.initialize();

      // Load PDF document
      const fileBuffer = await this.fileToArrayBuffer(file);
      const pdf = await pdfjs.getDocument({ data: fileBuffer }).promise;

      console.log('[PDF Extractor] PDF loaded:', {
        numPages: pdf.numPages,
        fileName: file.name,
        fileSize: file.size
      });

      // Extract annotations from all pages
      const extractedData = {
        fields: [],
        metadata: {
          sourceFile: file.name,
          fileSize: file.size,
          numPages: pdf.numPages,
          processedAt: new Date().toISOString(),
          extractionMethod: 'pdfjs-annotations'
        }
      };

      // Process each page
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const pageData = await this.processPage(pdf, pageNum);
        extractedData.fields.push(...pageData.fields);
      }

      // Post-process fields
      extractedData.fields = this.postProcessFields(extractedData.fields);

      console.log('[PDF Extractor] Extraction completed:', {
        totalFields: extractedData.fields.length,
        fieldTypes: this.getFieldTypeSummary(extractedData.fields)
      });

      return extractedData;

    } catch (error) {
      console.error('[PDF Extractor] Error during extraction:', error);
      throw new Error(`PDF extraction failed: ${error.message}`);
    }
  }

  /**
   * Convert file to ArrayBuffer
   * @param {File} file
   * @returns {Promise<ArrayBuffer>}
   */
  async fileToArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  }

  /**
   * Process a single PDF page
   * @param {Object} pdf
   * @param {number} pageNumber
   * @returns {Promise<Object>}
   */
  async processPage(pdf, pageNumber) {
    const page = await pdf.getPage(pageNumber);
    const annotations = await page.getAnnotations();

    console.log(`[PDF Extractor] Processing page ${pageNumber}, found ${annotations.length} annotations`);

    const fields = [];
    let fieldCounter = 0;

    // Process each annotation
    for (const annotation of annotations) {
      if (this.isFormField(annotation)) {
        const field = await this.processAnnotation(annotation, pageNumber, fieldCounter++);
        if (field) {
          fields.push(field);
        }
      }
    }

    // If no annotations found, try fallback method
    if (fields.length === 0) {
      console.log('[PDF Extractor] No annotations found, using fallback extraction method');
      const fallbackFields = await this.fallbackFieldExtraction(page, pageNumber);
      fields.push(...fallbackFields);
    }

    return { pageNumber, fields };
  }

  /**
   * Check if annotation is a form field
   * @param {Object} annotation
   * @returns {boolean}
   */
  isFormField(annotation) {
    const formFieldTypes = [
      'Widget', // Interactive form fields
      'Text', // Text annotations that might be form fields
      'FreeText' // Free text annotations
    ];

    return formFieldTypes.includes(annotation.subtype) ||
           (annotation.fieldType && annotation.fieldType !== 'None');
  }

  /**
   * Process a single annotation
   * @param {Object} annotation
   * @param {number} pageNumber
   * @param {number} fieldIndex
   * @returns {Promise<Object|null>}
   */
  async processAnnotation(annotation, pageNumber, fieldIndex) {
    try {
      const field = {
        id: `page${pageNumber}_field${fieldIndex}`,
        page: pageNumber,
        type: this.mapFieldType(annotation),
        label: this.extractFieldLabel(annotation),
        value: annotation.fieldValue || annotation.contents || '',
        required: annotation.required || false,
        source: 'pdf_annotation',
        bounds: annotation.rect // [x1, y1, x2, y2]
      };

      // Add field-specific properties
      if (annotation.fieldType === 'Btn') {
        field.checked = annotation.fieldValue === 'On';
      }

      if (annotation.options) {
        field.options = this.processOptions(annotation.options);
      }

      // Add validation constraints if available
      if (annotation.maxLen) {
        field.maxLength = annotation.maxLen;
      }

      return field;

    } catch (error) {
      console.warn('[PDF Extractor] Error processing annotation:', error);
      return null;
    }
  }

  /**
   * Map PDF field type to standard form field type
   * @param {Object} annotation
   * @returns {string}
   */
  mapFieldType(annotation) {
    if (annotation.fieldValue === 'On' || annotation.fieldValue === 'Off') {
      return 'checkbox';
    }

    if (annotation.buttonValue && Array.isArray(annotation.buttonValue)) {
      return 'radio';
    }

    if (annotation.options && annotation.options.length > 0) {
      return 'select';
    }

    if (annotation.multiLine) {
      return 'textarea';
    }

    if (annotation.fieldType === 'Tx') {
      return 'text';
    }

    return 'text'; // Default fallback
  }

  /**
   * Extract field label from annotation
   * @param {Object} annotation
   * @returns {string}
   */
  extractFieldLabel(annotation) {
    // Try various label sources
    if (annotation.alternativeText) return annotation.alternativeText;
    if (annotation.title) return annotation.title;
    if (annotation.subject) return annotation.subject;
    if (annotation.contents && annotation.contents.trim()) return annotation.contents.trim();

    // Generate label from field name
    if (annotation.fieldName) {
      return this.formatFieldName(annotation.fieldName);
    }

    return `Field ${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Process options for select/radio fields
   * @param {Array} options
   * @returns {Array}
   */
  processOptions(options) {
    return options.map((option, index) => ({
      value: option.exportValue || option.displayValue || `option_${index}`,
      label: option.displayValue || option.exportValue || `Option ${index + 1}`
    }));
  }

  /**
   * Fallback method for extracting fields when annotations aren't available
   * @param {Object} page
   * @param {number} pageNumber
   * @returns {Promise<Array>}
   */
  async fallbackFieldExtraction(page, pageNumber) {
    try {
      const textContent = await page.getTextContent();
      const viewport = page.getViewport({ scale: 1.0 });

      // Look for common form field patterns in text
      const fields = [];
      const textItems = textContent.items;

      for (let i = 0; i < textItems.length; i++) {
        const item = textItems[i];
        const text = item.str.trim();

        // Look for common field patterns
        if (this.isLikelyFormField(text)) {
          fields.push({
            id: `fallback_page${pageNumber}_field${i}`,
            page: pageNumber,
            type: 'text',
            label: text,
            value: '',
            required: false,
            source: 'text_pattern_fallback',
            confidence: 0.5
          });
        }
      }

      return fields;
    } catch (error) {
      console.warn('[PDF Extractor] Fallback extraction failed:', error);
      return [];
    }
  }

  /**
   * Check if text is likely to be a form field
   * @param {string} text
   * @returns {boolean}
   */
  isLikelyFormField(text) {
    if (!text || text.length < 2) return false;

    const fieldPatterns = [
      /\[.*\]/,  // [Field Name]
      /_{3,}/,   // ____
      /●.*/,     // ● Radio button
      /☐.*/,     // ☐ Checkbox
      /name/i,
      /address/i,
      /email/i,
      /phone/i,
      /date/i,
      /signature/i
    ];

    return fieldPatterns.some(pattern => pattern.test(text));
  }

  /**
   * Post-process extracted fields
   * @param {Array} fields
   * @returns {Array}
   */
  postProcessFields(fields) {
    return fields
      .filter(field => field && field.label) // Remove null/empty fields
      .map(field => ({
        ...field,
        label: this.cleanLabel(field.label),
        id: this.generateCleanId(field.id, field.label)
      }))
      .sort((a, b) => {
        // Sort by page, then by vertical position (top to bottom)
        if (a.page !== b.page) return a.page - b.page;
        if (a.bounds && b.bounds) {
          return b.bounds[1] - a.bounds[1]; // Y-coordinate (inverted)
        }
        return 0;
      });
  }

  /**
   * Clean and format field label
   * @param {string} label
   * @returns {string}
   */
  cleanLabel(label) {
    return label
      .replace(/^\[|\]$/g, '') // Remove brackets
      .replace(/_+/g, ' ')     // Replace underscores with spaces
      .replace(/\s+/g, ' ')    // Multiple spaces to single
      .trim()
      .replace(/\b\w/g, l => l.toUpperCase()); // Title case
  }

  /**
   * Generate clean field ID
   * @param {string} originalId
   * @param {string} label
   * @returns {string}
   */
  generateCleanId(originalId, label) {
    const cleanLabel = label.toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    return cleanLabel || originalId;
  }

  /**
   * Format field name for display
   * @param {string} fieldName
   * @returns {string}
   */
  formatFieldName(fieldName) {
    return fieldName
      .replace(/([A-Z])/g, ' $1') // Add space before capital letters
      .replace(/_/g, ' ')         // Replace underscores
      .replace(/\b\w/g, l => l.toUpperCase()) // Title case
      .trim();
  }

  /**
   * Get summary of field types
   * @param {Array} fields
   * @returns {Object}
   */
  getFieldTypeSummary(fields) {
    return fields.reduce((summary, field) => {
      summary[field.type] = (summary[field.type] || 0) + 1;
      return summary;
    }, {});
  }
}

export default EnhancedPDFFormExtractor;
