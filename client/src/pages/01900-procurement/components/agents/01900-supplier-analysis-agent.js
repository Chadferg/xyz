/**
 * Supplier Analysis Agent for 01900 Procurement
 * Integrates supplier research and procurement recommendation functionality
 * Follows the same patterns as the drawings analysis agent
 */

// Note: LangChain imports removed - processing handled server-side via API calls
import PromptsService from "@common/js/services/promptsService.js";

class SupplierAnalysisAgent {
  constructor(config = {}) {
    this.pageId = config.pageId || "01900";
    this.disciplineCode = config.disciplineCode || "PROCUREMENT";
    this.userId = config.userId || "USER_DEFAULT";
    this.apiEndpoint = config.apiEndpoint || "/api/chat/agent/message";
    this.projectName = config.projectName || "construction project";
    this.projectContext =
      config.projectContext || "ongoing procurement activities";
    this.chatHistory = [];

    // Supplier analysis workflow state management
    this.state = {
      suppliers: [],
      analysisResult: "",
      currentStep: "start",
      isProcessing: false,
    };

    console.log("🏪 [SupplierAnalysisAgent] Initialized for", this.pageId);
  }

  // Initialize the supplier analysis agent
  async initialize() {
    try {
      console.log("🏪 [SupplierAnalysisAgent] Agent initialized successfully");
      return true;
    } catch (error) {
      console.error(
        "❌ [SupplierAnalysisAgent] Error initializing agent:",
        error
      );
      return false;
    }
  }

  // Main processing method for supplier analysis
  async analyzeSuppliers(suppliers, options = {}) {
    console.log("🚀 [SupplierAnalysisAgent] Starting analyzeSuppliers");
    console.log(
      "📁 [SupplierAnalysisAgent] Suppliers count:",
      suppliers?.length || 0
    );

    if (this.state.isProcessing) {
      console.error(
        "❌ [SupplierAnalysisAgent] Already processing - throwing error"
      );
      throw new Error("Agent is already processing a request");
    }

    if (!suppliers || suppliers.length === 0) {
      throw new Error("Supplier data is required for analysis");
    }

    this.state.isProcessing = true;
    this.state.suppliers = suppliers;
    this.state.currentStep = "analyzing";

    const { onProgress } = options;
    console.log(
      "🔄 [SupplierAnalysisAgent] Progress callback available:",
      !!onProgress
    );

    // Dispatch initial event to trigger chatbot auto-open
    console.log(
      "📡 [SupplierAnalysisAgent] Dispatching initial CustomEvent to trigger chatbot auto-open..."
    );
    try {
      const initialEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message:
            "🏪 **Supplier Analysis Agent Starting...**\n\nSupplier research agent has been activated and is beginning analysis of your supplier data.",
          type: "agent_start",
          source: "agent",
          autoOpen: true, // Auto-open chatbot when streaming starts
        },
        bubbles: true,
      });
      document.dispatchEvent(initialEvent);
      console.log(
        "✅ [SupplierAnalysisAgent] Initial CustomEvent dispatched successfully with autoOpen=true"
      );
    } catch (eventError) {
      console.error(
        "❌ [SupplierAnalysisAgent] Failed to dispatch initial CustomEvent:",
        eventError
      );
    }

    try {
      // Step 1: Load and analyze suppliers
      console.log("📊 [SupplierAnalysisAgent] Step 1: Loading supplier data");
      if (onProgress) {
        onProgress(1, "Loading and processing supplier data...", {
          started: true,
        });
      }

      this.dispatchProgressEvent(
        "📄 **Step 1: Loading Supplier Data...**\n\nProcessing supplier information and extracting key metrics for analysis.",
        "streaming_update",
        true
      );

      const analysisResult = await this.performSupplierAnalysis();
      console.log(
        "✅ [SupplierAnalysisAgent] Step 1: Analysis completed, result length:",
        analysisResult.length
      );

      if (onProgress) {
        const analysisOutput = `## 📊 Step 1: Supplier Analysis Complete\n\n${analysisResult}\n\n---`;
        onProgress(1, analysisOutput, { completed: true, fullResult: true });
      }

      // Dispatch the full analysis result as streaming update
      this.dispatchProgressEvent(
        `✅ **Supplier Analysis Complete**\n\n${analysisResult}`,
        "streaming_update"
      );

      // Mark streaming as complete
      this.dispatchStreamingComplete();

      console.log("🎯 [SupplierAnalysisAgent] Analysis completed successfully");
      console.log(
        "📊 [SupplierAnalysisAgent] Final analysis preview:",
        this.state.analysisResult.substring(0, 200) + "..."
      );

      return this.state.analysisResult;
    } catch (error) {
      console.error(
        "💥 [SupplierAnalysisAgent] Error analyzing suppliers:",
        error
      );
      console.error("💥 [SupplierAnalysisAgent] Error stack:", error.stack);

      // Dispatch error event
      this.dispatchProgressEvent(
        `❌ **Error During Analysis**\n\nAn error occurred while analyzing the suppliers: ${error.message}`,
        "streaming_update"
      );
      throw error;
    } finally {
      this.state.isProcessing = false;
      console.log(
        "🔚 [SupplierAnalysisAgent] Processing complete, isProcessing set to false"
      );
    }
  }

  // Core supplier analysis functionality - uses actual supplier data
  async performSupplierAnalysis() {
    console.log(
      "📄 [SupplierAnalysisAgent] Starting supplier data analysis..."
    );
    console.log(
      "📁 [SupplierAnalysisAgent] Processing actual suppliers:",
      this.state.suppliers.length
    );

    try {
      // Extract real supplier information
      const supplierInfo = await this.extractSupplierInfo(this.state.suppliers);

      console.log("📊 [SupplierAnalysisAgent] Supplier info:", supplierInfo);

      // First try to send to API for full processing
      try {
        const formData = new FormData();
        formData.append("suppliers", JSON.stringify(this.state.suppliers));
        formData.append("analysisType", "supplier_analysis");
        formData.append("pageId", this.pageId);
        formData.append("disciplineCode", this.disciplineCode);

        console.log("🚀 [SupplierAnalysisAgent] Attempting API analysis...");

        const response = await fetch("/api/agents/supplier-analysis", {
          method: "POST",
          body: formData,
        });

        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            console.log(
              "✅ [SupplierAnalysisAgent] API analysis completed successfully"
            );
            this.state.analysisResult = result.analysis;
            this.state.currentStep = "complete";
            return result.analysis;
          }
        } else {
          const errorText = await response.text();
          console.log(
            "📝 [SupplierAnalysisAgent] API returned error:",
            response.status,
            errorText
          );
        }
      } catch (apiError) {
        console.log(
          "📝 [SupplierAnalysisAgent] API unavailable, using actual supplier data for analysis...",
          apiError.message
        );
      }

      // Generate analysis using actual supplier information
      const analysisResult =
        await this.generateSupplierBasedAnalysis(supplierInfo);

      console.log(
        "✅ [SupplierAnalysisAgent] Supplier-based analysis completed"
      );
      this.state.analysisResult = analysisResult;
      this.state.currentStep = "complete";

      return analysisResult;
    } catch (error) {
      console.error("❌ [SupplierAnalysisAgent] Analysis failed:", error);
      throw error;
    }
  }

  // Standardized prompt retrieval using UUID (more robust than text-based)
  async getStandardizedPrompt() {
    try {
      // Enhanced geo-filtering prompt UUID
      const SUPPLIER_ANALYSIS_PROMPT_ID = '9df8ba44-3b44-4a2c-b8e0-880617b87c59';

      console.log('🔍 [SupplierAnalysisAgent] Fetching prompt using UUID:', SUPPLIER_ANALYSIS_PROMPT_ID);

      // First try to get via API using UUID
      const response = await fetch(`/api/prompts/id/${SUPPLIER_ANALYSIS_PROMPT_ID}`);
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data) {
          console.log('✅ [SupplierAnalysisAgent] Retrieved prompt via UUID API');
          return result.data.content;
        }
      }

      // Fallback: try PromptsService method
      try {
        console.log('⚠️ [SupplierAnalysisAgent] UUID API failed, trying PromptsService fallback');
        const prompt = await PromptsService.getProcurementPromptByType('supplierAnalysis');
        if (prompt) {
          console.log('✅ [SupplierAnalysisAgent] Retrieved prompt via PromptsService fallback');
          return prompt;
        }
      } catch (serviceError) {
        console.warn('⚠️ [SupplierAnalysisAgent] PromptsService fallback failed:', serviceError.message);
      }

      // Final fallback: return hardcoded enhanced prompt
      console.log('⚠️ [SupplierAnalysisAgent] All retrieval methods failed, using embedded fallback');
      return this.getEmbeddedFallbackPrompt();

    } catch (error) {
      console.error('❌ [SupplierAnalysisAgent] Error retrieving prompt:', error);
      return this.getEmbeddedFallbackPrompt();
    }
  }

  // Embedded fallback enhanced geo-filtering prompt
  getEmbeddedFallbackPrompt() {
    return `You are a procurement specialist with expert geo-location filtering capabilities.

CRITICAL GEO-LOCATION FILTERING REQUIREMENTS:

When specified to analyze suppliers for a particular country, implement strict filtering:

EXAMPLES OF PROPER FILTERING:
- If target country is "Guinea": Include ONLY suppliers in Guinea, EXCLUDE Papua New Guinea, Equatorial Guinea, Guinea-Bissau
- If target country is "China": Include ONLY suppliers in China (Mainland China), EXCLUDE Taiwan, Hong Kong
- If target country is "Ireland": Include ONLY suppliers in Ireland (Republic of Ireland), EXCLUDE Northern Ireland

FILTERING RULES:
1. Match EXACT country specification - no exceptions
2. When country name appears as substring in other countries, verify the complete country designation
3. Prefer suppliers with explicit country identifiers in their address
4. Use geographical knowledge to distinguish between countries with similar names
5. Flag suppliers where location information is ambiguous for clarification

SUPPLIER EVALUATION CRITERIA:
- Geographic location verification
- Quality and performance metrics
- Compliance and certification status
- Risk assessment and reliability score
- Competitive pricing and value analysis
- Capacity and capability assessment

Analyze supplier data to evaluate vendor performance, reliability, and procurement recommendations.`;
  }

  // Extract supplier information for analysis
  async extractSupplierInfo(suppliers) {
    console.log("📊 [SupplierAnalysisAgent] Extracting supplier information...");

    if (!suppliers || suppliers.length === 0) {
      return {
        count: 0,
        message: "No suppliers to analyze",
      };
    }

    try {
      const supplierInfo = {
        count: suppliers.length,
        suppliers: suppliers.map((supplier, index) => ({
          id: supplier.id || index,
          name: supplier.name || "Unknown Supplier",
          location: supplier.location || "Unknown Location",
          category: supplier.category || "Unknown Category",
          rating: supplier.rating || 0,
        })),
        categories: [...new Set(suppliers.map(s => s.category).filter(Boolean))],
        locations: [...new Set(suppliers.map(s => s.location).filter(Boolean))],
      };

      console.log(
        `✅ [SupplierAnalysisAgent] Processed info for ${supplierInfo.count} suppliers`
      );

      return supplierInfo;
    } catch (error) {
      console.error(
        "❌ [SupplierAnalysisAgent] Error extracting supplier info:",
        error
      );
      return {
        count: 0,
        message: "Error processing supplier information",
        error: error.message,
      };
    }
  }

  // Generate supplier-based analysis
  async generateSupplierBasedAnalysis(supplierInfo) {
    console.log("📄 [SupplierAnalysisAgent] Generating supplier-based analysis...");

    if (!supplierInfo || supplierInfo.count === 0) {
      return "## No Suppliers to Analyze\n\nNo supplier data was provided for analysis.";
    }

    try {
      const analysis = [
        "## Supplier Analysis Report\n\n",
        `### Overview\n`,
        `- **Total Suppliers**: ${supplierInfo.count}\n`,
        `- **Categories**: ${supplierInfo.categories?.join(", ") || "N/A"}\n`,
        `- **Locations**: ${supplierInfo.locations?.join(", ") || "N/A"}\n\n`,
        `### Supplier Details\n`,
        ...supplierInfo.suppliers.slice(0, 10).map(supplier => {
          return `- **${supplier.name}**\n  - Location: ${supplier.location}\n  - Category: ${supplier.category}\n  - Rating: ${supplier.rating}/5\n`;
        }),
        supplierInfo.count > 10 ? `\n*... and ${supplierInfo.count - 10} more suppliers*\n\n` : "\n",
        `### Summary\n`,
        `Supplier data has been processed successfully. ${supplierInfo.count} suppliers are ready for comprehensive analysis.`,
      ].join("");

      console.log("✅ [SupplierAnalysisAgent] Analysis generated successfully");
      return analysis;
    } catch (error) {
      console.error(
        "❌ [SupplierAnalysisAgent] Error generating analysis:",
        error
      );
      return `## Error Generating Analysis\n\nAn error occurred while generating the supplier analysis: ${error.message}`;
    }
  }

  // Dispatch progress event to ChatbotBase - Enhanced streaming support
  dispatchProgressEvent(message, type = "agent_progress", autoOpen = false) {
    console.log("📡 [SupplierAnalysisAgent] Dispatching progress event:", {
      message: message.substring(0, 100),
      type,
      autoOpen,
    });
    try {
      // Dispatch as streaming update for real-time display
      const progressEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message,
          type: "streaming_update", // Use streaming_update type for real-time updates
          source: "streaming", // Use streaming source to match ChatbotBase expectations
          ...(autoOpen && { autoOpen: true }),
        },
        bubbles: true,
      });
      document.dispatchEvent(progressEvent);
      console.log(
        "✅ [SupplierAnalysisAgent] Progress event dispatched successfully"
      );
    } catch (error) {
      console.error(
        "❌ [SupplierAnalysisAgent] Failed to dispatch progress event:",
        error
      );
    }
  }

  // Dispatch streaming complete event
  dispatchStreamingComplete() {
    console.log(
      "🏁 [SupplierAnalysisAgent] Dispatching streaming complete event"
    );
    try {
      const completeEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message: "",
          type: "streaming_complete",
          source: "streaming",
        },
        bubbles: true,
      });
      document.dispatchEvent(completeEvent);
      console.log(
        "✅ [SupplierAnalysisAgent] Streaming complete event dispatched successfully"
      );
    } catch (error) {
      console.error(
        "❌ [SupplierAnalysisAgent] Failed to dispatch streaming complete event:",
        error
      );
    }
  }

  // Get current workflow status
  getStatus() {
    return {
      currentStep: this.state.currentStep,
      isProcessing: this.state.isProcessing,
      suppliersCount: this.state.suppliers.length,
      state: { ...this.state },
    };
  }

  // Reset agent state
  reset() {
    this.state = {
      suppliers: [],
      analysisResult: "",
      currentStep: "start",
      isProcessing: false,
    };

    this.chatHistory = [];
  }
}

// Make class available globally for integration
if (typeof window !== "undefined") {
  window.SupplierAnalysisAgent = SupplierAnalysisAgent;
}

// Export for use in other modules
if (typeof module !== "undefined" && module.exports) {
  module.exports = SupplierAnalysisAgent;
}

export default SupplierAnalysisAgent;
