import React, { useState, useEffect, useCallback } from 'react';
import documentNumberingService from '@services/documentNumberingService.js';
import organizationConfig from '@common/js/config/00200-organization-config.js';

const MetadataCapture = ({ 
  department = 'Contracts', 
  fileType, 
  onMetadataChange,
  initialMetadata = {},
  organizationId,
  companyId, // Keep for backward compatibility but prioritize organizationId
  projectPhaseOptions = [],
  fileId // Add fileId prop to identify which file's metadata we're handling
}) => {
  const [metadata, setMetadata] = useState(initialMetadata);
  const [fileMetadataMap, setFileMetadataMap] = useState({});
  
  // Get the correct metadata for this file
  const currentMetadata = fileId ? fileMetadataMap[fileId] || initialMetadata : metadata;
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [loadingDocumentTypes, setLoadingDocumentTypes] = useState(true);
  const [documentTypesError, setDocumentTypesError] = useState(null);
  // Contract-specific metadata fields based on design plan
  const contractsMetadataSchema = {
    contract_number: { type: 'text', label: 'Contract Number', required: true },
    contract_type: { 
      type: 'select', 
      label: 'Contract Type', 
      options: [
        'Service Agreement',
        'Supply Contract', 
        'Construction Contract',
        'Consultancy Agreement'
      ],
      required: true 
    }
  };

  // Common metadata fields for all departments
  const commonMetadataSchema = {
    title: { type: 'text', label: 'Title', required: true },
    description: { type: 'textarea', label: 'Description', required: false },
    documentType: {
      type: 'select',
      label: 'Document Type',
      options: [], // Will be populated dynamically
      required: true
    }
  };

  // File-type specific metadata
  const getFileTypeSpecificFields = (type) => {
    if (type?.includes('pdf')) {
      return {
        extract_text: { type: 'checkbox', label: 'Extract text content', default: true },
        extract_images: { type: 'checkbox', label: 'Extract embedded images', default: false },
        ocr_enabled: { type: 'checkbox', label: 'Enable OCR for scanned documents', default: true }
      };
    }
    if (type?.includes('word') || type?.includes('docx')) {
      return {
        preserve_formatting: { type: 'checkbox', label: 'Preserve document formatting', default: true },
        extract_comments: { type: 'checkbox', label: 'Extract comments and track changes', default: true },
        extract_metadata: { type: 'checkbox', label: 'Extract document properties', default: true }
      };
    }
    if (type?.includes('image')) {
      return {
        ocr_enabled: { type: 'checkbox', label: 'Extract text from image (OCR)', default: true },
        extract_exif: { type: 'checkbox', label: 'Extract EXIF metadata', default: false }
      };
    }
    return {};
  };

  // Fetch document types from service
  const fetchDocumentTypes = useCallback(async () => {
    console.log('=== [MetadataCapture] fetchDocumentTypes START ===');
    console.log('[MetadataCapture] Input parameters:');
    console.log('  - companyId:', companyId);
    console.log('  - organizationId:', organizationId);
    console.log('  - department:', department);
    
    // Get active organization data
    const activeOrg = organizationConfig.getActiveOrganization();
    console.log('[MetadataCapture] Active organization from config:');
    console.log('  - Type:', Array.isArray(activeOrg) ? 'Array' : typeof activeOrg);
    console.log('  - Length/Value:', Array.isArray(activeOrg) ? activeOrg.length : activeOrg);
    console.log('  - Full structure:', JSON.stringify(activeOrg, null, 2));
    
    if (!activeOrg || (Array.isArray(activeOrg) && activeOrg.length === 0)) {
      console.error('[MetadataCapture] PROBLEM: No active organization found');
      setDocumentTypesError('No active organization configured');
      setLoadingDocumentTypes(false);
      return;
    }

    // Handle both array and single object responses
    const orgData = Array.isArray(activeOrg) ? activeOrg[0] : activeOrg;
    console.log('[MetadataCapture] Extracted organization data:');
    console.log('  - Organization ID:', orgData.organization_id);
    console.log('  - Organization Name:', orgData.organization_name);
    console.log('  - All properties:', Object.keys(orgData));
    console.log('  - Full orgData:', JSON.stringify(orgData, null, 2));

    // Determine effective IDs - prioritize provided parameters, then fall back to organization config
    let effectiveOrganizationId = organizationId;
    let effectiveCompanyId = companyId;
    
    console.log('[MetadataCapture] ID resolution (organization-first approach):');
    console.log('  - Provided organizationId:', organizationId);
    console.log('  - Provided companyId:', companyId);
    console.log('  - organizationId type:', typeof organizationId);
    console.log('  - companyId type:', typeof companyId);
    
    // If no organizationId provided, try to get it from the active organization config
    if (!effectiveOrganizationId) {
      console.log('[MetadataCapture] No organizationId provided via props, using active organization');
      effectiveOrganizationId = orgData.organization_id;
      console.log('[MetadataCapture] Using organization ID from config:', effectiveOrganizationId);
    }
    
    // If no companyId provided, use the organization_id as company_id for backward compatibility
    if (!effectiveCompanyId) {
      console.log('[MetadataCapture] No companyId provided, using organization_id as company_id for backward compatibility');
      effectiveCompanyId = orgData.organization_id;
      console.log('[MetadataCapture] Using organization ID as company ID:', effectiveCompanyId);
    }
    
    // For backward compatibility, if we have a companyId but no organizationId, use the companyId
    if (!effectiveOrganizationId && effectiveCompanyId) {
      console.log('[MetadataCapture] No organizationId available, falling back to companyId for backward compatibility');
      effectiveOrganizationId = effectiveCompanyId;
    }
    
    if (!effectiveOrganizationId && !effectiveCompanyId) {
      console.error('[MetadataCapture] PROBLEM: No organization or company ID available');
      console.error('[MetadataCapture] Available organization data:', Object.keys(orgData));
      setDocumentTypesError('Organization selection required - please select an organization');
      setLoadingDocumentTypes(false);
      return;
    }

    console.log('[MetadataCapture] Final effective IDs:');
    console.log('  - organizationId:', effectiveOrganizationId);
    console.log('  - companyId:', effectiveCompanyId);

    setLoadingDocumentTypes(true);
    console.log('[MetadataCapture] Starting document types fetch...');
    
    try {
      console.log('[MetadataCapture] Calling documentNumberingService.getDocumentTypesForCurrentContext with:');
      console.log('  - organizationId (primary):', effectiveOrganizationId);
      console.log('  - companyId (fallback):', effectiveCompanyId);
      console.log('  - disciplineCode: 00435');
      
      setDocumentTypesError(null);
      const types = await documentNumberingService.getDocumentTypesForCurrentContext({
        organizationId: effectiveOrganizationId,
        companyId: effectiveCompanyId, // Keep for backward compatibility
        disciplineCode: '00435' // Explicitly set discipline code for contracts
      });
      
      console.log('[MetadataCapture] Service response:');
      console.log('  - Types returned:', types ? types.length : 0);
      console.log('  - Types data:', JSON.stringify(types, null, 2));
      
      if (types && types.length > 0) {
        console.log('[MetadataCapture] SUCCESS: Document types fetched successfully');
        setDocumentTypes(types);
      } else {
        console.warn('[MetadataCapture] PROBLEM: Service returned empty types');
        console.warn('[MetadataCapture] This could indicate:');
        console.warn('  1. No document types configured for this company/organization');
        console.warn('  2. Database connection issues');
        console.warn('  3. API endpoint problems');
        
        // Check if this is an expected empty result
        const activeOrg = organizationConfig.getActiveOrganization();
        if (activeOrg && activeOrg.length > 0) {
          const errorMsg = `No document types found for organization ${activeOrg[0].organization_name}`;
          console.warn('[MetadataCapture]', errorMsg);
          setDocumentTypesError(errorMsg);
        } else {
          const errorMsg = 'No document types available - organization not configured';
          console.warn('[MetadataCapture]', errorMsg);
          setDocumentTypesError(errorMsg);
        }
        setDocumentTypes([]);
      }
    } catch (error) {
      console.error('[MetadataCapture] ERROR: Failed to fetch document types');
      console.error('[MetadataCapture] Error details:');
      console.error('  - Message:', error.message);
      console.error('  - Stack:', error.stack);
      console.error('  - Full error:', error);
      
      setDocumentTypes([]);
      
      // Provide user-friendly error messages based on error type
      let userFriendlyError = error.message || 'Failed to load document types';
      
      if (error.message && error.message.includes('organization')) {
        userFriendlyError = 'Please select an organization first via Organization Management in the IT section';
      } else if (error.message && error.message.includes('discipline code')) {
        userFriendlyError = 'Unable to determine document category for this page';
      } else if (error.message && error.message.includes('companyId')) {
        userFriendlyError = 'Company information is required but not available';
      }
      
      console.error('[MetadataCapture] Setting user-friendly error:', userFriendlyError);
      setDocumentTypesError(userFriendlyError);
    } finally {
      setLoadingDocumentTypes(false);
      console.log('=== [MetadataCapture] fetchDocumentTypes END ===');
    }
  }, [companyId, organizationId]);

  useEffect(() => {
    console.log('=== [MetadataCapture] useEffect TRIGGER ===');
    console.log('[MetadataCapture] Effect triggered with:');
    console.log('  - companyId:', companyId);
    console.log('  - organizationId:', organizationId);
    console.log('  - department:', department);
    
    // Always attempt to fetch document types if we have a companyId
    // organizationId is optional according to the service
    if (!companyId) {
      console.log('[MetadataCapture] No companyId provided - will attempt to derive from organization config');
    }
    
    console.log('[MetadataCapture] Proceeding to fetch document types...');
    fetchDocumentTypes();

    // No need to fetch project phases here - they're passed as props from parent
  }, [companyId, organizationId, fetchDocumentTypes, department]);

  // Initialize metadata with initialMetadata when component mounts
  useEffect(() => {
    if (initialMetadata && Object.keys(initialMetadata).length > 0) {
      setMetadata(initialMetadata);
    }
  }, [initialMetadata]);

  const handleFieldChange = (fieldName, value) => {
    if (fileId) {
      // For per-file metadata
      setFileMetadataMap(prev => ({
        ...prev,
        [fileId]: {
          ...(prev[fileId] || initialMetadata),
          [fieldName]: value
        }
      }));
      if (onMetadataChange) {
        onMetadataChange(fileId, {
          ...(fileMetadataMap[fileId] || initialMetadata),
          [fieldName]: value
        });
      }
    } else {
      // For single document mode (backward compatibility)
      setMetadata(prev => ({
        ...prev,
        [fieldName]: value
      }));
      if (onMetadataChange) {
        onMetadataChange({
          ...metadata,
          [fieldName]: value
        });
      }
    }
  };

  // Handle initial metadata updates
  useEffect(() => {
    if (fileId && initialMetadata && Object.keys(initialMetadata).length > 0) {
      setFileMetadataMap(prev => ({
        ...prev,
        [fileId]: {
          ...(prev[fileId] || {}),
          ...initialMetadata
        }
      }));
    }
  }, [fileId, initialMetadata]);

  const renderField = (fieldName, fieldConfig) => {
    const value = metadata[fieldName] || fieldConfig.default || '';
    
    const fieldStyle = {
      marginBottom: '15px'
    };

    const labelStyle = {
      display: 'block',
      marginBottom: '5px',
      fontWeight: 'bold',
      color: '#000000',
      fontSize: '0.8rem'
    };

    const inputStyle = {
      width: '100%',
      padding: '8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      boxSizing: 'border-box',
      backgroundColor: '#ffffff',
      color: '#000000',
      fontSize: '0.8rem'
    };

    const textareaStyle = {
      ...inputStyle,
      resize: 'vertical',
      minHeight: '60px'
    };

    const selectStyle = inputStyle;

    const checkboxContainerStyle = {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    };

    const requiredIndicator = fieldConfig.required ? (
      <span style={{ color: '#dc3545', marginLeft: '4px' }}>*</span>
    ) : null;

    switch (fieldConfig.type) {
      case 'text':
      case 'number':
        return (
          <div key={fieldName} style={fieldStyle}>
            <label style={labelStyle}>
              {fieldConfig.label}
              {requiredIndicator}
            </label>
            <input
              type={fieldConfig.type}
              style={inputStyle}
              value={value}
              onChange={(e) => handleFieldChange(fieldName, e.target.value)}
              required={fieldConfig.required}
            />
          </div>
        );

      case 'date':
        return (
          <div key={fieldName} style={fieldStyle}>
            <label style={labelStyle}>
              {fieldConfig.label}
              {requiredIndicator}
            </label>
            <input
              type="date"
              style={inputStyle}
              value={value}
              onChange={(e) => handleFieldChange(fieldName, e.target.value)}
              required={fieldConfig.required}
            />
          </div>
        );

      case 'textarea':
        return (
          <div key={fieldName} style={fieldStyle}>
            <label style={labelStyle}>
              {fieldConfig.label}
              {requiredIndicator}
            </label>
            <textarea
              style={textareaStyle}
              value={value}
              onChange={(e) => handleFieldChange(fieldName, e.target.value)}
              required={fieldConfig.required}
              rows={3}
            />
          </div>
        );

      case 'select':
        // Special handling for documentType field to use dynamically fetched types
        if (fieldName === 'documentType') {
          return (
            <div key={fieldName} style={fieldStyle}>
              <label style={labelStyle}>
                {fieldConfig.label}
                {requiredIndicator}
              </label>
              <select
                style={selectStyle}
                value={value}
                onChange={(e) => handleFieldChange(fieldName, e.target.value)}
                required={fieldConfig.required}
                disabled={loadingDocumentTypes || documentTypesError}
                onClick={documentTypesError ? fetchDocumentTypes : undefined}
              >
                <option value="">
                  {loadingDocumentTypes 
                    ? 'Loading document types...' 
                    : documentTypesError 
                      ? (companyId && organizationId ? 'Error loading document types - click to retry' : companyId ? 'Please select an organization' : 'Please select a company')
                      : 'Select Document Type...'}
                </option>
                {documentTypes.map((docType, index) => (
                  <option key={docType.document_type_code || `doctype-${index}`} value={docType.document_type}>
                    {docType.document_type}
                  </option>
                ))}
              </select>
            </div>
          );
        }
        
        // Default select field handling
        return (
          <div key={fieldName} style={fieldStyle}>
            <label style={labelStyle}>
              {fieldConfig.label}
              {requiredIndicator}
            </label>
            <select
              style={selectStyle}
              value={value}
              onChange={(e) => handleFieldChange(fieldName, e.target.value)}
              required={fieldConfig.required}
            >
              <option value="">Select {fieldConfig.label}...</option>
              {fieldConfig.options.map(option => (
                <option key={option.id || option} value={option.name || option}>
                  {option.name || option}
                </option>
              ))}
            </select>
          </div>
        );

      case 'checkbox':
        return (
          <div key={fieldName} style={fieldStyle}>
            <div style={checkboxContainerStyle}>
              <input
                type="checkbox"
                checked={!!value}
                onChange={(e) => handleFieldChange(fieldName, e.target.checked)}
              />
              <label style={{ ...labelStyle, marginBottom: 0, fontWeight: 'normal' }}>
                {fieldConfig.label}
              </label>
            </div>
          </div>
        );

      case 'tags':
        return (
          <div key={fieldName} style={fieldStyle}>
            <label style={labelStyle}>
              {fieldConfig.label}
              {requiredIndicator}
            </label>
            <input
              type="text"
              style={inputStyle}
              value={Array.isArray(value) ? value.join(', ') : value}
              onChange={(e) => {
                const tags = e.target.value.split(',').map(tag => tag.trim()).filter(Boolean);
                handleFieldChange(fieldName, tags);
              }}
              placeholder="Enter tags separated by commas"
            />
            <div style={{ fontSize: '0.7rem', color: '#6c757d', marginTop: '4px' }}>
              Separate multiple tags with commas
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const sectionStyle = {
    marginBottom: '20px'
  };

  const sectionHeaderStyle = {
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: '#4169E1', // Contracts department primary color
    marginBottom: '12px',
    borderBottom: '1px solid #e9ecef',
    paddingBottom: '8px'
  };

  const advancedToggleStyle = {
    background: 'none',
    border: '1px solid #4169E1',
    color: '#4169E1',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
    marginBottom: '15px'
  };

  const fileTypeSpecificFields = getFileTypeSpecificFields(fileType);

  return (
    <div className="metadata-capture">
      {/* Common Metadata Section */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>Document Information</div>
        {Object.entries(commonMetadataSchema).map(([fieldName, fieldConfig]) =>
          renderField(fieldName, {
            ...fieldConfig,
            value: currentMetadata[fieldName] // Pass current value explicitly
          })
        )}
      </div>

      {/* Department-Specific Metadata Section */}
      {department === 'Contracts' && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>Contract Details</div>
          {Object.entries(contractsMetadataSchema).map(([fieldName, fieldConfig]) =>
            renderField(fieldName, fieldConfig)
          )}
        </div>
      )}

      {/* File-Type Specific Options */}
      {Object.keys(fileTypeSpecificFields).length > 0 && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>Processing Options</div>
          {Object.entries(fileTypeSpecificFields).map(([fieldName, fieldConfig]) =>
            renderField(fieldName, fieldConfig)
          )}
        </div>
      )}

      {/* Advanced Options */}
      <button
        type="button"
        style={advancedToggleStyle}
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? '▼' : '▶'} Advanced Options
      </button>

      {showAdvanced && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>Advanced Settings</div>
          {renderField('tags', { 
            type: 'tags', 
            label: 'Tags', 
            required: false 
          })}
        </div>
      )}
    </div>
  );
};

export default MetadataCapture;
