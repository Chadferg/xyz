// Placeholder Tender Monitor Management Page
// This page provides tender monitoring functionality as requested
// Cleaned of scope of work modal dependencies

import React, { useState, useEffect } from 'react';
import { createAgentChatbot, createUpsertChatbot, createWorkspaceChatbot, createDocumentChatbot } from '@components/chatbots/chatbotService.js';

const TenderMonitorManagementPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="tender-monitor-management-page" style={{
      padding: '2rem',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    }}>
      <div className="content-wrapper" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1>Tender Monitoring Dashboard</h1>
        <p>Monitor tender progress, track deadlines, and oversee procurement activities in real-time.</p>

        <div style={{ margin: '2rem 0', display: 'flex', gap: '1rem', borderBottom: '1px solid #e0e0e0' }}>
          {['Dashboard', 'Active Tenders', 'Alerts', 'Reports'].map(tab => (
            <button
              key={tab}
              style={{
                padding: '12px 24px',
                backgroundColor: activeTab === tab.toLowerCase() ? '#ffa500' : 'transparent',
                color: activeTab === tab.toLowerCase() ? 'white' : '#666',
                border: 'none',
                borderRadius: '8px 8px 0 0',
                cursor: 'pointer',
                fontSize: '16px',
                fontWeight: activeTab === tab.toLowerCase() ? 'bold' : 'normal'
              }}
              onClick={() => setActiveTab(tab.toLowerCase())}
            >
              {tab}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '2rem' }}>
          {activeTab === 'dashboard' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
              <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ color: '#28a745' }}>Active Tenders</h3>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#28a745', margin: '1rem 0' }}>12</div>
                <p style={{ color: '#666', margin: '0' }}>Tenders currently in process</p>
              </div>

              <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ color: '#ffc107' }}>Due This Week</h3>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#ffc107', margin: '1rem 0' }}>3</div>
                <p style={{ color: '#666', margin: '0' }}>Require immediate attention</p>
              </div>

              <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3 style={{ color: '#dc3545' }}>Overdue</h3>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#dc3545', margin: '1rem 0' }}>1</div>
                <p style={{ color: '#666', margin: '0' }}>Past deadline</p>
              </div>
            </div>
          )}

          {activeTab === 'active tenders' && (
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3>Active Tender List</h3>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ padding: '1rem', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '0.5rem' }}>
                  <h4>Construction Equipment Procurement</h4>
                  <p style={{ color: '#666', margin: '0.5rem 0' }}>Due: 2024-12-15 | Status: 75% Complete</p>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: '75%', height: '100%', backgroundColor: '#28a745' }}></div>
                  </div>
                </div>
                <div style={{ padding: '1rem', border: '1px solid #e0e0e0', borderRadius: '4px', marginBottom: '0.5rem' }}>
                  <h4>IT Hardware Tender</h4>
                  <p style={{ color: '#666', margin: '0.5rem 0' }}>Due: 2024-12-20 | Status: 45% Complete</p>
                  <div style={{ width: '100%', height: '8px', backgroundColor: '#e0e0e0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: '45%', height: '100%', backgroundColor: '#ffc107' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3>System Alerts</h3>
              <div style={{ marginTop: '1rem' }}>
                <div style={{ padding: '1rem', backgroundColor: '#fff3cd', border: '1px solid #ffeaa7', borderRadius: '4px', marginBottom: '0.5rem' }}>
                  <strong>⚠️ Deadline Approaching</strong><br />
                  Construction Equipment Procurement due in 2 days
                </div>
                <div style={{ padding: '1rem', backgroundColor: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: '4px', marginBottom: '0.5rem' }}>
                  <strong>🚨 Overdue Tender</strong><br />
                  Office Supplies tender is now overdue by 3 days
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
              <h3>Reporting Center</h3>
              <div style={{ marginTop: '1rem' }}>
                <p><strong>📊 Monthly Tender Report</strong> - Generate summary of all tender activities</p>
                <p><strong>📈 Performance Metrics</strong> - Key performance indicators and trends</p>
                <p><strong>📋 Compliance Checklist</strong> - Review regulatory compliance status</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Document Chatbot */}
      {createDocumentChatbot({
        pageId: "00875-tender-monitoring",
        disciplineCode: "00875",
        userId: "demo-user-001",
        title: "Tender Monitoring Chat",
        welcomeMessage: "Welcome to Tender Monitoring Chat! Get insights about tender progress, deadlines, and procurement analytics.",
        exampleQueries: [
          "What tenders are due this week?",
          "Show me overdue tenders",
          "Generate a progress report"
        ],
        autoFocus: false,
        theme: {
          primary: "#FF8C00",
          secondary: "#FFA500",
          accent: "#FF4500",
          background: "white",
          border: "#FFE8CC",
          text: "#333",
          welcome: "#8B4513",
        },
      })}
    </div>
  );
};

export default TenderMonitorManagementPage;
