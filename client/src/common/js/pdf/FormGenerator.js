/**
 * Form Generator for PDF Template Creation
 * Converts extracted PDF form data to HTML forms with individual field cards
 */

class FormGenerator {
  constructor() {
    console.log('[Form Generator] Initialized');
  }

  /**
   * Generate HTML form from extracted form data
   * @param {Object} formData - Extracted form data from PDF
   * @param {string} fileName - Original PDF filename
   * @returns {string} HTML form markup
   */
  generateForm(formData, fileName) {
    console.log('[Form Generator] Generating HTML form for:', fileName);

    const html = `
<!-- Generated from ${fileName} on ${new Date().toISOString()} -->
<!-- Form Layout created by Enhanced Form Generator -->

<form class="generated-form" id="form-${Date.now()}" novalidate>
    <input type="hidden" name="source_file" value="${fileName}">
    <input type="hidden" name="processed_at" value="${formData.metadata.processedAt}">
    <input type="hidden" name="extraction_method" value="${formData.metadata.extractionMethod}">

    <div class="form-header">
        <h2>Generated Form from ${fileName.replace('.pdf', '')}</h2>
        <p class="form-description">
            Each extracted field is displayed in its own card for easy data entry.
            <br><small>Extracted ${formData.fields.length} fields using ${formData.metadata.extractionMethod}</small>
        </p>
    </div>

    <div class="cards-container">
        ${this.generateFieldCards(formData.fields)}
    </div>

    <div class="form-actions">
        <button type="submit" class="btn btn-primary">Submit Form</button>
        <button type="reset" class="btn btn-secondary">Reset Form</button>
        <button type="button" class="btn btn-info" onclick="printForm()">Print Form</button>
    </div>
</form>`;

    console.log('[Form Generator] HTML form generated with', formData.fields.length, 'fields');
    return html;
  }

  /**
   * Generate individual field cards
   * @param {Array} fields
   * @returns {string}
   */
  generateFieldCards(fields) {
    return fields.map(field => this.generateFieldCard(field)).join('\n        ');
  }

  /**
   * Generate HTML for a single field card
   * @param {Object} field
   * @returns {string}
   */
  generateFieldCard(field) {
    const requiredIndicator = field.required ? ' <span class="required">*</span>' : '';
    const fieldId = `field_${field.id}`;

    return `
        <div class="field-card">
            <h4>${field.label}${requiredIndicator}</h4>
            ${this.generateFieldInput(field, fieldId)}
        </div>`;
  }

  /**
   * Generate input HTML for different field types
   * @param {Object} field
   * @param {string} fieldId
   * @returns {string}
   */
  generateFieldInput(field, fieldId) {
    const baseAttributes = `id="${fieldId}" name="${field.id}" ${field.required ? 'required' : ''}`;

    switch (field.type) {
      case 'checkbox':
        return `<div class="form-group">
            <label class="checkbox-label">
                <input type="checkbox" ${baseAttributes} ${field.checked ? 'checked' : ''}>
                ${field.label}${field.required ? ' *' : ''}
            </label>
        </div>`;

      case 'radio':
        if (field.options && Array.isArray(field.options)) {
          return `<div class="form-group">
            <label>${field.label}${field.required ? ' *' : ''}</label>
            ${field.options.map((option, index) =>
              `<div class="radio-option">
                <input type="radio" ${baseAttributes}_${index}" value="${option.value}" ${field.value === option.value ? 'checked' : ''} ${field.required ? 'required' : ''}>
                <label for="${fieldId}_${index}">${option.label}</label>
              </div>`
            ).join('\n            ')}
        </div>`;
        }
        return this.generateDefaultInput(field, fieldId, 'text');

      case 'select':
        if (field.options && Array.isArray(field.options)) {
          return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <select ${baseAttributes} class="form-control">
                <option value="">Select an option</option>
                ${field.options.map(option =>
                  `<option value="${option.value}" ${field.value === option.value ? 'selected' : ''}>${option.label}</option>`
                ).join('\n                ')}
            </select>
        </div>`;
        }
        return this.generateDefaultInput(field, fieldId, 'text');

      case 'textarea':
        return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <textarea ${baseAttributes} class="form-control" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}>${field.value || ''}</textarea>
        </div>`;

      case 'date':
        return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <input type="date" ${baseAttributes} class="form-control" value="${field.value || ''}" ${field.required ? 'required' : ''}>
        </div>`;

      case 'email':
        return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <input type="email" ${baseAttributes} class="form-control" value="${field.value || ''}" placeholder="${field.placeholder || 'Enter email address'}" ${field.required ? 'required' : ''}>
        </div>`;

      case 'number':
        let numberAttrs = `type="number" ${baseAttributes} class="form-control" value="${field.value || ''}" placeholder="${field.placeholder || ''}"`;
        if (field.min !== undefined) numberAttrs += ` min="${field.min}"`;
        if (field.max !== undefined) numberAttrs += ` max="${field.max}"`;
        numberAttrs += field.required ? ' required' : '';

        return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <input ${numberAttrs}>
        </div>`;

      case 'text':
      default:
        let textAttrs = `type="text" ${baseAttributes} class="form-control" value="${field.value || ''}" placeholder="${field.placeholder || ''}"`;
        if (field.maxLength) textAttrs += ` maxlength="${field.maxLength}"`;
        textAttrs += field.required ? ' required' : '';

        return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <input ${textAttrs}>
        </div>`;
    }
  }

  /**
   * Generate default text input for unknown field types
   * @param {Object} field
   * @param {string} fieldId
   * @param {string} type
   * @returns {string}
   */
  generateDefaultInput(field, fieldId, type = 'text') {
    return `<div class="form-group">
            <label for="${fieldId}">${field.label}${field.required ? ' *' : ''}</label>
            <input type="${type}" id="${fieldId}" name="${field.id}" class="form-control" value="${field.value || ''}" placeholder="${field.placeholder || ''}" ${field.required ? 'required' : ''}>
        </div>`;
  }

  /**
   * Generate form preview (cleared version)
   * @param {Object} formData
   * @param {string} fileName
   * @returns {string}
   */
  generatePreview(formData, fileName) {
    const clearedFields = formData.fields.map(field => ({
      ...field,
      value: '', // Clear all values for preview
      checked: false
    }));

    const previewData = {
      ...formData,
      fields: clearedFields
    };

    return this.generateForm(previewData, fileName);
  }
}

export default FormGenerator;
