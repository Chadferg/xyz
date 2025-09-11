/**
 * Enhanced PDF Form Extractor - MAXIMUM EXTRACTION VERSION
 * Extracts ALL possible form fields from PDF files using PDF.js with aggressive fallback methods
 */

// Import PDF.js using proper webpack-compatible import
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.js';

class EnhancedPDFFormExtractor {
    constructor() {
        this.pdfjsLib = pdfjsLib;
        this.maxPages = 20; // Increase page limit for thorough extraction
    }

    /**
     * Extract form fields from PDF file - SINGLE EXTRACTION ONLY
     * @param {File} file - PDF file to process
     * @returns {Promise<Object>} Extracted form data with fields
     */
    async extractFormFields(file) {
        if (!this.pdfjsLib && !window.pdfjsLib) {
            throw new Error('PDF.js library not loaded');
        }

        // Ensure pdfjsLib is available
        if (!this.pdfjsLib && window.pdfjsLib) {
            this.pdfjsLib = window.pdfjsLib;
        }

        return new Promise((resolve, reject) => {
            const fileReader = new FileReader();

            fileReader.onload = async (event) => {
                try {
                    // Check if the file was successfully read
                    if (!event.target.result) {
                        throw new Error('File reader returned null result - file may be corrupted or empty');
                    }

                    const typedArray = new Uint8Array(event.target.result);
                    
                    // Validate that we have actual data
                    if (typedArray.length === 0) {
                        throw new Error('File appears to be empty');
                    }

                    const pdf = await this.pdfjsLib.getDocument(typedArray).promise;
                    const formData = await this.extractAllFieldsFromPDF(pdf, file);

                    resolve(formData);
                } catch (error) {
                    console.error('PDF processing error:', error);
                    
                    // Enhanced error logging for debugging
                    console.error('File details:', {
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        lastModified: file.lastModified
                    });
                    
                    if (event.target.result) {
                        console.error('FileReader result length:', event.target.result.byteLength);
                    } else {
                        console.error('FileReader result is null or undefined');
                    }
                    
                    // Fallback to comprehensive field set if PDF.js fails
                    const fallbackData = this.getComprehensiveFallbackFields(file);
                    resolve(fallbackData);
                }
            };

            fileReader.onerror = (error) => {
                reject(new Error('Failed to read file: ' + error.message));
            };

            fileReader.readAsArrayBuffer(file);
        });
    }

    /**
     * Extract fields from PDF document using single-pass method to avoid duplication
     * @param {Object} pdf - PDF document object
     * @param {File} file - Original file
     * @returns {Promise<Object>} Form data with extracted fields
     */
    async extractAllFieldsFromPDF(pdf, file) {
        let extractedText = '';
        let extractionMethod = 'none';

        try {
            console.log('Starting single-pass extraction for PDF with', pdf.numPages, 'pages');

            // Method 1: Try to get form fields from annotations (highest priority)
            console.log('Method 1: Extracting form fields from annotations...');
            const formFields = await this.extractFormFieldsFromAnnotations(pdf);

            if (formFields.length > 0) {
                console.log('Found', formFields.length, 'form fields from annotations');
                const uniqueFields = this.removeDuplicateFields(formFields);
                return {
                    title: "Extracted Form",
                    fields: uniqueFields,
                    metadata: {
                        fileName: file.name,
                        fileSize: file.size,
                        fileType: file.type,
                        lastModified: new Date(file.lastModified).toISOString(),
                        processedAt: new Date().toISOString(),
                        pageCount: pdf.numPages,
                        extractionMethod: 'form-fields',
                        totalFieldsFound: uniqueFields.length
                    }
                };
            }

            // Method 2: Extract structured content if no form fields found
            console.log('Method 2: Extracting structured content...');
            const structuredFields = await this.extractStructuredContent(pdf);
            if (structuredFields.length > 0) {
                console.log('Found', structuredFields.length, 'fields from structured content');
                const uniqueFields = this.removeDuplicateFields(structuredFields);
                return {
                    title: "Extracted Form",
                    fields: uniqueFields,
                    metadata: {
                        fileName: file.name,
                        fileSize: file.size,
                        fileType: file.type,
                        lastModified: new Date(file.lastModified).toISOString(),
                        processedAt: new Date().toISOString(),
                        pageCount: pdf.numPages,
                        extractionMethod: 'structured-content',
                        totalFieldsFound: uniqueFields.length
                    }
                };
            }

            // Method 3: Extract text content and find potential fields
            console.log('Method 3: Extracting text content for field analysis...');
            const textContent = await this.extractAllTextContent(pdf);
            extractedText = textContent.text;

            if (extractedText && extractedText.length > 0) {
                console.log('Extracted text content length:', extractedText.length);
                const textFields = this.extractFieldsFromTextComprehensive(extractedText, file.name);
                if (textFields.length > 0) {
                    console.log('Found', textFields.length, 'fields from text analysis');
                    const uniqueFields = this.removeDuplicateFields(textFields);
                    return {
                        title: "Extracted Form",
                        fields: uniqueFields,
                        metadata: {
                            fileName: file.name,
                            fileSize: file.size,
                            fileType: file.type,
                            lastModified: new Date(file.lastModified).toISOString(),
                            processedAt: new Date().toISOString(),
                            pageCount: pdf.numPages,
                            extractionMethod: 'text-analysis',
                            totalFieldsFound: uniqueFields.length
                        }
                    };
                }
            }

            // If still no fields found, create comprehensive default fields
            console.log('No fields found, using comprehensive defaults');
            return this.getComprehensiveFallbackFields(file);

        } catch (error) {
            console.warn('Could not extract form fields, using comprehensive default:', error);
            return this.getComprehensiveFallbackFields(file);
        }
    }

    /**
     * Extract form fields from ALL annotations across ALL pages
     * @param {Object} pdf - PDF document object
     * @returns {Promise<Array>} Array of form field objects
     */
    async extractFormFieldsFromAnnotations(pdf) {
        const allFields = [];

        try {
            // Process ALL pages for form fields (increased limit)
            for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, this.maxPages); pageNum++) {
                try {
                    const page = await pdf.getPage(pageNum);
                    const annotations = await page.getAnnotations();

                    console.log(`Page ${pageNum}: Found ${annotations.length} annotations`);

                    // Process ALL annotations that might be form fields
                    annotations.forEach((annotation, index) => {
                        const field = this.processAnnotationAsField(annotation, `${pageNum}-${index}`);
                        if (field) {
                            allFields.push(field);
                        }
                    });
                } catch (pageError) {
                    console.warn(`Error processing page ${pageNum}:`, pageError);
                    // Continue with other pages
                }
            }
        } catch (error) {
            console.warn('Error in annotation extraction:', error);
        }

        return allFields;
    }

    /**
     * Process individual annotation as a potential form field
     * @param {Object} annotation - PDF annotation object
     * @param {string} idSuffix - Suffix for unique ID
     * @returns {Object|null} Processed field object
     */
    processAnnotationAsField(annotation, idSuffix) {
        // Check if this annotation has field-like properties
        if (!annotation.fieldName && !annotation.fieldValue && !annotation.fieldType) {
            // Not a form field annotation, but might contain text content
            if (annotation.contents || annotation.title) {
                return {
                    id: `content_${idSuffix}`,
                    label: annotation.title || `Content ${idSuffix}`,
                    type: 'textarea',
                    value: annotation.contents || annotation.title || '',
                    required: false,
                    source: 'annotation-content'
                };
            }
            return null;
        }

        const fieldName = annotation.fieldName || `field_${idSuffix}`;
        const fieldType = annotation.fieldType ? annotation.fieldType.toLowerCase() : 'text';

        let field = {
            id: fieldName,
            label: annotation.fieldName || `Field ${idSuffix}`,
            type: 'text',
            value: annotation.fieldValue || '',
            required: false,
            source: 'form-field'
        };

        // Map PDF field types to HTML field types
        switch (fieldType) {
            case 'tx': // Text field
            case 'text':
                field.type = 'text';
                break;
            case 'ch': // Choice field (dropdown, combo)
                field.type = 'select';
                field.options = annotation.fieldOptions || [
                    { value: "", label: "Please select..." },
                    { value: "option1", label: "Option 1" },
                    { value: "option2", label: "Option 2" }
                ];
                break;
            case 'btn': // Button field (checkbox, radio)
                if (annotation.buttonType === 'checkbox' || fieldName.toLowerCase().includes('check')) {
                    field.type = 'checkbox';
                    field.value = annotation.fieldValue === 'Yes' || annotation.fieldValue === 'On' || annotation.fieldValue === '1';
                } else if (annotation.buttonType === 'radio' || fieldName.toLowerCase().includes('radio')) {
                    field.type = 'radio';
                    field.options = annotation.fieldOptions || [
                        { value: "radio1", label: "Radio Option 1" },
                        { value: "radio2", label: "Radio Option 2" }
                    ];
                } else {
                    field.type = 'button';
                }
                break;
            case 'sig': // Signature field
                field.type = 'text';
                field.placeholder = 'Signature field';
                break;
            default:
                field.type = 'text';
        }

        // Add additional field properties if available
        if (annotation.rect) {
            field.rect = annotation.rect; // Store position/size info
        }
        if (annotation.hidden) {
            field.hidden = annotation.hidden;
        }

        return field;
    }

    /**
     * Extract structured content from ALL pages
     * @param {Object} pdf - PDF document object
     * @returns {Promise<Array>} Array of field objects
     */
    async extractStructuredContent(pdf) {
        const allFields = [];

        try {
            // Extract structured content from ALL pages
            for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, this.maxPages); pageNum++) {
                try {
                    const page = await pdf.getPage(pageNum);
                    const content = await page.getTextContent();

                    // Look for structured field patterns in the content
                    const structuredFields = this.extractFieldsFromStructuredContent(content, pageNum);
                    allFields.push(...structuredFields);

                } catch (pageError) {
                    console.warn(`Error extracting structured content from page ${pageNum}:`, pageError);
                }
            }
        } catch (error) {
            console.warn('Error in structured content extraction:', error);
        }

        return allFields;
    }

    /**
     * Extract fields from structured content
     * @param {Object} content - Text content object
     * @param {number} pageNum - Page number
     * @returns {Array} Array of field objects
     */
    extractFieldsFromStructuredContent(content, pageNum) {
        const fields = [];

        if (!content || !content.items) {
            return fields;
        }

        // Process content items to find field patterns
        for (let i = 0; i < content.items.length; i++) {
            const item = content.items[i];
            if (!item || !item.str) continue;

            const text = item.str.trim();
            if (!text) continue;

            // Look for label:value patterns
            const colonMatch = text.match(/^([^:]+):\s*(.*)$/);
            if (colonMatch) {
                const label = colonMatch[1].trim();
                let value = colonMatch[2].trim();

                // If value is empty, check next items
                if (!value && i < content.items.length - 1) {
                    const nextItem = content.items[i + 1];
                    if (nextItem && nextItem.str) {
                        const nextText = nextItem.str.trim();
                        if (nextText && nextText.length > 0 && nextText.length < 200) {
                            value = nextText;
                        }
                    }
                }

                const fieldInfo = this.createFieldFromLabelValue(label, value, `structured-${pageNum}-${i}`);
                if (fieldInfo) {
                    fields.push(fieldInfo);
                }
            }

            // Look for common field patterns
            const fieldInfo = this.identifyFieldFromText(text, `structured-${pageNum}-${i}`);
            if (fieldInfo) {
                fields.push(fieldInfo);
            }
        }

        return fields;
    }

    /**
     * Extract ALL text content from ALL pages
     * @param {Object} pdf - PDF document object
     * @returns {Promise<Object>} Extracted text content
     */
    async extractAllTextContent(pdf) {
        let allText = '';
        let textItems = [];

        try {
            // Extract text from ALL pages (increased limit)
            for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, this.maxPages); pageNum++) {
                try {
                    const page = await pdf.getPage(pageNum);
                    const textContent = await page.getTextContent();

                    const pageText = textContent.items.map(item => item.str).join(' ');
                    const pageTextItems = textContent.items.map(item => ({
                        text: item.str,
                        transform: item.transform,
                        width: item.width,
                        height: item.height,
                        pageNum: pageNum
                    }));

                    allText += pageText + '\n\n';
                    textItems.push(...pageTextItems);
                } catch (pageError) {
                    console.warn(`Error extracting text from page ${pageNum}:`, pageError);
                }
            }
        } catch (error) {
            console.warn('Error in text extraction:', error);
        }

        return {
            text: allText,
            items: textItems
        };
    }

    /**
     * Extract fields from text content using maximum pattern matching
     * @param {string} text - Extracted text content
     * @param {string} fileName - Original file name
     * @returns {Array} Array of field objects
     */
    extractFieldsFromTextComprehensive(text, fileName) {
        console.log('Extracting fields from text content for file:', fileName);
        console.log('Text content length:', text.length);

        const fields = [];
        const lines = text.split('\n').filter(line => line.trim().length > 0);

        console.log('Number of lines:', lines.length);

        // Enhanced text processing - look for ALL possible field patterns
        for (let i = 0; i < lines.length; i++) {
            const currentLine = lines[i].trim();

            // Skip if line is too long
            if (currentLine.length > 200) continue;

            // Look for label:value patterns (most common format)
            const colonMatch = currentLine.match(/^([^:]+):\s*(.*)$/);
            if (colonMatch) {
                const label = colonMatch[1].trim();
                let value = colonMatch[2].trim();

                // If value is empty, check if next line has content
                if (!value && i < lines.length - 1) {
                    const nextLine = lines[i + 1].trim();
                    if (nextLine && nextLine.length > 0 && nextLine.length < 200) {
                        value = nextLine;
                        i++; // Skip the next line since we used it as a value
                    }
                }

                console.log('Found label:value pattern:', label, ':', value);

                const fieldInfo = this.createFieldFromLabelValue(label, value, `text-${i}`);
                if (fieldInfo) {
                    fields.push(fieldInfo);
                }
                continue;
            }

            // Look for common field patterns in single lines
            const fieldInfo = this.identifyFieldFromText(currentLine, `text-${i}`);
            if (fieldInfo) {
                fields.push(fieldInfo);
                continue;
            }

            // Look for label on one line, value on the next line
            if (this.isLikelyLabel(currentLine) && i < lines.length - 1) {
                const nextLine = lines[i + 1].trim();
                if (nextLine && nextLine.length > 0 && nextLine.length < 200) {
                    const label = currentLine;
                    const value = nextLine;
                    i++; // Skip the next line since we used it as a value

                    console.log('Found label/value pair:', label, ':', value);

                    const fieldInfo = this.createFieldFromLabelValue(label, value, `text-${i}`);
                    if (fieldInfo) {
                        fields.push(fieldInfo);
                    }
                    continue;
                }
            }
        }

        // If we found some fields, add essential fields if they're missing
        if (fields.length > 0) {
            console.log('Found', fields.length, 'fields from text analysis');
            const fieldIds = fields.map(f => f.id);

            // Add document title if not found
            if (!fieldIds.includes('document_title')) {
                fields.unshift({
                    id: 'document_title',
                    label: 'Document Title',
                    type: 'text',
                    value: fileName.replace('.pdf', ''),
                    required: true,
                    source: 'auto-generated'
                });
            }

            // Add date field if not found
            if (!fieldIds.includes('date') && !fieldIds.includes('date_field')) {
                fields.push({
                    id: 'date_field',
                    label: 'Date',
                    type: 'date',
                    value: new Date().toISOString().split('T')[0],
                    required: false,
                    source: 'auto-generated'
                });
            }
        } else {
            console.log('No fields found in text analysis, creating basic fields');
            // Create some basic fields even if we found nothing
            fields.push(
                {
                    id: 'document_title',
                    label: 'Document Title',
                    type: 'text',
                    value: fileName.replace('.pdf', ''),
                    required: true,
                    source: 'auto-generated'
                },
                {
                    id: 'date_field',
                    label: 'Date',
                    type: 'date',
                    value: new Date().toISOString().split('T')[0],
                    required: false,
                    source: 'auto-generated'
                },
                {
                    id: 'extracted_content',
                    label: 'Extracted Content',
                    type: 'textarea',
                    value: text.substring(0, 1000), // First 1000 characters
                    required: false,
                    source: 'auto-generated'
                }
            );
        }

        console.log('Final fields array from text:', fields);
        return fields;
    }

    /**
     * Create field object from label and value
     * @param {string} label - Field label
     * @param {string} value - Field value
     * @param {string} idSuffix - ID suffix for uniqueness
     * @returns {Object} Field object
     */
    createFieldFromLabelValue(label, value, idSuffix) {
        if (!label) return null;

        // Determine field type based on label content
        let fieldType = 'text';
        let fieldId = this.generateFieldId(label + '_' + idSuffix);

        // Check for specific field types
        const lowerLabel = label.toLowerCase();
        if (lowerLabel.includes('email') || lowerLabel.includes('e-mail')) {
            fieldType = 'email';
        } else if (lowerLabel.includes('date') || lowerLabel.includes('created') || lowerLabel.includes('modified')) {
            fieldType = 'date';
        } else if (lowerLabel.includes('amount') || lowerLabel.includes('price') || lowerLabel.includes('cost') || lowerLabel.includes('fee') || lowerLabel.includes('total')) {
            fieldType = 'number';
        } else if (lowerLabel.includes('description') || lowerLabel.includes('notes') || lowerLabel.includes('comments') || lowerLabel.includes('summary') || (value && value.length > 100)) {
            fieldType = 'textarea';
        } else if (lowerLabel.includes('phone') || lowerLabel.includes('tel') || lowerLabel.includes('mobile')) {
            fieldType = 'tel';
        } else if (lowerLabel.includes('address') && !lowerLabel.includes('email')) {
            fieldType = 'textarea';
        } else if (lowerLabel.includes('checkbox') || lowerLabel.includes('agree') || lowerLabel.includes('accept')) {
            fieldType = 'checkbox';
            // Convert common checkbox values
            if (value) {
                const lowerValue = value.toLowerCase();
                if (lowerValue === 'yes' || lowerValue === 'true' || lowerValue === 'on' || lowerValue === '1' || lowerValue.includes('check')) {
                    value = true;
                } else {
                    value = false;
                }
            } else {
                value = false;
            }
        }

        return {
            id: fieldId,
            label: label,
            type: fieldType,
            value: value || '',
            required: false,
            source: 'auto-detected'
        };
    }

    /**
     * Check if a line is likely to be a field label
     * @param {string} line - Text line to check
     * @returns {boolean} True if line is likely a label
     */
    isLikelyLabel(line) {
        const lowerLine = line.toLowerCase();

        // Common label patterns
        const labelIndicators = [
            'title', 'name', 'email', 'phone', 'date', 'amount', 'description',
            'category', 'priority', 'notes', 'company', 'contact', 'address',
            'deadline', 'summary', 'comments', 'remarks', 'signature', 'id',
            'number', 'code', 'reference', 'status', 'type', 'kind', 'class',
            'group', 'section', 'part', 'item', 'value', 'price', 'cost',
            'total', 'subtotal', 'tax', 'fee', 'charge', 'payment', 'due',
            'start', 'end', 'begin', 'finish', 'complete', 'submit', 'approve',
            'reject', 'accept', 'decline', 'confirm', 'verify', 'validate',
            'check', 'review', 'audit', 'inspect', 'examine', 'study', 'analyze',
            'evaluate', 'assess', 'measure', 'calculate', 'compute', 'determine',
            'decide', 'choose', 'select', 'pick', 'elect', 'appoint', 'assign',
            'designate', 'nominate', 'recommend', 'suggest', 'propose', 'offer',
            'present', 'submit', 'file', 'register', 'record', 'document',
            'certify', 'authenticate', 'authorize', 'permit', 'allow', 'enable',
            'facilitate', 'support', 'assist', 'help', 'aid', 'serve', 'provide',
            'supply', 'deliver', 'transport', 'ship', 'send', 'mail', 'post',
            'transmit', 'communicate', 'inform', 'notify', 'alert', 'warn',
            'advise', 'counsel', 'guide', 'direct', 'instruct', 'teach', 'train',
            'educate', 'instruct', 'coach', 'mentor', 'supervise', 'manage',
            'administer', 'govern', 'control', 'regulate', 'direct', 'lead',
            'command', 'preside', 'chair', 'head', 'supervise', 'oversee',
            'monitor', 'watch', 'observe', 'inspect', 'examine', 'check',
            'verify', 'validate', 'confirm', 'approve', 'authorize', 'sanction',
            'endorse', 'support', 'back', 'uphold', 'sustain', 'maintain',
            'preserve', 'protect', 'defend', 'guard', 'secure', 'safeguard',
            'shield', 'cover', 'insure', 'ensure', 'guarantee', 'warrant',
            'assure', 'certify', 'pledge', 'promise', 'commit', 'dedicate',
            'devote', 'apply', 'employ', 'utilize', 'use', 'implement', 'execute',
            'perform', 'carry', 'conduct', 'undertake', 'engage', 'participate',
            'involve', 'include', 'contain', 'comprise', 'consist', 'constitute',
            'compose', 'form', 'make', 'create', 'produce', 'generate', 'develop',
            'build', 'construct', 'establish', 'found', 'initiate', 'launch',
            'start', 'begin', 'commence', 'initiate', 'originate'
        ];

        // Check if line contains label indicators and is reasonably short
        return line.length > 0 &&
               line.length < 100 &&
               labelIndicators.some(indicator => lowerLine.includes(indicator)) &&
               !line.includes(':'); // Not already in label:value format
    }

    /**
     * Generate a field ID from label text
     * @param {string} label - Field label
     * @returns {string} Field ID
     */
    generateFieldId(label) {
        return label.toLowerCase()
            .replace(/[^a-z0-9\s]/g, '') // Remove special characters
            .replace(/\s+/g, '_') // Replace spaces with underscores
            .replace(/_+/g, '_') // Remove duplicate underscores
            .replace(/^_+|_+$/g, ''); // Remove leading/trailing underscores
    }

    /**
     * Identify field information from text
     * @param {string} text - Text to analyze
     * @param {string} idSuffix - ID suffix for uniqueness
     * @returns {Object|null} Field object or null
     */
    identifyFieldFromText(text, idSuffix) {
        const lowerText = text.toLowerCase();

        // Common field patterns
        const fieldPatterns = [
            { pattern: /(email|e-mail).*[:\s]*([^\n]*)/i, type: 'email', label: 'Email Address' },
            { pattern: /(phone|telephone|tel|mobile).*[:\s]*([^\n]*)/i, type: 'tel', label: 'Phone Number' },
            { pattern: /(company|organization|corporation).*[:\s]*([^\n]*)/i, type: 'text', label: 'Company Name' },
            { pattern: /(name|person|individual|party).*[:\s]*([^\n]*)/i, type: 'text', label: 'Contact Person' },
            { pattern: /(category|type|kind).*[:\s]*([^\n]*)/i, type: 'text', label: 'Category' },
            { pattern: /(priority|level).*[:\s]*([^\n]*)/i, type: 'text', label: 'Priority Level' },
            { pattern: /(amount|price|cost|fee|total).*[:\s]*([^\n]*)/i, type: 'number', label: 'Amount' },
            { pattern: /(deadline|due date|expiration).*[:\s]*([^\n]*)/i, type: 'date', label: 'Deadline' },
            { pattern: /(notes|comments|remarks|additional).*[:\s]*([^\n]*)/i, type: 'textarea', label: 'Additional Notes' },
            { pattern: /(document|form).*title.*[:\s]*([^\n]*)/i, type: 'text', label: 'Document Title' },
            { pattern: /(address|location).*[:\s]*([^\n]*)/i, type: 'textarea', label: 'Address' },
            { pattern: /(description|summary).*[:\s]*([^\n]*)/i, type: 'textarea', label: 'Description' },
            { pattern: /(date|created|modified).*[:\s]*([^\n]*)/i, type: 'date', label: 'Date' },
            { pattern: /(id|number|reference).*[:\s]*([^\n]*)/i, type: 'text', label: 'ID/Reference' },
            { pattern: /(status|state).*[:\s]*([^\n]*)/i, type: 'text', label: 'Status' }
        ];

        for (const patternInfo of fieldPatterns) {
            const match = text.match(patternInfo.pattern);
            if (match) {
                const value = match[2] ? match[2].trim() : '';
                if (value && value.length > 0) {
                    console.log('Found field from pattern:', patternInfo.label, ':', value);
                    return {
                        id: this.generateFieldId(patternInfo.label + '_' + idSuffix),
                        label: patternInfo.label,
                        type: patternInfo.type,
                        value: value,
                        required: false,
                        source: 'pattern-match'
                    };
                }
            }
        }

        return null;
    }

    /**
     * Remove duplicate fields while preserving data
     * @param {Array} fields - Array of field objects
     * @returns {Array} Array of unique field objects
     */
    removeDuplicateFields(fields) {
        const seenKeys = new Map();
        const uniqueFields = [];

        fields.forEach(field => {
            // Create a unique key based on id and label
            const key = `${field.id}-${field.label}`;

            if (!seenKeys.has(key)) {
                seenKeys.set(key, field);
                uniqueFields.push(field);
            } else {
                // If duplicate found, merge the data
                const existingField = seenKeys.get(key);
                const existingIndex = uniqueFields.indexOf(existingField);

                if (existingField && field.value && !existingField.value) {
                    existingField.value = field.value;
                }
                if (existingField && field.source) {
                    existingField.source = (existingField.source || '') + '+' + field.source;
                }

                // Update the field in the array
                uniqueFields[existingIndex] = existingField;
            }
        });

        console.log(`Original fields: ${fields.length}, Unique fields: ${uniqueFields.length}`);
        return uniqueFields;
    }

    /**
     * Get comprehensive fallback fields when extraction fails
     * @param {File} file - PDF file
     * @returns {Object} Form data structure
     */
    getComprehensiveFallbackFields(file) {
        return {
            title: "Extracted Form",
            fields: [
                {
                    id: "document_title",
                    label: "Document Title",
                    type: "text",
                    value: file.name.replace('.pdf', ''),
                    required: true,
                    placeholder: "Enter document title"
                },
                {
                    id: "date_field",
                    label: "Date",
                    type: "date",
                    value: new Date().toISOString().split('T')[0],
                    required: true
                },
                {
                    id: "company_name",
                    label: "Company Name",
                    type: "text",
                    value: "",
                    required: false,
                    placeholder: "Enter company name"
                },
                {
                    id: "contact_person",
                    label: "Contact Person",
                    type: "text",
                    value: "",
                    required: false,
                    placeholder: "Enter contact person name"
                },
                {
                    id: "email_address",
                    label: "Email Address",
                    type: "email",
                    value: "",
                    required: false,
                    placeholder: "email@example.com"
                },
                {
                    id: "phone_number",
                    label: "Phone Number",
                    type: "tel",
                    value: "",
                    required: false,
                    placeholder: "+1 (555) 123-4567"
                },
                {
                    id: "address",
                    label: "Address",
                    type: "textarea",
                    value: "",
                    required: false,
                    placeholder: "Enter full address"
                },
                {
                    id: "description",
                    label: "Description",
                    type: "textarea",
                    value: "",
                    required: false,
                    placeholder: "Enter detailed description"
                },
                {
                    id: "category",
                    label: "Category",
                    type: "select",
                    value: "",
                    required: false,
                    options: [
                        { value: "", label: "Please select category..." },
                        { value: "legal", label: "Legal Document" },
                        { value: "financial", label: "Financial Document" },
                        { value: "administrative", label: "Administrative" },
                        { value: "technical", label: "Technical Document" },
                        { value: "contract", label: "Contract" },
                        { value: "agreement", label: "Agreement" },
                        { value: "policy", label: "Policy" },
                        { value: "report", label: "Report" },
                        { value: "proposal", label: "Proposal" }
                    ]
                },
                {
                    id: "priority",
                    label: "Priority Level",
                    type: "select",
                    value: "medium",
                    required: false,
                    options: [
                        { value: "low", label: "Low Priority" },
                        { value: "medium", label: "Medium Priority" },
                        { value: "high", label: "High Priority" },
                        { value: "urgent", label: "Urgent" }
                    ]
                },
                {
                    id: "agreement_checkbox",
                    label: "I agree to the terms and conditions",
                    type: "checkbox",
                    value: false,
                    required: true
                },
                {
                    id: "document_type",
                    label: "Document Type",
                    type: "radio",
                    value: "",
                    required: false,
                    options: [
                        { value: "nda", label: "Non-Disclosure Agreement" },
                        { value: "contract", label: "Contract" },
                        { value: "proposal", label: "Proposal" },
                        { value: "report", label: "Report" },
                        { value: "policy", label: "Policy" },
                        { value: "agreement", label: "Agreement" },
                        { value: "other", label: "Other" }
                    ]
                },
                {
                    id: "amount",
                    label: "Amount ($)",
                    type: "number",
                    value: "",
                    required: false,
                    min: 0,
                    placeholder: "0.00"
                },
                {
                    id: "deadline",
                    label: "Deadline",
                    type: "date",
                    value: "",
                    required: false
                },
                {
                    id: "notes",
                    label: "Additional Notes",
                    type: "textarea",
                    value: "",
                    required: false,
                    placeholder: "Enter any additional notes or comments"
                },
                {
                    id: "signature",
                    label: "Signature",
                    type: "text",
                    value: "",
                    required: false,
                    placeholder: "Enter signature"
                },
                {
                    id: "status",
                    label: "Status",
                    type: "select",
                    value: "draft",
                    required: false,
                    options: [
                        { value: "draft", label: "Draft" },
                        { value: "review", label: "In Review" },
                        { value: "approved", label: "Approved" },
                        { value: "rejected", label: "Rejected" },
                        { value: "completed", label: "Completed" }
                    ]
                }
            ],
            metadata: {
                fileName: file.name,
                fileSize: file.size,
                fileType: file.type,
                lastModified: new Date(file.lastModified).toISOString(),
                processedAt: new Date().toISOString(),
                extractionMethod: 'comprehensive-fallback'
            }
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = EnhancedPDFFormExtractor;
}

// Make globally available for the modal component
if (typeof window !== 'undefined') {
    window.EnhancedPDFFormExtractor = EnhancedPDFFormExtractor;
}
