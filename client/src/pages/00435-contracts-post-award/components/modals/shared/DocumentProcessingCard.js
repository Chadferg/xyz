import React, { useState, useEffect } from 'react';
import aiDocumentAnalysisService from '@services/aiDocumentAnalysisService.js';
import { generatePath } from '@services/pathGenerationService.js';
import documentNumberingService from '@services/documentNumberingService.js';

const DocumentProcessingCard = ({ 
  file, 
  validation, 
  onMetadataChange, 
  onRemove, 
  organizationOptions = [], 
  projectOptions = [], 
  projectPhaseOptions = [],
  contractsTheme,
  activeEntities = null,
  prefilledOrganization = '',
  prefilledProject = '',
  prefilledProjectPhase = ''
}) => {
  const [processingState, setProcessingState] = useState('idle'); // idle, analyzing, completed, error
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [metadata, setMetadata] = useState({
    title: '',
    documentType: '',
    projectPhase: '',
    organization: '',
    project: '',
    documentNumber: ''
  });
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [pathPreview, setPathPreview] = useState('');
  const [validationResults, setValidationResults] = useState(null);

  // Initialize metadata with prefilled values from active entities
  useEffect(() => {
    console.log('[PHASE_SYNC] DocumentProcessingCard initialization check:', {
      fileId: file.id,
      fileName: file.name,
      prefilledOrganization,
      prefilledProject,
      prefilledProjectPhase,
      currentMetadata: metadata,
      timestamp: new Date().toISOString()
    });

    if (prefilledOrganization || prefilledProject || prefilledProjectPhase) {
      console.log('[PHASE_SYNC] Applying prefilled values from active entities:', {
        fileId: file.id,
        source: 'active_entities',
        changes: {
          organization: { from: metadata.organization, to: prefilledOrganization || metadata.organization },
          project: { from: metadata.project, to: prefilledProject || metadata.project },
          projectPhase: { from: metadata.projectPhase, to: prefilledProjectPhase || metadata.projectPhase }
        },
        timestamp: new Date().toISOString()
      });
      
      const initialMetadata = {
        ...metadata,
        organization: prefilledOrganization || metadata.organization,
        project: prefilledProject || metadata.project,
        projectPhase: prefilledProjectPhase || metadata.projectPhase
      };
      
      console.log('[PHASE_SYNC] Setting initial metadata:', {
        fileId: file.id,
        initialMetadata,
        willTriggerOnMetadataChange: true
      });
      
      setMetadata(initialMetadata);
      onMetadataChange(file.id, initialMetadata);
    }
  }, [prefilledOrganization, prefilledProject, prefilledProjectPhase]);

  // Start AI analysis when component mounts
  useEffect(() => {
    if (file && processingState === 'idle') {
      startAIAnalysis();
    }
  }, [file]);

  // Update path preview when metadata changes
  useEffect(() => {
    if (metadata.organization && metadata.project && metadata.documentType) {
      updatePathPreview();
    }
  }, [metadata]);

  const startAIAnalysis = async () => {
    console.log('[AI_ANALYSIS] Starting AI analysis:', {
      fileId: file.id,
      fileName: file.name,
      fileSize: file.file.size,
      fileType: file.file.type,
      serviceEndpoint: '/api/ai/document-analysis',
      analysisOptions: {
        extractMetadata: true,
        detectDocumentType: true,
        extractEntities: true
      },
      timestamp: new Date().toISOString()
    });

    setProcessingState('analyzing');
    
    try {
      const analysis = await aiDocumentAnalysisService.analyzeDocument(file.file, {
        extractMetadata: true,
        detectDocumentType: true,
        extractEntities: true
      });

      console.log('[AI_ANALYSIS] AI service response received:', {
        fileId: file.id,
        analysisReceived: !!analysis,
        analysisKeys: analysis ? Object.keys(analysis) : [],
        extractedTitle: analysis?.metadata?.title,
        extractedDescription: analysis?.metadata?.description,
        detectedDocumentType: analysis?.documentType?.value,
        documentTypeConfidence: analysis?.documentType?.confidence,
        organizationDetected: analysis?.organization?.id,
        projectDetected: analysis?.project?.id,
        keyEntitiesCount: analysis?.keyEntities?.length || 0,
        timestamp: new Date().toISOString()
      });

      setAiAnalysis(analysis);
      
      // Merge AI analysis with prefilled values, prioritizing prefilled values
      const newMetadata = {
        title: analysis.metadata?.title || file.name.replace(/\.[^/.]+$/, ''),
        description: analysis.metadata?.description || '',
        documentType: analysis.documentType?.value || '',
        projectPhase: prefilledProjectPhase || analysis.metadata?.projectPhase || metadata.projectPhase || '',
        organization: prefilledOrganization || analysis.organization?.id || metadata.organization || '',
        project: prefilledProject || analysis.project?.id || metadata.project || '',
        documentNumber: analysis.metadata?.documentNumber || ''
      };

      console.log('[AI_ANALYSIS] Metadata merging process:', {
        fileId: file.id,
        aiExtracted: {
          title: analysis.metadata?.title,
          description: analysis.metadata?.description,
          documentType: analysis.documentType?.value,
          projectPhase: analysis.metadata?.projectPhase,
          organization: analysis.organization?.id,
          project: analysis.project?.id,
          documentNumber: analysis.metadata?.documentNumber
        },
        prefilledValues: {
          projectPhase: prefilledProjectPhase,
          organization: prefilledOrganization,
          project: prefilledProject
        },
        currentMetadata: metadata,
        finalMergedMetadata: newMetadata,
        priorityRules: 'prefilled > ai > current > fallback'
      });

      setMetadata(newMetadata);
      onMetadataChange(file.id, newMetadata);

      // Validate the analysis
      const validation = aiDocumentAnalysisService.validateAnalysis(analysis, {
        requiresDocumentNumber: true
      });
      
      console.log('[AI_ANALYSIS] Validation results:', {
        fileId: file.id,
        validationResults: validation,
        isValid: validation?.isValid,
        warnings: validation?.warnings,
        errors: validation?.errors,
        suggestions: validation?.suggestions
      });
      
      setValidationResults(validation);
      setProcessingState('completed');

      console.log('[AI_ANALYSIS] AI analysis completed successfully:', {
        fileId: file.id,
        finalState: 'completed',
        metadataApplied: true,
        validationComplete: true
      });

    } catch (error) {
      console.error('[AI_ANALYSIS] AI analysis failed:', {
        fileId: file.id,
        error: error.message,
        errorStack: error.stack,
        errorType: error.constructor.name,
        timestamp: new Date().toISOString()
      });
      
      setProcessingState('error');
      
      // Set fallback metadata, preserving prefilled values
      const fallbackMetadata = {
        title: file.name.replace(/\.[^/.]+$/, ''),
        description: '',
        documentType: '',
        projectPhase: prefilledProjectPhase || metadata.projectPhase || '',
        organization: prefilledOrganization || metadata.organization || '',
        project: prefilledProject || metadata.project || '',
        documentNumber: ''
      };
      
      console.log('[AI_ANALYSIS] Using fallback metadata due to error:', {
        fileId: file.id,
        fallbackMetadata,
        preservedPrefilledValues: {
          projectPhase: prefilledProjectPhase,
          organization: prefilledOrganization,
          project: prefilledProject
        },
        fallbackReason: 'AI service failure'
      });
      
      setMetadata(fallbackMetadata);
      onMetadataChange(file.id, fallbackMetadata);
    }
  };

  const updatePathPreview = () => {
    try {
      console.log('[PATH_GENERATION] Starting path generation:', {
        fileId: file.id,
        fileName: file.name,
        currentMetadata: {
          organization: metadata.organization,
          project: metadata.project,
          documentType: metadata.documentType,
          projectPhase: metadata.projectPhase,
          documentNumber: metadata.documentNumber
        },
        timestamp: new Date().toISOString()
      });

      const orgName = organizationOptions.find(org => org.id === metadata.organization)?.name || 'unknown-org';
      const projectName = projectOptions.find(proj => proj.id === metadata.project)?.name || 'unknown-project';
      const phaseName = projectPhaseOptions.find(phase => phase.id === metadata.projectPhase)?.name || metadata.projectPhase || 'general';
      
      console.log('[PATH_GENERATION] Name resolution:', {
        fileId: file.id,
        organizationId: metadata.organization,
        organizationName: orgName,
        projectId: metadata.project,
        projectName: projectName,
        phaseId: metadata.projectPhase,
        phaseName: phaseName,
        documentType: metadata.documentType
      });

      const pathComponents = [
        { type: 'company-name', config: { name: orgName.replace(/[^a-zA-Z0-9-_]/g, '') } },
        { type: 'separator' },
        { type: 'project-name', config: { name: projectName.replace(/[^a-zA-Z0-9-_]/g, '') } },
        { type: 'separator' },
        { type: 'project-stage', config: { name: (phaseName || 'general').replace(/[^a-zA-Z0-9-_]/g, '') } },
        { type: 'separator' },
        { type: 'document-type', config: { name: (metadata.documentType || 'general').replace(/[^a-zA-Z0-9-_]/g, '') } }
      ];

      console.log('[PATH_GENERATION] Path components constructed:', {
        fileId: file.id,
        pathComponents,
        expectedFormat: 'documents/[OrgName]/[ProjectName]/00435-contracts/[Phase]/[DocType]',
        userExpectedExample: 'documents/Organisations-Judicial/Gamma3/00435-contracts/57149ce5-7eb3-4abc-9f61-3674831df3f0/Correspondence'
      });

      const basePath = generatePath(pathComponents);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const sanitizedFilename = file.file.name.replace(/[^a-zA-Z0-9-_.]/g, '');
      
      let finalFilename;
      if (metadata.documentNumber) {
        finalFilename = `${metadata.documentNumber}_${timestamp}_${sanitizedFilename}`;
      } else {
        finalFilename = `${timestamp}_${sanitizedFilename}`;
      }

      const fullPath = `${basePath}/${finalFilename}`;
      
      console.log('[PATH_GENERATION] Final path construction:', {
        fileId: file.id,
        basePath,
        timestamp,
        originalFilename: file.file.name,
        sanitizedFilename,
        documentNumber: metadata.documentNumber,
        finalFilename,
        fullPath,
        pathMatches: {
          expectedStructure: fullPath.includes('documents/') && fullPath.includes('00435-contracts'),
          hasOrganization: fullPath.includes(orgName.replace(/[^a-zA-Z0-9-_]/g, '')),
          hasProject: fullPath.includes(projectName.replace(/[^a-zA-Z0-9-_]/g, '')),
          hasPhase: fullPath.includes((phaseName || 'general').replace(/[^a-zA-Z0-9-_]/g, '')),
          hasDocType: fullPath.includes((metadata.documentType || 'general').replace(/[^a-zA-Z0-9-_]/g, ''))
        }
      });
      
      setPathPreview(fullPath);
    } catch (error) {
      console.error('[PATH_GENERATION] Path generation failed:', {
        fileId: file.id,
        error: error.message,
        errorStack: error.stack,
        errorType: error.constructor.name,
        metadata: metadata,
        organizationOptions: organizationOptions.length,
        projectOptions: projectOptions.length,
        projectPhaseOptions: projectPhaseOptions.length,
        timestamp: new Date().toISOString()
      });
      setPathPreview('Error generating path preview');
    }
  };

  const handleMetadataChange = (field, value) => {
    const newMetadata = { 
      ...metadata, 
      [field]: value,
      // Ensure documentType triggers document number section visibility
      ...(field === 'documentType' && value ? { documentNumber: '' } : {})
    };
    
    console.log('[DocumentProcessingCard] Metadata change:', {
      field,
      value,
      newMetadata,
      willCallOnMetadataChange: true
    });
    
    setMetadata(newMetadata);
    // Ensure metadata changes propagate to both parent and form
    onMetadataChange(file.id, newMetadata);
    
    // Special handling for title to ensure it updates the form
    if (field === 'title') {
      console.log('[DocumentProcessingCard] Title change detected, forcing form update');
      const formEvent = new Event('input', { bubbles: true });
      document.querySelector(`input[name="title-${file.id}"]`)?.dispatchEvent(formEvent);
    }
    
    // Update path preview when key fields change
    if (['organization', 'project', 'documentType', 'projectPhase'].includes(field)) {
      updatePathPreview();
    }
  };

  const generateDocumentNumber = async () => {
    console.log('[DOC_NUMBERING] Document number generation initiated:', {
      fileId: file.id,
      fileName: file.name,
      requiredFields: {
        organization: metadata.organization,
        project: metadata.project,
        documentType: metadata.documentType
      },
      hasAllRequiredFields: !!(metadata.organization && metadata.project && metadata.documentType),
      timestamp: new Date().toISOString()
    });

    if (!metadata.organization || !metadata.project || !metadata.documentType) {
      console.warn('[DOC_NUMBERING] Missing required fields for document number generation:', {
        fileId: file.id,
        missingFields: {
          organization: !metadata.organization,
          project: !metadata.project,
          documentType: !metadata.documentType
        }
      });
      alert('Please select organization, project, and document type first');
      return;
    }

    try {
      // Enhanced error handling and organization resolution
      console.log('[DOC_NUMBERING] Starting document number generation with enhanced error handling:', {
        fileId: file.id,
        organizationSelected: metadata.organization,
        projectSelected: metadata.project,
        documentTypeSelected: metadata.documentType
      });

      // First check if document types are available for this organization
      let availableDocumentTypes = [];
      try {
        console.log('[DOC_NUMBERING] Checking available document types for organization:', metadata.organization);
        availableDocumentTypes = await documentNumberingService.getDocumentTypesForCurrentContext({
          organizationId: metadata.organization,
          companyId: metadata.organization
        });
        console.log('[DOC_NUMBERING] Available document types:', availableDocumentTypes);
        
        if (!availableDocumentTypes || availableDocumentTypes.length === 0) {
          throw new Error(`No document types configured for organization ${metadata.organization} and discipline 00435. Please contact your administrator to configure document numbering for this organization.`);
        }

        // Check if the selected document type is available
        const selectedTypeExists = availableDocumentTypes.find(type => 
          type.document_type === metadata.documentType || 
          type.document_type_code === metadata.documentType
        );
        
        if (!selectedTypeExists) {
          throw new Error(`Document type "${metadata.documentType}" is not configured for organization ${metadata.organization} and discipline 00435. Available types: ${availableDocumentTypes.map(t => t.document_type).join(', ')}`);
        }

      } catch (typesError) {
        console.error('[DOC_NUMBERING] Error checking document types:', typesError);
        throw new Error(`Document type validation failed: ${typesError.message}`);
      }

      const numberingRequest = {
        disciplineCode: '00435',
        documentType: metadata.documentType,
        organizationId: metadata.organization,
        companyId: metadata.organization, // Use same ID for both for consistency
        context: {
          project_id: metadata.project
        }
      };

      console.log('[DOC_NUMBERING] Calling document numbering service:', {
        fileId: file.id,
        serviceEndpoint: 'documentNumberingService.generateDocumentNumber',
        request: numberingRequest,
        availableDocumentTypesCount: availableDocumentTypes.length,
        timestamp: new Date().toISOString()
      });

      const docNumber = await documentNumberingService.generateDocumentNumber(numberingRequest);

      console.log('[DOC_NUMBERING] Document number generated successfully:', {
        fileId: file.id,
        generatedNumber: docNumber,
        numberType: typeof docNumber,
        willUpdateMetadata: true,
        timestamp: new Date().toISOString()
      });

      // Validate the generated document number
      if (!docNumber || docNumber === null || docNumber === undefined || docNumber === '') {
        throw new Error('Document numbering service returned an empty or invalid document number');
      }

      handleMetadataChange('documentNumber', docNumber);

      // Show success message
      console.log(`[DOC_NUMBERING] SUCCESS: Generated document number ${docNumber} for ${file.name}`);
      
    } catch (error) {
      console.error('[DOC_NUMBERING] Document number generation failed:', {
        fileId: file.id,
        error: error.message,
        errorStack: error.stack,
        errorType: error.constructor.name,
        serviceRequest: {
          disciplineCode: '00435',
          documentType: metadata.documentType,
          organizationId: metadata.organization,
          companyId: metadata.organization
        },
        timestamp: new Date().toISOString()
      });

      // Enhanced error message for user
      let userMessage = 'Failed to generate document number.\n\n';
      
      if (error.message.includes('No document types configured')) {
        userMessage += 'Issue: No document numbering configured for this organization.\n';
        userMessage += 'Solution: Please contact your administrator to set up document numbering for the 00435-Contracts discipline.\n\n';
      } else if (error.message.includes('not configured for organization')) {
        userMessage += 'Issue: Selected document type is not available for this organization.\n';
        userMessage += 'Solution: Please select a different document type or contact your administrator.\n\n';
      } else if (error.message.includes('organization context')) {
        userMessage += 'Issue: Organization configuration error.\n';
        userMessage += 'Solution: Please ensure an organization is properly selected.\n\n';
      } else {
        userMessage += 'Issue: Document numbering service error.\n';
        userMessage += 'Solution: Please try again or contact support if the problem persists.\n\n';
      }
      
      userMessage += `Technical details: ${error.message}`;
      
      alert(userMessage);
    }
  };

  const getProcessingStatusIcon = () => {
    switch (processingState) {
      case 'analyzing': return '🔄';
      case 'completed': return '✅';
      case 'error': return '❌';
      default: return '📄';
    }
  };

  const getProcessingStatusText = () => {
    switch (processingState) {
      case 'analyzing': return 'Analyzing with AI...';
      case 'completed': return 'Analysis complete';
      case 'error': return 'Analysis failed - manual entry required';
      default: return 'Ready for analysis';
    }
  };

  const cardStyle = {
    border: `2px solid ${validation?.status === 'valid' ? '#28a745' : '#dc3545'}`,
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
    paddingBottom: '10px',
    borderBottom: '1px solid #e9ecef'
  };

  const statusBadgeStyle = {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 'bold',
    backgroundColor: processingState === 'completed' ? '#d4edda' : 
                    processingState === 'error' ? '#f8d7da' : '#fff3cd',
    color: processingState === 'completed' ? '#155724' : 
           processingState === 'error' ? '#721c24' : '#856404'
  };

  return (
    <div style={cardStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div>
          <h4 style={{ margin: '0 0 5px 0', color: contractsTheme.primary }}>
            {getProcessingStatusIcon()} {file.name}
          </h4>
          <div style={{ fontSize: '0.9rem', color: '#6c757d' }}>
            {Math.round(file.size / 1024)} KB • {file.type}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={statusBadgeStyle}>
            {getProcessingStatusText()}
          </span>
          <button
            type="button"
            onClick={() => onRemove(file.id)}
            style={{
              background: 'none',
              border: 'none',
              color: contractsTheme.danger,
              cursor: 'pointer',
              fontSize: '1.5rem'
            }}
          >
            ×
          </button>
        </div>
      </div>

      {/* Validation Status */}
      {validation && (
        <div style={{
          padding: '10px',
          borderRadius: '6px',
          marginBottom: '15px',
          backgroundColor: validation.status === 'valid' ? '#d4edda' : '#f8d7da',
          color: validation.status === 'valid' ? '#155724' : '#721c24'
        }}>
          {validation.status === 'valid' ? '✅' : '❌'} {validation.message}
        </div>
      )}

      {/* AI Analysis Results */}
      {aiAnalysis && (
        <div style={{
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          marginBottom: '15px'
        }}>
          <h5 style={{ margin: '0 0 10px 0', color: contractsTheme.primary }}>
            🤖 AI Analysis Results
          </h5>
          
          {aiAnalysis.metadata?.title && (
            <div style={{ marginBottom: '10px' }}>
              <strong>AI-Generated Title:</strong> {aiAnalysis.metadata.title}
              <button
                type="button"
                onClick={() => {
                  console.log('[AI_ANALYSIS] "Use This" button clicked for title:', {
                    fileId: file.id,
                    field: 'title',
                    aiGeneratedValue: aiAnalysis.metadata.title,
                    currentValue: metadata.title,
                    willUpdateTo: aiAnalysis.metadata.title,
                    timestamp: new Date().toISOString()
                  });
                  handleMetadataChange('title', aiAnalysis.metadata.title);
                }}
                style={{
                  marginLeft: '10px',
                  padding: '2px 6px',
                  fontSize: '0.7rem',
                  backgroundColor: contractsTheme.primary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer'
                }}
              >
                Use This
              </button>
            </div>
          )}

          {aiAnalysis.metadata?.description && (
            <div style={{ marginBottom: '10px' }}>
              <strong>AI-Generated Description:</strong> {aiAnalysis.metadata.description}
            </div>
          )}

          {aiAnalysis.summary && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Summary:</strong> {aiAnalysis.summary}
            </div>
          )}

          {aiAnalysis.documentType.confidence > 0.5 && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Detected Document Type:</strong> {aiAnalysis.documentType.value}
              <span style={{ 
                marginLeft: '10px', 
                fontSize: '0.8rem', 
                color: '#6c757d' 
              }}>
                ({Math.round(aiAnalysis.documentType.confidence * 100)}% confidence)
              </span>
            </div>
          )}

          {aiAnalysis.keyEntities.length > 0 && (
            <div style={{ marginBottom: '10px' }}>
              <strong>Key Entities:</strong> {aiAnalysis.keyEntities.slice(0, 3).join(', ')}
              {aiAnalysis.keyEntities.length > 3 && '...'}
            </div>
          )}

          {validationResults && validationResults.warnings.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <strong style={{ color: '#856404' }}>⚠️ Warnings:</strong>
              <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                {validationResults.warnings.map((warning, index) => (
                  <li key={index} style={{ color: '#856404' }}>{warning}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Metadata Form */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Title *
          </label>
          <input
            type="text"
            name={`title-${file.id}`}
            value={metadata.title}
            onChange={(e) => handleMetadataChange('title', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
            placeholder="Document title"
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Document Type *
          </label>
          <select
            value={metadata.documentType}
            onChange={(e) => handleMetadataChange('documentType', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          >
            <option value="">Select type...</option>
            <option value="Claim">Claim</option>
            <option value="Contract Agreement">Contract Agreement</option>
            <option value="Correspondence">Correspondence</option>
            <option value="Minutes of Meeting">Minutes of Meeting</option>
            <option value="Request for Quotation">Request for Quotation</option>
            <option value="Site Instruction">Site Instruction</option>
            <option value="Variation Notice">Variation Notice</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Organization *
          </label>
          <select
            value={metadata.organization}
            onChange={(e) => handleMetadataChange('organization', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          >
            <option value="">Select organization...</option>
            {organizationOptions.map(org => (
              <option key={org.id} value={org.id}>{org.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Project *
          </label>
          <select
            value={metadata.project}
            onChange={(e) => handleMetadataChange('project', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
          >
            <option value="">Select project...</option>
            {projectOptions.map(proj => (
              <option key={proj.id} value={proj.id}>{proj.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Project Phase
            {prefilledProjectPhase === metadata.projectPhase && (
              <span style={{
                marginLeft: "8px",
                fontSize: "0.7rem",
                color: "#28a745",
                fontWeight: "normal"
              }}>
                (from active entities)
              </span>
            )}
          </label>
          <select
            value={metadata.projectPhase || prefilledProjectPhase || ''}
            onChange={(e) => {
              console.log('[PHASE_SYNC] DocumentProcessingCard phase field changed:', {
                fileId: file.id,
                oldValue: metadata.projectPhase,
                newValue: e.target.value,
                prefilledValue: prefilledProjectPhase,
                source: 'user_selection'
              });
              handleMetadataChange('projectPhase', e.target.value);
            }}
            style={{
              width: '100%',
              padding: '8px',
              border: prefilledProjectPhase === metadata.projectPhase 
                ? "2px solid #28a745" 
                : "1px solid #ccc",
              borderRadius: '4px',
              backgroundColor: prefilledProjectPhase === metadata.projectPhase 
                ? "#f8fff9" 
                : "white"
            }}
          >
            <option value="">Select phase...</option>
            {projectPhaseOptions.map(phase => (
              <option key={phase.id} value={phase.id}>{phase.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Document Number Section */}
      {metadata.documentType && (
        <div style={{
          padding: '15px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          marginBottom: '15px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h5 style={{ margin: 0, color: contractsTheme.primary }}>🔢 Document Number</h5>
            <button
              type="button"
              onClick={generateDocumentNumber}
              style={{
                padding: '6px 12px',
                backgroundColor: contractsTheme.primary,
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.8rem'
              }}
              disabled={!metadata.organization || !metadata.project || !metadata.documentType}
            >
              Generate
            </button>
          </div>
          <input
            type="text"
            value={metadata.documentNumber}
            onChange={(e) => handleMetadataChange('documentNumber', e.target.value)}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px'
            }}
            placeholder="Document number (auto-generated or manual)"
          />
        </div>
      )}

      {/* Advanced Options */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            background: 'none',
            border: 'none',
            color: contractsTheme.primary,
            cursor: 'pointer',
            fontSize: '0.9rem',
            marginBottom: '10px'
          }}
        >
          {showAdvanced ? '▼' : '▶'} Advanced Options
        </button>

        {showAdvanced && (
          <div style={{ paddingLeft: '20px' }}>
            {/* Project Phase field moved to main form section */}

            {/* Description field removed - handled by MetadataCapture component */}

            {/* Path Preview */}
            {pathPreview && (
              <div style={{
                padding: '10px',
                backgroundColor: '#e9ecef',
                borderRadius: '4px',
                fontSize: '0.8rem',
                fontFamily: 'monospace'
              }}>
                <strong>Storage Path:</strong><br />
                {pathPreview}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentProcessingCard;
