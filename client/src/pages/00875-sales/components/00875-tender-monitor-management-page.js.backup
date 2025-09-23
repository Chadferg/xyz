import React, { useState, useEffect, useCallback } from 'react';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";

// --- CSS Imports ---
import "@common-css/lib/00200-bootstrap.min.css";
import "@common-css/base/00200-all-base.css";
import "@common-css/components/00200-all-components.css";
import "@common-css/components/00200-all-button-styles.css";
import "@common-css/components/00200-all-modal-styles.css";
import "@common-css/themes/00200-ui-display-settings.css";
import "@common-css/components/00200-all-accordion.css";
import "@common-css/components/00200-all-style.css";
import "@common-css/pages/00200-all-pages-style.css";
import "@common/css/animations/00200-loading-animation.css";
import "../../common/css/pages/01900-procurement/01900-procurement.css";
// --- End CSS Imports ---

const TenderMonitorManagement = () => {
  const { closeModal } = useModal();
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [monitors, setMonitors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [monitorMetrics, setMonitorMetrics] = useState({});

  // Government Classification Filters (same as PopulateTendersModal)
  const [filters, setFilters] = useState({
    productCategory: '',
    issuingOrganization: '',
    province: '',
    tenderValue: '',
    procurementMethod: ''
  });

  // Government-defined classification data
  const governmentCategories = [
    { value: '53131601', label: 'Sanitary napkins', unspsc: '53131601 - Sanitary napkins' },
    { value: '53131603', label: 'Sanitary pads/tampons', unspsc: '53131601 - Sanitary napkins or pads' },
    { value: '42141500', label: 'Medical disposable supplies', unspsc: '42141500 - Medical disposable supplies' },
    { value: '85111600', label: 'Health education', unspsc: '85111600 - Health education' },
    { value: '85101701', label: 'School supplies', unspsc: '60121000 - School supplies' },
    { value: '93141501', label: 'Hygiene products', unspsc: '53131600 - Feminine hygiene products' },
    { value: '85111500', label: 'Womens health services', unspsc: '85111500 - Womens health services' }
  ];

  const issuingOrganizations = [
    { value: 'hospitals', label: 'Hospitals & Medical Facilities' },
    { value: 'schools', label: 'Schools & Educational Institutions' },
    { value: 'government', label: 'Government Departments' },
    { value: 'provincial-health', label: 'Provincial Health Departments' },
    { value: 'provincial-education', label: 'Provincial Education Departments' },
    { value: 'municipalities', label: 'Local Municipalities' },
    { value: 'ngos', label: 'NGOs & Health Organizations' }
  ];

  const southAfricanProvinces = [
    { value: 'all', label: 'All Provinces' },
    { value: 'gauteng', label: 'Gauteng' },
    { value: 'western-cape', label: 'Western Cape' },
    { value: 'kwazulu-natal', label: 'KwaZulu-Natal' },
    { value: 'eastern-cape', label: 'Eastern Cape' },
    { value: 'limpopo', label: 'Limpopo' },
    { value: 'mpumalanga', label: 'Mpumalanga' },
    { value: 'north-west', label: 'North West' },
    { value: 'northern-cape', label: 'Northern Cape' },
    { value: 'free-state', label: 'Free State' }
  ];

  const procurementMethods = [
    { value: '', label: 'Any Method' },
    { value: 'open', label: 'Open Tender' },
    { value: 'closed', label: 'Closed Tender' },
    { value: 'restricted', label: 'Restricted Tender' },
    { value: 'negotiated', label: 'Negotiated Procedure' },
    { value: 'competitive', label: 'Competitive Bidding' }
  ];

  const tenderValueRanges = [
    { value: '', label: 'Any Value' },
    { value: '0-10000', label: 'R0 - R10,000' },
    { value: '10000-50000', label: 'R10,000 - R50,000' },
    { value: '50000-250000', label: 'R50,000 - R250,000' },
    { value: '250000-1000000', label: 'R250,000 - R1,000,000' },
    { value: '1000000+', label: 'Over R1,000,000' }
  ];

  const monitorFrequencies = [
    { value: 'hourly', label: 'Every Hour (High Priority)' },
    { value: 'daily', label: 'Once Daily' },
    { value: 'weekly', label: 'Weekly (Mondays)' }
  ];

  // Initialize Supabase Client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function" && isMounted) {
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[TenderMonitorManagement] Failed to get valid Supabase client instance.");
        }
      } catch (error) {
        console.error("[TenderMonitorManagement] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // Load monitors and notifications
  useEffect(() => {
    if (supabaseClient) {
      fetchMonitors();
      fetchNotifications();
      fetchMetrics();
    }
  }, [supabaseClient]);

  const fetchMonitors = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/tender-integration/monitors');
      const result = await response.json();

      if (result.success) {
        setMonitors(result.data || []);
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error fetching monitors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/tender-integration/notifications');
      const result = await response.json();

      if (result.success) {
        setNotifications(result.data || []);
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error fetching notifications:', error);
    }
  };

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/tender-integration/metrics');
      const result = await response.json();

      if (result.success) {
        setMonitorMetrics(result.data || {});
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error fetching metrics:', error);
    }
  };

  const handleCreateMonitor = () => {
    setEditingMonitor(null);
    setFilters({
      productCategory: '',
      issuingOrganization: '',
      province: '',
      tenderValue: '',
      procurementMethod: ''
    });
    setModalVisible(true);
  };

  const handleEditMonitor = (monitor) => {
    setEditingMonitor(monitor);
    setFilters(monitor.filters || {
      productCategory: '',
      issuingOrganization: '',
      province: '',
      tenderValue: '',
      procurementMethod: ''
    });
    setModalVisible(true);
  };

  const handleDeleteMonitor = async (monitorId) => {
    if (!confirm('Are you sure you want to delete this tender monitor?')) return;

    try {
      const response = await fetch(`/api/tender-integration/monitors/${monitorId}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        alert('Monitor deleted successfully');
        fetchMonitors();
        fetchMetrics();
      } else {
        alert('Failed to delete monitor: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error deleting monitor:', error);
      alert('Failed to delete monitor');
    }
  };

  const handleSaveMonitor = async () => {
    if (!filters.productCategory && !filters.issuingOrganization && !filters.province) {
      alert('Please select at least one filter criteria (product category, issuing organization, or province)');
      return;
    }

    const monitorData = {
      name: editingMonitor ? editingMonitor.name : `Tender Monitor ${new Date().toLocaleTimeString()}`,
      description: `Monitor for ${Object.values(filters).filter(v => v).join(', ')} tenders`,
      frequency: editingMonitor?.frequency || 'daily',
      filters: {
        productCategories: filters.productCategory ? [filters.productCategory] : [],
        issuingOrganizations: filters.issuingOrganization ? [filters.issuingOrganization] : [],
        provinces: filters.province && filters.province !== 'all' ? [filters.province] : ['all'],
        valueRange: filters.tenderValue,
        procurementMethods: filters.procurementMethod ? [filters.procurementMethod] : []
      },
      user_ids: [],
      is_active: true
    };

    try {
      let response, result;

      if (editingMonitor) {
        response = await fetch(`/api/tender-integration/monitors/${editingMonitor.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(monitorData)
        });
      } else {
        response = await fetch('/api/tender-integration/monitors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(monitorData)
        });
      }

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      result = await response.json();

      if (result.success) {
        alert(`${editingMonitor ? 'Monitor updated' : 'Monitor created'} successfully`);
        setModalVisible(false);
        fetchMonitors();
        fetchMetrics();
      } else {
        throw new Error(result.error || 'Unknown error');
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error saving monitor:', error);
      alert(`Failed to save monitor: ${error.message}`);
    }
  };

  const testMonitor = async () => {
    // Test the current filter configuration
    try {
      setLoading(true);
      const testConfig = {
        filters: {
          productCategories: filters.productCategory ? [filters.productCategory] : [],
          issuingOrganizations: filters.issuingOrganization ? [filters.issuingOrganization] : [],
          provinces: filters.province && filters.province !== 'all' ? [filters.province] : ['all'],
          valueRange: filters.tenderValue,
          procurementMethods: filters.procurementMethod ? [filters.procurementMethod] : []
        }
      };

      const response = await fetch('/api/tender-integration/test-monitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monitorConfig: testConfig })
      });

      const result = await response.json();

      if (result.success) {
        alert(`Test completed!\nFound ${result.data.tenders_found} matching tenders.\n\n${result.data.sample_tenders.length > 0 ?
          'Sample tenders: ' + result.data.sample_tenders.map(t => t.title).join(', ') : 'No sample tenders returned.'}`);
      } else {
        alert('Test failed: ' + (result.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('[TenderMonitorManagement] Error testing monitor:', error);
      alert('Failed to test monitor: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      await fetch(`/api/tender-integration/notifications/${notificationId}/read`, {
        method: 'PUT'
      });
      fetchNotifications();
    } catch (error) {
      console.error('[TenderMonitorManagement] Error marking notification read:', error);
    }
  };

  // Styles
  const styles = {
    container: {
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "20px",
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      backgroundColor: '#f8f9fa',
      minHeight: '100vh'
    },
    header: {
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    section: {
      backgroundColor: 'white',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      marginBottom: '24px'
    },
    sectionHeader: {
      padding: '16px 20px',
      borderBottom: '1px solid #eee',
      margin: 0,
      fontSize: '1.2rem',
      fontWeight: '600',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    sectionBody: {
      padding: '20px'
    },
    metricsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '16px',
      marginBottom: '20px'
    },
    metricCard: {
      backgroundColor: '#f8f9fa',
      padding: '16px',
      borderRadius: '6px',
      textAlign: 'center',
      border: '1px solid #dee2e6'
    },
    monitorList: {
      marginTop: '20px'
    },
    monitorCard: {
      padding: '16px',
      border: '1px solid #dee2e6',
      borderRadius: '6px',
      marginBottom: '12px',
      backgroundColor: 'white'
    },
    notificationItem: {
      padding: '12px',
      border: '1px solid #e9ecef',
      borderRadius: '4px',
      marginBottom: '8px',
      backgroundColor: 'white'
    },
    badge: {
      padding: '4px 8px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '500',
      display: 'inline-block',
      margin: '2px'
    },
    button: {
      padding: '8px 16px',
      border: '1px solid #007bff',
      borderRadius: '4px',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      margin: '0 4px'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      borderColor: '#6c757d'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      borderColor: '#28a745'
    },
    buttonDanger: {
      backgroundColor: '#dc3545',
      borderColor: '#dc3545'
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={{ margin: 0, color: '#000000' }}>
            <span style={{ marginRight: '8px' }}>📡</span>Automated Tender Monitoring
          </h2>
          <p style={{ margin: '8px 0 0 0', color: '#666' }}>
            Set up automated monitoring for government tenders in your designated categories and provinces
          </p>
        </div>
        <button style={styles.button} onClick={handleCreateMonitor}>
          <span>➕</span>Create Monitor
        </button>
      </div>

      {/* Metrics Dashboard */}
      <div style={styles.section}>
        <h3 style={styles.sectionHeader}>
          📊 Monitoring Dashboard
        </h3>
        <div style={styles.sectionBody}>
          <div style={styles.metricsGrid}>
            <div style={styles.metricCard}>
              <div style={{ fontSize: '24px', color: '#007bff', marginBottom: '4px' }}>📡</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{monitorMetrics.active_monitors || 0}</div>
              <div style={{ color: '#666', fontSize: '12px' }}>Active Monitors</div>
            </div>
            <div style={styles.metricCard}>
              <div style={{ fontSize: '24px', color: '#28a745', marginBottom: '4px' }}>🏷️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{monitorMetrics.cached_tenders || 0}</div>
              <div style={{ color: '#666', fontSize: '12px' }}>Cached Tenders</div>
            </div>
            <div style={styles.metricCard}>
              <div style={{ fontSize: '24px', color: '#ffc107', marginBottom: '4px' }}>🔔</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{notifications.filter(n => !n.is_read).length}</div>
              <div style={{ color: '#666', fontSize: '12px' }}>Unread Notifications</div>
            </div>
            <div style={styles.metricCard}>
              <div style={{ fontSize: '24px', color: '#6c757d', marginBottom: '4px' }}>⏱️</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{Math.floor((monitorMetrics.uptime || 0) / 3600)}</div>
              <div style={{ color: '#666', fontSize: '12px' }}>Hours Running</div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Monitors */}
      <div style={styles.section}>
        <h3 style={styles.sectionHeader}>
          🎯 Your Tender Monitors ({monitors.length})
          <button style={{...styles.button, fontSize: '12px'}} onClick={fetchMonitors} disabled={loading}>
            🔄 Refresh
          </button>
        </h3>
        <div style={styles.sectionBody}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>Loading monitors...</div>
          ) : monitors.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📡</div>
              <p style={{ color: '#666', marginBottom: '16px' }}>
                No tender monitors configured. Create your first monitor to receive automated notifications about new tenders in your specified categories.
              </p>
              <button style={styles.button} onClick={handleCreateMonitor}>
                <span>➕</span>Create First Monitor
              </button>
            </div>
          ) : (
            <div style={styles.monitorList}>
              {monitors.map(monitor => (
                <div key={monitor.id} style={styles.monitorCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <div>
                      <h4 style={{ margin: 0, color: '#000000' }}>{monitor.name}</h4>
                      <div style={{ color: '#666', fontSize: '14px', marginTop: '4px' }}>{monitor.description}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: monitor.is_active ? '#d4edda' : '#f8d7da',
                        color: monitor.is_active ? '#155724' : '#721c24'
                      }}>
                        {monitor.is_active ? 'Active' : 'Inactive'}
                      </span>
                      <span style={{
                        ...styles.badge,
                        backgroundColor: '#e2e3e5',
                        color: '#383d41'
                      }}>
                        {monitor.frequency}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <strong>Monitoring Filters:</strong>
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {monitor.filters?.productCategories?.map(cat => (
                        <span key={cat} style={{...styles.badge, backgroundColor: '#007bff', color: 'white'}}>
                          🏷️ {governmentCategories.find(c => c.value === cat)?.label || cat}
                        </span>
                      ))}
                      {monitor.filters?.issuingOrganizations?.map(org => (
                        <span key={org} style={{...styles.badge, backgroundColor: '#28a745', color: 'white'}}>
                          🏢 {issuingOrganizations.find(o => o.value === org)?.label || org}
                        </span>
                      ))}
                      {monitor.filters?.provinces?.filter(p => p !== 'all').map(prov => (
                        <span key={prov} style={{...styles.badge, backgroundColor: '#ffc107', color: '#212529'}}>
                          📍 {southAfricanProvinces.find(p => p.value === prov)?.label || prov}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <small style={{ color: '#666' }}>
                      Created: {new Date(monitor.created_at).toLocaleDateString()}
                    </small>
                    <div>
                      <button style={{...styles.button, fontSize: '12px'}} onClick={() => handleEditMonitor(monitor)}>
                        ✏️ Edit
                      </button>
                      <button style={{...styles.button, ...styles.buttonDanger, fontSize: '12px'}} onClick={() => handleDeleteMonitor(monitor.id)}>
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionHeader}>
            🔔 Recent Tender Notifications ({notifications.filter(n => !n.is_read).length} unread)
          </h3>
          <div style={styles.sectionBody}>
            {notifications.slice(0, 10).map(notification => (
              <div key={notification.id} style={{
                ...styles.notificationItem,
                borderLeft: notification.is_read ? '4px solid #dee2e6' : '4px solid #007bff'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <h5 style={{ margin: 0, color: '#000000', fontSize: '14px' }}>{notification.title}</h5>
                    <p style={{ margin: '4px 0', color: '#666', fontSize: '13px' }}>{notification.message}</p>
                    <small style={{ color: '#666' }}>
                      {new Date(notification.created_at).toLocaleString()}
                    </small>
                  </div>
                  {!notification.is_read && (
                    <button
                      style={{...styles.button, ...styles.buttonSecondary, fontSize: '12px'}}
                      onClick={() => markNotificationRead(notification.id)}
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monitor Configuration Modal */}
      {modalVisible && (
        <Modal>
          <div style={{
            maxWidth: "800px",
            margin: "0 auto",
            padding: "20px",
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}>
            <h2 style={{ color: "#000000", marginBottom: "10px" }}>
              {editingMonitor ? 'Edit Tender Monitor' : 'Create Tender Monitor'}
            </h2>
            <p style={{ color: "#666", marginBottom: "20px" }}>
              Configure automated monitoring for tenders matching your specified criteria
            </p>

            {/* Monitor Basic Settings */}
            <div style={{ marginBottom: "30px" }}>
              <h4 style={{ color: "#000000", marginBottom: "15px" }}>🔧 Monitor Settings</h4>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Monitor Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Sanitary Pad Tenders - All Provinces"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px"
                    }}
                    defaultValue={editingMonitor?.name || ''}
                  />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Check Frequency
                  </label>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px"
                    }}
                    value={editingMonitor?.frequency || 'daily'}
                  >
                    {monitorFrequencies.map(freq => (
                      <option key={freq.value} value={freq.value}>
                        {freq.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Government Classification Filters */}
            <div style={{
              backgroundColor: "#f8f9fa",
              padding: "20px",
              borderRadius: "8px",
              border: "1px solid #dee2e6",
              marginBottom: "30px"
            }}>
              <h4 style={{ color: "#000000", marginBottom: "15px" }}>🏛️ Tender Filters (Government Classifications)</h4>

              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "15px",
                marginBottom: "15px"
              }}>
                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Product Category (UNSPSC)
                  </label>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px",
                      backgroundColor: "white"
                    }}
                    value={filters.productCategory}
                    onChange={(e) => setFilters({...filters, productCategory: e.target.value})}
                  >
                    <option value="">Any Category</option>
                    {governmentCategories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Issuing Organization
                  </label>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px",
                      backgroundColor: "white"
                    }}
                    value={filters.issuingOrganization}
                    onChange={(e) => setFilters({...filters, issuingOrganization: e.target.value})}
                  >
                    <option value="">Any Organization</option>
                    {issuingOrganizations.map(org => (
                      <option key={org.value} value={org.value}>
                        {org.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Province/Region
                  </label>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px",
                      backgroundColor: "white"
                    }}
                    value={filters.province}
                    onChange={(e) => setFilters({...filters, province: e.target.value})}
                  >
                    {southAfricanProvinces.map(prov => (
                      <option key={prov.value} value={prov.value}>
                        {prov.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: "1 / 2" }}>
                  <label style={{ display: "block", marginBottom: "5px", fontWeight: "600" }}>
                    Tender Value Range
                  </label>
                  <select
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #ddd",
                      borderRadius: "4px",
                      fontSize: "14px",
                      backgroundColor: "white"
                    }}
                    value={filters.tenderValue}
                    onChange={(e) => setFilters({...filters, tenderValue: e.target.value})}
                  >
                    {tenderValueRanges.map(range => (
                      <option key={range.value} value={range.value}>
                        {range.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{
                backgroundColor: "#e7f3ff",
                padding: "12px 16px",
                borderRadius: "6px",
                marginTop: "15px",
                border: "1px solid #b3d9ff"
              }}>
                <strong style={{ color: "#0056b3" }}>Active Filters Preview:</strong>
                <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {filters.productCategory &&
                    <span style={{ fontSize: "12px", color: "#0056b3", backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "3px" }}>
                      🏷️ {governmentCategories.find(c => c.value === filters.productCategory)?.label}
                    </span>
                  }
                  {filters.issuingOrganization &&
                    <span style={{ fontSize: "12px", color: "#0056b3", backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "3px" }}>
                      🏢 {issuingOrganizations.find(o => o.value === filters.issuingOrganization)?.label}
                    </span>
                  }
                  {filters.province && filters.province !== 'all' &&
                    <span style={{ fontSize: "12px", color: "#0056b3", backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "3px" }}>
                      📍 {southAfricanProvinces.find(p => p.value === filters.province)?.label}
                    </span>
                  }
                  {filters.tenderValue &&
                    <span style={{ fontSize: "12px", color: "#0056b3", backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "3px" }}>
                      💰 {tenderValueRanges.find(v => v.value === filters.tenderValue)?.label}
                    </span>
                  }
                  {filters.procurementMethod &&
                    <span style={{ fontSize: "12px", color: "#0056b3", backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "3px" }}>
                      📋 {procurementMethods.find(m => m.value === filters.procurementMethod)?.label}
                    </span>
                  }
                  {!filters.productCategory && !filters.issuingOrganization && (filters.province === 'all' || !filters.province) && !filters.tenderValue && !filters.procurementMethod &&
                    <span style={{ fontSize: "12px", color: "#666", fontStyle: "italic" }}>
                      No filters selected - will monitor all tenders
                    </span>
                  }
                </div>
                <button type="button" style={{...styles.button, ...styles.buttonSecondary, marginTop: "15px"}} onClick={testMonitor}>
                  🧪 Test Monitor Configuration
                </button>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "20px" }}>
              <button
                type="button"
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setModalVisible(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                style={{...styles.button, ...styles.buttonSuccess}}
                onClick={handleSaveMonitor}
                disabled={!filters.productCategory && !filters.issuingOrganization && (!filters.province || filters.province === 'all')}
              >
                {editingMonitor ? 'Update Monitor' : 'Create Monitor'}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default TenderMonitorManagement;
