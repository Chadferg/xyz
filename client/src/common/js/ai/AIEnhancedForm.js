/**
 * AI-Enhanced Form Component
 * Provides intelligent form interactions and validations
 */

import React, { useState, useEffect, useRef } from 'react';
import FormIntelligence from './FormIntelligence.js';

class AIEnhancedForm extends React.Component {
  constructor(props) {
    super(props);

    this.formIntelligence = new FormIntelligence();
    this.formRef = React.createRef();

    this.state = {
      formData: {},
      fieldErrors: {},
      autoFillSuggestions: {},
      fieldPredictions: {},
      completionProgress: 0,
      aiSuggestions: [],
      validationMessages: {},
      interactionPatterns: []
    };
  }

  componentDidMount() {
    this.initializeAI();
    this.attachEventListeners();
  }

  async initializeAI() {
    const { fields } = this.props;

    // Enhance fields with AI predictions
    const enhancedFields = await this.formIntelligence.enhanceFields(fields);

    // Generate form template
    const formTemplate = await this.formIntelligence.generateFormTemplate(enhancedFields);

    this.setState({
      enhancedFields,
      formTemplate,
      completionProgress: this.calculateCompletionProgress()
    });

    // Start monitoring user interactions
    this.startInteractionMonitoring();
  }

  attachEventListeners() {
    const form = this.formRef.current;
    if (!form) return;

    const inputs = form.querySelectorAll('input, textarea, select');

    inputs.forEach(input => {
      input.addEventListener('focus', this.handleFieldFocus.bind(this));
      input.addEventListener('blur', this.handleFieldBlur.bind(this));
      input.addEventListener('input', this.handleFieldInput.bind(this));
      input.addEventListener('change', this.handleFieldChange.bind(this));
    });
  }

  handleFieldFocus = async (event) => {
    const field = event.target;
    const fieldId = field.getAttribute('data-field-id');

    // Get auto-fill suggestions
    const userContext = this.getUserContext();
    const suggestions = await this.formIntelligence.getAutoFillSuggestions(
      { type: field.type, label: field.getAttribute('data-field-label') },
      userContext
    );

    this.setState(prevState => ({
      autoFillSuggestions: {
        ...prevState.autoFillSuggestions,
        [fieldId]: suggestions
      }
    }));

    // Track user engagement
    this.trackInteraction('field_focus', { fieldId, fieldType: field.type });
  }

  handleFieldBlur = (event) => {
    const field = event.target;
    const fieldId = field.getAttribute('data-field-id');
    const value = field.value;

    // Validate field
    this.validateField(fieldId, value);

    // Clear suggestions when field loses focus
    this.setState(prevState => ({
      autoFillSuggestions: {
        ...prevState.autoFillSuggestions,
        [fieldId]: null
      }
    }));
  }

  handleFieldInput = async (event) => {
    const field = event.target;
    const fieldId = field.getAttribute('data-field-id');
    const value = field.value;

    this.updateFormData(fieldId, value);

    // Real-time validation
    if (this.shouldValidateRealtime(field)) {
      this.validateFieldRealtime(fieldId, value);
    }

    // Check for auto-complete suggestions
    if (value.length > 2) {
      const predictions = await this.predictFieldContent(fieldId, value);
      this.setState(prevState => ({
        fieldPredictions: {
          ...prevState.fieldPredictions,
          [fieldId]: predictions
        }
      }));
    }
  }

  handleFieldChange = (event) => {
    const field = event.target;
    const fieldId = field.getAttribute('data-field-id');
    const value = field.type === 'checkbox' ? field.checked : field.value;

    this.updateFormData(fieldId, value);
    this.trackInteraction('field_change', { fieldId, fieldType: field.type, value: !!value });
  }

  updateFormData(fieldId, value) {
    this.setState(prevState => ({
      formData: {
        ...prevState.formData,
        [fieldId]: value
      }
    }), () => {
      this.updateCompletionProgress();
      this.generateAISuggestions();
    });
  }

  calculateCompletionProgress() {
    const { enhancedFields } = this.state;
    const { formData } = this.state;

    if (!enhancedFields) return 0;

    const requiredFields = enhancedFields.filter(f => f.required);
    const completedRequired = requiredFields.filter(f => formData[f.id]).length;

    const optionalFields = enhancedFields.filter(f => !f.required);
    const completedOptional = optionalFields.filter(f => formData[f.id]).length;

    // Required fields weight more heavily
    const requiredWeight = 0.7;
    const optionalWeight = 0.3;

    const requiredProgress = requiredFields.length > 0 ? (completedRequired / requiredFields.length) : 0;
    const optionalProgress = optionalFields.length > 0 ? (completedOptional / optionalFields.length) : 0;

    return Math.round((requiredProgress * requiredWeight + optionalProgress * optionalWeight) * 100);
  }

  updateCompletionProgress() {
    const progress = this.calculateCompletionProgress();
    this.setState({ completionProgress: progress });

    // Emit progress event for parent component
    if (this.props.onProgress) {
      this.props.onProgress(progress);
    }
  }

  async generateAISuggestions() {
    const { formData, enhancedFields } = this.state;
    const suggestions = [];

    // Check for missing related fields
    for (const field of enhancedFields || []) {
      if (!formData[field.id] && field.relatedFields) {
        for (const related of field.relatedFields) {
          if (formData[related.id] && !formData[field.id]) {
            suggestions.push({
              type: 'related_field',
              message: `Consider filling ${field.label} since you entered ${related.label}`,
              fieldId: field.id
            });
            break;
          }
        }
      }
    }

    // Check for patterns and suggest completions
    const emailFields = enhancedFields?.filter(f => f.type === 'email' && formData[f.id]);
    if (emailFields?.length > 0) {
      const domain = emailFields[0].split('@')[1];
      suggestions.push({
        type: 'pattern_suggestion',
        message: `Detected email domain @${domain} - consider using for other email fields`,
        domain: domain
      });
    }

    this.setState({ aiSuggestions: suggestions });
  }

  validateField(fieldId, value) {
    const { enhancedFields } = this.state;
    const field = enhancedFields?.find(f => f.id === fieldId);

    if (!field?.validationRules) return;

    const errors = {};

    for (const rule of field.validationRules) {
      const isValid = this.validateRule(value, rule);
      if (!isValid) {
        errors[fieldId] = rule.message;
        break;
      }
    }

    this.setState(prevState => ({
      fieldErrors: {
        ...prevState.fieldErrors,
        [fieldId]: errors[fieldId] || null
      }
    }));
  }

  validateRule(value, rule) {
    switch (rule.type) {
      case 'required':
        return value && value.trim().length > 0;

      case 'pattern':
        const regex = new RegExp(rule.pattern);
        return regex.test(value);

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(value);

      case 'minLength':
        return value.length >= rule.minLength;

      case 'maxLength':
        return value.length <= rule.maxLength;

      default:
        return true;
    }
  }

  shouldValidateRealtime(field) {
    // Validate in real-time for short, common fields
    const realTimeTypes = ['email', 'phone', 'text'];
    const realTimeLabels = ['name', 'email', 'phone'];

    const fieldType = field.type;
    const fieldLabel = field.getAttribute('data-field-label')?.toLowerCase() || '';

    return realTimeTypes.includes(fieldType) ||
           realTimeLabels.some(label => fieldLabel.includes(label));
  }

  validateFieldRealtime(fieldId, value) {
    const { enhancedFields } = this.state;
    const field = enhancedFields?.find(f => f.id === fieldId);

    if (!field) return;

    // Immediate feedback for obvious errors
    if (field.type === 'email' && value && !value.includes('@')) {
      this.showQuickMessage(fieldId, 'Email incomplete (missing @)', 'warning');
    } else if (this.isValidEmail(value)) {
      this.showQuickMessage(fieldId, '✓ Valid email', 'success');
    }
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  showQuickMessage(fieldId, message, type) {
    // Show temporary validation message
    this.setState(prevState => ({
      validationMessages: {
        ...prevState.validationMessages,
        [fieldId]: { message, type, timestamp: Date.now() }
      }
    }));

    // Clear message after 3 seconds
    setTimeout(() => {
      this.setState(prevState => ({
        validationMessages: {
          ...prevState.validationMessages,
          [fieldId]: null
        }
      }));
    }, 3000);
  }

  async predictFieldContent(fieldId, partialValue) {
    const { enhancedFields } = this.state;
    const field = enhancedFields?.find(f => f.id === fieldId);

    if (!field) return [];

    // Common predictions based on field type and partial input
    const predictions = [];

    switch (field.type) {
      case 'email':
        if (partialValue.includes('@')) break; // Already has domain
        predictions.push(
          `${partialValue}@gmail.com`,
          `${partialValue}@outlook.com`,
          `${partialValue}@company.com`
        );
        break;

      case 'phone':
        if (partialValue.length >= 3) {
          predictions.push(`(${partialValue.substring(0, 3)}) ${partialValue.substring(3)}`);
        }
        break;

      case 'address':
        if (partialValue.length >= 2) {
          const common = ['Street', 'Avenue', 'Road', 'Drive'];
          predictions.push(...common.map(suffix => `${partialValue} ${suffix}`));
        }
        break;
    }

    return predictions.slice(0, 3); // Limit to 3 suggestions
  }

  startInteractionMonitoring() {
    this.interactionTimer = setInterval(() => {
      this.analyzeInteractionPatterns();
    }, 30000); // Analyze every 30 seconds
  }

  analyzeInteractionPatterns() {
    const { interactionPatterns } = this.state;

    if (interactionPatterns.length < 5) return; // Need more data

    // Analyze patterns for optimization suggestions
    const slowFields = interactionPatterns.filter(p => p.duration > 10000);
    const skippedFields = interactionPatterns.filter(p => p.action === 'skip');

    if (slowFields.length > 0) {
      this.addOptimizationSuggestion({
        type: 'field_complexity',
        message: `${slowFields.length} fields took longer than 10 seconds - consider simplifying`
      });
    }

    if (skippedFields.length > interactionPatterns.length * 0.3) {
      this.addOptimizationSuggestion({
        type: 'form_length',
        message: 'High skip rate detected - consider shortening the form'
      });
    }
  }

  trackInteraction(action, data) {
    const interaction = {
      action,
      timestamp: Date.now(),
      ...data
    };

    this.setState(prevState => ({
      interactionPatterns: [...prevState.interactionPatterns.slice(-50), interaction] // Keep last 50
    }));
  }

  addOptimizationSuggestion(suggestion) {
    this.setState(prevState => ({
      aiSuggestions: [...prevState.aiSuggestions.filter(s => s.type !== suggestion.type), suggestion]
    }));
  }

  getUserContext() {
    // Gather context from current session
    return {
      country: 'US', // Could be detected
      previousEmails: [],
      timeOfDay: new Date().getHours(),
      deviceType: this.detectDeviceType()
    };
  }

  detectDeviceType() {
    const width = window.innerWidth;
    if (width <= 768) return 'mobile';
    if (width <= 1024) return 'tablet';
    return 'desktop';
  }

  renderAutoFillSuggestions(fieldId) {
    const { autoFillSuggestions } = this.state;
    const suggestions = autoFillSuggestions[fieldId];

    if (!suggestions || suggestions.length === 0) return null;

    return (
      <div className="ai-autofill-suggestions">
        {suggestions.map((suggestion, index) => (
          <div
            key={index}
            className="suggestion-item"
            onClick={() => this.fillSuggestion(fieldId, suggestion)}
          >
            {suggestion}
          </div>
        ))}
      </div>
    );
  }

  renderFieldPredictions(fieldId) {
    const { fieldPredictions } = this.state;
    const predictions = fieldPredictions[fieldId];

    if (!predictions || predictions.length === 0) return null;

    return (
      <div className="ai-field-predictions">
        {predictions.map((prediction, index) => (
          <div
            key={index}
            className="prediction-item"
            onClick={() => this.fillPrediction(fieldId, prediction)}
          >
            {prediction}
          </div>
        ))}
      </div>
    );
  }

  renderAIValidation(fieldId) {
    const { validationMessages } = this.state;
    const message = validationMessages[fieldId];

    if (!message) return null;

    return (
      <div className={`ai-validation-message ${message.type}`}>
        {message.message}
      </div>
    );
  }

  renderAISuggestions() {
    const { aiSuggestions } = this.state;

    if (aiSuggestions.length === 0) return null;

    return (
      <div className="ai-form-suggestions">
        <h5>💡 AI Suggestions</h5>
        {aiSuggestions.map((suggestion, index) => (
          <div key={index} className={`suggestion-${suggestion.type}`}>
            {suggestion.message}
            {suggestion.fieldId && (
              <button
                className="btn btn-sm btn-outline-primary ms-2"
                onClick={() => this.focusField(suggestion.fieldId)}
              >
                Go to Field
              </button>
            )}
          </div>
        ))}
      </div>
    );
  }

  fillSuggestion(fieldId, value) {
    const input = document.querySelector(`[data-field-id="${fieldId}"]`);
    if (input) {
      input.value = value;
      this.updateFormData(fieldId, value);
    }
  }

  fillPrediction(fieldId, value) {
    this.fillSuggestion(fieldId, value);
  }

  focusField(fieldId) {
    const input = document.querySelector(`[data-field-id="${fieldId}"]`);
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  submitForm = () => {
    const { formData, completionProgress } = this.state;

    if (completionProgress < 100) {
      alert('Form is not fully completed. Please fill in all required fields.');
      return;
    }

    // Submit form data
    if (this.props.onSubmit) {
      this.props.onSubmit({
        formData,
        metadata: {
          completionProgress,
          submittedAt: new Date(),
          interactionPatterns: this.state.interactionPatterns,
          aiSuggestions: this.state.aiSuggestions
        }
      });
    }
  }

  render() {
    const { children, enhancedFields } = this.props;
    const { completionProgress } = this.state;

    return (
      <div className="ai-enhanced-form">
        {/* Progress Indicator */}
        <div className="form-progress">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${completionProgress}%` }}
            ></div>
          </div>
          <span className="progress-text">{completionProgress}% Complete</span>
        </div>

        {/* AI Suggestions Panel */}
        {this.renderAISuggestions()}

        {/* Enhanced Form */}
        <form ref={this.formRef}>
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child) && child.props['data-field-id']) {
              const fieldId = child.props['data-field-id'];

              return React.cloneElement(child, {
                ref: (el) => this.attachFieldEvents(el, fieldId),
                children: [
                  child.props.children,
                  this.renderAutoFillSuggestions(fieldId),
                  this.renderFieldPredictions(fieldId),
                  this.renderAIValidation(fieldId)
                ].filter(Boolean)
              });
            }
            return child;
          })}
        </form>

        {/* Submit Button with AI feedback */}
        <button
          className="btn btn-success"
          onClick={this.submitForm}
          disabled={completionProgress < 100}
        >
          {completionProgress === 100 ? '🚀 Submit Form' : `Complete Form (${completionProgress}%)`}
        </button>
      </div>
    );
  }
}

export default AIEnhancedForm;
