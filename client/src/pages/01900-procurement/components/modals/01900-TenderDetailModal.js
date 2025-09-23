/**
 * Tender Detail Modal
 * Displays comprehensive tender details and allows editing
 */

import React, { useState, useEffect } from 'react';

const TenderDetailModal = ({ isOpen, onClose, tender, onUpdate }) => {
  const [editedTender, setEditedTender] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (tender) {
      setEditedTender({ ...tender });
    }
  }, [tender]);

  const handleSave = () => {
    if (onUpdate && editedTender) {
      onUpdate(editedTender);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setEditedTender(tender ? { ...tender } : null);
    setIsEditing(false);
  };

  const handleChange = (field, value) => {
    setEditedTender(prev => prev ? { ...prev, [field]: value } : null);
  };

  if (!isOpen || !tender || !editedTender) return null;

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
      maxWidth: '800px',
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
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px',
      marginBottom: '20px'
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column'
    },
    detailLabel: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#6c757d',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: '4px'
    },
    detailValue: {
      fontSize: '14px',
      color: '#495057',
      padding: '8px 12px',
      border: '1px solid #e9ecef',
      borderRadius: '4px',
      backgroundColor: '#f8f9fa'
    },
    editInput: {
      fontSize: '14px',
      padding: '8px 12px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      backgroundColor: 'white'
    },
    fullWidth: {
      gridColumn: '1 / -1'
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
    buttonOutline: {
      backgroundColor: 'white',
      color: '#007bff',
      border: '1px solid #007bff'
    },
    buttonSuccess: {
      backgroundColor: '#28a745',
      borderColor: '#28a745'
    },
    buttonSecondary: {
      backgroundColor: '#6c757d',
      borderColor: '#6c757d'
    },
    actionButtons: {
      display: 'flex',
      gap: '8px'
    }
  };

  return (
    <div style={styles.modal} onClick={onClose}>
      <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div style={styles.modalHeader}>
          <h5 style={styles.modalTitle}>
            Tender Details: {tender.tender_number}
          </h5>
          <button style={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div style={styles.modalBody}>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Tender Number</label>
              <input
                type="text"
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.tender_number || ''}
                onChange={(e) => handleChange('tender_number', e.target.value)}
                readOnly={!isEditing}
              />
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Title</label>
              <input
                type="text"
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.title || ''}
                onChange={(e) => handleChange('title', e.target.value)}
                readOnly={!isEditing}
              />
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Type</label>
              <select
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.tender_type || 'goods'}
                onChange={(e) => handleChange('tender_type', e.target.value)}
                disabled={!isEditing}
              >
                <option value="goods">Goods</option>
                <option value="services">Services</option>
                <option value="works">Works</option>
              </select>
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Status</label>
              <select
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.status || 'draft'}
                onChange={(e) => handleChange('status', e.target.value)}
                disabled={!isEditing}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
                <option value="awarded">Awarded</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Priority</label>
              <select
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.priority || 'medium'}
                onChange={(e) => handleChange('priority', e.target.value)}
                disabled={!isEditing}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Estimated Value</label>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span style={{ marginRight: '4px', fontSize: '14px' }}>{editedTender.currency || 'USD'}</span>
                <input
                  type="number"
                  style={isEditing ? styles.editInput : styles.detailValue}
                  value={editedTender.estimated_value || ''}
                  onChange={(e) => handleChange('estimated_value', e.target.value)}
                  readOnly={!isEditing}
                  placeholder="0.00"
                />
              </div>
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Bid Deadline</label>
              <input
                type="datetime-local"
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.bid_submission_deadline ? new Date(editedTender.bid_submission_deadline).toISOString().slice(0, 16) : ''}
                onChange={(e) => handleChange('bid_submission_deadline', e.target.value)}
                disabled={!isEditing}
              />
            </div>

            <div style={styles.detailItem}>
              <label style={styles.detailLabel}>Location</label>
              <input
                type="text"
                style={isEditing ? styles.editInput : styles.detailValue}
                value={editedTender.location || ''}
                onChange={(e) => handleChange('location', e.target.value)}
                readOnly={!isEditing}
                placeholder="Enter location"
              />
            </div>

            <div style={{...styles.detailItem, ...styles.fullWidth}}>
              <label style={styles.detailLabel}>Description</label>
              <textarea
                style={{
                  ...(isEditing ? styles.editInput : styles.detailValue),
                  minHeight: '80px',
                  resize: 'vertical'
                }}
                value={editedTender.description || ''}
                onChange={(e) => handleChange('description', e.target.value)}
                readOnly={!isEditing}
                placeholder="Enter tender description"
              />
            </div>

            <div style={{...styles.detailItem, ...styles.fullWidth}}>
              <label style={styles.detailLabel}>Scope of Work</label>
              <textarea
                style={{
                  ...(isEditing ? styles.editInput : styles.detailValue),
                  minHeight: '100px',
                  resize: 'vertical'
                }}
                value={editedTender.scope_of_work || ''}
                onChange={(e) => handleChange('scope_of_work', e.target.value)}
                readOnly={!isEditing}
                placeholder="Enter scope of work details"
              />
            </div>
          </div>
        </div>

        <div style={styles.modalFooter}>
          <small style={{ color: '#6c757d' }}>
            Created: {tender.created_at ? new Date(tender.created_at).toLocaleString() : 'N/A'}
            {tender.updated_at && tender.updated_at !== tender.created_at && (
              <> | Updated: {new Date(tender.updated_at).toLocaleString()}</>
            )}
          </small>
          <div style={styles.actionButtons}>
            {isEditing ? (
              <>
                <button style={{...styles.button, ...styles.buttonOutline}} onClick={handleCancel}>
                  Cancel
                </button>
                <button style={{...styles.button, ...styles.buttonSuccess}} onClick={handleSave}>
                  Save Changes
                </button>
              </>
            ) : (
              <>
                <button style={{...styles.button, ...styles.buttonOutline}} onClick={() => setIsEditing(true)}>
                  Edit Tender
                </button>
                <button style={{...styles.button, ...styles.buttonSecondary}} onClick={onClose}>
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenderDetailModal;
