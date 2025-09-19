/**
 * Safety Inspections Page Component
 * Direct page access for safety inspection management (following supplier directory pattern)
 */

import React, { useState, useEffect } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";

// Import page-specific CSS (matching supplier directory pattern)
import "../../../common/css/pages/02075-inspection/02075-pages-style.css";

const SafetyInspectionsPage = () => {
  const [currentState, setCurrentState] = useState(null);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [inspectionData, setInspectionData] = useState([]);

  // Comprehensive styles object with layout robustness
  const styles = {
    // Container Layout - Prevent Overflow
    container: {
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: "20px",
      backgroundColor: "#f8f9fa",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
    },

    // Header Section
    header: {
      background: "linear-gradient(135deg, #007bff, #0056b3)",
      color: "white",
      padding: "24px",
      borderRadius: "8px",
      marginBottom: "20px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      textAlign: "center",
    },

    headerTitle: {
      fontSize: "2.2rem",
      fontWeight: "700",
      margin: "0 0 8px 0",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "12px",
    },

    headerSubtitle: {
      fontSize: "1.1rem",
      margin: "0",
      fontWeight: "300",
    },

    // Statistics Cards
    statsContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "16px",
      marginBottom: "24px",
    },

    statCard: {
      backgroundColor: "white",
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "20px",
      textAlign: "center",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      transition: "transform 0.2s ease, box-shadow 0.2s ease",
    },

    statValue: {
      fontSize: "2.5rem",
      fontWeight: "700",
      marginBottom: "8px",
    },

    statLabel: {
      fontSize: "0.95rem",
      fontWeight: "600",
      color: "#666",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },

    // Main Content Area
    content: {
      flex: 1,
      backgroundColor: "white",
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "24px",
      overflow: "auto",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    },

    // Table Styles - ENHANCED SCROLLING
    tableContainer: {
      width: "100%",
      overflowX: "auto",
      overflowY: "auto",
      maxHeight: "calc(100vh - 300px)", // Dynamic height to enable scrolling
      minHeight: "400px", // Ensure minimum height for scrolling context
      border: "1px solid #ddd",
      borderRadius: "4px",
      backgroundColor: "white",
    },

    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginTop: "16px",
      minWidth: "800px", // Prevent table from collapsing too much
      marginBottom: "16px", // Add spacing for better scrolling experience
    },

    tableHeader: {
      backgroundColor: "#007bff",
      color: "white",
      padding: "12px",
      textAlign: "left",
      fontWeight: "600",
      border: "1px solid #ddd",
    },

    tableCell: {
      padding: "12px",
      border: "1px solid #ddd",
    },

    tableRow: {
      transition: "background-color 0.2s ease",
    },

    tableRowHover: {
      backgroundColor: "#f8f9fa",
    },

    // Action Buttons
    actionsContainer: {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-start",
      gap: "4px",
      flexWrap: "wrap",
    },

    button: {
      padding: "4px 8px",
      borderRadius: "3px",
      border: "1px solid #ddd",
      backgroundColor: "#007bff",
      color: "white",
      cursor: "pointer",
      fontSize: "11px",
      display: "flex",
      alignItems: "center",
      gap: "2px",
      textDecoration: "none",
      height: "24px",
      whiteSpace: "nowrap",
      transition: "all 0.2s ease",
    },

    // Button variants
    buttonWhite: {
      backgroundColor: "white",
      color: "#333",
      borderColor: "#ccc",
    },

    buttonBlue: {
      backgroundColor: "#007bff",
      color: "white",
      borderColor: "#007bff",
    },

    buttonGreen: {
      backgroundColor: "#28a745",
      color: "white",
      borderColor: "#28a745",
    },

    buttonOrange: {
      backgroundColor: "#ffc107",
      color: "#212529",
      borderColor: "#ffc107",
    },

    buttonDisabled: {
      opacity: "0.6",
      cursor: "not-allowed",
    },

    // Navigation
    navContainer: {
      display: "flex",
      gap: "12px",
      marginBottom: "20px",
      flexWrap: "wrap",
    },

    navButton: {
      padding: "8px 16px",
      border: "2px solid #007bff",
      backgroundColor: "white",
      color: "#007bff",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "500",
      transition: "all 0.2s ease",
    },

    navButtonActive: {
      backgroundColor: "#007bff",
      color: "white",
    },

    // Responsive breakpoints
    "@media (max-width: 768px)": {
      statsContainer: {
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      },
      headerTitle: {
        fontSize: "1.8rem",
        flexDirection: "column",
        textAlign: "center",
      },
    },

    "@media (max-width: 480px)": {
      statsContainer: {
        gridTemplateColumns: "1fr",
      },
    },
  };

  // Sample data for demonstration
  const statsData = [
    { value: "📄", label: "Total Documents", count: 247 },
    { value: "🔗", label: "Total Versions", count: 1234 },
    { value: "⏳", label: "Pending Approvals", count: 23 },
    { value: "✅", label: "Approved Versions", count: 98 },
  ];

  const tableData = [
    {
      id: "INS-001",
      name: "Site Safety Inspection - Main Building",
      status: "Pending",
      date: "2024-01-15",
      assignee: "John Doe",
      priority: "High",
    },
    {
      id: "INS-002",
      name: "Equipment Check - Crane Operations",
      status: "Approved",
      date: "2024-01-10",
      assignee: "Jane Smith",
      priority: "Medium",
    },
    {
      id: "INS-003",
      name: "Structural Assessment - Roof Inspection",
      status: "In Progress",
      date: "2024-01-08",
      assignee: "Mike Johnson",
      priority: "High",
    },
    {
      id: "INS-004",
      name: "Electrical Safety Inspection - Control Room",
      status: "Pending",
      date: "2024-01-12",
      assignee: "Sarah Wilson",
      priority: "High",
    },
    {
      id: "INS-005",
      name: "Fire Safety Equipment Check",
      status: "Approved",
      date: "2024-01-09",
      assignee: "Robert Brown",
      priority: "Medium",
    },
    {
      id: "INS-006",
      name: "Scaffold Inspection - East Wing",
      status: "In Progress",
      date: "2024-01-14",
      assignee: "Lisa Davis",
      priority: "High",
    },
    {
      id: "INS-007",
      name: "Ladder Safety Assessment",
      status: "Approved",
      date: "2024-01-11",
      assignee: "Tom Anderson",
      priority: "Low",
    },
    {
      id: "INS-008",
      name: "Excavation Safety Inspection",
      status: "Pending",
      date: "2024-01-13",
      assignee: "Jennifer Miller",
      priority: "High",
    },
    {
      id: "INS-009",
      name: "Chemical Storage Area Check",
      status: "In Progress",
      date: "2024-01-07",
      assignee: "David Garcia",
      priority: "Medium",
    },
    {
      id: "INS-010",
      name: "Emergency Exit Route Inspection",
      status: "Approved",
      date: "2024-01-06",
      assignee: "Maria Rodriguez",
      priority: "Low",
    },
    {
      id: "INS-011",
      name: "Personal Protective Equipment Audit",
      status: "Pending",
      date: "2024-01-16",
      assignee: "Christopher Lee",
      priority: "Medium",
    },
    {
      id: "INS-012",
      name: "Noise Level Monitoring Report",
      status: "Approved",
      date: "2024-01-05",
      assignee: "Amanda Taylor",
      priority: "Low",
    },
  ];

  // Effect to set page title
  useEffect(() => {
    document.title = "Safety Inspections";
    console.log("SafetyInspectionsPage mounted");
  }, []);

  console.log("SafetyInspectionsPage rendering");

  // Effect for initialization
  useEffect(() => {
    const init = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("Error during initialization:", error);
      }
    };
    init();
  }, []);

  const handleStateChange = (newState) => {
    setCurrentState((prevState) => (prevState === newState ? null : newState));
  };

  // Action button handlers
  const handleViewDetails = (id) => {
    console.log("View details for:", id);
    // Implementation for viewing details
  };

  const handleEditDocument = (id) => {
    console.log("Edit document:", id);
    // Implementation for editing document
  };

  const handleDownloadVersion = (id) => {
    console.log("Download version for:", id);
    // Implementation for downloading version
  };

  const handleApproveReject = (id) => {
    console.log("Approve/Reject for:", id);
    // Implementation for approve/reject
  };

  const handleLogout = () => {
    if (window.handleLogout) {
      window.handleLogout();
    } else {
      console.error("Global handleLogout function not found.");
    }
  };

  return (
    <div
      className="inspection-page page-background"
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: "2rem",
      }}
    >
      {/* Main Content */}
      <div
        className="content-wrapper"
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
          width: "100%",
          flex: 1,
          maxWidth: "1400px",
          margin: "0 auto",
          padding: "0 2rem",
        }}
      >
        {/* Header Section */}
        <div className="page-header">
        <h1 className="page-title" style={{ color: 'black !important' }}>📄 Safety Inspections</h1>
        <p className="page-subtitle" style={{ color: 'black !important' }}>
          Comprehensive safety inspection management and tracking system
        </p>
      </div>

        {/* Statistics Cards */}
        <div className="stats-container">
        {statsData.map((stat, index) => (
          <div
            key={index}
            style={{
              ...styles.statCard,
              backgroundColor:
                index === 0
                  ? "#e3f2fd" // Blue theme
                  : index === 1
                    ? "#f3e5f5" // Neutral theme
                    : index === 2
                      ? "#fff3e0" // Orange theme
                      : "#e8f5e8", // Green theme
            }}
          >
            <div style={styles.statValue}>{stat.value}</div>
            <div style={styles.statValue}>{stat.count}</div>
            <div style={styles.statLabel}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Navigation */}
      <div style={styles.navContainer}>
        <button
          style={{
            ...styles.navButton,
            ...(currentState === "agents" ? styles.navButtonActive : {}),
          }}
          onClick={() => handleStateChange("agents")}
        >
          Agents
        </button>
        <button
          style={{
            ...styles.navButton,
            ...(currentState === "upsert" ? styles.navButtonActive : {}),
          }}
          onClick={() => handleStateChange("upsert")}
        >
          Upsert
        </button>
        <button
          style={{
            ...styles.navButton,
            ...(currentState === "workspace" ? styles.navButtonActive : {}),
          }}
          onClick={() => handleStateChange("workspace")}
        >
          Workspace
        </button>
      </div>

      {/* Main Content */}
      <div style={styles.content}>
        {/* Action buttons based on selected state */}
        {currentState && (
          <div style={{ marginBottom: "20px" }}>
            {currentState === "upsert" && (
              <div style={styles.actionsContainer}>
                <button style={styles.button}>Upload Document</button>
                <button style={styles.button}>Bulk Import</button>
              </div>
            )}
            {currentState === "agents" && (
              <div style={styles.actionsContainer}>
                <button style={styles.button}>Compile Minutes</button>
                <button style={styles.button}>Method Statement</button>
                <button style={styles.button}>Risk Assessment</button>
              </div>
            )}
            {currentState === "workspace" && (
              <div style={styles.actionsContainer}>
                <button style={styles.button}>Open Development Modal</button>
              </div>
            )}
          </div>
        )}

        {/* Inspection Table */}
        <div style={styles.tableContainer}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>ID</th>
                <th style={styles.tableHeader}>Document Name</th>
                <th style={styles.tableHeader}>Status</th>
                <th style={styles.tableHeader}>Date</th>
                <th style={styles.tableHeader}>Assignee</th>
                <th style={styles.tableHeader}>Priority</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr
                  key={index}
                  style={styles.tableRow}
                  onMouseEnter={(e) =>
                    (e.target.closest("tr").style.backgroundColor =
                      styles.tableRowHover.backgroundColor)
                  }
                  onMouseLeave={(e) =>
                    (e.target.closest("tr").style.backgroundColor =
                      "transparent")
                  }
                >
                  <td style={styles.tableCell}>{row.id}</td>
                  <td style={styles.tableCell}>{row.name}</td>
                  <td style={styles.tableCell}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: "600",
                        backgroundColor:
                          row.status === "Approved"
                            ? "#d4edda"
                            : row.status === "Pending"
                              ? "#fff3cd"
                              : "#cce5ff",
                        color:
                          row.status === "Approved"
                            ? "#155724"
                            : row.status === "Pending"
                              ? "#856404"
                              : "#004085",
                      }}
                    >
                      {row.status}
                    </span>
                  </td>
                  <td style={styles.tableCell}>{row.date}</td>
                  <td style={styles.tableCell}>{row.assignee}</td>
                  <td style={styles.tableCell}>
                    <span
                      style={{
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontSize: "11px",
                        fontWeight: "600",
                        backgroundColor:
                          row.priority === "High"
                            ? "#f8d7da"
                            : row.priority === "Medium"
                              ? "#fff3cd"
                              : "#d4edda",
                        color:
                          row.priority === "High"
                            ? "#721c24"
                            : row.priority === "Medium"
                              ? "#856404"
                              : "#155724",
                      }}
                    >
                      {row.priority}
                    </span>
                  </td>
                  <td style={styles.tableCell}>
                    <div style={styles.actionsContainer}>
                      <button
                        style={{ ...styles.button, ...styles.buttonWhite }}
                        onClick={() => handleViewDetails(row.id)}
                        aria-label="View details"
                      >
                        👁️ View
                      </button>
                      <button
                        style={{ ...styles.button, ...styles.buttonBlue }}
                        onClick={() => handleEditDocument(row.id)}
                        aria-label="Edit document"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        style={{ ...styles.button, ...styles.buttonGreen }}
                        onClick={() => handleDownloadVersion(row.id)}
                        aria-label="Download version"
                      >
                        ⬇️ Download
                      </button>
                      <button
                        style={{ ...styles.button, ...styles.buttonOrange }}
                        onClick={() => handleApproveReject(row.id)}
                        aria-label="Approve or reject"
                      >
                        ✅ Approve
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Accordion Component */}
        {isSettingsInitialized ? (
          <AccordionProvider>
            <AccordionComponent settingsManager={settingsManager} />
          </AccordionProvider>
        ) : (
          <p>Loading components...</p>
        )}
      </div>
      </div>

      {/* Logout Button */}
      <button
        id="logout-button"
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          width: "50px",
          height: "50px",
          borderRadius: "50%",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          border: "2px solid #007bff",
          color: "#007bff",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
          zIndex: 1000,
          fontSize: "20px",
          transition: "all 0.2s ease",
        }}
        onClick={() => window.handleLogout && window.handleLogout()}
      >
        🚪
      </button>
    </div>
  );
};

// Re-export with the correct name
export { SafetyInspectionsPage };
export default SafetyInspectionsPage;
