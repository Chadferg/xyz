/**
 * Import Modal
 * Handles importing tender data from various file formats
 */

import React, { useState, useRef } from 'react';

const ImportModal = ({ isOpen, onClose, onImport }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileFormat, setFileFormat] = useState('');
  const [importOptions, setImportOptions] = useState({
    skipDuplicates: true,
    updateExisting: false,
    validateData: true,
    sendNotifications: false
  });
  const [isImporting, setIsImporting] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const fileInputRef = useRef(null);

  const supportedFormats = [
    { value: 'csv', label: 'CSV', icon: '📊', description: 'Comma separated values' },
    { value: 'xlsx', label: 'Excel (.xlsx)', icon: '📈', description: 'Microsoft Excel format' },
    { value: 'xls', label: 'Excel (.xls)', icon: '📄', description: 'Legacy Excel format' },
    { value: 'json', label: 'JSON', icon: '📋', description: 'JavaScript object notation' }
  ];

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);

      // Detect format from file extension
      const extension = file.name.split('.').pop().toLowerCase();
      if (['csv'].includes(extension)) setFileFormat('csv');
      else if (['xlsx'].includes(extension)) setFileFormat('xlsx');
      else if (['xls'].includes(extension)) setFileFormat('xls');
      else if (['json'].includes(extension)) setFileFormat('json');

      // Preview file (basic)
      if (extension === 'csv' || extension === 'json') {
        previewFile(file, extension);
      }
    }
  };

  const previewFile = (file, format) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        if (format === 'csv') {
          const text = e.target.result;
          const lines = text.split('\n').slice(0, 5);
          setPreviewData({
            format: 'csv',
            lines: lines.length,
            headers: lines[0]?.split(',').map(h => h.replace(/"/g, '')) || [],
            sampleData: lines.slice(1, 3).map(line => line.split(',').map(cell => cell.replace(/"/g, '')))
          });
        } else if (format === 'json') {
          const data = JSON.parse(e.target.result);
          const arrayData = Array.isArray(data) ? data : [data];
          setPreviewData({
            format: 'json',
            records: arrayData.length,
            fields: arrayData.length > 0 ? Object.keys(arrayData[0]) : [],
            sampleData: arrayData.slice(0, 2)
          });
        }
      } catch (error) {
        console.error('Preview error:', error);
        setPreviewData(null);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = async () => {
    if (!selectedFile || !fileFormat) return;

    setIsImporting(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('format', fileFormat);
      formData.append('options', JSON.stringify(importOptions));

      // Here you would normally send the formData to your API
      // For now, we'll simulate the import
      console.log('Importing file:', selectedFile.name, 'with options:', importOptions);

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      if (onImport) {
        await onImport(formData);
      }

      setIsImporting(false);
      onClose();
      resetModal();
    } catch (error) {
      console.error('Import error:', error);
      setIsImporting(false);
    }
  };

  const resetModal = () => {
    setSelectedFile(null);
    setFileFormat('');
    setPreviewData(null);
    setIsImporting(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    resetModal();
    onClose();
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
    uploadArea: {
      border: '2px dashed #dee2e6',
      borderRadius: '8px',
      padding: '40px 20px',
      textAlign: 'center',
      backgroundColor: '#f8f9fa',
      cursor: 'pointer',
      transition: 'border-color 0.2s ease',
      marginBottom: '24px'
    },
    uploadAreaHover: {
      borderColor: '#007bff',
      backgroundColor: '#f8f9ff'
    },
    uploadIcon: {
      fontSize: '48px',
      color: '#6c757d',
      marginBottom: '16px'
    },
    uploadText: {
      color: '#495057',
      fontSize: '16px',
      fontWeight: '500',
      marginBottom: '8px'
    },
    uploadSubtext: {
      color: '#6c757d',
      fontSize: '14px'
    },
    hiddenInput: {
      position: 'absolute',
      left: '-9999px'
    },
    previewCard: {
      backgroundColor: '#f8f9fa',
      border: '1px solid #e9ecef',
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '16px'
    },
    previewTitle: {
      fontSize: '16px',
      fontWeight: '500',
      marginBottom: '12px',
      color: '#495057'
    },
    previewGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
      gap: '8px',
      fontSize: '12px',
      marginBottom: '12px'
    },
    previewHeader: {
      backgroundColor: '#e9ecef',
      padding: '4px 8px',
      borderRadius: '4px',
      fontWeight: '500'
    },
    previewCell: {
      backgroundColor: 'white',
      padding: '4px 8px',
      border: '1px solid #dee2e6',
      borderRadius: '4px',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    },
    optionsSection: {
      marginBottom: '24px'
    },
    optionsTitle: {
      fontSize: '16px',
      fontWeight: '500',
      marginBottom: '12px',
      color: '#495057'
    },
    optionGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '12px'
    },
    optionItem: {
      backgroundColor: '#f8f9fa',
      padding: '12px',
      borderRadius: '6px',
      border: '1px solid #e9ecef'
    },
    checkbox: {
      width: '16px',
      height: '16px',
      cursor: 'pointer',
      accentColor: '#007bff'
    },
    optionLabel: {
      marginLeft: '8px',
      fontSize: '14px',
      fontWeight: '500',
      color: '#495057'
    },
    optionDescription: {
      marginLeft: '24px',
      fontSize: '12px',
      color: '#6c757d',
      marginTop: '4px'
    },
    formatSelector: {
      marginBottom: '16px',
      padding: '12px',
      backgroundColor: '#f8f9fa',
      borderRadius: '6px'
    },
    select: {
      width: '100%',
      padding: '8px 12px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      backgroundColor: 'white',
      fontSize: '14px'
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

  return (
    <div style={styles.modal} onClick={handleClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h5 style={styles.modalTitle}>
            Import Tenders
          </h5>
          <button style={styles.closeButton} onClick={handleClose}>
            ×
          </button>
        </div>

        <div style={styles.modalBody}>
          <div style={{ marginBottom: '20px' }}>
            <strong style={{ color: '#dc3545' }}>⚠️ Note:</strong> Import functionality is simulated. Full implementation requires backend support.
          </div>

          {/* File Upload Area */}
          <div
            style={styles.uploadArea}
            onClick={() => fileInputRef.current?.click()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files[0];
              if (file) {
                const fakeEvent = { target: { files: [file] } };
                handleFileSelect(fakeEvent);
              }
            }}
            onDragOver={(e) => e.preventDefault()}
            onDragEnter={() => setUploadAreaHovered(true)}
            onDragLeave={() => setUploadAreaHovered(false)}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls,.json"
              onChange={handleFileSelect}
              style={styles.hiddenInput}
            />
            <div style={styles.uploadIcon}>{selectedFile ? '📄' : '📤'}</div>
            <div style={styles.uploadText}>
              {selectedFile ? selectedFile.name : 'Click to select or drag file here'}
            </div>
            <div style={styles.uploadSubtext}>
              Supported formats: CSV, Excel (.xlsx, .xls), JSON
            </div>
          </div>

          {/* Format Override */}
          {selectedFile && (
            <div style={styles.formatSelector}>
              <label style={{ fontSize: '14px', fontWeight: '500', color: '#495057', display: 'block', marginBottom: '8px' }}>
                Confirm Format:
              </label>
              <select
                value={fileFormat}
                onChange={(e) => setFileFormat(e.target.value)}
                style={styles.select}
              >
                <option value="">Auto-detect</option>
                {supportedFormats.map(format => (
                  <option key={format.value} value={format.value}>
                    {format.icon} {format.label} - {format.description}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Data Preview */}
          {previewData && (
            <div style={styles.previewCard}>
              <h6 style={styles.previewTitle}>Data Preview</h6>
              {previewData.format === 'csv' ? (
                <div>
                  <div style={styles.previewGrid}>
                    {previewData.headers.map((header, index) => (
                      <div key={index} style={styles.previewHeader}>{header}</div>
                    ))}
                  </div>
                  {previewData.sampleData.map((row, rowIndex) => (
                    <div key={rowIndex} style={styles.previewGrid}>
                      {row.map((cell, cellIndex) => (
                        <div key={cellIndex} style={styles.previewCell} title={cell}>{cell}</div>
                      ))}
                    </div>
                  ))}
                  <p style={{ fontSize: '12px', color: '#6c757d', marginTop: '8px' }}>
                    Showing first {Math.min(previewData.lines, 5)} lines of {previewData.lines} total lines
                  </p>
                </div>
              ) : previewData.format === 'json' ? (
                <div>
                  <div style={styles.previewGrid}>
                    {previewData.fields.map((field, index) => (
                      <div key={index} style={styles.previewHeader}>{field}</div>
                    ))}
                  </div>
                  {previewData.sampleData.map((record, recordIndex) => (
                    <div key={recordIndex} style={styles.previewGrid}>
                      {Object.values(record).map((value, valueIndex) => (
                        <div key={valueIndex} style={styles.previewCell} title={String(value)}>
                          {typeof value === 'object' ? '[Object]' : String(value).substring(0, 20)}
                        </div>
                      ))}
                    </div>
                  ))}
                  <p style={{ fontSize: '12px', color: '#6c757d', marginTop: '8px' }}>
                    Showing first {previewData.records} records
                  </p>
                </div>
              ) : null}
            </div>
          )}

          {/* Import Options */}
          {selectedFile && (
            <div style={styles.optionsSection}>
              <h6 style={styles.optionsTitle}>Import Options</h6>
              <div style={styles.optionGrid}>
                <div style={styles.optionItem}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={importOptions.skipDuplicates}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, skipDuplicates: e.target.checked }))}
                      style={styles.checkbox}
                    />
                    <div>
                      <span style={styles.optionLabel}>Skip Duplicates</span>
                      <div style={styles.optionDescription}>
                        Skip records that already exist based on tender number
                      </div>
                    </div>
                  </label>
                </div>

                <div style={styles.optionItem}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={importOptions.updateExisting}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, updateExisting: e.target.checked }))}
                      style={styles.checkbox}
                    />
                    <div>
                      <span style={styles.optionLabel}>Update Existing</span>
                      <div style={styles.optionDescription}>
                        Update existing records instead of skipping them
                      </div>
                    </div>
                  </label>
                </div>

                <div style={styles.optionItem}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={importOptions.validateData}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, validateData: e.target.checked }))}
                      style={styles.checkbox}
                    />
                    <div>
                      <span style={styles.optionLabel}>Validate Data</span>
                      <div style={styles.optionDescription}>
                        Perform data validation before import
                      </div>
                    </div>
                  </label>
                </div>

                <div style={styles.optionItem}>
                  <label style={{ display: 'flex', alignItems: 'flex-start', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={importOptions.sendNotifications}
                      onChange={(e) => setImportOptions(prev => ({ ...prev, sendNotifications: e.target.checked }))}
                      style={styles.checkbox}
                    />
                    <div>
                      <span style={styles.optionLabel}>Send Notifications</span>
                      <div style={styles.optionDescription}>
                        Notify procurement team about new tenders
                      </div>
                    </div>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        <div style={styles.modalFooter}>
          <div style={{ fontSize: '14px', color: '#6c757d' }}>
            {selectedFile && `File: ${selectedFile.name} (${(selectedFile.size / 1024).toFixed(1)} KB)`}
          </div>
          <div style={styles.actionButtons}>
            <button style={{...styles.button, ...styles.buttonOutline}} onClick={handleClose}>
              Cancel
            </button>
            <button
              style={{...styles.button, ...styles.buttonSuccess}}
              onClick={handleImport}
              disabled={!selectedFile || !fileFormat || isImporting}
            >
              {isImporting && <div style={styles.spinner}></div>}
              {isImporting ? 'Importing...' : '📥 Start Import'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
