/**
 * Prompts Service - Centralized prompt management for the application
 * Retrieves prompts from the database with fallback capabilities
 */

class PromptsService {
  /**
   * Get a prompt by its key from the database
   * @param {string} promptKey - The unique key identifier for the prompt
   * @param {string} fallback - Fallback prompt text if database retrieval fails
   * @returns {Promise<string>} The prompt content or fallback text
   */
  static async getPromptByKey(promptKey, fallback = "") {
    try {
      const response = await fetch(`/api/prompts/key/${promptKey}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data.content : fallback;
    } catch (error) {
      console.warn(
        `Failed to fetch prompt ${promptKey}, using fallback:`,
        error.message
      );
      return fallback;
    }
  }

  /**
   * Get prompts by type (developer or discipline)
   * @param {string} promptType - Type of prompts to retrieve ('developer' or 'discipline')
   * @returns {Promise<Array>} Array of prompts of the specified type
   */
  static async getPromptsByType(promptType) {
    try {
      const response = await fetch(`/api/prompts?prompt_type=${promptType}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data : [];
    } catch (error) {
      console.warn(`Failed to fetch ${promptType} prompts:`, error.message);
      return [];
    }
  }

  /**
   * Get a prompt by key and type
   * @param {string} promptKey - The unique key identifier for the prompt
   * @param {string} promptType - Type of prompt ('developer' or 'discipline')
   * @param {string} fallback - Fallback prompt text if database retrieval fails
   * @returns {Promise<string>} The prompt content or fallback text
   */
  static async getPromptByKeyAndType(promptKey, promptType, fallback = "") {
    try {
      const response = await fetch(
        `/api/prompts/key/${promptKey}?prompt_type=${promptType}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      return result.success ? result.data.content : fallback;
    } catch (error) {
      console.warn(
        `Failed to fetch ${promptType} prompt ${promptKey}, using fallback:`,
        error.message
      );
      return fallback;
    }
  }

  /**
   * Get all safety-related prompts
   * @returns {Promise<Object>} Object containing safety prompt texts
   */
  static async getSafetyPrompts() {
    return {
      imageAnalysis: await this.getPromptByKey(
        "safety_image_analysis_default",
        "Analyze these construction images for safety hazards"
      ),
      riskAssessment: await this.getPromptByKey(
        "safety_risk_assessment_default",
        "Conduct a comprehensive construction risk assessment for the described scenario"
      ),
      videoAnalysis: await this.getPromptByKey(
        "safety_video_analysis_default",
        "Analyze this construction video for safety hazards"
      ),
      equipmentInspection: await this.getPromptByKey(
        "safety_equipment_inspection",
        "Inspect construction equipment for safety compliance and potential hazards"
      ),
      ppeCompliance: await this.getPromptByKey(
        "safety_ppe_compliance",
        "Analyze images for personal protective equipment compliance and violations"
      ),
      hazardIdentification: await this.getPromptByKey(
        "safety_hazard_identification",
        "Identify and classify safety hazards in the construction environment"
      ),
    };
  }

  /**
   * Get all contractor vetting-related prompts
   * @returns {Promise<Object>} Object containing contractor vetting prompt texts
   */
  static async getContractorVettingPrompts() {
    return {
      financialAnalysis: await this.getPromptByKey(
        "contractor_financial_analysis",
        "Analyze contractor financial documents to assess financial health and stability"
      ),
      qualityAnalysis: await this.getPromptByKey(
        "contractor_quality_analysis",
        "Analyze contractor quality management documents to evaluate quality system effectiveness"
      ),
      performanceAnalysis: await this.getPromptByKey(
        "contractor_performance_analysis",
        "Analyze contractor performance history documents to evaluate past project execution capabilities"
      ),
      licensingAnalysis: await this.getPromptByKey(
        "contractor_licensing_analysis",
        "Analyze contractor licensing and certification documents to verify compliance and qualifications"
      ),
      safetyAnalysis: await this.getPromptByKey(
        "contractor_safety_analysis",
        "Analyze contractor safety management documents to assess safety program adequacy"
      ),
    };
  }

  /**
   * Get a specific contractor vetting prompt by type
   * @param {string} type - Type of contractor vetting prompt to retrieve
   * @returns {Promise<string>} The contractor vetting prompt text
   */
  static async getContractorVettingPromptByType(type) {
    const vettingPrompts = await this.getContractorVettingPrompts();
    return vettingPrompts[type] || vettingPrompts.financialAnalysis; // Default to financial analysis
  }

  /**
   * Get a specific safety prompt by type
   * @param {string} type - Type of safety prompt to retrieve
   * @returns {Promise<string>} The safety prompt text
   */
  static async getSafetyPromptByType(type) {
    const safetyPrompts = await this.getSafetyPrompts();
    return safetyPrompts[type] || safetyPrompts.imageAnalysis; // Default to image analysis
  }

  /**
   * Get all procurement-related prompts
   * @returns {Promise<Object>} Object containing procurement prompt texts
   */
  static async getProcurementPrompts() {
    return {
      supplierAnalysis: await this.getPromptByKey(
        "procurement_supplier_analysis_default",
        "Analyze supplier data to evaluate vendor performance, reliability, and procurement recommendations"
      ),
      reportGeneration: await this.getPromptByKey(
        "procurement_report_generation",
        "Generate comprehensive procurement reports analyzing spending patterns, supplier performance, and market trends"
      ),
      supplierRiskAssessment: await this.getPromptByKey(
        "procurement_supplier_risk_assessment",
        "Conduct comprehensive supplier risk assessment evaluating financial stability, operational capacity, and supply chain vulnerabilities"
      ),
      marketIntelligence: await this.getPromptByKey(
        "procurement_market_intelligence",
        "Research and analyze procurement market intelligence including supplier landscapes, pricing trends, and competitive dynamics"
      ),
    };
  }

  /**
   * Get a specific procurement prompt by type
   * @param {string} type - Type of procurement prompt to retrieve
   * @returns {Promise<string>} The procurement prompt text
   */
  static async getProcurementPromptByType(type) {
    const procurementPrompts = await this.getProcurementPrompts();
    return procurementPrompts[type] || procurementPrompts.supplierAnalysis; // Default to supplier analysis
  }

  /**
   * Get all contracts-related prompts
   * @returns {Promise<Object>} Object containing contracts prompt texts
   */
  static async getContractsPrompts() {
    return {
      drawingComparison: await this.getPromptByKey(
        "contracts_drawing_comparison_default",
        "Analyze and compare construction drawings to identify changes and discrepancies"
      ),
      documentAnalysis: await this.getPromptByKey(
        "contracts_document_analysis",
        "Analyze contract documents to extract key terms and obligations"
      ),
      changeOrderAnalysis: await this.getPromptByKey(
        "contracts_change_order_analysis",
        "Analyze contract change orders to assess impact on cost, schedule, and scope"
      ),
      performanceMonitoring: await this.getPromptByKey(
        "contracts_performance_monitoring",
        "Monitor contract performance against agreed terms and deliverables"
      )
    };
  }

  /**
   * Get a specific contracts prompt by type
   * @param {string} type - Type of contracts prompt to retrieve
   * @returns {Promise<string>} The contracts prompt text
   */
  static async getContractsPromptByType(type) {
    const contractsPrompts = await this.getContractsPrompts();
    return contractsPrompts[type] || contractsPrompts.drawingComparison; // Default to drawing comparison
  }
}

// Make class available globally for integration
if (typeof window !== "undefined") {
  window.PromptsService = PromptsService;
}

// Export for use in other modules
if (typeof module !== "undefined" && module.exports) {
  module.exports = PromptsService;
}

export default PromptsService;
