/**
 * Bulk Approval Modal
 * Handles bulk publishing of multiple tenders
 */

import React, { useState, useEffect } from 'react';

const BulkApprovalModal = ({ isOpen, onClose, selectedTenders = [], onBulkApprove }) => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [approveType, setApproveType] = useState('publish');

  const handleBulkApprove = async () => {
    if (onBulkApprove && selectedTenders.length > 0) {
      setIsConfirming(true);
      try {
        await onBulkApprove(approveType);
        setIsConfirming(false);
        onClose();
      } catch (error) {
        console.error('Bulk approve error:', error);
        setIsConfirming(false);
      }
    }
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
      maxWidth: '500px',
      width: '100%',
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
    tenderList: {
      maxHeight: '200px',
      overflowY: 'auto',
      border: '1px solid #e9ecef',
      borderRadius: '4px',
      marginBottom: '16px'
    },
    tenderItem: {
      padding: '8px 12px',
      borderBottom: '1px solid #f0f0f0',
      fontSize: '14px',
      color: '#495057'
    },
    tenderItemLast: {
      borderBottom: 'none'
    },
    actionSelector: {
      marginBottom: '16px'
    },
    actionItem: {
      marginBottom: '8px',
      padding: '12px',
      border: '1px solid #e9ecef',
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'border-color 0.2s ease',
      backgroundColor: 'white'
    },
    actionItemSelected: {
      borderColor: '#007bff',
      backgroundColor: '#f8f9ff'
    },
    actionTitle: {
      margin: '0 0 4px 0',
      fontSize: '16px',
      fontWeight: '500'
    },
    actionDescription: {
      margin: 0,
      fontSize: '14px',
      color: '#6c757d'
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
    buttonDanger: {
      backgroundColor: '#dc3545',
      borderColor: '#dc3545'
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

  const approvalTypes = [
    {
      value: 'publish',
      title: 'Publish Tenders',
      description: 'Make selected tenders publicly available for bidding',
      color: '#28a745'
    },
    {
      value: 'awarded',
      title: 'Mark as Awarded',
      description: 'Close bidding and mark tenders as awarded',
      color: '#ffc107'
    },
    {
      value: 'closed',
      title: 'Close Tenders',
      description: 'Close tenders without awarding',
      color: '#fd7e14'
    }
  ];

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h5 style={styles.modalTitle}>
            Bulk Action ({selectedTenders.length} tenders)
          </h5>
          <button style={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div style={styles.modalBody}>
          <p style={{ margin: '0 0 16px 0', color: '#6c757d' }}>
            Choose the action to apply to all selected tenders:
          </p>

          <div style={styles.actionSelector}>
            {approvalTypes.map(type => (
              <div
                key={type.value}
                style={{
                  ...styles.actionItem,
                  ...(approveType === type.value ? styles.actionItemSelected : {})
                }}
                onClick={() => setApproveType(type.value)}
              >
                <h6 style={{...styles.actionTitle, color: type.color}}>
                  {type.title}
                </h6>
                <p style={styles.actionDescription}>
                  {type.description}
                </p>
              </div>
            ))}
          </div>

          <div style={styles.tenderList}>
            <div style={{
              padding: '8px 12px',
              backgroundColor: '#f8f9fa',
              borderBottom: '1px solid #e9ecef',
              fontWeight: '500',
              fontSize: '14px'
            }}>
              Selected Tenders:
            </div>
            {selectedTenders.map((tender, index) => (
              <div
                key={tender.id || index}
                style={{
                  ...styles.tenderItem,
                  ...(index === selectedTenders.length - 1 ? styles.tenderItemLast : {})
                }}
              >
                <strong>{tender.title}</strong> ({tender.tender_number})
              </div>
            ))}
          </div>

          <div style={{
            padding: '12px',
            backgroundColor: '#fff3cd',
            border: '1px solid #ffeaa7',
            borderRadius: '4px',
            color: '#856404'
          }}>
            <strong>Warning:</strong> This action cannot be undone. The selected action will be applied to all {selectedTenders.length} tenders listed above.
          </div>
        </div>

        <div style={styles.modalFooter}>
          <div style={{ fontSize: '14px', color: '#6c757d' }}>
            Action: <strong>{approvalTypes.find(t => t.value === approveType)?.title}</strong>
          </div>
          <div style={styles.actionButtons}>
            <button style={{...styles.button, ...styles.buttonOutline}} onClick={onClose}>
              Cancel
            </button>
            <button
              style={{...styles.button, ...styles.buttonDanger}}
              onClick={handleBulkApprove}
              disabled={isConfirming}
            >
              {isConfirming && <div style={styles.spinner}></div>}
              {isConfirming ? 'Processing...' : 'Apply Action'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkApprovalModal;
