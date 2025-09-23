import React, { useState, useEffect } from "react";
import { Container, Row, Col } from "react-bootstrap";
import { getSupabase } from "../../common/js/auth/00175-supabase-client.js";

// Import Bootstrap CSS for layout and utilities only
import "bootstrap/dist/css/bootstrap.min.css";

// Import custom page CSS for hybrid implementation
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

  // Database connection verification function (must be defined before use)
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

  // Load pending approvals from database using minimal schema
  const loadApprovalData = async () => {
    try {
      setLoading(true);
      console.log("[DocumentApprovalPage] loadApprovalData STARTED");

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
      console.log("[DocumentApprovalPage] loadApprovalData SUCCESS, approvals:", approvals?.length || 0);
    } catch (error) {
      console.error("Error loading approval data:", error);
      // Handle error gracefully
    } finally {
      setLoading(false);
      console.log("[DocumentApprovalPage] loadApprovalData COMPLETED, loading set to false");
    }
  };

  // Load dashboard statistics
  const loadStats = async () => {
    try {
      console.log("[DocumentApprovalPage] loadStats STARTED");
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
      console.log("[DocumentApprovalPage] loadStats SUCCESS, stats:", newStats);
    } catch (error) {
      console.error("Error loading stats:", error);
      // Set default values on error
      setStats({
        pendingApprovals: 0,
        approvedToday: 0,
        overdueApprovals: 0,
        totalApprovals: 0,
      });
      console.log("[DocumentApprovalPage] loadStats ERROR, using default stats");
    }
  };

  // Load data on component mount
  useEffect(() => {
    console.log("[DocumentApprovalPage] USEEFFECT EXECUTING - Component mounted, starting data load...");

    const loadDataAsync = async () => {
      console.log("[DocumentApprovalPage] LoadDataAsync STARTING...");
      try {
        console.log("[DocumentApprovalPage] Verifying database connection...");
        const dbConnected = await verifyDatabaseConnection();
        console.log("[DocumentApprovalPage] Database connection result:", dbConnected);

        console.log("[DocumentApprovalPage] Calling loadApprovalData...");
        await loadApprovalData();
        console.log("[DocumentApprovalPage] loadApprovalData completed");

        console.log("[DocumentApprovalPage] Calling loadStats...");
        await loadStats();
        console.log("[DocumentApprovalPage] loadStats completed");

        console.log("[DocumentApprovalPage] All data loading completed successfully");
      } catch (error) {
        console.error("[DocumentApprovalPage] CRITICAL: Error during data loading:", error);
        setLoading(false);
      }
    };

    loadDataAsync();
  }, []);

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

  // Comprehensive styles object following 02400 Safety Module hybrid patterns
  const styles = {
    // Container Layout - Bootstrap + Custom for robustness
    container: {
      className: 'container-fluid vh-100 d-flex flex-column',
      style: {
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        backgroundColor: '#f8f9fa',
        overflow: 'hidden',
        padding: '16px'
      }
    },

    // Content Area - Scrollable with Bootstrap flex utilities
    contentArea: {
      className: 'flex-grow-1 overflow-auto',
      style: {
        padding: '16px',
        minHeight: 0
      }
    },

    // Header Layout - Bootstrap responsive design
    headerSection: {
      className: 'mb-4',
      style: {
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        padding: '24px',
        color: '#343a40'
      }
    },

    headerContent: {
      className: 'd-flex align-items-center gap-3',
      style: {}
    },

    headerIcon: {
      style: {
        fontSize: '48px',
        color: '#343a40',
        flexShrink: 0
      }
    },

    headerText: {
      className: 'flex-grow-1',
      style: {}
    },

    headerTitle: {
      className: 'h2 mb-2',
      style: {
        fontWeight: '700',
        margin: 0,
        color: '#343a40'
      }
    },

    headerSubtitle: {
      className: 'mb-0 opacity-75',
      style: {
        fontSize: '1.1rem',
        color: '#6c757d'
      }
    },

    // Statistics Grid - Bootstrap responsive layout
    statsSection: {
      className: 'mb-4',
      style: {}
    },

    statsGrid: {
      className: 'row g-3',
      style: {}
    },

    statsCol: {
      className: 'col-12 col-md-6 col-lg-3',
      style: {}
    },

    statsCard: {
      className: 'card h-100 shadow-sm border-0',
      style: {
        borderRadius: '12px',
        background: 'white',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }
    },

    actionButton: {
      style: {
        padding: '4px 8px',
        borderRadius: '4px',
        border: '1px solid #ddd',
        backgroundColor: '#007bff',
        color: 'white',
        cursor: 'pointer',
        fontSize: '11px',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        textDecoration: 'none',
        height: '28px',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease'
      }
    },

    buttonIcon: {
      style: {
        fontSize: '12px',
        lineHeight: 1
      }
    },

    // Theme colors following guide
    theme: {
      primary: '#007bff',
      secondary: '#6c757d',
      success: '#28a745',
      warning: '#ffc107',
      danger: '#dc3545',
      light: '#f8f9fa',
      dark: '#343a40'
    }
  };

  return (
    <div {...styles.container}>
      {/* Content Area - Scrollable */}
      <div {...styles.contentArea}>
        {/* Page Header Section */}
        <section {...styles.headerSection}>
          <div {...styles.headerContent}>
            <div {...styles.headerIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
            <div {...styles.headerText}>
              <h1 {...styles.headerTitle}>Document Approval Page</h1>
              <p {...styles.headerSubtitle}>
                Comprehensive document approval system with workflow management and audit trails
              </p>
            </div>
          </div>
        </section>

        {/* Statistics Cards Section - Hybrid Bootstrap + Pure CSS */}
        <section {...styles.statsSection}>
          <Row {...styles.statsGrid}>
            <Col {...styles.statsCol}>
              <div {...styles.statsCard} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div className="card-body text-center">
                  <div className="d-flex align-items-center justify-content-center mb-3">
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #FFE8CC 0%, #FFA500 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#000000'
                    }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12,6 12,12 16,14" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="h2 mb-1 text-dark font-weight-bold">{stats.pendingApprovals}</h3>
                  <p className="text-muted mb-0 small">Pending Approvals</p>
                </div>
              </div>
            </Col>

            <Col {...styles.statsCol}>
              <div {...styles.statsCard} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div className="card-body text-center">
                  <div className="d-flex align-items-center justify-content-center mb-3">
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #E8F5E8 0%, #4CAF50 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF'
                    }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 12l2 2 4-4" />
                        <circle cx="12" cy="12" r="9" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="h2 mb-1 text-dark font-weight-bold">{stats.approvedToday}</h3>
                  <p className="text-muted mb-0 small">Approved Today</p>
                </div>
              </div>
            </Col>

            <Col {...styles.statsCol}>
              <div {...styles.statsCard} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div className="card-body text-center">
                  <div className="d-flex align-items-center justify-content-center mb-3">
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #FEE2E2 0%, #F44336 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF'
                    }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <polygon points="10,8 16,12 10,16 10,8" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="h2 mb-1 text-dark font-weight-bold">{stats.overdueApprovals}</h3>
                  <p className="text-muted mb-0 small">Overdue Approvals</p>
                </div>
              </div>
            </Col>

            <Col {...styles.statsCol}>
              <div {...styles.statsCard} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                                          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                <div className="card-body text-center">
                  <div className="d-flex align-items-center justify-content-center mb-3">
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #E3F2FD 0%, #2196F3 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#FFFFFF'
                    }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                      </svg>
                    </div>
                  </div>
                  <h3 className="h2 mb-1 text-dark font-weight-bold">{stats.totalApprovals}</h3>
                  <p className="text-muted mb-0 small">Total Approvals</p>
                </div>
              </div>
            </Col>
          </Row>
        </section>

        {/* Search and Filter Section - Hybrid Bootstrap */}
        <section className="mb-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded"
               style={{ backgroundColor: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
            <div className="d-flex align-items-center gap-2" style={{ minWidth: '300px', flex: '1 1 400px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search by document title, number, or requester..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ borderColor: '#dee2e6', borderRadius: '6px' }}
              />
              <button
                style={{
                  ...styles.actionButton.style,
                  backgroundColor: styles.theme.primary,
                  color: 'white',
                  padding: '8px 12px'
                }}
                aria-label="Search approvals"
              >
                <span {...styles.buttonIcon}>🔍</span>
                Search
              </button>
            </div>

            <div className="d-flex align-items-center gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="form-select"
                style={{ minWidth: '160px', borderColor: '#dee2e6', borderRadius: '6px' }}
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending Approvals</option>
                <option value="approved">Approved Documents</option>
                <option value="rejected">Rejected Documents</option>
                <option value="overdue">Overdue Approvals</option>
              </select>

              <button
                onClick={() => { loadApprovalData(); loadStats(); }}
                style={{
                  ...styles.actionButton.style,
                  backgroundColor: styles.theme.secondary,
                  color: 'white',
                  padding: '8px 12px'
                }}
                aria-label="Refresh data"
              >
                <span {...styles.buttonIcon}>🔄</span>
                Refresh
              </button>
            </div>
          </div>
        </section>

        {/* Data Display Section - Sortable Table */}
        <section className="mb-4">
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading approvals...</p>
            </div>
          ) : (
            <div className="table-responsive" style={{
              backgroundColor: 'white',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              overflow: 'hidden'
            }}>
              <SortableApprovalTable
                approvals={filteredApprovals}
                processingAction={processingAction}
                onApprovalAction={handleApprovalAction}
                loading={loading}
              />
            </div>
          )}
        </section>

        {/* Chatbot Section */}
        <section className="mt-4">
          <div className="card border-0 shadow-sm" style={{ borderRadius: '12px' }}>
            <div className="card-body">
              <ApprovalWorkflowChatbot />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

// Sortable Table Component
const SortableApprovalTable = ({ approvals, processingAction, onApprovalAction }) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'deadline_at',
    direction: 'asc'
  });

  const sortedApprovals = React.useMemo(() => {
    let sortableItems = [...approvals];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'created_at' || sortConfig.key === 'deadline_at') {
          aValue = aValue ? new Date(aValue) : new Date(0);
          bValue = bValue ? new Date(bValue) : new Date(0);
        } else if (typeof aValue === 'string' && typeof bValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        } else if (aValue === null || aValue === undefined) {
          aValue = '';
        } else if (bValue === null || bValue === undefined) {
          bValue = '';
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [approvals, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortArrow = (columnKey) => {
    if (sortConfig.key === columnKey) {
      return sortConfig.direction === 'asc' ? ' ▲' : ' ▼';
    }
    return ' ⇅';
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'approved': return { bg: '#d4edda', text: '#155724', label: 'Approved' };
      case 'rejected': return { bg: '#f8d7da', text: '#721c24', label: 'Rejected' };
      case 'pending': return { bg: '#fff3cd', text: '#856404', label: 'Pending' };
      default: return { bg: '#e2e3e5', text: '#383d41', label: 'Unknown' };
    }
  };

  // Show empty state if no approvals
  if (sortedApprovals.length === 0) {
    return (
      <div className="text-center py-5">
        <div className="display-1 text-muted mb-3">📋</div>
        <h4 className="text-muted">No approvals found</h4>
        <p className="text-muted mb-0">
          There are currently no document approvals assigned to you.
        </p>
      </div>
    );
  }

  return (
    <table className="table table-hover mb-0" style={{ fontSize: '0.875rem' }}>
      <thead style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 10, 
        backgroundColor: '#f8f9fa',
        color: '#343a40'
      }}>
        <tr>
          <th className="sortable-header" onClick={() => requestSort('document_title')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Document Title {getSortArrow('document_title')}
          </th>
          <th className="sortable-header" onClick={() => requestSort('document_number')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Number {getSortArrow('document_number')}
          </th>
          <th className="sortable-header" onClick={() => requestSort('version')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Version {getSortArrow('version')}
          </th>
          <th className="sortable-header" onClick={() => requestSort('requester_name')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Requester {getSortArrow('requester_name')}
          </th>
          <th className="sortable-header" onClick={() => requestSort('created_at')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Created {getSortArrow('created_at')}
          </th>
          <th className="sortable-header" onClick={() => requestSort('deadline_at')} style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>
            Deadline {getSortArrow('deadline_at')}
          </th>
          <th style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>Status</th>
          <th style={{ backgroundColor: '#f8f9fa', color: '#343a40', borderBottom: '2px solid #dee2e6' }}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {sortedApprovals.map((approval) => {
          const statusStyle = getStatusVariant(approval.status);
          const deadlineDate = new Date(approval.deadline_at);
          const isOverdue = approval.deadline_at && deadlineDate < new Date() && approval.status === 'pending';

          return (
            <tr key={approval.id}>
              <td><strong className="text-dark">{approval.document_title || "Untitled Document"}</strong></td>
              <td className="text-muted">{approval.document_number || "N/A"}</td>
              <td className="text-muted">
                v{approval.document_version_major || 1}.{approval.document_version_minor || 0}
                {approval.document_version_revision && `.${approval.document_version_revision}`}
              </td>
              <td className="text-muted">{approval.requester_name || "Unknown"}</td>
              <td className="text-muted">{new Date(approval.created_at).toLocaleDateString()}</td>
              <td className={`text-${isOverdue ? 'danger' : 'muted'}`}>
                {approval.deadline_at ? deadlineDate.toLocaleDateString() : "No deadline"}
                {isOverdue && <div className="small text-danger fw-bold">⚠ OVERDUE</div>}
              </td>
              <td>
                <span className="badge" style={{ backgroundColor: statusStyle.bg, color: statusStyle.text }}>
                  {statusStyle.label}
                </span>
              </td>
              <td>
                {approval.status === "pending" && (
                  <div className="d-flex gap-1 flex-wrap">
                    <button className="btn btn-sm btn-success" onClick={() => onApprovalAction(approval.id, "approved")} disabled={processingAction === approval.id}>
                      ✓ Approve
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => onApprovalAction(approval.id, "rejected")} disabled={processingAction === approval.id}>
                      ✗ Reject
                    </button>
                    <button className="btn btn-sm btn-secondary" onClick={() => window.open(`/all-documents?doc=${approval.document_id}`, "_blank")}>
                      👁 View
                    </button>
                  </div>
                )}
                {approval.status !== "pending" && (
                  <button className="btn btn-sm btn-primary" onClick={() => window.open(`/all-documents?doc=${approval.document_id}`, "_blank")}>
                    👁 View Document
                  </button>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

// Chatbot Component
const ApprovalWorkflowChatbot = () => {
  const [messages, setMessages] = useState([{
    id: 1,
    text: "Hello! I'm here to help you with document approval workflows...",
    sender: "bot",
    timestamp: new Date(),
  }]);
  const [newMessage, setNewMessage] = useState("");

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setMessages(prev => [...prev, { id: prev.length + 1, text: newMessage, sender: "user", timestamp: new Date() }]);
    setNewMessage("");
    setTimeout(() => setMessages(prev => [...prev, {
      id: prev.length + 2,
      text: "I understand you're asking about document approval workflows...",
      sender: "bot",
      timestamp: new Date()
    }]), 1000);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
        <h5 className="h5 mb-0 text-dark" style={{ fontWeight: '600' }}>Approval Workflow Assistant</h5>
        <span className="badge bg-success rounded-pill" style={{ fontSize: '0.7em' }}>● Online</span>
      </div>
      <div className="mb-3" style={{ maxHeight: '300px', overflowY: 'auto', padding: '8px' }}>
        {messages.map((message) => (
          <div key={message.id} className={`d-flex justify-content-${message.sender === 'user' ? 'end' : 'start'} mb-2`}>
            <div style={{
              backgroundColor: message.sender === 'user' ? '#007bff' : '#f8f9fa',
              color: message.sender === 'user' ? 'white' : '#495057',
              borderRadius: message.sender === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              padding: '8px 12px',
              maxWidth: '80%',
              wordWrap: 'break-word'
            }}>
              <p className="mb-1" style={{ margin: 0 }}>{message.text}</p>
              <small className="small text-muted" style={{ fontSize: '0.7em' }}>
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </small>
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={handleSendMessage} className="d-flex gap-2 pt-3 border-top">
        <input
          type="text"
          className="form-control flex-grow-1"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Ask about approval workflows..."
          style={{ borderRadius: '25px', borderColor: '#dee2e6', padding: '8px 16px' }}
        />
        <button type="submit" style={{
          padding: '8px 16px',
          borderRadius: '25px',
          border: '1px solid #ddd',
          backgroundColor: '#007bff',
          color: 'white',
          cursor: 'pointer',
          fontSize: '14px'
        }}>
          Send
        </button>
      </form>
    </div>
  );
};

export default DocumentApprovalPage;
