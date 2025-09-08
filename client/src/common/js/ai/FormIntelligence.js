/**
 * AI-Powered Form Intelligence System
 * Provides intelligent features for PDF processing and form enhancement
 */

class FormIntelligence {
  constructor() {
    this.initialized = false;
    console.log('[Form Intelligence] Initializing AI features');
  }

  /**
   * Intelligent field analysis and enhancement
   * @param {Array} fields - Extracted form fields
   * @returns {Promise<Array>} Enhanced fields with AI predictions
   */
  async enhanceFields(fields) {
    const enhancedFields = await Promise.all(
      fields.map(async (field) => {
        return {
          ...field,
          // AI field type prediction
          predictedType: await this.predictFieldType(field),
          // AI label suggestions
          labelSuggestions: await this.suggestLabels(field),
          // Field validation rules
          validationRules: await this.generateValidationRules(field),
          // Field importance scoring
          importanceScore: await this.calculateImportance(field),
          // Related field suggestions
          relatedFields: await this.findRelatedFields(field, fields)
        };
      })
    );

    // Apply field grouping and layout optimization
    return this.optimizeFieldLayout(enhancedFields);
  }

  /**
   * Predict field type using AI
   * @param {Object} field
   * @returns {Promise<string>}
   */
  async predictFieldType(field) {
    const indicators = {
      email: ['email', 'mail', 'e-mail'],
      phone: ['phone', 'mobile', 'tel', 'contact'],
      date: ['date', 'when', 'deadline', 'due'],
      currency: ['amount', 'cost', 'price', 'fee'],
      number: ['quantity', 'count', 'number', 'age'],
      textarea: ['description', 'comment', 'notes', 'feedback']
    };

    const fieldText = (field.label + ' ' + (field.value || '')).toLowerCase();

    for (const [type, keywords] of Object.entries(indicators)) {
      if (keywords.some(keyword => fieldText.includes(keyword))) {
        return type;
      }
    }

    return field.type || 'text';
  }

  /**
   * Suggest improved labels using AI
   * @param {Object} field
   * @returns {Promise<Array>}
   */
  async suggestLabels(field) {
    const label = field.label.toLowerCase();

    const suggestions = {
      'name': ['Full Name', 'Person Name', 'Name'],
      'email': ['Email Address', 'Email', 'E-mail Address'],
      'phone': ['Phone Number', 'Contact Number', 'Telephone'],
      'address': ['Street Address', 'Home Address', 'Address'],
      'date': ['Date', 'Select Date', 'Choose Date'],
      'amount': ['Amount', 'Total Amount', 'Value'],
      'description': ['Description', 'Details', 'Additional Information']
    };

    // Find matching suggestions
    for (const [pattern, labels] of Object.entries(suggestions)) {
      if (label.includes(pattern)) {
        return labels.slice(0, 3);
      }
    }

    return [this.titleCase(field.label)];
  }

  /**
   * Generate AI-powered validation rules
   * @param {Object} field
   * @returns {Promise<Array>}
   */
  async generateValidationRules(field) {
    const rules = [];
    const fieldText = (field.label + ' ' + (field.value || '')).toLowerCase();

    if (fieldText.includes('email')) {
      rules.push({
        type: 'pattern',
        pattern: '^[\\w-]+(\\.[\\w-]+)*@[\\w-]+(\\.[\\w-]+)*$',
        message: 'Please enter a valid email address'
      });
    }

    if (fieldText.includes('phone')) {
      rules.push({
        type: 'pattern',
        pattern: '^[+]?[\\d\\s()-]+$',
        message: 'Please enter a valid phone number'
      });
    }

    if (fieldText.includes('date') || field.predictedType === 'date') {
      rules.push({
        type: 'date',
        message: 'Please select a valid date'
      });
    }

    if (field.required) {
      rules.push({
        type: 'required',
        message: 'This field is required'
      });
    }

    return rules;
  }

  /**
   * Calculate field importance score
   * @param {Object} field
   * @returns {Promise<number>}
   */
  async calculateImportance(field) {
    let score = 0.5; // Base score

    // Required fields get higher score
    if (field.required) score += 0.3;

    // Common field types get higher scores
    const importantTypes = ['email', 'phone', 'name', 'date'];
    if (importantTypes.includes(field.type) || importantTypes.includes(field.predictedType)) {
      score += 0.2;
    }

    return Math.min(1.0, score);
  }

  /**
   * Find related fields for grouping
   * @param {Object} currentField
   * @param {Array} allFields
   * @returns {Promise<Array>}
   */
  async findRelatedFields(currentField, allFields) {
    const related = [];
    const currentLabel = currentField.label.toLowerCase();

    for (const field of allFields) {
      if (field.id === currentField.id) continue;

      const fieldLabel = field.label.toLowerCase();
      let similarityScore = 0;

      // Keyword matching
      const commonKeywords = ['address', 'contact', 'personal', 'company'];
      for (const keyword of commonKeywords) {
        if (currentLabel.includes(keyword) && fieldLabel.includes(keyword)) {
          similarityScore += 0.3;
        }
      }

      // Location-based grouping
      if (this.areFieldsRelated(currentLabel, fieldLabel)) {
        similarityScore += 0.4;
      }

      if (similarityScore > 0.2) {
        related.push({
          id: field.id,
          label: field.label,
          similarity: similarityScore,
          relationship: this.determineRelation(currentLabel, fieldLabel)
        });
      }
    }

    return related.sort((a, b) => b.similarity - a.similarity).slice(0, 3);
  }

  /**
   * Determine if two fields are related
   * @param {string} label1
   * @param {string} label2
   * @returns {boolean}
   */
  areFieldsRelated(label1, label2) {
    const relatedGroups = [
      ['first', 'last', 'middle', 'name'],
      ['street', 'city', 'state', 'zip', 'address'],
      ['work', 'home', 'office', 'phone'],
      ['start', 'end', 'date'],
      ['billing', 'shipping', 'address']
    ];

    return relatedGroups.some(group =>
      group.some(keyword => label1.includes(keyword) && label2.includes(keyword))
    );
  }

  /**
   * Determine the relationship type
   * @param {string} label1
   * @param {string} label2
   * @returns {string}
   */
  determineRelation(label1, label2) {
    if (label1.includes('first') && label2.includes('last') ||
        label2.includes('first') && label1.includes('last')) {
      return 'name_parts';
    }
    if (this.isAddressField(label1) && this.isAddressField(label2)) {
      return 'address_parts';
    }
    return 'related';
  }

  /**
   * Check if field is address-related
   * @param {string} label
   * @returns {boolean}
   */
  isAddressField(label) {
    const addressKeywords = ['street', 'city', 'state', 'zip', 'address', 'postal'];
    return addressKeywords.some(keyword => label.toLowerCase().includes(keyword));
  }

  /**
   * Optimize field layout using AI
   * @param {Array} fields
   * @returns {Array}
   */
  optimizeFieldLayout(fields) {
    // Group related fields together
    const groupedFields = this.groupRelatedFields(fields);

    // Sort groups by importance
    const sortedGroups = groupedFields.sort((a, b) => {
      const aImportance = a.fields.reduce((sum, f) => sum + f.importanceScore, 0) / a.fields.length;
      const bImportance = b.fields.reduce((sum, f) => sum + f.importanceScore, 0) / b.fields.length;
      return bImportance - aImportance;
    });

    // Flatten back to array with optimized order
    return sortedGroups.flatMap(group => group.fields);
  }

  /**
   * Group related fields using AI
   * @param {Array} fields
   * @returns {Array}
   */
  groupRelatedFields(fields) {
    const groups = [];
    const processed = new Set();

    for (const field of fields) {
      if (processed.has(field.id)) continue;

      const group = {
        groupType: this.determineGroupType(field),
        fields: [field],
        relatedFields: field.relatedFields || []
      };

      processed.add(field.id);

      // Add related fields to group
      for (const related of field.relatedFields || []) {
        const relatedField = fields.find(f => f.id === related.id);
        if (relatedField && !processed.has(relatedField.id)) {
          group.fields.push(relatedField);
          processed.add(relatedField.id);
        }
      }

      groups.push(group);
    }

    return groups;
  }

  /**
   * Determine group type for a field
   * @param {Object} field
   * @returns {string}
   */
  determineGroupType(field) {
    const label = field.label.toLowerCase();

    if (this.isAddressField(label)) return 'address';
    if (['name', 'first', 'last', 'full'].some(k => label.includes(k))) return 'personal';
    if (label.includes('contact') || label.includes('phone') || label.includes('email')) return 'contact';
    if (label.includes('date') || label.includes('time')) return 'temporal';
    if (label.includes('amount') || label.includes('cost') || label.includes('price')) return 'financial';

    return 'general';
  }

  /**
   * Auto-fill suggestions based on user patterns
   * @param {Object} field
   * @param {Object} userContext
   * @returns {Promise<Array>}
   */
  async getAutoFillSuggestions(field, userContext) {
    const suggestions = [];

    switch (field.type) {
      case 'email':
        suggestions.push('user@company.com');
        if (userContext?.previousEmails?.length) {
          suggestions.push(...userContext.previousEmails.slice(0, 2));
        }
        break;

      case 'phone':
        if (userContext?.country === 'US') {
          suggestions.push('(555) 123-4567');
        }
        break;

      case 'date':
        if (field.label?.toLowerCase().includes('due')) {
          const today = new Date();
          const dueDate = new Date(today);
          dueDate.setDate(today.getDate() + 7);
          suggestions.push(dueDate.toISOString().split('T')[0]);
        }
        break;
    }

    return suggestions;
  }

  /**
   * Generate smart form completion template
   * @param {Array} fields
   * @returns {Promise<Object>}
   */
  async generateFormTemplate(fields) {
    return {
      id: `template_${Date.now()}`,
      fields: fields,
      metadata: {
        fieldCount: fields.length,
        fieldTypes: this.getFieldTypeStats(fields),
        estimatedCompletionTime: this.estimateCompletionTime(fields),
        accessibilityScore: this.calculateAccessibilityScore(fields),
        optimizationSuggestions: await this.getOptimizationSuggestions(fields)
      }
    };
  }

  /**
   * Get field type statistics
   * @param {Array} fields
   * @returns {Object}
   */
  getFieldTypeStats(fields) {
    return fields.reduce((stats, field) => {
      const type = field.predictedType || field.type;
      stats[type] = (stats[type] || 0) + 1;
      return stats;
    }, {});
  }

  /**
   * Estimate form completion time
   * @param {Array} fields
   * @returns {number}
   */
  estimateCompletionTime(fields) {
    const baseTime = 10; // Base time in seconds
    const fieldTimeWeights = {
      text: 5,
      email: 3,
      number: 3,
      date: 4,
      select: 3,
      checkbox: 2,
      textarea: 8,
      radio: 4
    };

    const totalTime = fields.reduce((time, field) => {
      return time + (fieldTimeWeights[field.predictedType || field.type] || 5);
    }, baseTime);

    return Math.ceil(totalTime / 60); // Return minutes
  }

  /**
   * Calculate form accessibility score
   * @param {Array} fields
   * @returns {number}
   */
  calculateAccessibilityScore(fields) {
    let score = 100;

    for (const field of fields) {
      if (!field.label) score -= 20;
      if (field.required && !field.required) score -= 10;
      if (!field.placeholder && field.type === 'text') score -= 5;
    }

    return Math.max(0, score);
  }

  /**
   * Get optimization suggestions
   * @param {Array} fields
   * @returns {Promise<Array>}
   */
  async getOptimizationSuggestions(fields) {
    const suggestions = [];

    if (fields.length > 10) {
      suggestions.push('Consider splitting into multiple pages or sections');
    }

    const requiredCount = fields.filter(f => f.required).length;
    if (requiredCount > fields.length * 0.7) {
      suggestions.push('Too many required fields - consider making some optional');
    }

    const textAreas = fields.filter(f => f.type === 'textarea');
    if (textAreas.length > 3) {
      suggestions.push('Multiple text areas detected - consider simplifying some fields');
    }

    return suggestions;
  }

  /**
   * Title case utility
   * @param {string} text
   * @returns {string}
   */
  titleCase(text) {
    return text.replace(/\b\w/g, l => l.toUpperCase());
  }
}

export default FormIntelligence;
