import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import "../../../../common/css/pages/01200-finance/01200-pages-style.css";
import InvoiceUploadModal from "../invoice-modals/01210-invoice-upload-modal.js";

const FinancialDashboardPage = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [financialData, setFinancialData] = useState({
    totalInvoices: 0,
    processedInvoices: 0,
    pendingInvoices: 0,
    totalAmount: 0,
    recentInvoices: []
  });

  // Effect to set page title and reset state on mount
  useEffect(() => {
    console.log("[FinancialDashboardPage] Component mounting - setting title and resetting state");
    document.title = "Financial Dashboard";
    
    // Reset state when component mounts (ensures clean state on navigation)
    setCurrentState(null);
    setIsButtonContainerVisible(false);
    
    // Cleanup function to reset title when component unmounts
    return () => {
      console.log("[FinancialDashboardPage] Component unmounting");
    };
  }, []);

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      console.log("[FinancialDashboard DEBUG] useEffect init started.");
      try {
        console.log(
          "[FinancialDashboard DEBUG] BEFORE settingsManager.initialize()"
        );
        await settingsManager.initialize();
        console.log(
          "[FinancialDashboard DEBUG] AFTER settingsManager.initialize()"
        );
        console.log(
          "[FinancialDashboard DEBUG] BEFORE setIsSettingsInitialized(true)"
        );
        setIsSettingsInitialized(true);
        console.log(
          "[FinancialDashboard DEBUG] AFTER setIsSettingsInitialized(true)"
        );
        
        // Load financial data
        loadFinancialData();
      } catch (error) {
        console.error(
          "[FinancialDashboard DEBUG] Error during settings initialization:",
          error
        );
        console.error("[FinancialDashboard DEBUG] Error Name:", error?.name);
        console.error(
          "[FinancialDashboard DEBUG] Error Message:",
          error?.message
        );
        console.error("[FinancialDashboard DEBUG] Error Stack:", error?.stack);
      }
    };
    console.log("[FinancialDashboard DEBUG] Calling init() function...");
    init();
    console.log("[FinancialDashboard DEBUG] Called init() function.");

    // Cleanup function
    return () => {
      // Cleanup logic if needed
    };
  }, []);

  // Effect for button visibility animation
  useEffect(() => {
    setIsButtonContainerVisible(false);
    const timer = setTimeout(() => {
      setIsButtonContainerVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, [currentState]);

  const loadFinancialData = async () => {
    try {
      // TODO: Implement actual data loading from Supabase
      // This is placeholder data for demonstration
      setFinancialData({
        totalInvoices: 24,
        processedInvoices: 21,
        pendingInvoices: 3,
        totalAmount: 1250000,
        recentInvoices: [
          { id: 1, number: 'INV-202508210629', amount: 615969.90, status: 'Processed', date: '2025-08-21' },
          { id: 2, number: 'INV-202508200528', amount: 425000.00, status: 'Processed', date: '2025-08-20' },
          { id: 3, number: 'INV-202508190427', amount: 209030.10, status: 'Pending', date: '2025-08-19' }
        ]
      });
    } catch (error) {
      console.error("Error loading financial data:", error);
    }
  };

  const handleStateChange = (newState) => {
    setCurrentState(newState);
  };

  // Modal click handler
  const handleModalClick = (modalTarget) => {
    console.log("Opening financial modal:", modalTarget);
    
    // Handle specific modals
    if (modalTarget === "A-1200-01-03-modal-upsert-invoice") {
      setIsInvoiceModalOpen(true);
    }
    // Add other modal handling logic here
  };

  const handleInvoiceProcessComplete = (results) => {
    console.log("Invoice processing completed:", results);
    // Handle successful invoice processing
    // Could update financial data, show notifications, etc.
  };

  // Logout handler using the global function (assuming it's available)
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="finance-page">
      <div className="content-wrapper">
        <div className="main-content">
          {/* Navigation Container */}
          <div className="A-1200-navigation-container">
            <div className="A-1200-nav-row">
              {/* State buttons as requested */}
              <button
                type="button"
                className={`state-button ${currentState === "agents" ? "active" : ""}`}
                onClick={() => handleStateChange("agents")}
              >
                Agents
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "upsert" ? "active" : ""}`}
                onClick={() => handleStateChange("upsert")}
              >
                Upsert
              </button>
              <button
                type="button"
                className={`state-button ${currentState === "workspace" ? "active" : ""}`}
                onClick={() => handleStateChange("workspace")}
              >
                Workspace
              </button>
            </div>
            <button className="nav-button primary">Financial Dashboard</button>
          </div>

          {/* Financial Summary Cards */}
          <div className="financial-summary-container">
            <div className="summary-card">
              <h3>Total Invoices</h3>
              <p className="summary-value">{financialData.totalInvoices}</p>
              <span className="summary-label">All time</span>
            </div>
            <div className="summary-card">
              <h3>Processed</h3>
              <p className="summary-value">{financialData.processedInvoices}</p>
              <span className="summary-label">This month</span>
            </div>
            <div className="summary-card">
              <h3>Pending</h3>
              <p className="summary-value">{financialData.pendingInvoices}</p>
              <span className="summary-label">Requires attention</span>
            </div>
            <div className="summary-card">
              <h3>Total Amount</h3>
              <p className="summary-value">R{financialData.totalAmount.toLocaleString()}</p>
              <span className="summary-label">Processed value</span>
            </div>
          </div>

          {/* Button container */}
          <div
            className={isButtonContainerVisible ? "A-1200-button-container visible" : "A-1200-button-container"}
          >
            {currentState === "upsert" && (
              <>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-01-01-modal-upsert-url")
                  }
                  data-modal-target="A-1200-01-01-modal-upsert-url"
                >
                  Upsert URL
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-01-02-modal-upsert-pdf")
                  }
                  data-modal-target="A-1200-01-02-modal-upsert-pdf"
                >
                  Upsert PDF
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-01-03-modal-upsert-invoice")
                  }
                  data-modal-target="A-1200-01-03-modal-upsert-invoice"
                >
                  Process Invoice
                </button>
              </>
            )}
            {currentState === "agents" && (
              <>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-01-modal-minutes-compile")
                  }
                  data-modal-target="A-1200-03-01-modal-minutes-compile"
                >
                  Compile Minutes
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-02-modal-method-statmt")
                  }
                  data-modal-target="A-1200-03-02-modal-method-statmt"
                >
                  Method Statement
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-03-modal-risk-assess")
                  }
                  data-modal-target="A-1200-03-03-modal-risk-assess"
                >
                  Risk Assessment
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() =>
                    handleModalClick("A-1200-03-04-modal-invoice-agent")
                  }
                  data-modal-target="A-1200-03-04-modal-invoice-agent"
                >
                  Invoice Processing Agent
                </button>
              </>
            )}
            {currentState === "workspace" && (
              <>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() => handleModalClick("developmentModal")}
                  data-modal-target="developmentModal"
                >
                  Open Development Modal
                </button>
                <button
                  type="button"
                  className="A-1200-modal-trigger-button"
                  onClick={() => handleModalClick("analyticsModal")}
                  data-modal-target="analyticsModal"
                >
                  Financial Analytics
                </button>
              </>
            )}
          </div>

          {/* Recent Invoices Table */}
          <div className="recent-invoices-container">
            <h3>Recent Invoices</h3>
            <table className="invoices-table">
              <thead>
                <tr>
                  <th>Invoice Number</th>
                  <th>Date</th>
                  <th>Amount (ZAR)</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {financialData.recentInvoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.number}</td>
                    <td>{invoice.date}</td>
                    <td>R{invoice.amount.toLocaleString()}</td>
                    <td>
                      <span className={`status-badge ${invoice.status.toLowerCase()}`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="action-button view"
                        onClick={() => handleModalClick(`view-invoice-${invoice.id}`)}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
      
      {/* Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="A-1200-logout-button"
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>

      {/* Invoice Upload Modal */}
      <InvoiceUploadModal 
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        onProcessComplete={handleInvoiceProcessComplete}
      />
    </div>
  );
};

// Export the component as default
export default FinancialDashboardPage;
