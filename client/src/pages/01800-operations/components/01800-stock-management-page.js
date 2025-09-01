/**
 * 01800 Stock Management Page Component
 * Following ConstructAI Simple Page Implementation patterns
 * Template A: Simple Page WITHOUT Background Image
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Form,
  Alert,
  Badge,
  Spinner
} from "react-bootstrap";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Page-specific imports
import StockManagementAgent from "./agents/01800-stock-management-agent.js";
import StockTable from "./ui/01800-stock-table.js";
import StockManagementModal from "./modals/01800-stock-management-modal.js";
import StockChatbot from "./chatbots/01800-stock-chatbot.js";
import "./css/01800-stock-management.css";

const StockManagementPage = () => {
  // MANDATORY: Settings manager state
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  
  // Page-specific state
  const [activeTab, setActiveTab] = useState("inventory");
  const [stockData, setStockData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItems, setSelectedItems] = useState([]);
  
  // Modal state
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // Stock agent
  const [stockAgent, setStockAgent] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    totalValue: 0,
    totalItems: 0,
    lowStockCount: 0,
    criticalStockCount: 0
  });

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[01800-StockManagement] Component mounting - setting title and initializing settings");
    document.title = "Stock Management - Operations";
    
    // Set page name for Accordion system
    window.pageName = "01800-stock-management";

    const initSettings = async () => {
      try {
        console.log("[01800-StockManagement] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[01800-StockManagement] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[01800-StockManagement] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[01800-StockManagement] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[01800-StockManagement] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[01800-StockManagement] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };

    initSettings();

    // Cleanup function
    return () => {
      console.log("[01800-StockManagement] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Initialize stock agent and load sample data
  useEffect(() => {
    const initializeStockManagement = async () => {
      try {
        setLoading(true);
        
        // Initialize Stock Management Agent
        const agent = new StockManagementAgent();
        await agent.initialize();
        setStockAgent(agent);
        
        // Load sample stock data
        const sampleData = generateSampleStockData();
        setStockData(sampleData);
        
        // Calculate dashboard stats
        updateDashboardStats(sampleData);
        
        setLoading(false);
      } catch (error) {
        console.error('[01800-StockManagement] Error initializing:', error);
        setError('Failed to load stock management system. Please try again.');
        setLoading(false);
      }
    };

    if (isSettingsInitialized) {
      initializeStockManagement();
    }
  }, [isSettingsInitialized]);

  // Generate sample stock data
  const generateSampleStockData = useCallback(() => {
    return [
      {id: 1, name: "Engine Oil 10W-40", category: "Lubricants", quantity: 150, price: 25.00, location: "Warehouse A", supplier: "OilSupplies Ltd", lastRestocked: "2025-08-10"},
      {id: 2, name: "Hydraulic Oil", category: "Lubricants", quantity: 100, price: 30.00, location: "Warehouse A", supplier: "OilSupplies Ltd", lastRestocked: "2025-07-15"},
      {id: 3, name: "Brake Fluid", category: "Lubricants", quantity: 200, price: 12.00, location: "Warehouse B", supplier: "BrakeCo", lastRestocked: "2025-08-05"},
      {id: 4, name: "Truck Tyre 18\"", category: "Tyres", quantity: 45, price: 120.00, location: "Yard 3", supplier: "TyreMart", lastRestocked: "2025-08-12"},
      {id: 5, name: "Excavator Tyre", category: "Tyres", quantity: 18, price: 500.00, location: "Yard 2", supplier: "TyreMart", lastRestocked: "2025-07-20"},
      {id: 6, name: "Scaffold Frame", category: "Scaffolding", quantity: 300, price: 45.00, location: "Site Storage 1", supplier: "BuildEquip", lastRestocked: "2025-08-01"},
      {id: 7, name: "Scaffold Plank", category: "Scaffolding", quantity: 250, price: 15.00, location: "Site Storage 1", supplier: "BuildEquip", lastRestocked: "2025-07-28"},
      {id: 8, name: "Formwork Panel 4x8", category: "Formwork", quantity: 180, price: 35.00, location: "Warehouse C", supplier: "FormMasters", lastRestocked: "2025-08-03"},
      {id: 9, name: "Safety Helmet", category: "Safety Equipment", quantity: 75, price: 25.00, location: "Warehouse B", supplier: "SafetyFirst", lastRestocked: "2025-08-15"},
      {id: 10, name: "Steel Rebar 12mm", category: "Materials", quantity: 500, price: 8.50, location: "Yard 1", supplier: "SteelCorp", lastRestocked: "2025-08-20"},
      {id: 11, name: "Concrete Mixer", category: "Equipment", quantity: 12, price: 2500.00, location: "Equipment Yard", supplier: "MachineCo", lastRestocked: "2025-07-10"},
      {id: 12, name: "Drill Bits Set", category: "Tools", quantity: 35, price: 45.00, location: "Tool Shed", supplier: "ToolMart", lastRestocked: "2025-08-18"}
    ];
  }, []);

  // Update dashboard statistics
  const updateDashboardStats = useCallback((data) => {
    const totalValue = data.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const totalItems = data.length;
    const lowStockCount = data.filter(item => item.quantity < 50 && item.quantity >= 20).length;
    const criticalStockCount = data.filter(item => item.quantity < 20).length;
    
    setDashboardStats({
      totalValue,
      totalItems,
      lowStockCount,
      criticalStockCount
    });
  }, []);

  // Handle item selection changes
  const handleSelectionChange = useCallback((newSelection) => {
    setSelectedItems(newSelection);
  }, []);

  // Handle adding new item
  const handleAddItem = useCallback(() => {
    setEditingItem(null);
    setShowStockModal(true);
  }, []);

  // Handle editing existing item
  const handleEditItem = useCallback((itemId) => {
    const item = stockData.find(i => i.id === itemId);
    if (item) {
      setEditingItem(item);
      setShowStockModal(true);
    }
  }, [stockData]);

  // Handle deleting item
  const handleDeleteItem = useCallback((itemId) => {
    const item = stockData.find(i => i.id === itemId);
    if (item && window.confirm(`Are you sure you want to delete "${item.name}"?`)) {
      const newData = stockData.filter(i => i.id !== itemId);
      setStockData(newData);
      updateDashboardStats(newData);
      setSelectedItems(prev => prev.filter(id => id !== itemId));
    }
  }, [stockData, updateDashboardStats]);

  // Handle saving item (add/edit)
  const handleSaveItem = useCallback(async (itemData) => {
    try {
      let newData;
      if (editingItem) {
        // Update existing item
        newData = stockData.map(item => 
          item.id === editingItem.id ? { ...itemData, id: editingItem.id } : item
        );
      } else {
        // Add new item
        const newId = Math.max(...stockData.map(i => i.id), 0) + 1;
        newData = [...stockData, { ...itemData, id: newId }];
      }
      
      setStockData(newData);
      updateDashboardStats(newData);
      setShowStockModal(false);
      setEditingItem(null);
      
      // Use stock agent to track this action
      if (stockAgent) {
        await stockAgent.trackStockMovements({
          action: editingItem ? 'update' : 'add',
          item: itemData,
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('[01800-StockManagement] Error saving item:', error);
      throw error; // Re-throw to let modal handle the error
    }
  }, [stockData, editingItem, stockAgent, updateDashboardStats]);

  // Handle bulk actions
  const handleBulkDelete = useCallback(() => {
    if (selectedItems.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedItems.length} selected item(s)?`)) {
      const newData = stockData.filter(item => !selectedItems.includes(item.id));
      setStockData(newData);
      updateDashboardStats(newData);
      setSelectedItems([]);
    }
  }, [selectedItems, stockData, updateDashboardStats]);

  // Generate report using stock agent
  const handleGenerateReport = useCallback(async (reportType = 'stock_levels') => {
    if (!stockAgent) return;
    
    try {
      const report = await stockAgent.generateReport(reportType, stockData);
      console.log(`[01800-StockManagement] Generated ${reportType} report:`, report);
      
      // In a real implementation, this would download or display the report
      alert(`${reportType} report generated successfully! Check console for details.`);
    } catch (error) {
      console.error('[01800-StockManagement] Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    }
  }, [stockAgent, stockData]);

  if (loading) {
    return (
      <div className="stock-management-page">
        <div className="text-center py-5">
          <Spinner animation="border" role="status" style={{ color: '#FFA500' }} />
          <div className="mt-3">Loading Stock Management System...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="stock-management-page">
        <Alert variant="danger" className="m-4">
          <Alert.Heading>Error Loading Stock Management</Alert.Heading>
          <p>{error}</p>
          <Button 
            variant="outline-danger" 
            onClick={() => window.location.reload()}
          >
            Reload Page
          </Button>
        </Alert>
      </div>
    );
  }

  return (
    <div className="stock-management-page">
      <div className="stock-management-container">
        {/* Page Header - Matching Scope of Work structure */}
        <div className="stock-management-page-header">
          <h2>Stock Management System</h2>
          <p>Manage construction materials and equipment inventory</p>
        </div>

        {/* Dashboard Stats - Matching Scope of Work design */}
        <div className="stock-dashboard">
          <div className="stock-card">
            <div className="stock-card-header">
              <h5>Total Value</h5>
            </div>
            <div className="stock-card-body">
              <div className="stock-card-value">${dashboardStats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div className="stock-card-label">{dashboardStats.totalItems} items in inventory</div>
            </div>
          </div>

          <div className="stock-card">
            <div className="stock-card-header">
              <h5>Total Items</h5>
            </div>
            <div className="stock-card-body">
              <div className="stock-card-value">{dashboardStats.totalItems}</div>
              <div className="stock-card-label">Active inventory</div>
            </div>
          </div>

          <div className="stock-card">
            <div className="stock-card-header">
              <h5>Low Stock Alerts</h5>
            </div>
            <div className="stock-card-body">
              <div className="stock-card-value">{dashboardStats.lowStockCount}</div>
              <div className="stock-card-label">Items below 50 units</div>
            </div>
          </div>

          <div className="stock-card">
            <div className="stock-card-header">
              <h5>Critical Stock</h5>
            </div>
            <div className="stock-card-body">
              <div className="stock-card-value">{dashboardStats.criticalStockCount}</div>
              <div className="stock-card-label">Items below 20 units</div>
            </div>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs
          activeKey={activeTab}
          onSelect={setActiveTab}
          className="mb-3"
          style={{ borderBottomColor: '#FFA500' }}
        >
          <Tab eventKey="inventory" title="Current Inventory">
            {/* Controls */}
            <div className="stock-controls">
              <div className="controls-row">
                <div className="search-section">
                  <Form.Control
                    type="text"
                    placeholder="Search items by name, category, or supplier..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ color: '#000000' }}
                  />
                </div>
                
                <div className="action-buttons">
                  <Button
                    className="stock-btn stock-btn-primary"
                    onClick={handleAddItem}
                  >
                    Add Item
                  </Button>
                  <Button
                    className="stock-btn stock-btn-secondary"
                    onClick={() => handleGenerateReport('stock_levels')}
                  >
                    Generate Report
                  </Button>
                </div>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedItems.length > 0 && (
              <div className="bulk-actions-bar">
                <span>Selected: {selectedItems.length} item(s)</span>
                <Button
                  size="sm"
                  variant="outline-danger"
                  onClick={handleBulkDelete}
                >
                  Delete Selected
                </Button>
                <div className="bulk-action-info">
                  Use checkboxes to select items for bulk operations
                </div>
              </div>
            )}

            {/* Stock Table */}
            <div className="stock-table-container">
              <div className="stock-table-header">
                <h5>Inventory Items</h5>
                <div className="table-actions">
                  <Badge bg="secondary">{stockData.length} items</Badge>
                </div>
              </div>
              
              <StockTable
                stockData={stockData}
                searchTerm={searchTerm}
                onEdit={handleEditItem}
                onDelete={handleDeleteItem}
                onSelectionChange={handleSelectionChange}
              />
            </div>
          </Tab>

          <Tab eventKey="reports" title="Reports">
            <Card className="p-4">
              <h4 style={{ color: '#000000' }}>Stock Reports</h4>
              <p>Generate detailed reports about your stock levels and movements.</p>
              
              <Row className="mt-4">
                <Col md={4}>
                  <Card className="text-center p-3">
                    <Card.Body>
                      <h6>Stock Levels Report</h6>
                      <Button
                        className="stock-btn stock-btn-primary"
                        onClick={() => handleGenerateReport('stock_levels')}
                      >
                        Generate
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={4}>
                  <Card className="text-center p-3">
                    <Card.Body>
                      <h6>Financial Report</h6>
                      <Button
                        className="stock-btn stock-btn-primary"
                        onClick={() => handleGenerateReport('financial')}
                      >
                        Generate
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={4}>
                  <Card className="text-center p-3">
                    <Card.Body>
                      <h6>Movement History</h6>
                      <Button
                        className="stock-btn stock-btn-primary"
                        onClick={() => handleGenerateReport('movements')}
                      >
                        Generate
                      </Button>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Card>
          </Tab>

          <Tab eventKey="analytics" title="Analytics">
            <div className="charts-section">
              <div className="chart-container">
                <h5>Stock Trends</h5>
                <div className="chart-placeholder">
                  Stock trend visualization will be displayed here
                </div>
              </div>
              
              <div className="chart-container">
                <h5>Category Breakdown</h5>
                <div className="chart-placeholder">
                  Category distribution chart will be displayed here
                </div>
              </div>
            </div>
          </Tab>
        </Tabs>

        {/* Stock Management Modal */}
        <StockManagementModal
          show={showStockModal}
          onHide={() => {
            setShowStockModal(false);
            setEditingItem(null);
          }}
          onSave={handleSaveItem}
          editingItem={editingItem}
          stockData={stockData}
        />
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}

      {/* Stock Management Chatbot - Using 00435 Design */}
      {isSettingsInitialized && (
        <StockChatbot
          pageId="01800"
          disciplineCode=" Stock Management"
          userId="current-user-id"
          title="Stock Management Assistant"
          welcomeTitle="Stock Management Support"
          welcomeMessage="I'm here to help you manage your inventory, track stock levels, and optimize your supply chain operations."
          exampleQueries={[
            "Show me items with critical stock levels",
            "What items need reordering this month?",
            "Find all equipment in Warehouse A",
            "Generate stock movement report",
          ]}
          themeColor="#FF8C00"
        />
      )}

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={() => {
          if (window.handleLogout) {
            window.handleLogout();
          } else {
            console.error("Global handleLogout function not found.");
          }
        }}
        className="logout-button"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
          zIndex: 6000,
          transition: 'all 0.2s ease'
        }}
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          width="20"
          height="20"
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  );
};

export default StockManagementPage;
