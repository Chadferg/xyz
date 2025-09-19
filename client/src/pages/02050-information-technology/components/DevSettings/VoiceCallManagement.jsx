import React, { useState, useEffect } from 'react';
import { message } from 'antd';
import { 
  PhoneOutlined, 
  ReloadOutlined,
  SearchOutlined,
  PlusOutlined,
  EditOutlined, 
  DeleteOutlined, 
  InfoCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  SaveOutlined,
  CloseOutlined
} from '@ant-design/icons';
import '../../../../common/css/pages/02050-information-technology/02050-voice-call-management.css';

const VoiceCallManagement = () => {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCall, setEditingCall] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [formData, setFormData] = useState({});
  const [suppliers, setSuppliers] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalCalls, setTotalCalls] = useState(0);
  const [filters, setFilters] = useState({
    status: null,
    purpose: null,
    supplier_id: null,
    user_id: null,
    date_range: null
  });

  const callStatuses = [
    { value: 'pending', label: 'Pending', color: 'default', bg: '#f8f9fa', text: '#6c757d' },
    { value: 'initiated', label: 'Initiated', color: 'processing', bg: '#fff3cd', text: '#856404' },
    { value: 'completed', label: 'Completed', color: 'success', bg: '#d4edda', text: '#155724' },
    { value: 'failed', label: 'Failed', color: 'error', bg: '#f8d7da', text: '#721c24' },
    { value: 'cancelled', label: 'Cancelled', color: 'warning', bg: '#fff3cd', text: '#856404' }
  ];

  const callPurposes = [
    { value: 'price_negotiation', label: 'Price Negotiation' },
    { value: 'contract_discussion', label: 'Contract Discussion' },
    { value: 'delivery_coordination', label: 'Delivery Coordination' },
    { value: 'quality_issues', label: 'Quality Issues' },
    { value: 'compliance_review', label: 'Compliance Review' },
    { value: 'general_inquiry', label: 'General Inquiry' }
  ];

  // Styles object with CSS custom properties for theming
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
      padding: '0.375rem 0.75rem',
      borderRadius: '0.25rem',
      border: '1px solid transparent',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '0.875rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      transition: 'all 0.15s ease-in-out',
      borderColor: '#007bff',
      textDecoration: 'none'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      borderColor: '#6c757d',
      color: 'white'
    },
    buttonHover: {
      transform: 'translateY(-1px)',
      boxShadow: '0 0.125rem 0.25rem rgba(0,0,0,0.075)'
    },
    statsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '1rem',
      marginBottom: '1.5rem'
    },
    statCard: {
      backgroundColor: 'white',
      padding: '1rem',
      borderRadius: '0.375rem',
      textAlign: 'center',
      boxShadow: '0 0.125rem 0.25rem rgba(0,0,0,0.075)',
      transition: 'box-shadow 0.15s ease-in-out',
      border: '1px solid rgba(0,0,0,0.125)',
      aspectRatio: '1 / 1',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '200px'
    },
    statIcon: {
      fontSize: '1.5rem',
      marginBottom: '0.5rem'
    },
    statTitle: {
      margin: '0 0 0.5rem 0',
      fontSize: '0.875rem',
      color: '#6c757d'
    },
    statValue: {
      margin: '0 0 0.25rem 0',
      fontSize: '1.25rem',
      fontWeight: 'bold'
    },
    statSubtitle: {
      margin: 0,
      fontSize: '0.75rem',
      color: '#adb5bd'
    },
    filtersCard: {
      backgroundColor: 'white',
      borderRadius: '0.375rem',
      boxShadow: '0 0.125rem 0.25rem rgba(0,0,0,0.075)',
      marginBottom: '1.5rem',
      border: '1px solid rgba(0,0,0,0.125)'
    },
    filtersHeader: {
      padding: '1rem',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: '#f8f9fa',
      borderRadius: '0.375rem 0.375rem 0 0'
    },
    filtersTitle: {
      margin: 0,
      fontSize: '1.125rem',
      color: '#212529'
    },
    filtersBody: {
      padding: '1rem'
    },
    formGroup: {
      marginBottom: '1rem'
    },
    formLabel: {
      display: 'block',
      marginBottom: '0.25rem',
      fontWeight: '500',
      color: '#212529'
    },
    formControl: {
      width: '100%',
      padding: '0.375rem 0.75rem',
      border: '1px solid #ced4da',
      borderRadius: '0.25rem',
      fontSize: '1rem',
      backgroundColor: 'white',
      transition: 'border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out'
    },
    row: {
      display: 'flex',
      flexWrap: 'wrap',
      margin: '0 -0.5rem',
      gap: '1rem'
    },
    col: {
      padding: '0 0.5rem',
      flex: '1',
      minWidth: '200px'
    },
    col12: {
      flex: '0 0 100%',
      maxWidth: '100%',
      padding: '0 0.5rem'
    },
    searchGroup: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center'
    },
    searchIcon: {
      position: 'absolute',
      left: '0.75rem',
      color: '#6c757d',
      zIndex: 2
    },
    tableCard: {
      backgroundColor: 'white',
      borderRadius: '0.375rem',
      boxShadow: '0 0.125rem 0.25rem rgba(0,0,0,0.075)',
      overflow: 'hidden',
      border: '1px solid rgba(0,0,0,0.125)'
    },
    tableHeader: {
      padding: '1rem',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: '#f8f9fa'
    },
    tableTitle: {
      margin: 0,
      fontSize: '1.125rem',
      color: '#212529'
    },
    tableResponsive: {
      overflowX: 'auto'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
      backgroundColor: 'white'
    },
    th: {
      padding: '0.75rem',
      textAlign: 'left',
      fontWeight: '600',
      color: '#212529',
      borderBottom: '2px solid #dee2e6',
      backgroundColor: 'white',
      cursor: 'pointer',
      position: 'sticky',
      top: 0,
      zIndex: 10
    },
    td: {
      padding: '0.75rem',
      verticalAlign: 'top',
      color: '#212529',
      borderBottom: '1px solid #dee2e6',
      backgroundColor: 'white'
    },
    statusBadge: {
      display: 'inline-block',
      padding: '0.25rem 0.5rem',
      borderRadius: '0.25rem',
      fontSize: '0.75rem',
      fontWeight: '500',
      textTransform: 'capitalize'
    },
    actions: {
      display: 'flex',
      gap: '0.25rem'
    },
    actionBtn: {
      padding: '0.25rem 0.5rem',
      borderRadius: '0.25rem',
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      fontSize: '1rem',
      transition: 'all 0.15s ease-in-out',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '1.75rem',
      height: '1.75rem'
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
      zIndex: 1050,
      padding: '1rem'
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '0.375rem',
      boxShadow: '0 0.5rem 1rem rgba(0,0,0,0.15)',
      maxWidth: '50rem',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    modalHeader: {
      padding: '1rem 1.5rem',
      borderBottom: '1px solid #dee2e6',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    modalTitle: {
      margin: 0,
      fontSize: '1.125rem',
      fontWeight: '500'
    },
    modalClose: {
      background: 'transparent',
      border: 'none',
      fontSize: '1.5rem',
      cursor: 'pointer',
      color: '#6c757d',
      padding: 0,
      lineHeight: 1
    },
    modalBody: {
      padding: '1.5rem'
    },
    modalFooter: {
      padding: '1rem 1.5rem',
      borderTop: '1px solid #dee2e6',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '0.75rem',
      backgroundColor: '#f8f9fa'
    },
    spinner: {
      display: 'inline-block',
      width: '1.25rem',
      height: '1.25rem',
      border: '2px solid #f3f3f3',
      borderTop: '2px solid #007bff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    empty: {
      textAlign: 'center',
      padding: '2.5rem 1rem',
      color: '#6c757d'
    }
  };

  // Add spinner animation CSS if not present
  useEffect(() => {
    if (!document.getElementById('voice-call-spinner-style')) {
      const style = document.createElement('style');
      style.id = 'voice-call-spinner-style';
      style.innerHTML = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @media (max-width: 768px) {
          .row { flex-direction: column; }
          .col { min-width: auto; }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const fetchVoiceCalls = async (page = 1, size = pageSize, search = searchText, filterParams = filters) => {
    setLoading(true);
    try {
      let url = `/api/procurement/voice-calls?page=${page}&limit=${size}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;
      Object.keys(filterParams).forEach(key => {
        if (filterParams[key] !== null && filterParams[key] !== undefined && filterParams[key] !== '') {
          if (key === 'date_range' && filterParams[key]) {
            const [start, end] = filterParams[key];
            if (start) url += `&start_date=${encodeURIComponent(start)}`;
            if (end) url += `&end_date=${encodeURIComponent(end)}`;
          } else {
            url += `&${key}=${encodeURIComponent(filterParams[key])}`;
          }
        }
      });
      const response = await fetch(url);
      if (!response.ok) throw new Error('Network response was not ok');
      const result = await response.json();
      if (result.success) {
        setCalls(result.data || []);
        setTotalCalls(result.count || 0);
      } else {
        message.error('Failed to fetch voice calls');
        setCalls([]);
        setTotalCalls(0);
      }
    } catch (error) {
      console.error('Error fetching voice calls:', error);
      message.error('Failed to fetch voice calls');
      // Mock data fallback
      setCalls([
        {
          id: '1',
          supplier_id: 'sup-001',
          user_id: 'user-001',
          call_purpose: 'price_negotiation',
          call_status: 'completed',
          contact_person: 'John Doe',
          phone: '+1-555-0123',
          call_duration: 300,
          call_date: '2025-09-01T10:30:00Z',
          call_notes: 'Discussed pricing for steel beams',
          documents: []
        },
        {
          id: '2',
          supplier_id: 'sup-002',
          user_id: 'user-002',
          call_purpose: 'delivery_coordination',
          call_status: 'pending',
          contact_person: 'Jane Smith',
          phone: '+1-555-0456',
          call_duration: 0,
          call_date: '2025-09-19T14:00:00Z',
          call_notes: 'Schedule delivery for next week',
          documents: []
        }
      ]);
      setTotalCalls(2);
    } finally {
      setLoading(false);
    }
  };

  const fetchSuppliers = async () => {
    try {
      const response = await fetch('/api/suppliers');
      if (!response.ok) throw new Error('Network response was not ok');
      const result = await response.json();
      if (result.success) {
        setSuppliers(result.data || []);
      } else {
        setSuppliers([
          { id: 'sup-001', name: 'ABC Construction Ltd' },
          { id: 'sup-002', name: 'XYZ Materials Corp' },
          { id: 'sup-003', name: 'Global Logistics Inc' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching suppliers:', error);
      setSuppliers([
        { id: 'sup-001', name: 'ABC Construction Ltd' },
        { id: 'sup-002', name: 'XYZ Materials Corp' },
        { id: 'sup-003', name: 'Global Logistics Inc' }
      ]);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (!response.ok) throw new Error('Network response was not ok');
      const result = await response.json();
      if (result.success) {
        setUsers(result.data || []);
      } else {
        setUsers([
          { id: 'user-001', name: 'John Smith', email: 'john.smith@company.com' },
          { id: 'user-002', name: 'Jane Doe', email: 'jane.doe@company.com' },
          { id: 'user-003', name: 'Bob Johnson', email: 'bob.johnson@company.com' }
        ]);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([
        { id: 'user-001', name: 'John Smith', email: 'john.smith@company.com' },
        { id: 'user-002', name: 'Jane Doe', email: 'jane.doe@company.com' },
        { id: 'user-003', name: 'Bob Johnson', email: 'bob.johnson@company.com' }
      ]);
    }
  };

  useEffect(() => {
    fetchVoiceCalls();
    fetchSuppliers();
    fetchUsers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchText || Object.values(filters).some(f => f !== null && f !== '')) {
        handleSearch();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchText, filters]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateRangeChange = (start, end) => {
    setFilters(prev => ({ ...prev, date_range: [start, end] }));
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchVoiceCalls(1, pageSize, searchText, filters);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value === '' ? null : value };
    setFilters(newFilters);
    setCurrentPage(1);
    fetchVoiceCalls(1, pageSize, searchText, newFilters);
  };

  const handlePageChange = (page, size) => {
    setCurrentPage(page);
    setPageSize(size);
    fetchVoiceCalls(page, size, searchText, filters);
  };

  const handleRefresh = () => {
    setSearchText('');
    setFilters({
      status: null,
      purpose: null,
      supplier_id: null,
      user_id: null,
      date_range: null
    });
    setCurrentPage(1);
    fetchVoiceCalls(1, pageSize, '', {
      status: null,
      purpose: null,
      supplier_id: null,
      user_id: null,
      date_range: null
    });
  };

  const handleCreate = () => {
    setEditingCall(null);
    setFormData({
      call_status: 'pending',
      call_duration: 0,
      call_date: new Date().toISOString().split('T')[0]
    });
    setModalVisible(true);
  };

  const handleEdit = (call) => {
    setEditingCall(call);
    setFormData({
      id: call.id,
      supplier_id: call.supplier_id,
      user_id: call.user_id,
      call_purpose: call.call_purpose,
      call_status: call.call_status,
      contact_person: call.contact_person,
      phone: call.phone,
      call_duration: call.call_duration,
      call_date: call.call_date ? new Date(call.call_date).toISOString().split('T')[0] : '',
      call_notes: call.call_notes,
      documents: call.documents || []
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this call record?')) {
      try {
        const response = await fetch(`/api/procurement/voice-calls/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Delete failed');
        const result = await response.json();
        if (result.success) {
          message.success('Voice call record deleted successfully');
          fetchVoiceCalls(currentPage, pageSize, searchText, filters);
        } else {
          message.error('Failed to delete voice call record');
        }
      } catch (error) {
        console.error('Error deleting voice call record:', error);
        message.error('Failed to delete voice call record');
      }
    }
  };

  const handleSave = async () => {
    if (!formData.supplier_id || !formData.user_id || !formData.call_purpose) {
      message.error('Please fill in all required fields');
      return;
    }
    try {
      const method = editingCall ? 'PUT' : 'POST';
      const url = editingCall ? `/api/procurement/voice-calls/${editingCall.id}` : '/api/procurement/voice-calls';
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!response.ok) throw new Error('Save failed');
      const result = await response.json();
      if (result.success) {
        message.success(`Voice call record ${editingCall ? 'updated' : 'created'} successfully`);
        setModalVisible(false);
        setFormData({});
        setEditingCall(null);
        fetchVoiceCalls(currentPage, pageSize, searchText, filters);
      } else {
        message.error(`Failed to ${editingCall ? 'update' : 'create'} voice call record`);
      }
    } catch (error) {
      console.error('Error saving voice call record:', error);
      message.error('Failed to save voice call record');
    }
  };

  const getSupplierName = (supplierId) => suppliers.find(s => s.id === supplierId)?.name || 'Unknown Supplier';

  const getUserName = (userId) => users.find(u => u.id === userId)?.name || 'Unknown User';

  const getStatusStyle = (status) => {
    const statusInfo = callStatuses.find(s => s.value === status);
    return statusInfo ? { 
      backgroundColor: statusInfo.bg, 
      color: statusInfo.text,
      ...styles.statusBadge
    } : styles.statusBadge;
  };

  const getStatusLabel = (status) => callStatuses.find(s => s.value === status)?.label || status;

  const getPurposeLabel = (purpose) => callPurposes.find(p => p.value === purpose)?.label || purpose;

  const formatDuration = (seconds) => {
    if (!seconds || seconds <= 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <ClockCircleOutlined />;
      case 'initiated': return <PlayCircleOutlined />;
      case 'completed': return <CheckCircleOutlined />;
      case 'failed': return <CloseCircleOutlined />;
      case 'cancelled': return <PauseCircleOutlined />;
      default: return <PhoneOutlined />;
    }
  };

  const StatusBadge = ({ status }) => (
    <span style={getStatusStyle(status)}>
      {getStatusIcon(status)} {getStatusLabel(status)}
    </span>
  );

  const CustomButton = ({ children, onClick, type = 'primary', secondary = false, ariaLabel, className = '' }) => {
    const [hovered, setHovered] = useState(false);
    const baseStyle = secondary ? { ...styles.button, ...styles.buttonSecondary } : styles.button;
    const hoverStyle = hovered ? { ...baseStyle, ...styles.buttonHover } : baseStyle;
    return (
      <button
        onClick={onClick}
        style={hoverStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={ariaLabel}
        className={`btn ${type === 'primary' ? 'btn-primary' : 'btn-secondary'} ${className}`}
      >
        {children}
      </button>
    );
  };

  const ActionButton = ({ icon, onClick, tooltip, type = 'edit' }) => {
    const [hovered, setHovered] = useState(false);
    const buttonStyle = type === 'delete' ? { color: '#dc3545' } : { color: '#007bff' };
    const hoverStyle = hovered ? { ...buttonStyle, transform: 'scale(1.1)' } : buttonStyle;
    return (
      <button 
        onClick={onClick} 
        style={{ ...styles.actionBtn, ...hoverStyle }} 
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={tooltip}
        title={tooltip}
        className={`btn btn-sm ${type === 'delete' ? 'btn-danger' : 'btn-info'}`}
      >
        {icon}
      </button>
    );
  };

  const CustomPagination = ({ current, total, onChange, pageSize }) => {
    const pages = Math.ceil(total / pageSize);
    if (pages <= 1) return null;
    return (
      <nav aria-label="Voice calls pagination" className="d-flex justify-content-center mt-3">
        <ul className="pagination">
          <li className={`page-item ${current === 1 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onChange(current - 1, pageSize)} disabled={current === 1}>
              Previous
            </button>
          </li>
          {Array.from({ length: Math.min(5, pages) }, (_, i) => {
            const pageNum = current > 3 ? Math.min(current - 2 + i, pages) : i + 1;
            return (
              <li key={pageNum} className={`page-item ${current === pageNum ? 'active' : ''}`}>
                <button className="page-link" onClick={() => onChange(pageNum, pageSize)}>{pageNum}</button>
              </li>
            );
          })}
          <li className={`page-item ${current === pages ? 'disabled' : ''}`}>
            <button className="page-link" onClick={() => onChange(current + 1, pageSize)} disabled={current === pages}>
              Next
            </button>
          </li>
        </ul>
      </nav>
    );
  };

  const EmptyState = () => (
    <div style={styles.empty} className="card text-center">
      <div className="card-body">
        <PhoneOutlined style={{ fontSize: '3rem', color: '#6c757d', marginBottom: '1rem' }} />
        <h5 className="card-title">No voice calls found</h5>
        <p className="card-text">Get started by creating your first call record.</p>
        <CustomButton onClick={handleCreate} ariaLabel="Create new call record">
          <PlusOutlined /> Create Call Record
        </CustomButton>
      </div>
    </div>
  );

  const LoadingState = () => (
    <div className="text-center py-5">
      <div style={styles.spinner} className="mx-auto"></div>
      <p className="mt-2 text-muted">Loading voice calls...</p>
    </div>
  );

  const StatsSection = () => {
    const stats = {
      total: totalCalls,
      pending: calls.filter(c => c.call_status === 'pending').length,
      completed: calls.filter(c => c.call_status === 'completed').length,
      averageDuration: calls.reduce((sum, c) => sum + (c.call_duration || 0), 0) / Math.max(calls.length, 1)
    };
    return (
      <div style={styles.statsContainer} className="row g-3">
        <div className="col-md-3 col-sm-6">
          <div style={styles.statCard} className="card h-100 text-center" 
               onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0.25rem 0.5rem rgba(0,0,0,0.15)'} 
               onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 0.125rem 0.25rem rgba(0,0,0,0.075)'}>
            <div className="card-body">
              <PhoneOutlined style={{ ...styles.statIcon, color: '#007bff' }} />
              <h6 style={styles.statTitle} className="card-subtitle mb-2 text-muted">Total Calls</h6>
              <h4 style={{ ...styles.statValue, color: '#007bff' }} className="card-title">{stats.total}</h4>
              <small style={styles.statSubtitle} className="text-muted">Total voice calls</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div style={styles.statCard} className="card h-100 text-center" 
               onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0.25rem 0.5rem rgba(0,0,0,0.15)'} 
               onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 0.125rem 0.25rem rgba(0,0,0,0.075)'}>
            <div className="card-body">
              <ClockCircleOutlined style={{ ...styles.statIcon, color: '#ffc107' }} />
              <h6 style={styles.statTitle} className="card-subtitle mb-2 text-muted">Pending</h6>
              <h4 style={{ ...styles.statValue, color: '#ffc107' }} className="card-title">{stats.pending}</h4>
              <small style={styles.statSubtitle} className="text-muted">Awaiting action</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div style={styles.statCard} className="card h-100 text-center" 
               onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0.25rem 0.5rem rgba(0,0,0,0.15)'} 
               onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 0.125rem 0.25rem rgba(0,0,0,0.075)'}>
            <div className="card-body">
              <CheckCircleOutlined style={{ ...styles.statIcon, color: '#28a745' }} />
              <h6 style={styles.statTitle} className="card-subtitle mb-2 text-muted">Completed</h6>
              <h4 style={{ ...styles.statValue, color: '#28a745' }} className="card-title">{stats.completed}</h4>
              <small style={styles.statSubtitle} className="text-muted">Successfully completed</small>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6">
          <div style={styles.statCard} className="card h-100 text-center" 
               onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 0.25rem 0.5rem rgba(0,0,0,0.15)'} 
               onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 0.125rem 0.25rem rgba(0,0,0,0.075)'}>
            <div className="card-body">
              <ClockCircleOutlined style={{ ...styles.statIcon, color: '#6c757d' }} />
              <h6 style={styles.statTitle} className="card-subtitle mb-2 text-muted">Avg Duration</h6>
              <h4 style={{ ...styles.statValue, color: '#6c757d' }} className="card-title">{formatDuration(stats.averageDuration)}</h4>
              <small style={styles.statSubtitle} className="text-muted">Average call time</small>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading && calls.length === 0) return <LoadingState />;

  const filteredCalls = calls.filter(call => {
    if (searchText && !(
      call.call_notes?.toLowerCase().includes(searchText.toLowerCase()) ||
      getSupplierName(call.supplier_id).toLowerCase().includes(searchText.toLowerCase()) ||
      getUserName(call.user_id).toLowerCase().includes(searchText.toLowerCase())
    )) return false;
    if (filters.status && call.call_status !== filters.status) return false;
    if (filters.purpose && call.call_purpose !== filters.purpose) return false;
    if (filters.supplier_id && call.supplier_id !== filters.supplier_id) return false;
    if (filters.user_id && call.user_id !== filters.user_id) return false;
    if (filters.date_range) {
      const [start, end] = filters.date_range;
      const callDate = new Date(call.call_date);
      if (start && callDate < new Date(start)) return false;
      if (end && callDate > new Date(end)) return false;
    }
    return true;
  });

  return (
    <div style={styles.container} className="container-fluid">
      {/* Header - Matching supplier directory */}
      <div style={styles.header} className="row align-items-center mb-4">
        <div className="col-md-8">
          <h4 style={styles.title} className="mb-1">
            <span className="me-2">📞</span>Voice Call Management
          </h4>
          <p style={styles.subtitle} className="mb-0 text-muted">
            Manage and track voice calls made to suppliers through the procurement system
          </p>
        </div>
        <div className="col-md-4 text-end">
          <div style={styles.buttonGroup} className="d-flex gap-2 justify-content-md-end">
            <CustomButton ariaLabel="Refresh calls" onClick={handleRefresh}>
              <ReloadOutlined /> Refresh
            </CustomButton>
            <CustomButton ariaLabel="New call record" onClick={handleCreate}>
              <PlusOutlined /> New Call Record
            </CustomButton>
          </div>
        </div>
      </div>

      {/* Responsive Statistics Cards - Grid like supplier directory */}
      {totalCalls > 0 && <StatsSection />}

      {/* Filters/Search Form in Card */}
      <div style={styles.filtersCard} className="card mb-4">
        <div style={styles.filtersHeader} className="card-header">
          <h5 style={styles.filtersTitle} className="mb-0">
            <SearchOutlined className="me-2 text-muted" /> Search & Filters
          </h5>
        </div>
        <div style={styles.filtersBody} className="card-body">
          <div style={styles.row} className="row g-3">
            <div style={styles.col} className="col-md-3">
              <div style={styles.formGroup}>
                <label style={styles.formLabel} className="form-label">Search Calls</label>
                <div style={styles.searchGroup} className="position-relative">
                  <SearchOutlined style={styles.searchIcon} className="position-absolute" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder="Search by supplier, user, notes..."
                    style={{ ...styles.formControl, paddingLeft: '2.5rem' }}
                    className="form-control ps-5"
                    aria-label="Search voice calls"
                  />
                </div>
              </div>
            </div>
            <div style={styles.col} className="col-md-2">
              <div style={styles.formGroup}>
                <label style={styles.formLabel} className="form-label">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  style={styles.formControl}
                  className="form-select"
                  aria-label="Filter by status"
                >
                  <option value="">All Statuses</option>
                  {callStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col} className="col-md-2">
              <div style={styles.formGroup}>
                <label style={styles.formLabel} className="form-label">Purpose</label>
                <select
                  value={filters.purpose || ''}
                  onChange={(e) => handleFilterChange('purpose', e.target.value)}
                  style={styles.formControl}
                  className="form-select"
                  aria-label="Filter by purpose"
                >
                  <option value="">All Purposes</option>
                  {callPurposes.map(purpose => (
                    <option key={purpose.value} value={purpose.value}>
                      {purpose.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col} className="col-md-2">
              <div style={styles.formGroup}>
                <label style={styles.formLabel} className="form-label">Supplier</label>
                <select
                  value={filters.supplier_id || ''}
                  onChange={(e) => handleFilterChange('supplier_id', e.target.value)}
                  style={styles.formControl}
                  className="form-select"
                  aria-label="Filter by supplier"
                >
                  <option value="">All Suppliers</option>
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col} className="col-md-2">
              <div style={styles.formGroup}>
                <label style={styles.formLabel} className="form-label">User</label>
                <select
                  value={filters.user_id || ''}
                  onChange={(e) => handleFilterChange('user_id', e.target.value)}
                  style={styles.formControl}
                  className="form-select"
                  aria-label="Filter by user"
                >
                  <option value="">All Users</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div style={styles.col12} className="col-12">
              <div style={styles.formGroup} className="d-flex gap-2">
                <CustomButton onClick={handleSearch} ariaLabel="Apply filters">
                  <SearchOutlined /> Apply Filters
                </CustomButton>
                <CustomButton onClick={handleRefresh} secondary ariaLabel="Clear filters">
                  <ReloadOutlined /> Clear All
                </CustomButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table in Card */}
      <div style={styles.tableCard} className="card">
        <div style={styles.tableHeader} className="card-header d-flex justify-content-between align-items-center">
          <h5 style={styles.tableTitle} className="mb-0">
            Voice Calls List ({filteredCalls.length} of {totalCalls})
          </h5>
          {loading && <div style={styles.spinner}></div>}
        </div>
        <div style={styles.tableResponsive} className="table-responsive">
          <table style={styles.table} className="table table-hover mb-0">
            <thead>
              <tr>
                <th style={styles.th}>Supplier</th>
                <th style={styles.th}>User</th>
                <th style={styles.th}>Purpose</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Contact</th>
                <th style={styles.th}>Duration</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Notes</th>
                <th style={styles.th} className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCalls.length > 0 ? filteredCalls.slice((currentPage - 1) * pageSize, currentPage * pageSize).map((call) => (
                <tr key={call.id}>
                  <td style={styles.td}>{getSupplierName(call.supplier_id)}</td>
                  <td style={styles.td}>{getUserName(call.user_id)}</td>
                  <td style={styles.td}>{getPurposeLabel(call.call_purpose)}</td>
                  <td style={styles.td}><StatusBadge status={call.call_status} /></td>
                  <td style={styles.td}>
                    <div>
                      <strong>{call.contact_person}</strong><br />
                      <small className="text-muted">{call.phone}</small>
                    </div>
                  </td>
                  <td style={styles.td}>{formatDuration(call.call_duration)}</td>
                  <td style={styles.td}>{new Date(call.call_date).toLocaleDateString()}</td>
                  <td style={styles.td}>
                    <span className="text-truncate d-block" style={{ maxWidth: '200px' }} title={call.call_notes}>
                      {call.call_notes || 'No notes'}
                    </span>
                  </td>
                  <td style={styles.td} className="text-center">
                    <div style={styles.actions} className="btn-group btn-group-sm" role="group">
                      <ActionButton 
                        icon={<InfoCircleOutlined />} 
                        onClick={() => handleEdit(call)} 
                        tooltip="View details" 
                        type="view" 
                      />
                      <ActionButton 
                        icon={<EditOutlined />} 
                        onClick={() => handleEdit(call)} 
                        tooltip="Edit record" 
                      />
                      <ActionButton 
                        icon={<DeleteOutlined />} 
                        onClick={() => handleDelete(call.id)} 
                        tooltip="Delete record" 
                        type="delete" 
                      />
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '3rem' }}>
                    <EmptyState />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {totalCalls > pageSize && (
          <div className="card-footer">
            <CustomPagination 
              current={currentPage} 
              total={totalCalls} 
              onChange={handlePageChange} 
              pageSize={pageSize} 
            />
          </div>
        )}
      </div>

      {/* Modal for Create/Edit */}
      {modalVisible && (
        <div style={styles.modal} className="modal fade show d-block" tabIndex="-1">
          <div style={styles.modalContent} className="modal-dialog modal-lg">
            <div className="modal-content">
              <div style={styles.modalHeader} className="modal-header">
                <h5 style={styles.modalTitle} className="modal-title">
                  {editingCall ? 'Edit' : 'Create'} Voice Call Record
                </h5>
                <button style={styles.modalClose} onClick={() => setModalVisible(false)} className="btn-close" aria-label="Close"></button>
              </div>
              <div style={styles.modalBody} className="modal-body">
                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Supplier <span className="text-danger">*</span></label>
                      <select
                        name="supplier_id"
                        value={formData.supplier_id || ''}
                        onChange={handleInputChange}
                        className="form-select"
                        required
                      >
                        <option value="">Select Supplier</option>
                        {suppliers.map(supplier => (
                          <option key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">User <span className="text-danger">*</span></label>
                      <select
                        name="user_id"
                        value={formData.user_id || ''}
                        onChange={handleInputChange}
                        className="form-select"
                        required
                      >
                        <option value="">Select User</option>
                        {users.map(user => (
                          <option key={user.id} value={user.id}>
                            {user.name} ({user.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Purpose <span className="text-danger">*</span></label>
                      <select
                        name="call_purpose"
                        value={formData.call_purpose || ''}
                        onChange={handleInputChange}
                        className="form-select"
                        required
                      >
                        <option value="">Select Purpose</option>
                        {callPurposes.map(purpose => (
                          <option key={purpose.value} value={purpose.value}>
                            {purpose.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Status</label>
                      <select
                        name="call_status"
                        value={formData.call_status || 'pending'}
                        onChange={handleInputChange}
                        className="form-select"
                      >
                        {callStatuses.map(status => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Contact Person</label>
                      <input
                        type="text"
                        name="contact_person"
                        value={formData.contact_person || ''}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="Enter contact name"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="+1-555-0123"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Call Date</label>
                      <input
                        type="date"
                        name="call_date"
                        value={formData.call_date || ''}
                        onChange={handleInputChange}
                        className="form-control"
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label">Duration (seconds)</label>
                      <input
                        type="number"
                        name="call_duration"
                        value={formData.call_duration || ''}
                        onChange={handleInputChange}
                        className="form-control"
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="mb-3">
                      <label className="form-label">Notes</label>
                      <textarea
                        name="call_notes"
                        value={formData.call_notes || ''}
                        onChange={handleInputChange}
                        rows="3"
                        className="form-control"
                        placeholder="Enter call notes..."
                      ></textarea>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="mb-3">
                      <label className="form-label">Documents</label>
                      <input
                        type="file"
                        name="documents"
                        multiple
                        onChange={(e) => {
                          const files = Array.from(e.target.files);
                          setFormData(prev => ({ ...prev, documents: files }));
                        }}
                        className="form-control"
                      />
                      {formData.documents && formData.documents.length > 0 && (
                        <small className="text-muted mt-1 d-block">
                          {formData.documents.length} file(s) selected
                        </small>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div style={styles.modalFooter} className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalVisible(false)}>
                  <CloseOutlined /> Cancel
                </button>
                <button type="button" className="btn btn-primary" onClick={handleSave}>
                  <SaveOutlined /> {editingCall ? 'Update' : 'Create'} Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bootstrap CSS link if needed - assume already loaded in App */}
      {/* <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" /> */}
    </div>
  );
};

export default VoiceCallManagement;
