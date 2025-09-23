/**
 * Export Modal
 * Handles exporting tender data in different formats
 */

import React, { useState } from 'react';

const ExportModal = ({ isOpen, onClose, tenders, onExport }) => {
  const [exportFormat, setExportFormat] = useState('csv');
  const [includeFields, setIncludeFields] = useState({
    basic: true,
    financial: true,
    dates: true,
    status: true,
    description: false
  });
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [filteredTenders, setFilteredTenders] = useState([]);

  const availableFields = {
    basic: ['Tender Number', 'Title', 'Type', 'Priority'],
    financial: ['Estimated Value', 'Currency', 'Bid Security Amount'],
    dates: ['Issue Date', 'Bid Deadline', 'Award Date', 'Created Date'],
    status: ['Status', 'Approval Status', 'Number of Bids'],
    description: ['Description', 'Scope of Work', 'Technical Specifications']
  };

  const exportFormats = [
    { value: 'csv', label: 'CSV (Comma Separated)', icon: '📊', description: 'Compatible with Excel, Google Sheets' },
    { value: 'xlsx', label: 'Excel (.xlsx)', icon: '📈', description: 'Advanced Excel format' },
    { value: 'json', label: 'JSON', icon: '📋', description: 'Developer-friendly format' },
    { value: 'pdf', label: 'PDF Report', icon: '📑', description: 'Portable document format' }
  ];

  const handleExport = async () => {
    if (onExport) {
      try {
        await onExport(exportFormat, includeFields, dateRange);
        onClose();
      } catch (error) {
        console.error('Export error:', error);
      }
    }
  };

  const toggleFieldGroup = (group) => {
    setIncludeFields(prev => ({
      ...prev,
      [group]: !prev[group]
    }));
  };

  // Calculate preview statistics
  const getExportStats = () => {
    const selectedFieldsCount = Object.entries(includeFields)
      .filter(([_, selected]) => selected)
      .reduce((count, [group]) => count + availableFields[group].length, 0);

    return {
      totalTenders: tenders.length,
      selectedFields: selectedFieldsCount,
      estimatedSize: selectedFieldsCount * tenders.length
    };
  };

  if (!isOpen) return null;

  const styles = {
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
      padding: '20px'
    },
    modalContent: {
      backgroundColor: 'white',
      borderRadius: '12px',
      maxWidth: '700px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
    },
    modalHeader: {
      padding: '20px 24px',
      borderBottom: '1px solid #e9ecef',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#f8f9fa',
      borderTopLeftRadius: '12px',
      borderTopRightRadius: '12px'
    },
    modalTitle: {
      margin: 0,
      fontSize: '20px',
      fontWeight: '600',
      color: '#495057'
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#6c757d',
      padding: '0',
      lineHeight: '1'
    },
    modalBody: {
      padding: '24px'
    },
    modalFooter: {
      padding: '16px 24px',
      borderTop: '1px solid #e9ecef',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#f8f9fa',
      borderBottomLeftRadius: '12px',
      borderBottomRightRadius: '12px'
    },
    formatGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px',
      marginBottom: '24px'
    },
    formatOption: {
      padding: '16px',
      border: '1px solid #e9ecef',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'border-color 0.2s ease',
      backgroundColor: 'white'
    },
    formatOptionSelected: {
      borderColor: '#007bff',
      backgroundColor: '#f8f9ff'
    },
    formatIcon: {
      fontSize: '24px',
      marginBottom: '8px'
    },
    formatLabel: {
      fontSize: '16px',
      fontWeight: '500',
      margin: '0 0 4px 0'
    },
    formatDescription: {
      fontSize: '14px',
      color: '#6c757d',
      margin: 0
    },
    fieldSection: {
      marginBottom: '20px'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '500',
      marginBottom: '12px',
      color: '#495057'
    },
    fieldGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '8px'
    },
    fieldItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    checkbox: {
      width: '16px',
      height: '16px',
      cursor: 'pointer',
      accentColor: '#007bff'
    },
    fieldLabel: {
      fontSize: '14px',
      color: '#495057'
    },
    previewCard: {
      backgroundColor: '#f8f9fa',
      border: '1px solid #e9ecef',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '16px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      gap: '12px'
    },
    statItem: {
      textAlign: 'center'
    },
    statValue: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#007bff'
    },
    statLabel: {
      fontSize: '12px',
      color: '#6c757d',
      textTransform: 'uppercase'
    },
    button: {
      padding: '8px 16px',
      borderRadius: '4px',
      border: '1px solid #007bff',
      backgroundColor: '#007bff',
      color: 'white',
      cursor: 'pointer',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      borderColor: '#28a745'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      borderColor: '#6c757d'
    },
    buttonOutline: {
      backgroundColor: 'white',
      color: '#007bff',
      border: '1px solid #007bff'
    },
    actionButtons: {
      display: 'flex',
      gap: '8px'
    },
    spinner: {
      display: 'inline-block',
      width: '14px',
      height: '14px',
      border: '2px solid #ffffff',
      borderTop: '2px solid transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    }
  };

  const stats = getExportStats();

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h5 style={styles.modalTitle}>
            Export Tenders
          </h5>
          <button style={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div style={styles.modalBody}>
          <div style={styles.errorBanner}>
            <div style={{ marginBottom: '20px' }}>
              <strong style={{ color: '#dc3545' }}>⚠️ Note:</strong> Some export formats may not be available yet. CSV format is fully functional.
            </div>
          </div>

          {/* Export Format Selection */}
          <div style={styles.fieldSection}>
            <h6 style={styles.sectionTitle}>1. Choose Export Format</h6>
            <div style={styles.formatGrid}>
              {exportFormats.map(format => (
                <div
                  key={format.value}
                  style={{
                    ...styles.formatOption,
                    ...(exportFormat === format.value ? styles.formatOptionSelected : {})
                  }}
                  onClick={() => setExportFormat(format.value)}
                >
                  <div style={styles.formatIcon}>{format.icon}</div>
                  <h6 style={styles.formatLabel}>{format.label}</h6>
                  <p style={styles.formatDescription}>{format.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Field Selection */}
          <div style={styles.fieldSection}>
            <h6 style={styles.sectionTitle}>2. Select Fields to Include</h6>
            {Object.entries(availableFields).map(([groupKey, fields]) => (
              <div key={groupKey} style={{ marginBottom: '16px' }}>
                <div style={styles.fieldItem}>
                  <input
                    type="checkbox"
                    id={`group-${groupKey}`}
                    checked={includeFields[groupKey]}
                    onChange={() => toggleFieldGroup(groupKey)}
                    style={styles.checkbox}
                  />
                  <label htmlFor={`group-${groupKey}`} style={{...styles.fieldLabel, fontWeight: '500'}}>
                    {groupKey.charAt(0).toUpperCase() + groupKey.slice(1)} Information
                  </label>
                </div>
                {includeFields[groupKey] && (
                  <div style={{...styles.fieldGrid, marginLeft: '24px', marginTop: '8px'}}>
                    {fields.map(field => (
                      <div key={field} style={{ fontSize: '12px', color: '#6c757d' }}>
                        {field}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Export Preview Statistics */}
          <div style={styles.previewCard}>
            <h6 style={{...styles.sectionTitle, marginBottom: '12px'}}>Export Summary</h6>
            <div style={styles.statsGrid}>
              <div style={styles.statItem}>
                <div style={styles.statValue}>{stats.totalTenders}</div>
                <div style={styles.statLabel}>Total Tenders</div>
              </div>
              <div style={styles.statItem}>
                <div style={styles.statValue}>{stats.selectedFields}</div>
                <div style={styles.statLabel}>Fields Selected</div>
              </div>
              <div style={styles.statItem}>
                <div style={styles.statValue}>{stats.estimatedSize}</div>
                <div style={styles.statLabel}>Data Points</div>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.modalFooter}>
          <div style={{ fontSize: '14px', color: '#6c757d' }}>
            Format: <strong>{exportFormats.find(f => f.value === exportFormat)?.label}</strong>
          </div>
          <div style={styles.actionButtons}>
            <button style={{...styles.button, ...styles.buttonOutline}} onClick={onClose}>
              Cancel
            </button>
            <button
              style={{...styles.button, ...styles.buttonSuccess}}
              onClick={handleExport}
              disabled={stats.selectedFields === 0}
            >
              <span>📥</span>Export Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
