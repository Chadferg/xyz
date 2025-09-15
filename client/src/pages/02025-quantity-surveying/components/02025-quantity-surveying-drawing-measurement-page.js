/**
 * Drawing Measurement Page Component - Template A Implementation
 * Matches styling patterns from 01900 supplier directory page
 * Comprehensively manages drawing measurement and analysis workflows
 */

import React, { useState, useEffect } from "react";

// MANDATORY: Core imports for ALL pages
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Import CSS - Template A standard plus page-specific
import "@common/css/templates/template-a-standard.css";
import "../css/02025-drawing-measurement-style.css";

// Supabase client
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// Custom chatbot import
import DrawingMeasurementChatbot from "../chatbots/02025-drawing-measurement-chatbot.js";

const DrawingMeasurementPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [drawings, setDrawings] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedDrawing, setSelectedDrawing] = useState(null);
  const [currentTab, setCurrentTab] = useState("overview");

  // Dashboard statistics
  const [stats, setStats] = useState({
    totalDrawings: 0,
    totalMeasurements: 0,
    completedMeasurements: 0,
    pendingReviews: 0
  });

  // Effect for Supabase client initialization
  useEffect(() => {
    let isMounted = true;
    const initializeSupabase = async () => {
      try {
        console.log("[DrawingMeasurementPage] Getting Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[DrawingMeasurementPage] Supabase client ready");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[DrawingMeasurementPage] Failed to get valid Supabase client");
        }
      } catch (error) {
        console.error("[DrawingMeasurementPage] Supabase initialization error:", error);
      }
    };
    initializeSupabase();
    return () => { isMounted = false; };
  }, []);

  // MANDATORY: Settings manager initialization
  useEffect(() => {
    console.log("[DrawingMeasurementPage] Component mounting");
    document.title = "Drawing Measurement Page";
    window.pageName = "02025-drawing-measurement";

    const initSettings = async () => {
      try {
        console.log("[DrawingMeasurementPage] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[DrawingMeasurementPage] Settings manager not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[DrawingMeasurementPage] Settings initialized");
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[DrawingMeasurementPage] Settings init error:", err);
        setIsSettingsInitialized(true); // Still allow page to function
      }
    };

    initSettings();

    return () => {
      console.log("[DrawingMeasurementPage] Component unmounting");
      window.pageName = null;
    };
  }, []);

  // Load data when Supabase is ready
  useEffect(() => {
    if (supabaseClient) {
      loadData();
      loadStats();
    }
  }, [supabaseClient]);

  const loadData = async () => {
    try {
      setLoading(true);
      // In a real implementation, load from Supabase tables
      // const { data: drawingsData } = await supabaseClient.from('drawings').select('*');
      // const { data: measurementsData } = await supabaseClient.from('measurements').select('*');

      // Mock data for demonstration
      const mockDrawings = [
        { id: 1, name: "Building Plan A", status: "Completed", measurements: 45 },
        { id: 2, name: "Structural Drawing B", status: "In Progress", measurements: 23 },
        { id: 3, name: "Electrical Plan C", status: "Review", measurements: 12 }
      ];

      const mockMeasurements = [
        { id: 1, drawingId: 1, type: "Length", value: "12.45m", status: "Verified" },
        { id: 2, drawingId: 1, type: "Area", value: "156.8m²", status: "Pending" },
        { id: 3, drawingId: 2, type: "Volume", value: "850.3m³", status: "Verified" }
      ];

      setTimeout(() => {
        setDrawings(mockDrawings);
        setMeasurements(mockMeasurements);
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error("[DrawingMeasurementPage] Load data error:", error);
      setLoading(false);
    }
  };

  const loadStats = async () => {
    // Mock stats - in real implementation, calculate from Supabase data
    setStats({
      totalDrawings: drawings.length,
      totalMeasurements: measurements.length,
      completedMeasurements: measurements.filter(m => m.status === "Verified").length,
      pendingReviews: measurements.filter(m => m.status === "Pending").length
    });
  };

  const handleDelete = async (id, type) => {
    try {
      // In real implementation:
      // await supabaseClient.from(type === 'drawing' ? 'drawings' : 'measurements').delete().eq('id', id);
      console.log(`[DrawingMeasurementPage] Deleting ${type} with ID: ${id}`);

      if (type === 'drawing') {
        setDrawings(prev => prev.filter(d => d.id !== id));
        setMeasurements(prev => prev.filter(m => m.drawingId !== id));
      } else {
        setMeasurements(prev => prev.filter(m => m.id !== id));
      }

      loadStats(); // Refresh stats
    } catch (error) {
      console.error("[DrawingMeasurementPage] Delete error:", error);
    }
  };

  const handleEdit = (item, type) => {
    setSelectedDrawing({ ...item, type });
    // In real implementation, this would open a modal
    console.log(`[DrawingMeasurementPage] Editing ${type}:`, item);
  };

  const handleCreateNew = (type) => {
    setSelectedDrawing({ type, isNew: true });
    console.log(`[DrawingMeasurementPage] Creating new ${type}`);
  };

  // Logout handler
  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div className="template-a-container">
      {/* Page Header with Icon and Description */}
      <div className="page-header template-a-header">
        <div className="header-content">
          <div className="page-icon">
            📐 {/* Ruler/measurement icon */}
          </div>
          <div className="page-description">
            <h1 className="page-title">Drawing Measurement & Analysis System</h1>
            <p className="page-subtitle">
              Comprehensive drawing measurement management and analysis system for precise quantity surveying
            </p>
          </div>
        </div>
      </div>

      {/* Dashboard Cards - Template A Style */}
      <div className="dashboard-section">
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-body">
              <div className="card-icon">📊</div>
              <div className="card-content">
                <h3>{stats.totalDrawings}</h3>
                <p>Total Drawings</p>
              </div>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-body">
              <div className="card-icon">📏</div>
              <div className="card-content">
                <h3>{stats.totalMeasurements}</h3>
                <p>Total Measurements</p>
              </div>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-body">
              <div className="card-icon">✅</div>
              <div className="card-content">
                <h3>{stats.completedMeasurements}</h3>
                <p>Verified Measurements</p>
              </div>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-body">
              <div className="card-icon">⏳</div>
              <div className="card-content">
                <h3>{stats.pendingReviews}</h3>
                <p>Pending Reviews</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Functions Section */}
      <div className="search-section">
        <div className="search-card">
          <div className="card-body">
            <div className="search-row">
              <div className="search-col">
                <input
                  type="text"
                  placeholder="Search drawings or measurements..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="search-col">
                <div className="search-buttons">
                  <button className="template-a-button-primary">
                    🔍 Search
                  </button>
                  <button
                    className="template-a-button-secondary"
                    onClick={() => {
                      setSearchTerm("");
                      setCurrentTab("overview");
                    }}
                  >
                    🔄 Clear
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <div className="content-section">
        <div className="content-tabs">
          <div className="tab-navigation">
            <button 
              className={`tab-button ${currentTab === 'overview' ? 'active' : ''}`}
              onClick={() => setCurrentTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`tab-button ${currentTab === 'drawings' ? 'active' : ''}`}
              onClick={() => setCurrentTab('drawings')}
            >
              Drawings
            </button>
            <button 
              className={`tab-button ${currentTab === 'measurements' ? 'active' : ''}`}
              onClick={() => setCurrentTab('measurements')}
            >
              Measurements
            </button>
            <button 
              className={`tab-button ${currentTab === 'reports' ? 'active' : ''}`}
              onClick={() => setCurrentTab('reports')}
            >
              Reports
            </button>
          </div>
          
          <div className="tab-content">
            {currentTab === 'overview' && (
              <div className="tab-pane">
                <div className="overview-grid">
                  <div className="overview-col">
                    <div className="content-card">
                      <div className="card-header">
                        <h4>Recent Drawings</h4>
                      </div>
                      <div className="card-body">
                        {loading ? (
                          <p>Loading drawings...</p>
                        ) : drawings.length === 0 ? (
                          <p>No drawings found</p>
                        ) : (
                          <table className="content-table">
                            <thead>
                              <tr>
                                <th>Name</th>
                                <th>Status</th>
                                <th>Measurements</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {drawings.slice(0, 5).map((drawing) => (
                                <tr key={drawing.id}>
                                  <td>{drawing.name}</td>
                                  <td>
                                    <span className={`badge ${
                                      drawing.status === 'Completed' ? 'badge-success' :
                                      drawing.status === 'In Progress' ? 'badge-warning' : 'badge-secondary'
                                    }`}>
                                      {drawing.status}
                                    </span>
                                  </td>
                                  <td>{drawing.measurements}</td>
                                  <td>
                                    <button
                                      className="template-a-button-small"
                                      onClick={() => handleEdit(drawing, 'drawing')}
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      className="template-a-button-small danger"
                                      onClick={() => handleDelete(drawing.id, 'drawing')}
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                      <div className="card-footer">
                        <button
                          className="template-a-button-primary"
                          onClick={() => handleCreateNew('drawing')}
                        >
                          + Add New Drawing
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="overview-col">
                    <div className="content-card">
                      <div className="card-header">
                        <h4>Recent Measurements</h4>
                      </div>
                      <div className="card-body">
                        {loading ? (
                          <p>Loading measurements...</p>
                        ) : measurements.length === 0 ? (
                          <p>No measurements found</p>
                        ) : (
                          <table className="content-table">
                            <thead>
                              <tr>
                                <th>Type</th>
                                <th>Value</th>
                                <th>Status</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {measurements.slice(0, 5).map((measurement) => (
                                <tr key={measurement.id}>
                                  <td>{measurement.type}</td>
                                  <td>{measurement.value}</td>
                                  <td>
                                    <span className={`badge ${
                                      measurement.status === 'Verified' ? 'badge-success' : 'badge-secondary'
                                    }`}>
                                      {measurement.status}
                                    </span>
                                  </td>
                                  <td>
                                    <button
                                      className="template-a-button-small"
                                      onClick={() => handleEdit(measurement, 'measurement')}
                                    >
                                      ✏️
                                    </button>
                                    <button
                                      className="template-a-button-small danger"
                                      onClick={() => handleDelete(measurement.id, 'measurement')}
                                    >
                                      🗑️
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                      <div className="card-footer">
                        <button
                          className="template-a-button-primary"
                          onClick={() => handleCreateNew('measurement')}
                        >
                          + Add New Measurement
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'drawings' && (
              <div className="tab-pane">
                <div className="content-card">
                  <div className="card-header">
                    <h4>All Drawings</h4>
                  </div>
                  <div className="card-body">
                    {/* Full drawings table would go here */}
                    <div className="alert alert-info">
                      <strong>Feature:</strong> Full drawings management interface
                      <br />
                      <em>Integrates with Supabase for CRUD operations</em>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'measurements' && (
              <div className="tab-pane">
                <div className="content-card">
                  <div className="card-header">
                    <h4>All Measurements</h4>
                  </div>
                  <div className="card-body">
                    {/* Full measurements table would go here */}
                    <div className="alert alert-info">
                      <strong>Feature:</strong> Full measurements management interface
                      <br />
                      <em>Integrated measurement tools and validation</em>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {currentTab === 'reports' && (
              <div className="tab-pane">
                <div className="content-card">
                  <div className="card-header">
                    <h4>Measurement Reports</h4>
                  </div>
                  <div className="card-body">
                    {/* Reports and export functionality */}
                    <div className="alert alert-info">
                      <strong>Feature:</strong> Generate reports and export data
                      <br />
                      <em>PDF reports, CSV exports, measurement summaries</em>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* MANDATORY: Accordion Integration */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <div className="loading-accordion">
          <p>Loading Accordion...</p>
        </div>
      )}

      {/* MANDATORY: Logout Button */}
      <button
        id="logout-button"
        onClick={handleLogout}
        className="logout-button"
      >
        <svg
          className="logout-icon"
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

      {/* Custom Chatbot Integration */}
      <DrawingMeasurementChatbot />
    </div>
  );
};

export default DrawingMeasurementPage;
