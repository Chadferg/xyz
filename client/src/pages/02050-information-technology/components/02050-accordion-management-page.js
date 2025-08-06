import React, { useState } from "react";
import AccordionTemplateManagement from "./02050-accordion-template-management.js";
import CollaborationManagement from "./02050-collaboration-management.js";

const AccordionManagementPage = () => {
  const [activeTab, setActiveTab] = useState("templates");

  return (
    <div style={{ 
      padding: "20px", 
      minHeight: "100vh",
      backgroundColor: "#f5f5f5"
    }}>
      <div style={{ 
        maxWidth: "1200px", 
        margin: "0 auto",
        backgroundColor: "white",
        borderRadius: "8px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        padding: "20px"
      }}>
        <h1 style={{ 
          color: "#333", 
          marginBottom: "20px",
          textAlign: "center"
        }}>
          Accordion Management
        </h1>
        
        {/* Tab Navigation */}
        <div style={{
          display: "flex",
          borderBottom: "1px solid #e0e0e0",
          marginBottom: "20px"
        }}>
          <button
            onClick={() => setActiveTab("templates")}
            style={{
              padding: "12px 24px",
              border: "none",
              backgroundColor: activeTab === "templates" ? "#007bff" : "transparent",
              color: activeTab === "templates" ? "white" : "#666",
              cursor: "pointer",
              borderRadius: "4px 4px 0 0",
              fontWeight: "500",
              transition: "all 0.2s ease"
            }}
          >
            Template Management
          </button>
          <button
            onClick={() => setActiveTab("collaboration")}
            style={{
              padding: "12px 24px",
              border: "none",
              backgroundColor: activeTab === "collaboration" ? "#007bff" : "transparent",
              color: activeTab === "collaboration" ? "white" : "#666",
              cursor: "pointer",
              borderRadius: "4px 4px 0 0",
              fontWeight: "500",
              transition: "all 0.2s ease",
              marginLeft: "5px"
            }}
          >
            Collaboration Management
          </button>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "templates" && <AccordionTemplateManagement />}
          {activeTab === "collaboration" && <CollaborationManagement />}
        </div>
      </div>
    </div>
  );
};

export default AccordionManagementPage;
