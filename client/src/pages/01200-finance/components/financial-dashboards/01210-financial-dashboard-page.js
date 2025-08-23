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
    monthlySpending: 0,
    pendingPayments: 0,
    recentInvoices: []
  });
  
  // Enhanced transactions data
  const [transactions, setTransactions] = useState([]);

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
        totalInvoices: 156,
        processedInvoices: 142,
        pendingInvoices: 14,
        totalAmount: 2450000,
        monthlySpending: 485000,
        pendingPayments: 125000,
        recentInvoices: [
          { id: 1, number: 'INV-202508210629', amount: 615969.90, status: 'Processed', date: '2025-08-21' },
          { id: 2, number: 'INV-202508200528', amount: 425000.00, status: 'Processed', date: '2025-08-20' },
          { id: 3, number: 'INV-202508190427', amount: 209030.10, status: 'Pending', date: '2025-08-19' }
        ]
      });
      
      // Load transactions data
      loadTransactionsData();
    } catch (error) {
      console.error("Error loading financial data:", error);
    }
  };
  
  const loadTransactionsData = async () => {
    try {
      // TODO: Replace with actual Supabase data loading
      const sampleTransactions = [
        {
          id: 1,
          date: '2025-08-21',
          invoiceNo: 'INV-202508210629',
          description: 'Electrical supplies and installation services',
          projectAllocation: 'Project Alpha - Phase 1',
          supplierDetails: {
            name: 'ElectroTech Solutions',
            contact: 'john.doe@electrotech.co.za',
            phone: '+27 11 123 4567'
          },
          rate: 850.00,
          quantity: 120,
          totalAmount: 102000.00,
          status: 'Processed'
        },
        {
          id: 2,
          date: '2025-08-20',
          invoiceNo: 'INV-202508200528',
          description: 'Construction materials - concrete and steel',
          projectAllocation: 'Project Beta - Foundation',
          supplierDetails: {
            name: 'BuildMaster Supplies',
            contact: 'supplies@buildmaster.co.za',
            phone: '+27 21 987 6543'
          },
          rate: 2500.00,
          quantity: 45,
          totalAmount: 112500.00,
          status: 'Processed'
        },
        {
          id: 3,
          date: '2025-08-19',
          invoiceNo: 'INV-202508190427',
          description: 'Engineering consultation services',
          projectAllocation: 'Project Gamma - Design',
          supplierDetails: {
            name: 'Expert Engineers Ltd',
            contact: 'info@experteng.co.za',
            phone: '+27 11 555 0123'
          },
          rate: 1200.00,
          quantity: 80,
          totalAmount: 96000.00,
          status: 'Pending'
        },
        {
          id: 4,
          date: '2025-08-18',
          invoiceNo: 'INV-202508180326',
          description: 'Safety equipment and training materials',
          projectAllocation: 'Project Alpha - Safety',
          supplierDetails: {
            name: 'SafeWork Solutions',
            contact: 'safety@safework.co.za',
            phone: '+27 31 444 7890'
          },
          rate: 450.00,
          quantity: 200,
          totalAmount: 90000.00,
          status: 'Processed'
        },
        {
          id: 5,
          date: '2025-08-17',
          invoiceNo: 'INV-202508170225',
          description: 'IT infrastructure and networking equipment',
          projectAllocation: 'Project Beta - IT Setup',
          supplierDetails: {
            name: 'TechConnect Systems',
            contact: 'orders@techconnect.co.za',
            phone: '+27 11 333 2468'
          },
          rate: 3200.00,
          quantity: 25,
          totalAmount: 80000.00,
          status: 'Processed'
        }
      ];
      
      setTransactions(sampleTransactions);
    } catch (error) {
      console.error("Error loading transactions data:", error);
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

          {/* Enhanced Transactions Table */}
          <div className="transactions-container">
            <h3>Financial Transactions</h3>
            <div className="table-responsive">
              <table className="transactions-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Invoice No</th>
                    <th>Description</th>
                    <th>Project Allocation</th>
                    <th>Supplier Details</th>
                    <th>Rate (ZAR)</th>
                    <th>Quantity</th>
                    <th>Total Amount (ZAR)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td>{transaction.date}</td>
                      <td>{transaction.invoiceNo}</td>
                      <td className="description-cell">
                        <div className="description-text" title={transaction.description}>
                          {transaction.description}
                        </div>
                      </td>
                      <td className="project-cell">
                        <div className="project-text" title={transaction.projectAllocation}>
                          {transaction.projectAllocation}
                        </div>
                      </td>
                      <td className="supplier-cell">
                        <div className="supplier-details">
                          <div className="supplier-name">{transaction.supplierDetails.name}</div>
                          <div className="supplier-contact">{transaction.supplierDetails.contact}</div>
                          <div className="supplier-phone">{transaction.supplierDetails.phone}</div>
                        </div>
                      </td>
                      <td className="rate-cell">R{transaction.rate.toLocaleString()}</td>
                      <td className="quantity-cell">{transaction.quantity}</td>
                      <td className="amount-cell">R{transaction.totalAmount.toLocaleString()}</td>
                      <td>
                        <span className={`status-badge ${transaction.status.toLowerCase()}`}>
                          {transaction.status}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <div className="action-buttons">
                          <button 
                            className="action-button view"
                            onClick={() => handleModalClick(`view-transaction-${transaction.id}`)}
                            title="View transaction details"
                          >
                            View
                          </button>
                          <button 
                            className="action-button edit"
                            onClick={() => handleModalClick(`edit-transaction-${transaction.id}`)}
                            title="Edit transaction"
                          >
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Table Summary */}
            <div className="transactions-summary">
              <div className="summary-row">
                <span className="summary-label">Total Transactions:</span>
                <span className="summary-value">{transactions.length}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Total Value:</span>
                <span className="summary-value">
                  R{transactions.reduce((sum, t) => sum + t.totalAmount, 0).toLocaleString()}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Processed:</span>
                <span className="summary-value">
                  {transactions.filter(t => t.status === 'Processed').length}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Pending:</span>
                <span className="summary-value">
                  {transactions.filter(t => t.status === 'Pending').length}
                </span>
              </div>
            </div>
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
