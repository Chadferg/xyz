/**
 * LangChain Settings Page - Standalone Page
 * This component shows only the LangChain settings functionality,
 * separated from Page Visibility and LLM settings.
 */

import React from "react";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import { LangChainSettings } from "./00165-LangChainSettings.js";

export const LangChainSettingsPage = () => {
  console.log("🔧 LangChainSettingsPage component is rendering!");

  return (
    <AccordionProvider>
      <div className="page-container">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>LangChain Configuration</h2>
          </div>
          
          {/* LangChain Summary Stats */}
          <div className="row g-4 mb-4">
            <div className="col-md-3">
              <div className="card text-center" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
                <div className="card-body p-3">
                  <i className="bi bi-link-45deg fs-1 text-primary mb-2 d-block"></i>
                  <h6 className="mb-1">Active Chains</h6>
                  <h4 className="mb-0 text-primary">3</h4>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
                <div className="card-body p-3">
                  <i className="bi bi-hdd-stack fs-1 text-success mb-2 d-block"></i>
                  <h6 className="mb-1">Vector Stores</h6>
                  <h4 className="mb-0 text-success">5</h4>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
                <div className="card-body p-3">
                  <i className="bi bi-memory fs-1 text-warning mb-2 d-block"></i>
                  <h6 className="mb-1">Memory Configs</h6>
                  <h4 className="mb-0 text-warning">2</h4>
                </div>
              </div>
            </div>
            <div className="col-md-3">
              <div className="card text-center" style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb" }}>
                <div className="card-body p-3">
                  <i className="bi bi-activity fs-1 text-info mb-2 d-block"></i>
                  <h6 className="mb-1">Total Executions</h6>
                  <h4 className="mb-0 text-info">1,247</h4>
                </div>
              </div>
            </div>
          </div>
          
          {/* LangChain Settings Content */}
          <div className="tab-content">
            <div className="tab-pane active">
              <LangChainSettings />
            </div>
          </div>
        </div>
      </div>
    </AccordionProvider>
  );
};
