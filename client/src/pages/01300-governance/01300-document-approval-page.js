import React, { useState, useEffect } from "react";
import { getSupabase } from "../../common/js/auth/00175-supabase-client.js";

// Import Template A Standard CSS
import "../../common/css/templates/template-a-standard.css";

// Import custom page CSS (to be created)
import "./css/01300-document-approval-page.css";

const DocumentApprovalPage = () => {
  console.log("[DocumentApprovalPage] Component is being rendered!");
  console.log("[DocumentApprovalPage] Current location:", window.location.href);
  
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [approvedDocuments, setApprovedDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [processingAction, setProcessingAction] = useState(null);

  // Dashboard statistics
  const [stats, setStats] = useState({
    pendingApprovals: 0,
    approvedToday: 0,
    overdueApprovals: 0,
    totalApprovals: 0,
  });

  // Load data on component mount
  useEffect(() => {
    // First verify database connection
    verifyDatabaseConnection();
    loadApprovalData();
    loadStats();
  }, []);

  // Filter data based on search and status
  const filteredApprovals = pendingApprovals.filter((approval) => {
    // Apply search filter
    const matchesSearch =
      approval.document_title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      approval.requester_name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      approval.document_number
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    // Apply status filter
    const matchesStatus = selectedStatus === "all" ||
      (selectedStatus === "overdue" ? (approval.status === "pending" && approval.deadline_at && new Date(approval.deadline_at) < new Date())
       : approval.status === selectedStatus);

    // Both search AND status must match
    return matchesSearch && matchesStatus;
  });

  // Load pending approvals from database using minimal schema
  const loadApprovalData = async () => {
    try {
      setLoading(true);

      // Get Supabase client instance
      const supabase = await getSupabase();

      // Use the correct table name from CSV data
      let query = supabase
        .from("governance_approval_instances")
        .select("*, document_version_major, document_version_minor, document_version_revision");

      // Only filter by status if it's not "all"
      if (selectedStatus !== "all") {
        query = query.eq("status", selectedStatus);
      }

      const { data: approvals, error } = await query
        .order("deadline_at", { ascending: true });

      if (error) throw error;

      setPendingApprovals(approvals || []);
    } catch (error) {
      console.error("Error loading approval data:", error);
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  // Load dashboard statistics
  const loadStats = async () => {
    try {
      const supabase = await getSupabase();

      // Use consistent table name with approval data
      const { data: statsData, error } = await supabase
        .from("governance_approval_instances")
        .select("status, deadline_at, updated_at");

      if (error) throw error;

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

      const newStats = {
        pendingApprovals: statsData.filter((item) => item.status === "pending")
          .length,
        approvedToday: statsData.filter((item) => {
          if (item.status !== "approved") return false;
          const approvedDate = new Date(item.updated_at);
          return approvedDate >= today;
        }).length,
        overdueApprovals: statsData.filter((item) => {
          return (
            item.status === "pending" &&
            item.deadline_at &&
            new Date(item.deadline_at) < now
          );
        }).length,
        totalApprovals: statsData.length,
      };

      setStats(newStats);
    } catch (error) {
      console.error("Error loading stats:", error);
      // Set default values on error
      setStats({
        pendingApprovals: 0,
        approvedToday: 0,
        overdueApprovals: 0,
        totalApprovals: 0,
      });
    }
  };

  // Handle approval actions
  const handleApprovalAction = async (approvalId, action) => {
    setProcessingAction(approvalId);

    try {
      const supabase = await getSupabase();

      let updateData = {
        status: action,
        updated_at: new Date().toISOString(),
      };

      if (action === "approved") {
        updateData.approved_at = new Date().toISOString();
        updateData.approved_by = currentUserId;
      } else if (action === "rejected") {
        // Could prompt for rejection reason
        updateData.rejection_reason = "Rejected via approval page";
      }

      // Use consistent table name
      const { error } = await supabase
        .from("governance_approval_instances")
        .update(updateData)
        .eq("id", approvalId);

      if (error) throw error;

      // Reload data to reflect changes
      loadApprovalData();
      loadStats();

      // Show success message
      alert(`${action === "approved" ? "Approved" : "Rejected"} successfully!`);
    } catch (error) {
      console.error("Error updating approval:", error);
      alert("Error processing approval. Please try again.");
    } finally {
      setProcessingAction(null);
    }
  };

  // Get current user ID (placeholder - integrate with auth context)
  const currentUserId = "current-user-id"; // Replace with actual auth

  // Database connection verification function
  const verifyDatabaseConnection = async () => {
    try {
      const supabase = await getSupabase();

      // Test basic connection
      const { error: connError } = await supabase
        .from("governance_approval_instances")
        .select("*")
        .limit(1);

      if (connError) {
        console.error("❌ Database Connection Issue:", connError);
        console.log("🎯 SOLUTION: Run one of these SQL files in Supabase:");
        console.log("- Minimal: sql/minimal_approval_schema.sql");
        console.log("- Enhanced: sql/enhanced_approval_mock_data.sql");
        console.log("- Expandable: sql/expandable_approval_schema.sql");
        return false;
      }

      console.log("✅ Database connection verified - tables exist");
      return true;
    } catch (error) {
      console.error("❌ Database verification failed:", error);
      return false;
    }
  };

  return (
    <div className="template-a-main-container" style={{ padding: "0 20px" }}>
      {/* Page Header Section */}
      <header className="template-a-page-header">
        <div className="header-content">
          <div className="header-icon">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </div>
          <div className="header-text">
            <h1>Document Approval Page</h1>
            <p>
              Comprehensive document approval system with workflow management
              and audit trails
            </p>
          </div>
        </div>
      </header>

      {/* Dashboard Cards Section */}
      <section className="template-a-dashboard-cards">
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-icon pending">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12,6 12,12 16,14" />
              </svg>
            </div>
            <div className="card-content">
              <h3>{stats.pendingApprovals}</h3>
              <p>Pending Approvals</p>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon approved">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <div className="card-content">
              <h3>{stats.approvedToday}</h3>
              <p>Approved Today</p>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon overdue">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <polygon points="10,8 16,12 10,16 10,8" />
              </svg>
            </div>
            <div className="card-content">
              <h3>{stats.overdueApprovals}</h3>
              <p>Overdue Approvals</p>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="card-icon total">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
              </svg>
            </div>
            <div className="card-content">
              <h3>{stats.totalApprovals}</h3>
              <p>Total Approvals</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="template-a-search-section">
        <div
          className="search-container"
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "20px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          {/* Search Section - Left Aligned */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              minWidth: "400px",
              maxWidth: "600px",
            }}
          >
            <input
              type="text"
              placeholder="Search by document title, number, or requester..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                flex: 1,
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
                minWidth: "200px",
              }}
            />
            <button
              className="search-button"
              style={{
                backgroundColor: "#FFA500",
                color: "#000000",
                border: "none",
                padding: "8px 16px",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                whiteSpace: "nowrap",
              }}
            >
              🔍
            </button>
          </div>

          {/* Filter Section - Right Aligned */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="filter-select"
              style={{
                padding: "8px 12px",
                border: "1px solid #ddd",
                borderRadius: "4px",
                fontSize: "14px",
                backgroundColor: "white",
                minWidth: "150px",
              }}
            >
              <option value="all">All</option>
              <option value="pending">Pending Approvals</option>
              <option value="approved">Approved Documents</option>
              <option value="rejected">Rejected Documents</option>
              <option value="overdue">Overdue Approvals</option>
            </select>

            <button
              onClick={() => {
                loadApprovalData();
                loadStats();
              }}
              style={{
                backgroundColor: "#FFA500",
                color: "#000000",
                border: "none",
                padding: "8px 16px",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "500",
                whiteSpace: "nowrap",
              }}
            >
              🔄
            </button>
          </div>
        </div>
      </section>

      {/* Data Display Section */}
      <section className="template-a-data-section">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading approvals...</p>
          </div>
        ) : (
          <div className="data-grid">
            {filteredApprovals.map((approval) => (
              <div key={approval.id} className="data-card">
                <div className="card-content">
                  <div className="card-header">
                    <h3>{approval.document_title || "Untitled Document"}</h3>
                    <span className={`status-badge ${approval.status}`}>
                      {approval.status?.toUpperCase()}
                    </span>
                  </div>

                  <div className="card-details">
                    <div className="detail-row">
                      <span className="label">Document Number:</span>
                      <span className="value">
                        {approval.document_number || "N/A"}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Version:</span>
                      <span className="value">
                        v{approval.document_version_major || 1}.{approval.document_version_minor || 0} {approval.document_version_revision || ""}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Requester:</span>
                      <span className="value">
                        {approval.requester_name || "Unknown"}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Deadline:</span>
                      <span className="value">
                        {approval.deadline_at
                          ? new Date(approval.deadline_at).toLocaleDateString()
                          : "No deadline"}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Created:</span>
                      <span className="value">
                        {new Date(approval.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div
                    className="card-actions"
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "12px",
                      padding: "12px 0",
                    }}
                  >
                    {approval.status === "pending" && (
                      <>
                        <button
                          onClick={() =>
                            handleApprovalAction(approval.id, "approved")
                          }
                          disabled={processingAction === approval.id}
                          style={{
                            backgroundColor: "#FFA500",
                            color: "#000000",
                            border: "none",
                            padding: "12px 20px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "50px",
                            height: "50px",
                          }}
                        >
                          {processingAction === approval.id
                            ? "⟳"
                            : "✅"}
                        </button>
                        <button
                          onClick={() =>
                            handleApprovalAction(approval.id, "rejected")
                          }
                          disabled={processingAction === approval.id}
                          style={{
                            backgroundColor: "#FFA500",
                            color: "#000000",
                            border: "none",
                            padding: "12px 20px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "50px",
                            height: "50px",
                          }}
                        >
                          {processingAction === approval.id
                            ? "⟳"
                            : "❌"}
                        </button>
                        <button
                          onClick={() =>
                            window.open(
                              `/all-documents?doc=${approval.document_id}`,
                              "_blank"
                            )
                          }
                          style={{
                            backgroundColor: "#FFA500",
                            color: "#000000",
                            border: "none",
                            padding: "12px 20px",
                            borderRadius: "6px",
                            cursor: "pointer",
                            fontSize: "18px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: "50px",
                            height: "50px",
                          }}
                        >
                          👁️
                        </button>
                      </>
                    )}

                    {approval.status !== "pending" && (
                      <button
                        onClick={() =>
                          window.open(
                            `/all-documents?doc=${approval.document_id}`,
                            "_blank"
                          )
                        }
                        style={{
                          backgroundColor: "#FFA500",
                          color: "#000000",
                          border: "none",
                          padding: "12px 20px",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontSize: "18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minWidth: "50px",
                          height: "50px",
                        }}
                      >
                        👁️
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {filteredApprovals.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>No {selectedStatus} approvals found</h3>
                <p>
                  {searchTerm
                    ? `No results match your search for "${searchTerm}"`
                    : `There are currently no ${selectedStatus} approvals assigned to you.`}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Custom Chatbot Section */}
      <section className="template-a-chatbot-section">
        <div
          className="chatbot-container"
          style={{
            border: "2px solid #FFA500",
            borderRadius: "12px",
            padding: "20px",
            marginTop: "20px",
            backgroundColor: "#f9f9f9",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
          }}
        >
          <ApprovalWorkflowChatbot />
        </div>
      </section>
    </div>
  );
};

// Custom Chatbot Component for Document Approval Workflow
const ApprovalWorkflowChatbot = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hello! I'm here to help you with document approval workflows. You can ask me about approval statuses, deadline management, or general approval policies.",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      text: newMessage,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setNewMessage("");

    // Simulate bot response
    setTimeout(() => {
      const botResponse = {
        id: messages.length + 2,
        text: "I understand you're asking about document approval workflows. In a full implementation, I would integrate with your approval system to provide specific guidance about deadlines, approval policies, and workflow management.",
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 1000);
  };

  return (
    <div className="approval-chatbot">
      <div className="chatbot-header">
        <h4>Approval Workflow Assistant</h4>
        <span className="status-indicator">● Online</span>
      </div>

      <div className="chatbot-messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.sender}`}>
            <div className="message-content">
              <p>{message.text}</p>
              <span className="message-time">
                {message.timestamp.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSendMessage} className="chatbot-input">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Ask about approval workflows..."
          className="chat-input"
        />
        <button
          type="submit"
          className="send-button"
          style={{
            backgroundColor: "#FFA500",
            color: "#000000",
            border: "none",
            padding: "8px 12px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default DocumentApprovalPage;

// ============================================================================
// STYLING NOTES FOR 01300-document-approval-page.css
// ============================================================================
// This component uses Template A standard with customizations for approval workflows:
//
// 1. Dashboard cards use colorful icons with hover effects
// 2. Data cards have consistent spacing and visual hierarchy
// 3. All buttons use #FFA500 orange with #000000 text
// 4. Status badges have distinct colors for different states
// 5. Chatbot integrates smoothly with the overall design
//
// See template-a-standard.css for base styles and overrides in page-specific CSS.
// ============================================================================
