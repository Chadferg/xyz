/**
 * Contact Scraper Prompt Service
 * Handles dynamic prompt template loading and enhancement for contact scraping operations
 */

import { CONTACT_SCRAPER_PROMPT_TEMPLATE, CONTACT_SCRAPER_ANALYSIS_PROMPT, CONTACT_SCRAPER_ENHANCEMENT_PROMPT } from '../prompts/contact-scraper-prompt.js';
import PromptsService from '@common/js/services/promptsService.js';

class ContactScraperPromptService {
  constructor() {
    this.templateCache = new Map();
    this.defaultTemplates = {
      'contact_scraper_main': CONTACT_SCRAPER_PROMPT_TEMPLATE,
      'contact_analysis': CONTACT_SCRAPER_ANALYSIS_PROMPT,
      'search_enhancement': CONTACT_SCRAPER_ENHANCEMENT_PROMPT
    };
  }

  /**
   * Load prompt template by key with fallback to default templates
   * @param {string} templateKey - The template key to load
   * @param {Object} variables - Variables to substitute in the template
   * @returns {Promise<string>} The loaded and processed template
   */
  async loadPromptTemplate(templateKey, variables = {}) {
    try {
      // Check cache first
      const cacheKey = `${templateKey}_${JSON.stringify(variables)}`;
      if (this.templateCache.has(cacheKey)) {
        return this.templateCache.get(cacheKey);
      }

      let templateContent = '';

      // Try to load from database first
      try {
        templateContent = await PromptsService.getPromptByKey(
          templateKey, 
          this.defaultTemplates[templateKey] || ''
        );
      } catch (error) {
        console.warn(`Failed to load template ${templateKey} from database, using default:`, error.message);
        templateContent = this.defaultTemplates[templateKey] || '';
      }

      // Process template variables
      const processedTemplate = this.processTemplateVariables(templateContent, variables);

      // Cache the result
      this.templateCache.set(cacheKey, processedTemplate);

      return processedTemplate;
    } catch (error) {
      console.error(`Error loading prompt template ${templateKey}:`, error);
      return this.defaultTemplates[templateKey] || '';
    }
  }

  /**
   * Process template variables using simple string replacement
   * @param {string} template - The template string
   * @param {Object} variables - Variables to substitute
   * @returns {string} The processed template
   */
  processTemplateVariables(template, variables) {
    if (!template || typeof template !== 'string') {
      return template || '';
    }

    let processedTemplate = template;
    
    // Replace variables in the format {{variableName}}
    Object.keys(variables).forEach(key => {
      const value = variables[key] !== undefined ? String(variables[key]) : '';
      const regex = new RegExp(`{{${key}}}`, 'g');
      processedTemplate = processedTemplate.replace(regex, value);
    });

    return processedTemplate;
  }

  /**
   * Get main contact scraper prompt with context
   * @param {Object} context - Search context and parameters
   * @returns {Promise<string>} The main contact scraper prompt
   */
  async getContactScraperPrompt(context = {}) {
    const variables = {
      selectedProducts: context.selectedProducts ? context.selectedProducts.join(', ') : '',
      contractorType: context.contractorType || '',
      constructionType: context.constructionType || '',
      sector: context.sector || '',
      consultantType: context.consultantType || '',
      country: context.country || 'South Africa',
      province: context.province || '',
      city: context.city || '',
      industry: context.industry || 'procurement companies',
      numResults: context.numResults || 20,
      searchContext: context.searchContext || 'suppliers',
      searchQuery: context.searchQuery || ''
    };

    return await this.loadPromptTemplate('contact_scraper_main', variables);
  }

  /**
   * Get contact analysis prompt for evaluating scraped contacts
   * @param {Object} contactData - The scraped contact information
   * @param {Object} searchContext - The original search context
   * @returns {Promise<string>} The contact analysis prompt
   */
  async getContactAnalysisPrompt(contactData = {}, searchContext = {}) {
    const variables = {
      companyName: contactData['Company Name'] || '',
      website: contactData.Website || '',
      contactName: contactData['Contact Name'] || '',
      email: contactData.Email || '',
      phone: contactData.Phone || '',
      address: contactData.Address || '',
      industry: contactData.Industry || '',
      country: contactData.Country || '',
      source: contactData.Source || '',
      selectedProducts: searchContext.selectedProducts ? searchContext.selectedProducts.join(', ') : '',
      contractorType: searchContext.contractorType || '',
      constructionType: searchContext.constructionType || '',
      sector: searchContext.sector || '',
      consultantType: searchContext.consultantType || ''
    };

    return await this.loadPromptTemplate('contact_analysis', variables);
  }

  /**
   * Get search enhancement prompt for improving search parameters
   * @param {Object} searchParams - Current search parameters
   * @returns {Promise<string>} The search enhancement prompt
   */
  async getSearchEnhancementPrompt(searchParams = {}) {
    const variables = {
      searchQuery: searchParams.searchQuery || '',
      numResults: searchParams.numResults || 20,
      country: searchParams.country || 'South Africa',
      province: searchParams.province || '',
      city: searchParams.city || '',
      searchContext: searchParams.searchContext || 'suppliers'
    };

    return await this.loadPromptTemplate('search_enhancement', variables);
  }

  /**
   * Clear template cache
   */
  clearCache() {
    this.templateCache.clear();
  }

  /**
   * Get all available template keys
   * @returns {Array} List of available template keys
   */
  getAvailableTemplates() {
    return Object.keys(this.defaultTemplates);
  }
}

// Singleton instance
const contactScraperPromptService = new ContactScraperPromptService();

// Make available globally for integration
if (typeof window !== "undefined") {
  window.ContactScraperPromptService = contactScraperPromptService;
}

export default contactScraperPromptService;
