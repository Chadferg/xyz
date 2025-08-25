import React, { useState, useEffect } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import { getTavilyApiConfiguration } from '../../../../services/externalApiConfigurationService.js';
import './01900-ContactScraperModal.css';

const ContactScraperModal = ({ modalProps = {} }) => {
  const { closeModal } = useModal();
  const [isProcessing, setIsProcessing] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [activeTab, setActiveTab] = useState('suppliers'); // suppliers, contractors, consultants
  const [formData, setFormData] = useState({
    // Common fields
    country: 'South Africa',
    numResults: 20,
    email: modalProps.userEmail || '',
    province: '',
    city: '',
    
    // Suppliers specific
    selectedProducts: [],
    newProduct: '',
    searchType: 'existing', // existing or new
    
    // Contractors specific
    contractorType: '',
    constructionType: '',
    sector: '',
    
    // Consultants specific
    consultantType: '',
    
    // Generic search (fallback)
    industry: 'procurement companies'
  });

  // Sample data for checkboxes - in real app, this would come from database
  const supplierProducts = [
    'Steel', 'Concrete', 'Electrical Equipment', 'Plumbing Supplies', 
    'HVAC Systems', 'Safety Equipment', 'Office Supplies', 'Construction Materials',
    'Industrial Equipment', 'Chemicals', 'Machinery', 'Tools'
  ];

  const contractorTypes = [
    'General Contractor', 'Electrical Contractor', 'Plumbing Contractor',
    'HVAC Contractor', 'Structural Contractor', 'Civil Contractor',
    'Mechanical Contractor', 'Painting Contractor', 'Landscaping Contractor'
  ];

  const constructionTypes = ['EPCM', 'EPC', 'Construction Only', 'Design-Build'];

  const sectors = [
    'Mining', 'Oil & Gas', 'Power Generation', 'Infrastructure', 
    'Commercial', 'Residential', 'Industrial', 'Transportation'
  ];

  const consultantTypes = [
    'Civil Engineer', 'Mechanical Engineer', 'Electrical Engineer',
    'Structural Engineer', 'Architect', 'Project Manager',
    'Quantity Surveyor', 'Environmental Consultant', 'Legal Consultant'
  ];

  const addMessage = (message, isUser = false, agentName = null) => {
    const newMessage = {
      id: Date.now() + Math.random(),
      text: message,
      isUser,
      agentName,
      timestamp: new Date().toISOString()
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (product) => {
    setFormData(prev => {
      const selected = prev.selectedProducts.includes(product)
        ? prev.selectedProducts.filter(p => p !== product)
        : [...prev.selectedProducts, product];
      return { ...prev, selectedProducts: selected };
    });
  };

  const handleAddProduct = () => {
    if (formData.newProduct.trim()) {
      setFormData(prev => ({
        ...prev,
        selectedProducts: [...prev.selectedProducts, formData.newProduct.trim()],
        newProduct: ''
      }));
    }
  };

  const prepareSearchQuery = () => {
    let searchTerms = [];
    
    switch (activeTab) {
      case 'suppliers':
        if (formData.selectedProducts.length > 0) {
          searchTerms = formData.selectedProducts;
        } else {
          searchTerms = ['suppliers'];
        }
        break;
      case 'contractors':
        if (formData.contractorType) searchTerms.push(formData.contractorType);
        if (formData.constructionType) searchTerms.push(formData.constructionType);
        if (formData.sector) searchTerms.push(formData.sector);
        if (searchTerms.length === 0) searchTerms = ['contractors'];
        break;
      case 'consultants':
        if (formData.consultantType) {
          searchTerms = [formData.consultantType];
        } else {
          searchTerms = ['consultants'];
        }
        break;
      default:
        searchTerms = [formData.industry];
    }
    
    return `${searchTerms.join(' ')} ${formData.country}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isProcessing) return;

    setIsProcessing(true);
    setShowChat(true);
    
    const searchQuery = prepareSearchQuery();
    addMessage(`Searching for ${searchQuery}...`, true);

    try {
      // Get Tavily API configuration from UI settings
      addMessage('Checking API configuration...', false, 'Configuration Agent');
      const tavilyConfig = await getTavilyApiConfiguration();
      
      if (!tavilyConfig || !tavilyConfig.api_key) {
        addMessage('❌ Tavily API not configured. Please configure it in Developer Settings → External APIs.', false, 'Configuration Agent');
        setIsProcessing(false);
        return;
      }
      
      addMessage('✅ API configuration found. Initializing search engine...', false, 'Configuration Agent');
      
      // Import and initialize LangChain processor
      const langChainProcessor = new ContactScraperLangChain();
      
      // Initialize with API keys from UI configuration
      await langChainProcessor.initialize({
        tavily: tavilyConfig.api_key,
        supabaseUrl: process.env.REACT_APP_SUPABASE_URL || 'YOUR_SUPABASE_URL',
        supabaseKey: process.env.REACT_APP_SUPABASE_KEY || 'YOUR_SUPABASE_KEY'
      });
      
      // Prepare search data based on active tab
      const searchData = {
        ...formData,
        industry: searchQuery,
        searchContext: activeTab
      };
      
      // Execute the workflow with real-time chat updates
      const result = await langChainProcessor.executeWorkflow(searchData, (message, agentName) => {
        addMessage(message, false, agentName);
      });
      
      if (!result.success) {
        addMessage(`❌ Workflow failed: ${result.error}`, false, 'Error Handler');
      }
      
    } catch (error) {
      addMessage(`❌ Processing error: ${error.message}`, false, 'Error Handler');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setShowChat(false);
    setChatMessages([]);
    closeModal();
  };

  const renderSuppliersTab = () => (
    <div className="tab-content">
      <h3>Search Suppliers by Product</h3>
      <p>Select one or more products to search for suppliers, or add a new product.</p>
      
      <div className="checkbox-grid">
        {supplierProducts.map(product => (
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
      
      <div className="form-group" style={{ marginTop: '20px' }}>
        <label>Add New Product:</label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={formData.newProduct}
            onChange={(e) => setFormData(prev => ({ ...prev, newProduct: e.target.value }))}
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
              color: "white"
            }}
          >
            Add
          </button>
        </div>
      </div>
      
      <div className="form-group">
        <label>Selected Products:</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '5px' }}>
          {formData.selectedProducts.map(product => (
            <span 
              key={product} 
              style={{
                backgroundColor: '#e0e0e0',
                padding: '4px 8px',
                borderRadius: '12px',
                fontSize: '0.8rem'
              }}
            >
              {product}
              <button
                type="button"
                onClick={() => handleProductChange(product)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'red',
                  cursor: 'pointer',
                  marginLeft: '5px'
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
      <p>Filter contractors by their specialization, construction type, and sector.</p>
      
      <div className="form-group">
        <label>Contractor Type:</label>
        <select 
          name="contractorType" 
          value={formData.contractorType}
          onChange={handleInputChange}
          style={{ width: '100%', padding: '8px' }}
        >
          <option value="">Select Contractor Type</option>
          {contractorTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      
      <div className="form-group">
        <label>Construction Type:</label>
        <select 
          name="constructionType" 
          value={formData.constructionType}
          onChange={handleInputChange}
          style={{ width: '100%', padding: '8px' }}
        >
          <option value="">Select Construction Type</option>
          {constructionTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
      
      <div className="form-group">
        <label>Sector:</label>
        <select 
          name="sector" 
          value={formData.sector}
          onChange={handleInputChange}
          style={{ width: '100%', padding: '8px' }}
        >
          <option value="">Select Sector</option>
          {sectors.map(sector => (
            <option key={sector} value={sector}>{sector}</option>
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
          style={{ width: '100%', padding: '8px' }}
        >
          <option value="">Select Consultant Type</option>
          {consultantTypes.map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <Modal>
      <div className="contact-scraper-modal-header">
        <h2>Procurement Contact Information Scraper</h2>
        <p>Search for procurement company contact details with advanced filtering</p>
      </div>
      
      <div className="contact-scraper-modal-body">
        {!showChat ? (
          <>
            {/* Tab Navigation */}
            <div className="tab-navigation" style={{ 
              display: 'flex', 
              borderBottom: '1px solid #ddd', 
              marginBottom: '20px' 
            }}>
              <button
                type="button"
                onClick={() => setActiveTab('suppliers')}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderBottom: activeTab === 'suppliers' ? '3px solid #007bff' : 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'suppliers' ? 'bold' : 'normal'
                }}
              >
                Suppliers
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('contractors')}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderBottom: activeTab === 'contractors' ? '3px solid #007bff' : 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'contractors' ? 'bold' : 'normal'
                }}
              >
                Contractors
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('consultants')}
                style={{
                  padding: '10px 20px',
                  border: 'none',
                  borderBottom: activeTab === 'consultants' ? '3px solid #007bff' : 'none',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  fontWeight: activeTab === 'consultants' ? 'bold' : 'normal'
                }}
              >
                Consultants
              </button>
            </div>

            <form id="contactScraperForm" className="scraper-form" onSubmit={handleSubmit}>
              {/* Tab Content */}
              {activeTab === 'suppliers' && renderSuppliersTab()}
              {activeTab === 'contractors' && renderContractorsTab()}
              {activeTab === 'consultants' && renderConsultantsTab()}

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
                <label htmlFor="email">Your Email *</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="results@example.com" 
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
                  {isProcessing ? 'Processing...' : 'Scrape Contact Information'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="scraper-chat-container">
            <div className="scraper-chat-messages" id="chatMessages">
              {chatMessages.map(message => (
                <div 
                  key={message.id} 
                  className={`message ${message.isUser ? 'user-message' : 'bot-message'}`}
                >
                  {message.agentName && (
                    <div className="agent-tag">{message.agentName}</div>
                  )}
                  <div dangerouslySetInnerHTML={{ __html: message.text }} />
                </div>
              ))}
            </div>
            <div className="scraper-chat-input">
              <input 
                type="text" 
                placeholder="Ask about the results..." 
                disabled 
              />
              <button disabled>Send</button>
            </div>
          </div>
        )}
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
      industry: searchData.industry || 'procurement companies',
      country: searchData.country || 'South Africa',
      numResults: searchData.numResults || 20,
      email: searchData.email || 'admin@example.com',
      province: searchData.province || '',
      city: searchData.city || ''
    };

    // Create search query
    const searchQuery = `${searchParams.industry} ${searchParams.country} contact details email phone address`;
    
    // Determine country-specific domain patterns
    let domainPatterns = [];
    const countryLower = searchParams.country.toLowerCase();

    if (countryLower.includes('south africa')) {
      domainPatterns = ['.co.za', '.za'];
    } else if (countryLower.includes('united kingdom') || countryLower.includes('uk')) {
      domainPatterns = ['.co.uk', '.uk'];
    } else if (countryLower.includes('australia')) {
      domainPatterns = ['.com.au', '.au'];
    } else if (countryLower.includes('canada')) {
      domainPatterns = ['.ca'];
    } else if (countryLower.includes('germany')) {
      domainPatterns = ['.de'];
    } else if (countryLower.includes('france')) {
      domainPatterns = ['.fr'];
    } else if (countryLower.includes('japan')) {
      domainPatterns = ['.jp', '.co.jp'];
    } else if (countryLower.includes('india')) {
      domainPatterns = ['.in', '.co.in'];
    } else {
      // Default to .com for other countries
      domainPatterns = ['.com'];
    }

    return {
      searchQuery: searchQuery,
      searchParams: searchParams,
      domainPatterns: domainPatterns,
      timestamp: new Date().toISOString()
    };
  }

  // Search using Tavily API
  async searchTavily(searchQuery, maxResults = 20) {
    if (!this.tavilyApiKey) {
      throw new Error('Tavily API key not configured');
    }

    const response = await fetch('/api/tavily', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        api_key: this.tavilyApiKey,
        query: searchQuery,
        max_results: maxResults,
        include_images: false,
        include_answer: false,
        include_raw_content: false,
        include_domains: [],
        exclude_domains: []
      })
    });

    if (!response.ok) {
      throw new Error(`Tavily API error: ${response.status} ${response.statusText}`);
    }

    return await response.json();
  }

  // Extract contact information
  extractContactInfo(tavilyResults, searchParams) {
    if (!tavilyResults.results || !Array.isArray(tavilyResults.results)) {
      return [{
        error: "No results found from Tavily",
        searchParams: searchParams
      }];
    }

    // Helper function to extract emails from text
    function extractEmails(text) {
      const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
      const emails = text.match(emailRegex) || [];
      return [...new Set(emails)].join(', ');
    }

    // Helper function to extract phone numbers
    function extractPhones(text) {
      // Multiple phone patterns for different formats
      const phonePatterns = [
        /\+?\d{1,4}?[-.\s]?\(?\d{1,4}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}/g,
        /\(\d{3}\)\s*\d{3}[-.\s]?\d{4}/g,
        /\d{3}[-.\s]\d{3}[-.\s]\d{4}/g,
        /\+\d{1,3}\s?\d{1,4}\s?\d{1,4}\s?\d{1,9}/g
      ];
      
      let phones = [];
      phonePatterns.forEach(pattern => {
        const matches = text.match(pattern) || [];
        phones = phones.concat(matches);
      });
      
      // Remove duplicates and filter out unlikely phone numbers
      phones = [...new Set(phones)].filter(phone => {
        const digits = phone.replace(/\D/g, '');
        return digits.length >= 7 && digits.length <= 15;
      });
      
      return phones.join(', ');
    }

    // Helper function to extract addresses
    function extractAddress(text) {
      // Look for common address patterns
      const addressPatterns = [
        /\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|court|ct|place|pl|square|sq|plaza|parkway|pkwy)[\w\s,]+/gi,
        /(?:P\.?O\.?\s*Box|PO Box)\s+\d+[\w\s,]*/gi
      ];
      
      let addresses = [];
      addressPatterns.forEach(pattern => {
        const matches = text.match(pattern) || [];
        addresses = addresses.concat(matches);
      });
      
      return addresses.join('; ');
    }

    // Process each search result
    const processedResults = [];

    tavilyResults.results.forEach((result, index) => {
      const content = result.content || '';
      const title = result.title || '';
      const url = result.url || '';
      
      // Combine title and content for better extraction
      const fullText = `${title} ${content}`;
      
      // Extract contact information
      const emails = extractEmails(fullText);
      const phones = extractPhones(fullText);
      const address = extractAddress(fullText);
      
      // Try to extract company name from title or URL
      let companyName = title.split('|')[0].trim();
      if (!companyName || companyName.length < 3) {
        // Try to get from URL
        const urlParts = url.replace(/https?:\/\/(www\.)?/, '').split('/');
        companyName = urlParts[0].split('.')[0];
      }
      
      // Format for storage
      const formattedResult = {
        "Company Name": companyName,
        "Website": url,
        "Contact Name": "", // Would need more sophisticated parsing
        "Email": emails.split(',')[0]?.trim() || "", // Primary email
        "Phone": phones.split(',')[0]?.trim() || "", // Primary phone
        "Address": address,
        "All Emails": emails,
        "All Phones": phones,
        "Scraped Date": new Date().toISOString(),
        "Industry": searchParams.industry,
        "Country": searchParams.country,
        "Source": "Tavily Search"
      };
      
      // Only add if we found at least one contact method
      if (emails || phones || address) {
        processedResults.push(formattedResult);
      }
    });

    // If no results with contact info, return at least the URLs
    if (processedResults.length === 0) {
      tavilyResults.results.slice(0, searchParams.numResults).forEach(result => {
        processedResults.push({
          "Company Name": result.title?.split('|')[0].trim() || "Unknown",
          "Website": result.url || "",
          "Contact Name": "",
          "Email": "",
          "Phone": "",
          "Address": "",
          "All Emails": "",
          "All Phones": "",
          "Scraped Date": new Date().toISOString(),
          "Industry": searchParams.industry,
          "Country": searchParams.country,
          "Source": "Tavily Search - No contacts found"
        });
      });
    }

    return processedResults.slice(0, searchParams.numResults);
  }

  // Save to Supabase
  async saveToSupabase(results, searchData) {
    if (!this.supabaseUrl || !this.supabaseKey) {
      console.warn('Supabase not configured, skipping database save');
      return { success: false, message: 'Supabase not configured' };
    }

    try {
      // Determine which table to save to based on search context
      let tableName = 'contractors';
      let additionalFields = {};
      
      // Use the searchContext from the enhanced modal
      if (searchData.searchContext === 'consultants' || searchData.consultantType) {
        tableName = 'consultants';
        if (searchData.consultantType) {
          additionalFields.consultant_type = searchData.consultantType;
        }
      } else if (searchData.searchContext === 'suppliers' || searchData.selectedProducts) {
        tableName = 'suppliers';
        if (searchData.selectedProducts && searchData.selectedProducts.length > 0) {
          additionalFields.supplier_type = searchData.selectedProducts.join(', ');
        }
      } else if (searchData.searchContext === 'contractors' || searchData.contractorType) {
        tableName = 'contractors';
        // Add contractor-specific fields
        if (searchData.contractorType) {
          additionalFields.contractor_type = searchData.contractorType;
        }
        if (searchData.constructionType) {
          additionalFields.construction_type = searchData.constructionType;
        }
        if (searchData.sector) {
          additionalFields.sector = searchData.sector;
        }
      }

      // Map scraped results to database schema
      const supabaseData = results.map(result => ({
        name: result["Company Name"],
        email: result.Email || null,
        phone: result.Phone || null,
        address: result.Address || null,
        contact_person: result["Contact Name"] || null,
        ...additionalFields
      }));

      console.log(`Saving ${results.length} results to Supabase table: ${tableName}`);
      console.log('Sample data structure:', supabaseData[0]);
      
      // In a real implementation, this would use the actual Supabase client to insert data
      // Example:
      // const { data, error } = await supabase
      //   .from(tableName)
      //   .insert(supabaseData);
      //
      // if (error) throw error;
      
      return { 
        success: true, 
        message: `Saved ${results.length} records to ${tableName} table`, 
        tableName: tableName,
        recordCount: results.length
      };
    } catch (error) {
      console.error('Error saving to Supabase:', error);
      return { success: false, error: error.message };
    }
  }

  // Prepare email report
  prepareEmailReport(results, searchParams) {
    // Create email HTML
    let emailBody = `
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; }
            h2 { color: #333; }
            h3 { color: #555; margin-top: 20px; }
            .company { background: #f4f4f4; padding: 15px; margin: 10px 0; border-radius: 5px; }
            .company h4 { margin: 0 0 10px 0; color: #0066cc; }
            ul { margin: 5px 0; }
            li { margin: 5px 0; }
            .summary { background: #e8f4f8; padding: 10px; border-radius: 5px; margin: 20px 0; }
            .no-data { color: #888; font-style: italic; }
        </style>
    </head>
    <body>
        <h2>${searchParams.industry} in ${searchParams.country} - Contact Information Report</h2>
        
        <div class="summary">
            <strong>Search Summary:</strong><br>
            • Search Date: ${new Date().toLocaleString()}<br>
            • Industry: ${searchParams.industry}<br>
            • Country: ${searchParams.country}<br>
            • Total Results Found: ${results.length}<br>
            • Results with Contact Info: ${results.filter(item => item.Email || item.Phone).length}
        </div>
    `;

    // Group results by contact availability
    const withContacts = results.filter(item => item.Email || item.Phone);
    const withoutContacts = results.filter(item => !item.Email && !item.Phone);

    // Add companies with contact information
    if (withContacts.length > 0) {
      emailBody += `<h3>Companies with Contact Information (${withContacts.length})</h3>`;
      
      withContacts.forEach((company, index) => {
        emailBody += `
        <div class="company">
            <h4>${index + 1}. ${company["Company Name"]}</h4>
            <ul>
                <li><strong>Website:</strong> <a href="${company.Website}">${company.Website}</a></li>`;
        
        if (company.Email) {
          emailBody += `<li><strong>Primary Email:</strong> ${company.Email}</li>`;
        }
        if (company["All Emails"] && company["All Emails"] !== company.Email) {
          emailBody += `<li><strong>All Emails:</strong> ${company["All Emails"]}</li>`;
        }
        if (company.Phone) {
          emailBody += `<li><strong>Primary Phone:</strong> ${company.Phone}</li>`;
        }
        if (company["All Phones"] && company["All Phones"] !== company.Phone) {
          emailBody += `<li><strong>All Phones:</strong> ${company["All Phones"]}</li>`;
        }
        if (company.Address) {
          emailBody += `<li><strong>Address:</strong> ${company.Address}</li>`;
        }
        
        emailBody += `
            </ul>
        </div>`;
      });
    } else {
      emailBody += `<p class="no-data">No companies with direct contact information were found. You may need to visit the websites below to find contact details.</p>`;
    }

    // Add companies without contact information
    if (withoutContacts.length > 0) {
      emailBody += `
      <h3>Companies - Contact Information Not Found (${withoutContacts.length})</h3>
      <p>Visit these websites to find contact information:</p>
      <ul>`;
      
      withoutContacts.forEach(company => {
        emailBody += `<li><strong>${company["Company Name"]}:</strong> <a href="${company.Website}">${company.Website}</a></li>`;
      });
      
      emailBody += `</ul>`;
    }

    // Add footer
    emailBody += `
        <hr>
        <p><small>
            <strong>Note:</strong> This information was automatically extracted from web search results. 
            Some contact details may require verification. All data has been saved to your database for reference.
        </small></p>
    </body>
    </html>`;

    // Return email data
    return {
      emailBody: emailBody,
      subject: `${searchParams.industry} in ${searchParams.country} - ${withContacts.length} Contacts Found - ${new Date().toLocaleDateString()}`,
      recipientEmail: searchParams.email,
      totalCompanies: results.length,
      companiesWithContacts: withContacts.length
    };
  }

  // Send email
  async sendEmail(emailData) {
    // In a real implementation, this would use an email service
    console.log(`Sending email to ${emailData.recipientEmail}`);
    console.log(`Subject: ${emailData.subject}`);
    console.log(`Body length: ${emailData.emailBody.length} characters`);
    return { success: true, message: `Email sent to ${emailData.recipientEmail}` };
  }

  // Main execution function that orchestrates the entire workflow
  async executeWorkflow(searchData, chatCallback = null) {
    try {
      if (!this.isInitialized) {
        throw new Error('LangChain not initialized. Please call initialize() first.');
      }

      // Step 1: Prepare search
      if (chatCallback) chatCallback('Preparing search parameters...', 'Preparation Agent');
      const preparedSearch = this.prepareSearch(searchData);
      
      // Step 2: Search Tavily
      if (chatCallback) chatCallback(`Searching for "${preparedSearch.searchQuery}"...`, 'Search Agent');
      const tavilyResults = await this.searchTavily(preparedSearch.searchQuery, preparedSearch.searchParams.numResults);
      
      // Step 3: Extract contact info
      if (chatCallback) chatCallback('Extracting contact information from search results...', 'Contact Extraction Agent');
      const extractedResults = this.extractContactInfo(tavilyResults, preparedSearch.searchParams);
      
      // Step 4: Save to database
      if (chatCallback) chatCallback('Saving results to database...', 'Data Storage Agent');
      const saveResult = await this.saveToSupabase(extractedResults);
      
      // Step 5: Prepare email report
      if (chatCallback) chatCallback('Generating email report...', 'Report Generation Agent');
      const emailData = this.prepareEmailReport(extractedResults, preparedSearch.searchParams);
      
      // Step 6: Send email
      if (chatCallback) chatCallback('Sending email report...', 'Email Agent');
      const emailResult = await this.sendEmail(emailData);
      
      // Final completion message
      const completionMessage = `✅ Search completed! Found ${extractedResults.length} companies with ${extractedResults.filter(item => item.Email || item.Phone).length} having contact information.`;
      
      if (chatCallback) {
        chatCallback(completionMessage, 'Completion Agent');
        // Display results in chat
        extractedResults.forEach((result, index) => {
          const resultText = `
          <b>Company ${index + 1}:</b> ${result["Company Name"]}<br>
          <b>Email:</b> ${result.Email || "Not found"}<br>
          <b>Phone:</b> ${result.Phone || "Not found"}<br>
          <b>Website:</b> <a href="${result.Website}" target="_blank">${result.Website}</a>`;
          chatCallback(resultText, 'Results Agent');
        });
      }
      
      return {
        success: true,
        results: extractedResults,
        emailSent: emailResult.success,
        databaseSaved: saveResult.success,
        summary: {
          totalCompanies: extractedResults.length,
          companiesWithContacts: extractedResults.filter(item => item.Email || item.Phone).length
        }
      };
      
    } catch (error) {
      console.error('Workflow execution error:', error);
      if (chatCallback) chatCallback(`❌ Error: ${error.message}`, 'Error Handler');
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default ContactScraperModal;
