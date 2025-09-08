import React, { useState } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import { getTavilyApiConfiguration } from "../../../../services/externalApiConfigurationService.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import SupplierAnalysisAgent from "../agents/01900-supplier-analysis-agent.js";
import contactScraperPromptService from "../services/contactScraperPromptService.js";
import "./01900-ContactScraperModal.css";

const ContactScraperModal = ({ modalProps = {} }) => {
  const { closeModal } = useModal();
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState("suppliers"); // suppliers, contractors, consultants
  const [formData, setFormData] = useState({
    // Common fields
    country: "South Africa",
    numResults: 20,
    province: "",
    city: "",

    // Suppliers specific
    selectedProducts: [],
    newProduct: "",
    searchType: "existing", // existing or new

    // Contractors specific
    contractorType: "",
    constructionType: "",
    sector: "",

    // Consultants specific
    consultantType: "",

    // Generic search (fallback)
    industry: "procurement companies",
  });

  // Sample data for checkboxes - in real app, this would come from database
  const supplierProducts = [
    "Steel",
    "Concrete",
    "Electrical Equipment",
    "Plumbing Supplies",
    "HVAC Systems",
    "Safety Equipment",
    "Office Supplies",
    "Construction Materials",
    "Industrial Equipment",
    "Chemicals",
    "Machinery",
    "Tools",
  ];

  const contractorTypes = [
    "General Contractor",
    "Electrical Contractor",
    "Plumbing Contractor",
    "HVAC Contractor",
    "Structural Contractor",
    "Civil Contractor",
    "Mechanical Contractor",
    "Painting Contractor",
    "Landscaping Contractor",
  ];

  const constructionTypes = [
    "EPCM",
    "EPC",
    "Construction Only",
    "Design-Build",
  ];

  const sectors = [
    "Mining",
    "Oil & Gas",
    "Power Generation",
    "Infrastructure",
    "Commercial",
    "Residential",
    "Industrial",
    "Transportation",
  ];

  const consultantTypes = [
    "Civil Engineer",
    "Mechanical Engineer",
    "Electrical Engineer",
    "Structural Engineer",
    "Architect",
    "Project Manager",
    "Quantity Surveyor",
    "Environmental Consultant",
    "Legal Consultant",
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (product) => {
    setFormData((prev) => {
      const selected = prev.selectedProducts.includes(product)
        ? prev.selectedProducts.filter((p) => p !== product)
        : [...prev.selectedProducts, product];
      return { ...prev, selectedProducts: selected };
    });
  };

  const handleAddProduct = () => {
    if (formData.newProduct.trim()) {
      setFormData((prev) => ({
        ...prev,
        selectedProducts: [
          ...prev.selectedProducts,
          formData.newProduct.trim(),
        ],
        newProduct: "",
      }));
    }
  };

  const prepareSearchQuery = () => {
    let searchTerms = [];

    switch (activeTab) {
      case "suppliers":
        if (formData.selectedProducts.length > 0) {
          searchTerms = formData.selectedProducts;
        } else {
          searchTerms = ["suppliers"];
        }
        break;
      case "contractors":
        if (formData.contractorType) searchTerms.push(formData.contractorType);
        if (formData.constructionType)
          searchTerms.push(formData.constructionType);
        if (formData.sector) searchTerms.push(formData.sector);
        if (searchTerms.length === 0) searchTerms = ["contractors"];
        break;
      case "consultants":
        if (formData.consultantType) {
          searchTerms = [formData.consultantType];
        } else {
          searchTerms = ["consultants"];
        }
        break;
      default:
        searchTerms = [formData.industry];
    }

    return `${searchTerms.join(" ")} ${formData.country}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isProcessing) return;

    setIsProcessing(true);
    const searchQuery = prepareSearchQuery();
    
    try {
      // Initialize streaming updates to chatbot
      const dispatchStreamingEvent = (message, type = 'streaming_update') => {
        const event = new CustomEvent("chatbotMessage", {
          detail: { message, type, source: "streaming" }
        });
        document.dispatchEvent(event);
      };

      // Start streaming updates
      dispatchStreamingEvent('🔍 **Starting Contact Search...**\n\nInitializing contact scraper for procurement suppliers...', 'agent_start');

      // Step 1: Configure APIs
      dispatchStreamingEvent('⚙️ **Step 1: API Configuration**\n\nChecking Tavily API configuration...');

      // Get Tavily API configuration from the service
      let tavilyConfig = null;
      try {
        tavilyConfig = await getTavilyApiConfiguration();
        console.log('[ContactScraperModal] Tavily API config:', tavilyConfig);
      } catch (configError) {
        console.error('[ContactScraperModal] Error getting Tavily API configuration:', configError);
      }

      if (!tavilyConfig || !tavilyConfig.api_key) {
        dispatchStreamingEvent("❌ **Configuration Error**\n\nTavily API not configured. Please configure it in Developer Settings → External APIs.");
        setIsProcessing(false);
        return;
      }

      // Ensure the config has the correct structure
      const normalizedTavilyConfig = {
        api_type: tavilyConfig.api_type || "Tavily",
        endpoint_url: tavilyConfig.endpoint_url || "https://api.tavily.com/search",
        api_key: tavilyConfig.api_key,
        is_active: tavilyConfig.is_active !== false
      };

      if (!normalizedTavilyConfig.api_key) {
        dispatchStreamingEvent("❌ **Configuration Error**\n\nTavily API key is missing. Please check your API configuration in Developer Settings.");
        setIsProcessing(false);
        return;
      }

      dispatchStreamingEvent('✅ **API Configuration Complete**\n\nTavily API found. Initializing search engine...');

      // Step 2: Execute the real workflow with Supabase integration
      const langChainProcessor = new ContactScraperLangChain();
      await langChainProcessor.initialize({
        tavily: tavilyConfig.api_key,
      });

      const searchData = {
        ...formData,
        industry: searchQuery,
        searchContext: activeTab,
      };

      dispatchStreamingEvent('🚀 **Step 2: Searching Suppliers**\n\nExecuting search workflow with real-time Supabase integration...');

      // Execute the workflow with real-time chat updates AND Supabase saving
      const result = await langChainProcessor.executeWorkflow(
        searchData,
        (message, agentName) => {
          // Stream progress updates to chatbot
          dispatchStreamingEvent(`**${agentName}:** ${message}`);
        }
      );

      if (result.success) {
        // Final success message with Supabase results
        let finalMessage = `✅ **Contact Scraping Complete!**\n\n`;
        finalMessage += `📊 **Results Summary:**\n`;
        finalMessage += `• Found ${result.results?.length || 0} companies\n`;
        finalMessage += `• Saved ${result.saveDetails?.savedRecords?.length || 0} new suppliers to Supabase\n`;
        finalMessage += `• Detected ${result.saveDetails?.duplicateRecords?.length || 0} duplicates\n`;
        finalMessage += `• ${result.saveDetails?.errorRecords?.length || 0} processing errors\n\n`;
        
        if (result.saveDetails?.savedRecords?.length > 0) {
          finalMessage += `**✅ New Suppliers Added:**\n`;
          result.saveDetails.savedRecords.slice(0, 5).forEach((record, index) => {
            finalMessage += `${index + 1}. ${record.companyName}\n`;
          });
          if (result.saveDetails.savedRecords.length > 5) {
            finalMessage += `... and ${result.saveDetails.savedRecords.length - 5} more\n`;
          }
        }

        finalMessage += `\n🎯 **Database Status:** All suppliers saved with 'pending' approval status`;
        dispatchStreamingEvent(finalMessage);
      } else {
        dispatchStreamingEvent(`❌ **Workflow Failed**\n\n${result.error || 'Unknown error occurred'}`);
      }

      // Mark streaming as complete
      const completeEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message: '',
          type: "streaming_complete",
          source: "streaming"
        }
      });
      document.dispatchEvent(completeEvent);

      // Close modal
      closeModal();

    } catch (error) {
      console.error('[ContactScraperModal] Error during contact scraping:', error);
      
      // Dispatch error event
      const errorEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message: `❌ **Contact Scraper Error**\n\nFailed to process supplier search: ${error.message}`,
          type: "streaming_update",
          source: "streaming"
        }
      });
      document.dispatchEvent(errorEvent);
      
      // Mark streaming as complete
      const completeEvent = new CustomEvent("chatbotMessage", {
        detail: {
          message: '',
          type: "streaming_complete",
          source: "streaming"
        }
      });
      document.dispatchEvent(completeEvent);
      
      closeModal();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    closeModal();
  };

  const renderSuppliersTab = () => (
    <div className="tab-content">
      <h3>Search Suppliers by Product</h3>
      <p>
        Select one or more products to search for suppliers, or add a new
        product.
      </p>

      <div className="checkbox-grid">
        {supplierProducts.map((product) => (
          <label key={product} className="checkbox-item">
            <input
              type="checkbox"
              checked={formData.selectedProducts.includes(product)}
              onChange={() => handleProductChange(product)}
            />
            {product}
          </label>
        ))}
      </div>

      <div className="form-group" style={{ marginTop: "20px" }}>
        <label>Add New Product:</label>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            type="text"
            value={formData.newProduct}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, newProduct: e.target.value }))
            }
            placeholder="Enter new product name"
            style={{ flex: 1 }}
          />
          <button
            type="button"
            onClick={handleAddProduct}
            style={{
              padding: "8px 12px",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              backgroundColor: "#4CAF50",
              color: "white",
            }}
          >
            Add
          </button>
        </div>
      </div>

      <div className="form-group">
        <label>Selected Products:</label>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "5px",
            marginTop: "5px",
          }}
        >
          {formData.selectedProducts.map((product) => (
            <span
              key={product}
              style={{
                backgroundColor: "#e0e0e0",
                padding: "4px 8px",
                borderRadius: "12px",
                fontSize: "0.8rem",
              }}
            >
              {product}
              <button
                type="button"
                onClick={() => handleProductChange(product)}
                style={{
                  background: "none",
                  border: "none",
                  color: "red",
                  cursor: "pointer",
                  marginLeft: "5px",
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  const renderContractorsTab = () => (
    <div className="tab-content">
      <h3>Search Contractors by Type</h3>
      <p>
        Filter contractors by their specialization, construction type, and
        sector.
      </p>

      <div className="form-group">
        <label>Contractor Type:</label>
        <select
          name="contractorType"
          value={formData.contractorType}
          onChange={handleInputChange}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">Select Contractor Type</option>
          {contractorTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Construction Type:</label>
        <select
          name="constructionType"
          value={formData.constructionType}
          onChange={handleInputChange}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">Select Construction Type</option>
          {constructionTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Sector:</label>
        <select
          name="sector"
          value={formData.sector}
          onChange={handleInputChange}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">Select Sector</option>
          {sectors.map((sector) => (
            <option key={sector} value={sector}>
              {sector}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  const renderConsultantsTab = () => (
    <div className="tab-content">
      <h3>Search Consultants by Type</h3>
      <p>Filter consultants by their area of expertise.</p>

      <div className="form-group">
        <label>Consultant Type:</label>
        <select
          name="consultantType"
          value={formData.consultantType}
          onChange={handleInputChange}
          style={{ width: "100%", padding: "8px" }}
        >
          <option value="">Select Consultant Type</option>
          {consultantTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <Modal>
      <div className="contact-scraper-modal-header">
        <h2>Procurement Contact Information Scraper</h2>
        <p>
          Search for procurement company contact details with advanced filtering
        </p>
      </div>

      <div className="contact-scraper-modal-body">
        {/* Tab Navigation */}
        <div
          className="tab-navigation"
          style={{
            display: "flex",
            borderBottom: "1px solid #ddd",
            marginBottom: "20px",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("suppliers")}
            style={{
              padding: "10px 20px",
              border: "none",
              borderBottom:
                activeTab === "suppliers" ? "3px solid #007bff" : "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              fontWeight: activeTab === "suppliers" ? "bold" : "normal",
            }}
          >
            Suppliers
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("contractors")}
            style={{
              padding: "10px 20px",
              border: "none",
              borderBottom:
                activeTab === "contractors" ? "3px solid #007bff" : "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              fontWeight: activeTab === "contractors" ? "bold" : "normal",
            }}
          >
            Contractors
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("consultants")}
            style={{
              padding: "10px 20px",
              border: "none",
              borderBottom:
                activeTab === "consultants" ? "3px solid #007bff" : "none",
              backgroundColor: "transparent",
              cursor: "pointer",
              fontWeight: activeTab === "consultants" ? "bold" : "normal",
            }}
          >
            Consultants
          </button>
        </div>

        <form
          id="contactScraperForm"
          className="scraper-form"
          onSubmit={handleSubmit}
        >
          {/* Tab Content */}
          {activeTab === "suppliers" && renderSuppliersTab()}
          {activeTab === "contractors" && renderContractorsTab()}
          {activeTab === "consultants" && renderConsultantsTab()}

          {/* Common Fields */}
          <div className="form-group">
            <label htmlFor="country">Country *</label>
            <input
              type="text"
              id="country"
              name="country"
              value={formData.country}
              onChange={handleInputChange}
              placeholder="e.g., South Africa, United States, Germany"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="numResults">Number of Results *</label>
            <input
              type="number"
              id="numResults"
              name="numResults"
              min="1"
              max="50"
              value={formData.numResults}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="province">Province/State</label>
            <input
              type="text"
              id="province"
              name="province"
              value={formData.province}
              onChange={handleInputChange}
              placeholder="KZN/Alaska"
            />
          </div>

          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              placeholder="Durban/New York"
            />
          </div>

          <div style={{ marginTop: "20px", textAlign: "right" }}>
            <button
              type="button"
              style={{
                padding: "10px 15px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "0.8rem",
                backgroundColor: "#cccccc",
                color: "#000000",
                marginRight: "10px",
              }}
              onClick={handleClose}
            >
              Close
            </button>
            <button
              type="submit"
              id="scrapeButton"
              className="scrape-btn"
              disabled={isProcessing}
              style={{
                padding: "10px 15px",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontWeight: "bold",
                fontSize: "0.8rem",
                backgroundColor: "#FFDAB9",
                color: "#000000",
              }}
            >
              {isProcessing
                ? "Processing..."
                : "Scrape Contact Information"}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

// Simple LangChain implementation for contact scraping
class ContactScraperLangChain {
  constructor() {
    this.tavilyApiKey = null;
    this.supabaseUrl = null;
    this.supabaseKey = null;
    this.isInitialized = false;
  }

  async initialize(apiKeys) {
    this.tavilyApiKey = apiKeys.tavily || null;
    this.supabaseUrl = apiKeys.supabaseUrl || null;
    this.supabaseKey = apiKeys.supabaseKey || null;
    this.isInitialized = true;
  }

  // Prepare search parameters
  prepareSearch(searchData) {
    const searchParams = {
      industry: searchData.industry || "procurement companies",
      country: searchData.country || "South Africa",
      numResults: searchData.numResults || 20,
      province: searchData.province || "",
      city: searchData.city || "",
    };

    // Create search query
    const searchQuery = `${searchParams.industry} ${searchParams.country} contact details email phone address`;

    // Determine country-specific domain patterns
    let domainPatterns = [];
    const countryLower = searchParams.country.toLowerCase();

    if (countryLower.includes("south africa")) {
      domainPatterns = [".co.za", ".za"];
    } else if (
      countryLower.includes("united kingdom") ||
      countryLower.includes("uk")
    ) {
      domainPatterns = [".co.uk", ".uk"];
    } else if (countryLower.includes("australia")) {
      domainPatterns = [".com.au", ".au"];
    } else if (countryLower.includes("canada")) {
      domainPatterns = [".ca"];
    } else if (countryLower.includes("germany")) {
      domainPatterns = [".de"];
    } else if (countryLower.includes("france")) {
      domainPatterns = [".fr"];
    } else if (countryLower.includes("japan")) {
      domainPatterns = [".jp", ".co.jp"];
    } else if (countryLower.includes("india")) {
      domainPatterns = [".in", ".co.in"];
    } else {
      // Default to .com for other countries
      domainPatterns = [".com"];
    }

    return {
      searchQuery: searchQuery,
      searchParams: searchParams,
      domainPatterns: domainPatterns,
      timestamp: new Date().toISOString(),
    };
  }

  // Search using Tavily API
  async searchTavily(searchQuery, maxResults = 20) {
    if (!this.tavilyApiKey) {
      throw new Error("Tavily API key not configured");
    }

    console.log("Tavily API Call - API Key present:", !!this.tavilyApiKey);
    console.log("Search Query:", searchQuery);
    console.log("Max Results:", maxResults);

    // Use the actual Tavily API endpoint directly
    const fetchOptions = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        api_key: this.tavilyApiKey,
        query: searchQuery,
        max_results: maxResults,
        include_images: false,
        include_answer: false,
        include_raw_content: false,
        include_domains: [],
        exclude_domains: [],
      }),
    };

    console.log(
      "Making Tavily API request to:",
      "https://api.tavily.com/search"
    );
    console.log("Request payload:", fetchOptions.body);

    try {
      const response = await fetch(
        "https://api.tavily.com/search",
        fetchOptions
      );

      console.log("Tavily API Response Status:", response.status);
      console.log("Tavily API Response OK:", response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Tavily API Error Response:", errorText);
        throw new Error(
          `Tavily API error: ${response.status} ${response.statusText} - ${errorText}`
        );
      }

      const responseData = await response.json();
      console.log("Tavily API Response Data:", responseData);
      return responseData;
    } catch (error) {
      console.error("Tavily API Fetch Error:", error);
      throw new Error(`Tavily API error: ${error.message}`);
    }
  }

  // Extract contact information with intelligent content analysis
  async extractContactInfo(tavilyResults, searchParams, searchData) {
    if (!tavilyResults.results || !Array.isArray(tavilyResults.results)) {
      return [
        {
          error: "No results found from Tavily",
          searchParams: searchParams,
        },
      ];
    }

    // Helper function to extract emails from text
    function extractEmails(text) {
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const emails = text.match(emailRegex) || [];
      return [...new Set(emails)].join(", ");
    }

    // Helper function to extract and format phone numbers with consistent digital conventions
    function extractPhones(text) {
      // Multiple phone patterns for different formats
      const phonePatterns = [
        /\+?\d{1,4}?[-.\s]?\(?\d{1,4}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}/g,
        /\(\d{3}\)\s*\d{3}[-.\s]?\d{4}/g,
        /\d{3}[-.\s]\d{3}[-.\s]?\d{4}/g,
        /\+\d{1,3}\s?\d{1,4}\s?\d{1,4}\s?\d{1,9}/g,
      ];

      let phones = [];
      phonePatterns.forEach((pattern) => {
        const matches = text.match(pattern) || [];
        phones = phones.concat(matches);
      });

      // Remove duplicates and filter out unlikely phone numbers
      phones = [...new Set(phones)].filter((phone) => {
        const digits = phone.replace(/\D/g, "");
        return digits.length >= 7 && digits.length <= 15;
      });

      // Format phone numbers to consistent digital conventions (e.g., +xx xxxx xxx xxx)
      const formattedPhones = phones.map((phone) => {
        // Extract only digits
        const digits = phone.replace(/\D/g, "");

        // Format based on length and country code patterns
        if (digits.length >= 10) {
          // For South African numbers (10 digits): +27 xxxx xxx xxx
          if (digits.startsWith("0") && digits.length === 10) {
            return `+27 ${digits.substring(1, 4)} ${digits.substring(4, 7)} ${digits.substring(7)}`;
          }
          // For international numbers with country code
          else if (digits.length >= 11) {
            const countryCode = digits.substring(0, 2);
            const remainingDigits = digits.substring(2);
            if (remainingDigits.length >= 9) {
              return `+${countryCode} ${remainingDigits.substring(0, 4)} ${remainingDigits.substring(4, 7)} ${remainingDigits.substring(7)}`;
            }
          }
        }

        // Return original if no specific formatting rule applies
        return phone;
      });

      return formattedPhones.join(", ");
    }

    // Helper function to extract addresses
    function extractAddress(text) {
      // Look for common address patterns
      const addressPatterns = [
        /\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|place|pl|square|sq|plaza|parkway|pkwy)[\w\s,]+/gi,
        /(?:P\.?O\.?\s*Box|PO Box)\s+\d+[\w\s,]*/gi,
      ];

      let addresses = [];
      addressPatterns.forEach((pattern) => {
        const matches = text.match(pattern) || [];
        addresses = addresses.concat(matches);
      });

      return addresses.join("; ");
    }

    // Intelligent content analysis functions
    async function analyzeContentAuthenticity(content, url, title) {
      try {
        // Load prompt templates for content analysis
        const authenticityPrompt = await contactScraperPromptService.getContactScraperPrompt(searchData);
        const analysisPrompt = await contactScraperPromptService.getContactAnalysisPrompt({
          'Company Name': companyName,
          Website: url,
          'Contact Name': '',
          Email: emails,
          Phone: phones,
          Address: address,
          Industry: searchParams.industry,
          Country: searchParams.country,
          Source: 'Tavily Search'
        }, searchData);

        // Calculate authenticity scores based on content analysis
        const authenticityScore = calculateAuthenticityScore(content, url, title);
        const relevanceScore = calculateRelevanceScore(content, searchParams, searchData);
        const contextualAlignment = assessContextualAlignment(content, searchData);

        return {
          authenticityScore,
          relevanceScore,
          contextualAlignment,
          metadataQuality: validateMetadata(content, url),
          riskLevel: assessRiskLevel(content, url, title)
        };
      } catch (error) {
        console.warn('Content analysis failed:', error);
        return {
          authenticityScore: 50, // Neutral score on failure
          relevanceScore: 50,
          contextualAlignment: 'Unknown',
          metadataQuality: 'Limited',
          riskLevel: 'Medium'
        };
      }
    }

    // Helper functions for content analysis
    function calculateAuthenticityScore(content, url, title) {
      let score = 50; // Base score

      // Check for legitimate company indicators
      if (content.includes('About Us') || content.includes('Our Services')) score += 10;
      if (content.includes('Privacy Policy') || content.includes('Terms')) score += 5;
      if (content.match(/\b\d{4}\b/)) score += 5; // Year indicators
      if (content.match(/[A-Z][a-z]+ [A-Z]/)) score += 5; // Proper names

      // Penalize for suspicious patterns
      if (content.includes('coming soon') || content.includes('under construction')) score -= 15;
      if (content.match(/⿱⭐/) || content.match(/[*]{3,}/)) score -= 10; // Excessive symbols
      if (url.includes('wordpress') || url.includes('blogspot')) score -= 5;

      // URL domain analysis
      const domain = url.split('/')[2];
      if (domain && domain.includes('.')) {
        const tld = domain.split('.').pop();
        if (['com', 'co.za', 'za', 'co.uk', 'de'].includes(tld)) score += 10;
      }

      return Math.max(0, Math.min(100, score));
    }

    function calculateRelevanceScore(content, searchParams, searchData) {
      let score = 50; // Base score

      // Check for product/industry relevance
      const searchTerms = searchData.selectedProducts || [];
      searchTerms.forEach(term => {
        if (content.toLowerCase().includes(term.toLowerCase())) score += 10;
      });

      // Location relevance
      const countryTerms = searchParams.country.toLowerCase().split(' ');
      countryTerms.forEach(term => {
        if (content.toLowerCase().includes(term)) score += 5;
      });

      // Industry context
      const industryTerms = ['construction', 'procurement', 'supplies', 'equipment'];
      industryTerms.forEach(term => {
        if (content.toLowerCase().includes(term)) score += 5;
      });

      return Math.max(0, Math.min(100, score));
    }

    function assessContextualAlignment(content, searchData) {
      const content_lower = content.toLowerCase();

      // Check for contractor indicators
      if (searchData.searchContext === 'contractors') {
        if (content_lower.includes('contractor') || content_lower.includes('construction') ||
            content_lower.includes('engineering')) return 'High';
        if (content_lower.includes('services') || content_lower.includes('company')) return 'Medium';
      }

      // Check for consultant indicators
      if (searchData.searchContext === 'consultants') {
        if (content_lower.includes('consultant') || content_lower.includes('engineer') ||
            content_lower.includes('architect')) return 'High';
        if (content_lower.includes('professional') || content_lower.includes('expert')) return 'Medium';
      }

      // Check for supplier indicators
      if (searchData.searchContext === 'suppliers') {
        if (content_lower.includes('supplier') || content_lower.includes('manufacturer') ||
            content_lower.includes('wholesaler')) return 'High';
        if (content_lower.includes('product') || content_lower.includes('equipment')) return 'Medium';
      }

      return 'Low';
    }

    function validateMetadata(content, url) {
      let quality = 0;

      // URL validation
      try {
        new URL(url);
        quality += 25;
      } catch {
        return 'Invalid';
      }

      // Content length indicator
      if (content.length > 500) quality += 25;
      if (content.length > 1000) quality += 25;

      // Contact information presence
      if (extractEmails(content)) quality += 15;
      if (extractPhones(content)) quality += 10;

      if (quality >= 75) return 'Complete';
      if (quality >= 50) return 'Partial';
      return 'Limited';
    }

    function assessRiskLevel(content, url, title) {
      let risk = 2; // Medium base risk

      // Low risk indicators
      if (content.includes('Privacy Policy')) risk -= 1;
      if (content.includes('Terms of Service')) risk -= 0.5;
      if (url.includes('https')) risk -= 0.5;

      // High risk indicators
      if (content.length < 200) risk += 2; // Very short content
      if (content.match(/free.*domain|coming.*soon/i)) risk += 1;
      if (title.includes('Default') || title.includes('Test')) risk += 1;

      if (risk <= 1.5) return 'Low';
      if (risk >= 3) return 'High';
      return 'Medium';
    }

    // Process each search result with intelligent analysis
    const processedResults = [];

    // Common words/phrases to filter out from company names
    const filterWords = [
      "Contact Details for",
      "Contact -",
      "Contact Us -",
      "South Africa -",
      "Location & Contact",
      "Contact",
      "Home",
      "Welcome",
      "About",
      "Services",
      "Products",
      "Company",
      "Business",
      "Enterprise",
      "Corporation",
      "Ltd",
      "Pty",
      "Pty Ltd",
      " cc",
      " cc.",
      " Pty",
      " Pty.",
      " - ",
    ];

    // Use for...of instead of forEach to properly handle async operations
    for (const result of tavilyResults.results) {
      const content = result.content || "";
      const title = result.title || "";
      const url = result.url || "";

      // Combine title and content for better extraction
      const fullText = `${title} ${content}`;

      // Extract contact information
      const emails = extractEmails(fullText);
      const phones = extractPhones(fullText);
      const address = extractAddress(fullText);

      // Try to extract company name from title or URL
      let companyName = title.split("|")[0].trim();

      // Clean up company name by removing filter words
      filterWords.forEach((word) => {
        const regex = new RegExp(
          word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
          "gi"
        );
        companyName = companyName.replace(regex, "").trim();
      });

      // Remove extra whitespace and clean up
      companyName = companyName.replace(/\s+/g, " ").trim();

      if (!companyName || companyName.length < 3) {
        // Try to get from URL
        const urlParts = url.replace(/https?:\/\/(www\.)?/, "").split("/");
        companyName = urlParts[0].split(".")[0];
      }

      // Additional cleanup for URL-based names
      if (companyName && companyName.length >= 3) {
        // Remove common domain prefixes
        companyName = companyName.replace(/^www\./i, "").trim();
      }

      // Perform intelligent content analysis
      const contentAnalysis = await analyzeContentAuthenticity(content, url, title);

      // Format for storage with enhanced analysis data
      const formattedResult = {
        "Company Name": companyName,
        Website: url,
        "Contact Name": "", // Would need more sophisticated parsing
        Email: emails.split(",")[0]?.trim() || "", // Primary email
        Phone: phones.split(",")[0]?.trim() || "", // Primary phone
        Address: address,
        "All Emails": emails,
        "All Phones": phones,
        "Scraped Date": new Date().toISOString(),
        Industry: searchParams.industry,
        Country: searchParams.country,
        Source: "Tavily Search",

        // Enhanced content analysis data
        authenticityScore: contentAnalysis.authenticityScore,
        relevanceScore: contentAnalysis.relevanceScore,
        contextualAlignment: contentAnalysis.contextualAlignment,
        metadataQuality: contentAnalysis.metadataQuality,
        riskLevel: contentAnalysis.riskLevel,

        // Analysis summary
        analysisSummary: `${contentAnalysis.authenticityScore}% authentic, ${contentAnalysis.relevanceScore}% relevant, ${contentAnalysis.riskLevel} risk`,
        recommendedAction: determineRecommendedAction(contentAnalysis),

        // Timestamp of analysis
        analyzedAt: new Date().toISOString()
      };

      // Only add if we found at least some useful information
      if (emails || phones || address || contentAnalysis.authenticityScore > 40) {
        processedResults.push(formattedResult);
      }
    }

    // Helper function to determine recommended action
    function determineRecommendedAction(analysis) {
      if (analysis.authenticityScore >= 80 && analysis.relevanceScore >= 70) {
        return "Contact Immediately";
      } else if (analysis.authenticityScore >= 60 && analysis.relevanceScore >= 50) {
        return "Review";
      } else if (analysis.riskLevel === 'Low') {
        return "Monitor";
      } else {
        return "Reject";
      }
    }

    // If no results with contact info, return at least the URLs
    if (processedResults.length === 0) {
      tavilyResults.results
        .slice(0, searchParams.numResults)
        .forEach((result) => {
          processedResults.push({
            "Company Name": result.title?.split("|")[0].trim() || "Unknown",
            Website: result.url || "",
            "Contact Name": "",
            Email: "",
            Phone: "",
            Address: "",
            "All Emails": "",
            "All Phones": "",
            "Scraped Date": new Date().toISOString(),
            Industry: searchParams.industry,
            Country: searchParams.country,
            Source: "Tavily Search - No contacts found",

            // Default analysis scores for minimal results
            authenticityScore: 30,
            relevanceScore: 30,
            contextualAlignment: 'Low',
            metadataQuality: 'Limited',
            riskLevel: 'Medium',
            analysisSummary: "Limited contact information found",
            recommendedAction: "Further Investigation Required",
            analyzedAt: new Date().toISOString()
          });
        });
    }

    return processedResults.slice(0, searchParams.numResults);
  }

  // Check for duplicates in suppliers table
  async checkForDuplicates(supabaseClient, companyName, website) {
    try {
      // Check by company name (case insensitive)
      let { data: nameMatches, error: nameError } = await supabaseClient
        .from("suppliers")
        .select("id, name, website")
        .ilike("name", `%${companyName}%`);

      if (nameError) {
        console.error("Error checking duplicates by name:", nameError);
        return { isDuplicate: false, duplicateId: null };
      }

      // Check by website if provided
      if (website) {
        let { data: websiteMatches, error: websiteError } = await supabaseClient
          .from("suppliers")
          .select("id, name, website")
          .ilike("website", `%${website}%`);

        if (websiteError) {
          console.error("Error checking duplicates by website:", websiteError);
        } else if (websiteMatches && websiteMatches.length > 0) {
          return {
            isDuplicate: true,
            duplicateId: websiteMatches[0].id,
            duplicateName: websiteMatches[0].name,
            reason: "website_match",
          };
        }
      }

      // If name matches found, check if any are close enough
      if (nameMatches && nameMatches.length > 0) {
        // Simple fuzzy match - check if any name is very similar
        const normalizedCompanyName = companyName
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        for (const match of nameMatches) {
          const normalizedMatchName = match.name
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
          if (
            normalizedCompanyName === normalizedMatchName ||
            normalizedCompanyName.includes(normalizedMatchName) ||
            normalizedMatchName.includes(normalizedCompanyName)
          ) {
            return {
              isDuplicate: true,
              duplicateId: match.id,
              duplicateName: match.name,
              reason: "name_match",
            };
          }
        }
      }

      return { isDuplicate: false, duplicateId: null };
    } catch (error) {
      console.error("Error checking duplicates:", error);
      return { isDuplicate: false, duplicateId: null };
    }
  }

  // Validate URL format and ensure it has proper protocol
  validateAndFormatUrl(url) {
    if (!url) return null;

    // Remove any whitespace
    url = url.trim();

    // If it doesn't start with http/https, add https://
    if (!url.match(/^https?:\/\//i)) {
      url = "https://" + url;
    }

    // Basic URL validation
    try {
      const urlObj = new URL(url);
      return urlObj.toString();
    } catch (e) {
      console.warn("Invalid URL format:", url);
      return null;
    }
  }

  // Save to Supabase with enhanced supplier data handling
  async saveToSupabase(results, searchData, supabaseClient) {
    if (!supabaseClient) {
      console.warn("Supabase client not available, skipping database save");
      return { success: false, message: "Supabase client not available" };
    }

    try {
      const tableName = "suppliers";
      const savedRecords = [];
      const duplicateRecords = [];
      const errorRecords = [];

      // Process each result
      for (const result of results) {
        try {
          // Validate and format website URL
          const formattedWebsite = this.validateAndFormatUrl(result.Website);

          // Check for duplicates
          const duplicateCheck = await this.checkForDuplicates(
            supabaseClient,
            result["Company Name"],
            formattedWebsite
          );

          if (duplicateCheck.isDuplicate) {
            duplicateRecords.push({
              companyName: result["Company Name"],
              website: formattedWebsite,
              duplicateOf: duplicateCheck.duplicateName,
              reason: duplicateCheck.reason,
            });
            continue;
          }

          // Prepare supplier data with all required fields
          const supplierData = {
            // Core fields
            name: result["Company Name"] || "Unknown Company",
            email: result.Email || null,
            phone: result.Phone || null,
            address: result.Address || null,
            contact_person: result["Contact Name"] || null,

            // Enhanced fields
            website: formattedWebsite,
            approval_status: "pending", // Auto-set to pending as required
            goods_services:
              searchData.selectedProducts?.join(", ") ||
              result.goods_services ||
              null,
            rating: 0.0, // Default rating
            completed_projects: 0, // Default count
            registration_date: new Date().toISOString().split("T")[0], // Today's date
            last_activity: new Date().toISOString(), // Current timestamp
            tax_number: null, // Would need to extract from content
            compliance_status: "pending_review", // Default compliance status

            // Metadata fields for traceability
            source_url: result.Website || null,
            scrape_method: "tavily_search",
            scraped_at: new Date().toISOString(),

            // Supplier type from search context
            supplier_type:
              searchData.selectedProducts?.length > 0
                ? searchData.selectedProducts[0]
                : "general",

            // Project association (would need to be set based on context)
            project_id: null, // Would be set based on search context
          };

          // Validate mandatory fields
          if (!supplierData.name || supplierData.name.trim() === "") {
            errorRecords.push({
              companyName: result["Company Name"],
              error: "Missing company name",
            });
            continue;
          }

          // Insert the supplier record
          const { data, error } = await supabaseClient
            .from("suppliers")
            .insert([supplierData])
            .select();

          if (error) {
            console.error("Error inserting supplier:", error);
            errorRecords.push({
              companyName: result["Company Name"],
              error: error.message,
            });
            continue;
          }

          savedRecords.push({
            id: data[0].id,
            companyName: data[0].name,
            website: data[0].website,
          });
        } catch (recordError) {
          console.error("Error processing supplier record:", recordError);
          errorRecords.push({
            companyName: result["Company Name"],
            error: recordError.message,
          });
        }
      }

      // Prepare result summary
      const resultSummary = {
        success: true,
        message: `Processing complete: ${savedRecords.length} saved, ${duplicateRecords.length} duplicates, ${errorRecords.length} errors`,
        savedRecords: savedRecords,
        duplicateRecords: duplicateRecords,
        errorRecords: errorRecords,
        tableName: tableName,
        recordCount: savedRecords.length,
      };

      // Log results
      if (savedRecords.length > 0) {
        console.log(
          `✅ Saved ${savedRecords.length} new suppliers to ${tableName} table`
        );
      }
      if (duplicateRecords.length > 0) {
        console.log(`⚠️  Found ${duplicateRecords.length} duplicate suppliers`);
        duplicateRecords.forEach((dup) => {
          console.log(
            `   [DUPLICATE] ${dup.companyName} - matches existing: ${dup.duplicateOf} (${dup.reason})`
          );
        });
      }
      if (errorRecords.length > 0) {
        console.log(
          `❌ Encountered ${errorRecords.length} errors during processing`
        );
        errorRecords.forEach((err) => {
          console.log(`   Error for ${err.companyName}: ${err.error}`);
        });
      }

      return resultSummary;
    } catch (error) {
      console.error("Error saving to Supabase:", error);
      return { success: false, error: error.message };
    }
  }

  // Save results to local file (removed email functionality)
  async saveResultsToFile(results, searchParams) {
    // In a real implementation, this would save to a file or database
    console.log(`Saving ${results.length} results to local storage`);
    console.log(`Search parameters:`, searchParams);
    return {
      success: true,
      message: `Results saved locally (${results.length} companies)`,
    };
  }

  // Main execution function that orchestrates the entire workflow
  async executeWorkflow(searchData, chatCallback = null) {
    try {
      if (!this.isInitialized) {
        throw new Error(
          "LangChain not initialized. Please call initialize() first."
        );
      }

      // Step 1: Prepare search
      if (chatCallback)
        chatCallback("Preparing search parameters...", "Preparation Agent");
      const preparedSearch = this.prepareSearch(searchData);

      // Step 2: Search Tavily
      if (chatCallback)
        chatCallback(
          `Searching for "${preparedSearch.searchQuery}"...`,
          "Search Agent"
        );
      const tavilyResults = await this.searchTavily(
        preparedSearch.searchQuery,
        preparedSearch.searchParams.numResults
      );

      // Step 3: Extract contact info
      if (chatCallback)
        chatCallback(
          "Extracting contact information from search results...",
          "Contact Extraction Agent"
        );
      const extractedResults = this.extractContactInfo(
        tavilyResults,
        preparedSearch.searchParams,
        searchData
      );

      // Step 4: Save to database with enhanced functionality
      if (chatCallback)
        chatCallback(
          "Saving results to database with duplicate checking...",
          "Data Storage Agent"
        );

      // Initialize Supabase client for real implementation
      let supabaseClient = null;
      try {
        console.log("Initializing Supabase client for saving...");
        supabaseClient = await supabaseClientModule.getSupabase();
        console.log("Supabase client initialized successfully");
      } catch (supabaseError) {
        console.warn("Supabase client initialization failed:", supabaseError);
      }

      const saveResult = await this.saveToSupabase(
        extractedResults,
        searchData,
        supabaseClient
      );

      // Step 5: Prepare detailed results summary
      let completionMessage = `✅ Search completed! Found ${extractedResults.length} companies.`;

      if (saveResult.success) {
        completionMessage += `<br>📊 Database Results:<br>`;
        completionMessage += `• ${saveResult.savedRecords?.length || 0} new suppliers saved<br>`;
        completionMessage += `• ${saveResult.duplicateRecords?.length || 0} duplicates detected<br>`;
        completionMessage += `• ${saveResult.errorRecords?.length || 0} errors encountered<br>`;
        completionMessage += `• All new suppliers set to <strong>Pending</strong> status<br>`;
        completionMessage += `• Metadata tracked (source, method, timestamp)`;

        // Add duplicate warnings to chat
        if (
          saveResult.duplicateRecords &&
          saveResult.duplicateRecords.length > 0
        ) {
          if (chatCallback) {
            chatCallback(
              `⚠️ <strong>Duplicate Suppliers Detected:</strong>`,
              "Duplicate Detection Agent"
            );
            saveResult.duplicateRecords.forEach((dup, index) => {
              chatCallback(
                `[DUPLICATE ${index + 1}] ${dup.companyName} - matches existing: ${dup.duplicateOf} (${dup.reason})`,
                "Duplicate Detection Agent"
              );
            });
          }
        }

        // Add error warnings to chat
        if (saveResult.errorRecords && saveResult.errorRecords.length > 0) {
          if (chatCallback) {
            chatCallback(
              `❌ <strong>Processing Errors:</strong>`,
              "Error Handler"
            );
            saveResult.errorRecords.forEach((err, index) => {
              chatCallback(
                `[ERROR ${index + 1}] ${err.companyName}: ${err.error}`,
                "Error Handler"
              );
            });
          }
        }
      } else {
        completionMessage += `<br>❌ Database save failed: ${saveResult.error || "Unknown error"}`;
      }

      // Step 6: Save results locally
      if (chatCallback)
        chatCallback("Saving results locally...", "Data Storage Agent");
      const saveFileResult = await this.saveResultsToFile(
        extractedResults,
        preparedSearch.searchParams
      );

      if (chatCallback) {
        chatCallback(completionMessage, "Completion Agent");

        // Display detailed results in chat
        if (saveResult.savedRecords && saveResult.savedRecords.length > 0) {
          chatCallback(
            `<strong>✅ Saved Suppliers:</strong>`,
            "Data Storage Agent"
          );
          saveResult.savedRecords.forEach((record, index) => {
            chatCallback(
              `${index + 1}. ${record.companyName} - ${record.website || "No website"}`,
              "Data Storage Agent"
            );
          });
        }
      }

      return {
        success: true,
        results: extractedResults,
        emailSent: false,
        databaseSaved: saveResult.success,
        saveDetails: saveResult,
        summary: {
          totalCompanies: extractedResults.length,
          companiesWithContacts: extractedResults.filter(
            (item) => item.Email || item.Phone
          ).length,
          savedRecords: saveResult.savedRecords?.length || 0,
          duplicateRecords: saveResult.duplicateRecords?.length || 0,
          errorRecords: saveResult.errorRecords?.length || 0,
        },
      };
    } catch (error) {
      console.error("Workflow execution error:", error);
      if (chatCallback)
        chatCallback(`❌ Error: ${error.message}`, "Error Handler");
      return {
        success: false,
        error: error.message,
      };
    }
  }
}

export default ContactScraperModal;
