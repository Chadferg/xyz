/**
 * OpenAI Vision Service
 * Handles PDF to image conversion and vision analysis for form field extraction
 */

class OpenAIVisionService {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.visionModel = 'gpt-4-vision-preview';
        this.maxRetries = 3;
        this.timeout = 60000; // 1 minute timeout

        if (!this.apiKey) {
            console.warn('⚠️ OpenAI API key not configured for vision service');
        }
    }

    /**
     * Extract form fields from PDF using OpenAI Vision
     * @param {Buffer} pdfBuffer - PDF file as buffer
     * @param {string} filename - Original filename
     * @returns {Promise<Array>} Array of extracted fields
     */
    async extractFieldsFromPDF(pdfBuffer, filename) {
        try {
            console.log('🔮 Vision Service: Starting PDF analysis...');

            // Convert PDF to images
            const images = await this.convertPDFToImages(pdfBuffer);
            console.log(`🔮 Vision Service: Converted to ${images.length} images`);

            // Analyze with OpenAI Vision
            const fields = await this.analyzeImagesWithOpenAI(images, filename);
            console.log(`🔮 Vision Service: Extracted ${fields.length} fields`);

            return fields;

        } catch (error) {
            console.error('🔮 Vision Service Error:', error.message);
            throw new Error(`Vision analysis failed: ${error.message}`);
        }
    }

    /**
     * Convert PDF buffer to image buffers
     * @param {Buffer} pdfBuffer - PDF as buffer
     * @returns {Promise<Array>} Array of image buffers
     */
    async convertPDFToImages(pdfBuffer) {
        try {
            // Use pdf2pic or similar library for server-side PDF conversion
            // For now, return a mock implementation - in production you'd use:
            // pdf2pic, pdf-img-convert, or similar library

            // TODO: Implement actual PDF to image conversion on server
            console.log('🔄 PDF to image conversion would happen here');

            // Mock return for development
            return [
                {
                    data: pdfBuffer.toString('base64'),
                    mimeType: 'image/jpeg'
                }
            ];
        } catch (error) {
            console.error('PDF to image conversion failed:', error.message);
            throw error;
        }
    }

    /**
     * Send images to OpenAI Vision API
     * @param {Array} images - Array of image objects
     * @param {string} filename - Original filename for context
     * @returns {Promise<Array>} Extracted fields
     */
    async analyzeImagesWithOpenAI(images, filename) {
        if (!this.apiKey) {
            throw new Error('OpenAI API key not configured');
        }

        const prompt = this.buildVisionPrompt(filename);

        for (let attempt = 1; attempt <= this.maxRetries; attempt++) {
            try {
                console.log(`🔮 Vision API Call: Attempt ${attempt}/${this.maxRetries}`);

                const messages = [
                    {
                        role: "user",
                        content: [
                            { type: "text", text: prompt }
                        ]
                    }
                ];

                // Add images to the message
                images.forEach(img => {
                    messages[0].content.push({
                        type: "image_url",
                        image_url: {
                            url: `data:${img.mimeType};base64,${img.data}`,
                            detail: "low" // Use low detail for faster processing
                        }
                    });
                });

                const response = await this.makeOpenAIRequest(messages);

                if (!response.choices || !response.choices[0]) {
                    throw new Error('Invalid response from OpenAI API');
                }

                const content = response.choices[0].message.content;
                console.log('🔮 Vision API Response received, parsing...');

                const fields = this.parseVisionResponse(content, filename);
                console.log(`🔮 Successfully extracted ${fields.length} fields`);

                return fields;

            } catch (error) {
                console.error(`🔮 Vision API Attempt ${attempt} failed:`, error.message);

                if (attempt === this.maxRetries) {
                    throw error;
                }

                // Wait before retry (exponential backoff)
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            }
        }

        throw new Error('All vision API attempts failed');
    }

    /**
     * Make raw OpenAI API request
     * @param {Array} messages - OpenAI message format
     * @returns {Promise<Object>} API response
     */
    async makeOpenAIRequest(messages) {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: this.visionModel,
                messages: messages,
                max_tokens: 2000,
                temperature: 0.1 // Low temperature for more consistent results
            }),
            timeout: this.timeout
        });

        if (!response.ok) {
            const errorData = await response.text();
            throw new Error(`OpenAI API ${response.status}: ${errorData}`);
        }

        return await response.json();
    }

    /**
     * Build comprehensive prompt for vision analysis
     * @param {string} filename - Original filename
     * @returns {string} Formatted prompt
     */
    buildVisionPrompt(filename) {
        return `Analyze this PDF document and extract all form fields, data fields, or structured information.

DOCUMENT: ${filename}

INSTRUCTIONS:
- Extract all identifiable form fields, labels, and values
- Identify input types based on content (text, email, date, number, etc.)
- Look for structured information like:
  * Personal information (name, email, phone, address)
  * Business data (company name, contact details)
  * Document metadata (dates, references, IDs)
  * Financial information (amounts, totals)
  * Form labels and corresponding values

EXAMPLES OF WHAT TO LOOK FOR:
- "Name: John Doe" → text field
- "Email: john@company.com" → email field  
- "Date: 2025-01-01" → date field
- "Total Amount: $1000" → number field
- "Description: Long text here" → textarea field

RETURN FORMAT (JSON):
{
  "fields": [
    {
      "field_name": "contactName",
      "label": "Contact Name",
      "type": "text",
      "value": "John Doe",
      "required": false
    },
    {
      "field_name": "email",
      "label": "Email Address", 
      "type": "email",
      "value": "john@example.com",
      "required": false
    }
  ]
}

Extract as many fields as possible. Be thorough in identifying labels and values.`;
    }

    /**
     * Parse vision API response into structured fields
     * @param {string} content - Raw vision response
     * @param {string} filename - Filename for fallback context
     * @returns {Array} Structured fields array
     */
    parseVisionResponse(content, filename) {
        try {
            // Try to extract JSON first
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                if (parsed.fields && Array.isArray(parsed.fields)) {
                    return this.normalizeVisionFields(parsed.fields);
                }
            }

            // Fall back to pattern-based extraction
            return this.extractFieldsFromVisionText(content);

        } catch (error) {
            console.warn('🔮 JSON parsing failed, using text extraction fallback');
            return this.extractFieldsFromVisionText(content);
        }
    }

    /**
     * Normalize vision API fields to our standard format
     * @param {Array} rawFields - Raw fields from vision API
     * @returns {Array} Normalized fields
     */
    normalizeVisionFields(rawFields) {
        return rawFields.map((field, index) => ({
            id: field.field_name || `vision_field_${index}_${Date.now()}`,
            label: field.label || field.field_name || `Field ${index + 1}`,
            type: this.mapFieldType(field.type),
            value: field.value || '',
            options: field.options || [],
            required: field.required || false,
            source: 'openai-vision'
        }));
    }

    /**
     * Map field types to our standard set
     * @param {string} visionType - Type from vision
     * @returns {string} Mapped type
     */
    mapFieldType(visionType) {
        const typeMap = {
            'text': 'text',
            'email': 'email',
            'date': 'date',
            'number': 'number',
            'textarea': 'textarea',
            'select': 'select',
            'checkbox': 'checkbox',
            'radio': 'radio',
            'tel': 'tel',
            'url': 'url'
        };

        const mapped = typeMap[visionType] || 'text';
        return mapped;
    }

    /**
     * Extract fields from vision response text using patterns
     * @param {string} text - Vision response text
     * @returns {Array} Extracted fields
     */
    extractFieldsFromVisionText(text) {
        const fields = [];
        const patterns = [
            { regex: /(?:name|contact|person)[:\s]*(.*?)(?=\n|\r|$)/i, type: 'text', label: 'Contact Name' },
            { regex: /email[:\s]*(.*?)(?=\n|\r|$)/i, type: 'email', label: 'Email Address' },
            { regex: /(?:phone|telephone|tel|mobile)[:\s]*(.*?)(?=\n|\r|$)/i, type: 'tel', label: 'Phone Number' },
            { regex: /address[:\s]*(.*?)(?=\n|\r|$)/i, type: 'textarea', label: 'Address' },
            { regex: /date[:\s]*(.*?)(?=\n|\r|$)/i, type: 'date', label: 'Date' },
            { regex: /(?:amount|total|price|cost)[:\s]*\$?([\d,]+\.?\d*)(?=\n|\r|$)/i, type: 'number', label: 'Amount' },
            { regex: /description[:\s]*(.*?)(?=\n|\r|$)/i, type: 'textarea', label: 'Description' },
            { regex: /(?:company|organization)[:\s]*(.*?)(?=\n|\r|$)/i, type: 'text', label: 'Company Name' }
        ];

        patterns.forEach((pattern, index) => {
            const match = text.match(pattern.regex);
            if (match && match[1] && match[1].trim()) {
                const value = match[1].trim().replace(/\s+/g, ' '); // Clean whitespace
                fields.push({
                    id: `vision_pattern_${index}_${Date.now()}`,
                    label: pattern.label,
                    type: pattern.type,
                    value: value,
                    required: false,
                    source: 'vision-pattern'
                });
            }
        });

        // If no fields found with patterns, create basic document info
        if (fields.length === 0) {
            console.log('🔮 No fields found in vision text, adding basic info');
            fields.push({
                id: 'document_title',
                label: 'Document Title',
                type: 'text',
                value: 'Analyzed Document',
                required: true,
                source: 'vision-fallback'
            });
        }

        return fields;
    }

    /**
     * Check if vision service is available
     * @returns {boolean} True if service can be used
     */
    isAvailable() {
        return !!this.apiKey;
    }

    /**
     * Get service status for debugging
     * @returns {Object} Service status info
     */
    getStatus() {
        return {
            available: this.isAvailable(),
            model: this.visionModel,
            maxRetries: this.maxRetries,
            timeout: this.timeout
        };
    }
}

module.exports = OpenAIVisionService;
