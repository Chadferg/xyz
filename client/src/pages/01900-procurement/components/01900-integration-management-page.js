/**
 * Integration Management Page Component
 * Dashboard for managing multi-source tender integrations
 * - OCDS API integration
 * - eTenders portal integration
 * - CSD supplier verification integration
 */

import React, { useState, useEffect, useCallback } from "react";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const IntegrationManagementPage = () => {
  // State management
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [integrations, setIntegrations] = useState([]);
  const [syncHistory, setSyncHistory] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [errors, setErrors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Modal states
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [showTestModal, setShowTestModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Integration status options
  const statusOptions = [
    { value: "all", label: "All Statuses", color: "secondary" },
    { value: "active", label: "Active", color: "success" },
    { value: "inactive", label: "Inactive", color: "secondary" },
    { value: "error", label: "Error", color: "danger" },
    { value: "syncing", label: "Syncing", color: "info" },
  ];

  // Integration type options
  const typeOptions = [
    { value: "all", label: "All Types", icon: "bi-collection" },
    { value: "api", label: "API", icon: "bi-cloud" },
    { value: "web_scraping", label: "Web Scraping", icon: "bi-globe" },
  ];

  // Initialize Supabase and get current user
  useEffect(() => {
    let isMounted = true;
    const initializeAuth = async () => {
      try {
        console.log("[IntegrationManagement] Initializing Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);

          // Get current user session
          const {
            data: { session },
            error: sessionError,
          } = await client.auth.getSession();
          if (sessionError) {
            console.error(
              "[IntegrationManagement] Error getting session:",
              sessionError
            );
            return;
          }

          if (session?.user && isMounted) {
            setCurrentUser(session.user);
            console.log(
              "[IntegrationManagement] Current user:",
              session.user.id
            );
          }
        }
      } catch (error) {
        console.error(
          "[IntegrationManagement] Error initializing Supabase:",
          error
        );
      }
    };
    initializeAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error(
          "[IntegrationManagement] Error initializing settings:",
          err
        );
      }
    };
    initSettings();
  }, []);

  // Fetch integrations data
  const fetchIntegrations = useCallback(async () => {
    if (!supabaseClient) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log("[IntegrationManagement] Fetching integrations...");

      const { data, error } = await supabaseClient
        .from('integration_sources')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setIntegrations(data || []);
    } catch (error) {
      console.error("[IntegrationManagement] Error fetching integrations:", error);
      setError("Failed to load integrations. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [supabaseClient]);

  // Fetch sync history
  const fetchSyncHistory = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from('integration_sync_history')
        .select(`
          *,
          integration_sources (
            source_id,
            name
          )
        `)
        .order('start_time', { ascending: false })
        .limit(20);

      if (error) throw error;

      setSyncHistory(data || []);
    } catch (error) {
      console.error("[IntegrationManagement] Error fetching sync history:", error);
    }
  }, [supabaseClient]);

  // Fetch metrics
  const fetchMetrics = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from('integration_metrics')
        .select(`
          *,
          integration_sources (
            source_id,
            name
          )
        `)
        .order('metric_date', { ascending: false })
        .limit(30);

      if (error) throw error;

      setMetrics(data || []);
    } catch (error) {
      console.error("[IntegrationManagement] Error fetching metrics:", error);
    }
  }, [supabaseClient]);

  // Fetch errors
  const fetchErrors = useCallback(async () => {
    if (!supabaseClient) return;

    try {
      const { data, error } = await supabaseClient
        .from('integration_error_logs')
        .select(`
          *,
          integration_sources (
            source_id,
            name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      setErrors(data || []);
    } catch (error) {
      console.error("[IntegrationManagement] Error fetching errors:", error);
    }
  }, [supabaseClient]);

  // Fetch all data when dependencies are ready
  useEffect(() => {
    if (supabaseClient) {
      fetchIntegrations();
      fetchSyncHistory();
      fetchMetrics();
      fetchErrors();
    }
  }, [supabaseClient, fetchIntegrations, fetchSyncHistory, fetchMetrics, fetchErrors]);

  // Filter integrations
  const filteredIntegrations = integrations.filter((integration) => {
    const matchesStatus =
      statusFilter === "all" || integration.status === statusFilter;

    const matchesType =
      typeFilter === "all" || integration.integration_type === typeFilter;

    return matchesStatus && matchesType;
  });

  // Calculate statistics
  const stats = {
    totalIntegrations: integrations.length,
    activeIntegrations: integrations.filter((i) => i.status === "active").length,
    errorIntegrations: integrations.filter((i) => i.status === "error").length,
    totalSyncs: syncHistory.length,
    successfulSyncs: syncHistory.filter((s) => s.status === "completed").length,
    failedSyncs: syncHistory.filter((s) => s.status === "failed").length,
    avgSyncDuration: syncHistory.length > 0
      ? (syncHistory.reduce((sum, s) => sum + (s.duration_seconds || 0), 0) / syncHistory.length).toFixed(1)
      : "0.0",
  };

  // Handle integration configuration
  const handleConfigureIntegration = (integration) => {
    setSelectedIntegration(integration);
    setShowConfigModal(true);
  };

  // Handle sync trigger
  const handleTriggerSync = (integration) => {
    setSelectedIntegration(integration);
    setShowSyncModal(true);
  };

  // Handle test connection
  const handleTestConnection = (integration) => {
    setSelectedIntegration(integration);
    setShowTestModal(true);
  };

  // Handle status change
  const handleStatusChange = async (integration, newStatus) => {
    try {
      const { error } = await supabaseClient
        .from('integration_sources')
        .update({
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', integration.id);

      if (error) throw error;

      // Update local state
      setIntegrations((prev) =>
        prev.map((i) =>
          i.id === integration.id
            ? { ...i, status: newStatus, updated_at: new Date().toISOString() }
            : i
        )
      );

      addToast({
        title: "Status Updated",
        message: `${integration.name} status changed to ${newStatus}`,
        variant: "success",
      });
    } catch (error) {
      console.error("[IntegrationManagement] Error updating status:", error);
      addToast({
        title: "Error",
        message: "Failed to update integration status",
        variant: "danger",
      });
    }
  };

  // Add toast notification
  const addToast = (toast) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...toast, id, show: true }]);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Custom CSS styles
  const styles = {
    container: {
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      padding: '20px',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      padding: '16px',
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    title: {
      margin: 0,
      color: '#333',
      fontWeight: 600
    },
    subtitle: {
      margin: '4px 0 0 0',
      color: '#666',
      fontSize: '14px'
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: '1px solid #ddd',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      color: 'white'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      color: 'white'
    },
    buttonInfo: {
      backgroundColor: '#17a2b8',
      color: 'white'
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
      color: 'white'
    },
    buttonWarning: {
      backgroundColor: '#ffc107',
      color: '#212529'
    },
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: 'white',
      padding: '16px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    },
    statIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    statTitle: {
      margin: '0 0 8px 0',
      fontSize: '14px',
      color: '#666'
    },
    statValue: {
      margin: '0 0 4px 0',
      fontSize: '20px',
      fontWeight: 'bold'
    },
    statSubtitle: {
      margin: 0,
      fontSize: '12px',
      color: '#999'
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    cardHeader: {
      padding: '16px',
      borderBottom: '1px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px 8px 0 0'
    },
    cardTitle: {
      margin: 0,
      fontSize: '18px',
      color: '#333'
    },
    cardBody: {
      padding: '16px'
    },
    formGroup: {
      marginBottom: '16px'
    },
    formLabel: {
      display: 'block',
      marginBottom: '4px',
      fontWeight: '500',
      color: '#333'
    },
    formControl: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px'
    },
    formSelect: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      fontSize: '14px',
      backgroundColor: 'white'
    },
    row: {
      display: 'flex',
      flexWrap: 'wrap',
      margin: '0 -8px'
    },
    col: {
      padding: '0 8px',
      flex: 1,
      minWidth: '200px'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: 'white'
    },
    tableHeader: {
      backgroundColor: 'white',
      borderBottom: '2px solid #dee2e6'
    },
    tableHeaderCell: {
      padding: '12px 16px',
      textAlign: 'left',
      fontWeight: '600',
      color: '#000000',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableBody: {
      backgroundColor: 'white'
    },
    tableRow: {
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    tableCell: {
      padding: '12px 16px',
      verticalAlign: 'top',
      color: '#000000'
    },
    badge: {
      display: 'inline-block',
      padding: '4px 8px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    badgeSuccess: {
      backgroundColor: '#d4edda',
      color: '#155724'
    },
    badgeDanger: {
      backgroundColor: '#f8d7da',
      color: '#721c24'
    },
    badgeWarning: {
      backgroundColor: '#fff3cd',
      color: '#856404'
    },
    badgeInfo: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto'
    },
    modalHeader: {
      padding: '16px 24px',
      borderBottom: '1px solid #eee',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: 0,
      fontSize: '18px',
      fontWeight: '500'
    },
    modalClose: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#999'
    },
    modalBody: {
      padding: '24px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #eee',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '12px'
    },
    spinner: {
      display: 'inline-block',
      width: '20px',
      height: '20px',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    '@keyframes spin': {
      '0%': { transform: 'rotate(0deg)' },
      '100%': { transform: 'rotate(360deg)' }
    }
  };

  if (isLoading && integrations.length === 0) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '300px'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={styles.spinner}></div>
          <div style={{ marginTop: '12px' }}>Loading Integration Management...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Accordion Component */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h4 style={styles.title}>
            <span style={{ marginRight: '8px' }}>🔗</span>Integration Management
          </h4>
          <p style={styles.subtitle}>
            Multi-source tender integration dashboard for OCDS, eTenders, and CSD systems
          </p>
        </div>
        <div style={styles.buttonGroup}>
          <button
            style={{...styles.button, ...styles.buttonInfo}}
            title="Refresh integration data"
            onClick={() => {
              fetchIntegrations();
              fetchSyncHistory();
              fetchMetrics();
              fetchErrors();
            }}
            disabled={isLoading}
          >
            <span>🔄</span>
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div style={{
          backgroundColor: '#f8d7da',
          color: '#721c24',
          padding: '12px',
          borderRadius: '4px',
          marginBottom: '24px',
          border: '1px solid #f5c6cb'
        }}>
          {error}
          <button
            style={{
              float: 'right',
              background: 'none',
              border: 'none',
              color: '#721c24',
              cursor: 'pointer',
              fontSize: '18px'
            }}
            onClick={() => setError(null)}
          >
            ×
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      <div style={styles.statsContainer}>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#007bff'}}>🔗</div>
          <h6 style={styles.statTitle}>Total Integrations</h6>
          <h4 style={{...styles.statValue, color: '#007bff'}}>{stats.totalIntegrations}</h4>
          <small style={styles.statSubtitle}>Configured sources</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#28a745'}}>✅</div>
          <h6 style={styles.statTitle}>Active</h6>
          <h4 style={{...styles.statValue, color: '#28a745'}}>{stats.activeIntegrations}</h4>
          <small style={styles.statSubtitle}>Running integrations</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#dc3545'}}>❌</div>
          <h6 style={styles.statTitle}>Errors</h6>
          <h4 style={{...styles.statValue, color: '#dc3545'}}>{stats.errorIntegrations}</h4>
          <small style={styles.statSubtitle}>Failed integrations</small>
        </div>
        <div style={styles.statCard}>
          <div style={{...styles.statIcon, color: '#17a2b8'}}>📊</div>
          <h6 style={styles.statTitle}>Avg Sync Time</h6>
          <h4 style={{...styles.statValue, color: '#17a2b8'}}>{stats.avgSyncDuration}s</h4>
          <small style={styles.statSubtitle}>Average duration</small>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={styles.card}>
        <div style={styles.cardBody}>
          <div style={styles.row}>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Status</label>
                <select
                  style={styles.formSelect}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Type</label>
                <select
                  style={styles.formSelect}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  {typeOptions.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>&nbsp;</label>
                <button
                  style={{...styles.button, width: '100%'}}
                  onClick={() => {
                    setStatusFilter("all");
                    setTypeFilter("all");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '12px'
          }}>
            <small style={{ color: '#666' }}>
              Showing {filteredIntegrations.length} of {integrations.length} integrations
            </small>
          </div>
        </div>
      </div>

      {/* Integration Sources Table */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={styles.cardTitle}>
            <span style={{ marginRight: '8px' }}>🔗</span>Integration Sources
          </h5>
        </div>
        <div style={styles.cardBody}>
          {filteredIntegrations.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔗</div>
              <p style={{ color: '#666' }}>
                No integrations found matching your criteria.
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    <th style={styles.tableHeaderCell}>Source</th>
                    <th style={styles.tableHeaderCell}>Type</th>
                    <th style={styles.tableHeaderCell}>Status</th>
                    <th style={styles.tableHeaderCell}>Last Sync</th>
                    <th style={styles.tableHeaderCell}>Sync Interval</th>
                    <th style={styles.tableHeaderCell}>Rate Limit</th>
                    <th style={{...styles.tableHeaderCell, width: '200px'}}>Actions</th>
                  </tr>
                </thead>
                <tbody style={styles.tableBody}>
                  {filteredIntegrations.map((integration) => (
                    <tr key={integration.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>{integration.name}</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {integration.description}
                          </small>
                          {integration.base_url && (
                            <div>
                              <small style={{ color: '#999' }}>
                                {integration.base_url}
                              </small>
                            </div>
                          )}
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: integration.integration_type === 'api' ? '#d1ecf1' : '#e2e3e5',
                          color: integration.integration_type === 'api' ? '#0c5460' : '#383d41'
                        }}>
                          {integration.integration_type}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: statusOptions.find(s => s.value === integration.status)?.color === 'success' ? '#d4edda' :
                                         statusOptions.find(s => s.value === integration.status)?.color === 'danger' ? '#f8d7da' :
                                         statusOptions.find(s => s.value === integration.status)?.color === 'warning' ? '#fff3cd' :
                                         statusOptions.find(s => s.value === integration.status)?.color === 'info' ? '#d1ecf1' :
                                         '#e2e3e5',
                          color: statusOptions.find(s => s.value === integration.status)?.color === 'success' ? '#155724' :
                                 statusOptions.find(s => s.value === integration.status)?.color === 'danger' ? '#721c24' :
                                 statusOptions.find(s => s.value === integration.status)?.color === 'warning' ? '#856404' :
                                 statusOptions.find(s => s.value === integration.status)?.color === 'info' ? '#0c5460' :
                                 '#383d41'
                        }}>
                          {integration.status}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          {integration.last_sync_at ? (
                            <>
                              <strong>
                                {new Date(integration.last_sync_at).toLocaleDateString()}
                              </strong>
                              <br />
                              <small style={{ color: '#666' }}>
                                {new Date(integration.last_sync_at).toLocaleTimeString()}
                              </small>
                            </>
                          ) : (
                            <span style={{ color: '#999' }}>Never</span>
                          )}
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>{integration.sync_interval_minutes}m</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {Math.round(integration.sync_interval_minutes / 60 * 10) / 10}h
                          </small>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>{integration.rate_limit_per_minute}/min</strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {integration.timeout_seconds}s timeout
                          </small>
                        </div>
                      </td>
                      <td style={{...styles.tableCell, display: 'flex', gap: '4px'}}>
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#f8f9fa',
                              color: '#6c757d',
                              border: '1px solid #6c757d',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleConfigureIntegration(integration)}
                            title="Configure integration"
                          >
                            ⚙️
                          </button>

                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#007bff',
                              color: 'white',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleTestConnection(integration)}
                            title="Test connection"
                          >
                            🧪
                          </button>

                          <button
                            style={{
                              ...styles.button,
                              backgroundColor: '#28a745',
                              color: 'white',
                              padding: '4px 8px',
                              fontSize: '12px'
                            }}
                            onClick={() => handleTriggerSync(integration)}
                            title="Trigger sync"
                          >
                            🔄
                          </button>

                          {integration.status === 'active' && (
                            <button
                              style={{
                                ...styles.button,
                                backgroundColor: '#ffc107',
                                color: '#212529',
                                padding: '4px 8px',
                                fontSize: '12px'
                              }}
                              onClick={() => handleStatusChange(integration, 'inactive')}
                              title="Deactivate integration"
                            >
                              ⏸️
                            </button>
                          )}

                          {integration.status === 'inactive' && (
                            <button
                              style={{
                                ...styles.button,
                                backgroundColor: '#28a745',
                                color: 'white',
                                padding: '4px 8px',
                                fontSize: '12px'
                              }}
                              onClick={() => handleStatusChange(integration, 'active')}
                              title="Activate integration"
                            >
                              ▶️
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Sync History */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h5 style={styles.cardTitle}>
            <span style={{ marginRight: '8px' }}>📋</span>Recent Sync History
          </h5>
        </div>
        <div style={styles.cardBody}>
          {syncHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
              <p style={{ color: '#666' }}>
                No sync history available.
              </p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={styles.table}>
                <thead style={styles.tableHeader}>
                  <tr>
                    <th style={styles.tableHeaderCell}>Source</th>
                    <th style={styles.tableHeaderCell}>Type</th>
                    <th style={styles.tableHeaderCell}>Status</th>
                    <th style={styles.tableHeaderCell}>Duration</th>
                    <th style={styles.tableHeaderCell}>Records</th>
                    <th style={styles.tableHeaderCell}>Start Time</th>
                  </tr>
                </thead>
                <tbody style={styles.tableBody}>
                  {syncHistory.slice(0, 10).map((sync) => (
                    <tr key={sync.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>
                        <strong>{sync.integration_sources?.name || 'Unknown'}</strong>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: '#e2e3e5',
                          color: '#383d41'
                        }}>
                          {sync.sync_type}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: sync.status === 'completed' ? '#d4edda' :
                                         sync.status === 'failed' ? '#f8d7da' :
                                         sync.status === 'running' ? '#d1ecf1' :
                                         '#fff3cd',
                          color: sync.status === 'completed' ? '#155724' :
                                 sync.status === 'failed' ? '#721c24' :
                                 sync.status === 'running' ? '#0c5460' :
                                 '#856404'
                        }}>
                          {sync.status}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        {sync.duration_seconds ? `${sync.duration_seconds}s` : '-'}
                      </td>
                      <td style={styles.tableCell}>
                        {sync.records_processed || 0}
                      </td>
                      <td style={styles.tableCell}>
                        <div>
                          <strong>
                            {new Date(sync.start_time).toLocaleDateString()}
                          </strong>
                          <br />
                          <small style={{ color: '#666' }}>
                            {new Date(sync.start_time).toLocaleTimeString()}
                          </small>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default IntegrationManagementPage;
