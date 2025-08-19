import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000",
  fontSize: "0.8rem",
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  backgroundColor: "#ffffff",
  color: "#000000",
  fontSize: "0.8rem",
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle };
const readOnlyInputStyle = { ...inputBaseStyle, backgroundColor: "#e9ecef", cursor: "not-allowed" };

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.8rem",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9",
  color: "#000000",
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  color: "#000000",
  marginRight: "10px",
};

const successButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#4CAF50",
  color: "#ffffff",
  marginRight: "10px",
};

const dangerButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#f44336",
  color: "#ffffff",
  marginRight: "10px",
};

const sectionHeaderStyle = {
  backgroundColor: '#f8f9fa',
  padding: '10px 15px',
  margin: '20px -15px 15px -15px',
  borderBottom: '2px solid #3498db',
  fontWeight: '600',
  color: '#2c3e50',
};

const agentResultsStyle = {
  backgroundColor: '#e3f2fd',
  border: '1px solid #2196f3',
  borderRadius: '6px',
  padding: '15px',
  margin: '15px 0',
};

const agentStepStyle = {
  padding: '8px 0',
  borderBottom: '1px solid #e0e0e0',
};

const approvalSectionStyle = {
  backgroundColor: '#fff3e0',
  border: '1px solid #ff9800',
  borderRadius: '6px',
  padding: '15px',
  margin: '15px 0',
};

const esignatureSectionStyle = {
  backgroundColor: '#e8f5e8',
  border: '1px solid #4caf50',
  borderRadius: '6px',
  padding: '15px',
  margin: '15px 0',
};

const upsertSectionStyle = {
  backgroundColor: '#f3e5f5',
  border: '1px solid #9c27b0',
  borderRadius: '6px',
  padding: '15px',
  margin: '15px 0',
};

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};

// --- End Style Definitions ---

const CorrespondenceApprovalModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  
  // Get data from modal props
  const agentResults = modalProps?.agentResults || {};
  const formData = modalProps?.formData || {};
  
  // --- State for Supabase-driven fields ---
  const [company, setCompany] = useState(formData.company || "");
  const [project, setProject] = useState(formData.project || "");
  const [contractType, setContractType] = useState(formData.contractType || "");
  const [contractor, setContractor] = useState(formData.contractor || "");
  const [contract, setContract] = useState(formData.contract || "");
  const [identifier, setIdentifier] = useState(formData.identifier || "");
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Placeholder state for Supabase dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]);

  // --- State for existing fields ---
  const category = formData.category || "Contracts";
  const [selectedType, setSelectedType] = useState(formData.selectedType || 'Claim');
  const [selectedStorageId, setSelectedStorageId] = useState(formData.selectedStorageId || 'Claim- #CL001-logitics');
  const [basepathText, setBasepathText] = useState(formData.basepathText || '');
  const [correspondenceText, setCorrespondenceText] = useState(formData.correspondenceText || '');

  // Approval state
  const [approvalStatus, setApprovalStatus] = useState('pending'); // pending, approved, rejected
  const [approvalNotes, setApprovalNotes] = useState('');
  const [approverName, setApproverName] = useState('');
  const [approvalDate, setApprovalDate] = useState('');

  // E-signature state (to be implemented later)
  const [esignatureStatus, setEsignatureStatus] = useState('pending'); // pending, sent, completed, failed
  const [esignatureProvider, setEsignatureProvider] = useState('docusign'); // docusign, adobe, etc.
  const [esignatureUrl, setEsignatureUrl] = useState('');

  // Upsert state
  const [upsertStatus, setUpsertStatus] = useState('pending'); // pending, success, failed
  const [upsertResult, setUpsertResult] = useState(null);

  console.log("CorrespondenceApprovalModal Props:", modalProps);

  // --- Supabase Initialization and Data Fetching ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[CorrespondenceApprovalModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[CorrespondenceApprovalModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[CorrespondenceApprovalModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[CorrespondenceApprovalModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[CorrespondenceApprovalModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
       console.log("[CorrespondenceApprovalModal] Supabase client not ready or invalid for fetching options.");
       return;
    }
    console.log("[CorrespondenceApprovalModal] Supabase client is ready, fetching dropdown options...");

    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      let isEffectMounted = true;
      try {
        console.log(`Fetching options for ${tableName}...`);
        const { data, error } = await supabaseClient
          .from(tableName)
          .select(`${idCol}, ${nameCol}`);
        if (error) throw error;
        console.log(`Fetched ${tableName} data:`, data);
        if (isEffectMounted) {
            setter(data ? data.map(item => ({ id: item[idCol], name: item[nameCol] })) : []);
        }
      } catch (error) {
        console.error(`Error fetching ${tableName} options:`, error.message);
        if (isEffectMounted) setter([]);
      }
    };

     const fetchDistinctOptions = async (tableName, columnName, setter) => {
        let isEffectMounted = true;
        try {
          console.log(`Fetching distinct ${columnName} from ${tableName}...`);
          const { data, error } = await supabaseClient
            .from(tableName)
            .select(columnName);
          if (error) throw error;
          console.log(`Fetched distinct ${columnName} data:`, data);
          if (isEffectMounted) {
              const distinctValues = [...new Set(data.map(item => item[columnName]).filter(Boolean))];
              setter(distinctValues.map(value => ({ id: value, name: value })));
          }
        } catch (error) {
          console.error(`Error fetching distinct ${columnName} options:`, error.message);
          if (isEffectMounted) setter([]);
        }
      };

    // Fetch data for standard dropdowns
    fetchTableOptions('companies', 'id', 'name', setCompanyOptions);
    fetchTableOptions('projects', 'id', 'name', setProjectOptions);
    fetchTableOptions('contractors', 'id', 'name', setContractorOptions);
    fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions);
    fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);

    // TODO: Fetch Identifiers if needed
    console.log("TODO: Fetch Identifier options from Supabase if required for this modal");
    setIdentifierOptions([{ id: 'id1', name: 'Identifier Alpha (Placeholder)' }]);

  }, [supabaseClient]);
  // --- End Supabase ---

  // Handle approval action
  const handleApprove = useCallback(async () => {
    if (!approverName.trim()) {
      alert("Please enter your name as the approver.");
      return;
    }

    try {
      setApprovalStatus('approved');
      setApprovalDate(new Date().toISOString().split('T')[0]);
      
      // In a real implementation, this would trigger the e-signature process
      console.log("Correspondence approved by:", approverName);
      console.log("Approval notes:", approvalNotes);
      
      // Show success message
      alert("Correspondence approved successfully! Proceeding to e-signature process...");
      
    } catch (error) {
      console.error("Error approving correspondence:", error);
      alert(`An error occurred during approval: ${error.message}`);
    }
  }, [approverName, approvalNotes]);

  // Handle rejection action
  const handleReject = useCallback(async () => {
    if (!approverName.trim()) {
      alert("Please enter your name as the approver.");
      return;
    }

    if (!approvalNotes.trim()) {
      alert("Please provide rejection notes explaining why the correspondence is being rejected.");
      return;
    }

    try {
      setApprovalStatus('rejected');
      setApprovalDate(new Date().toISOString().split('T')[0]);
      
      // In a real implementation, this would handle the rejection workflow
      console.log("Correspondence rejected by:", approverName);
      console.log("Rejection notes:", approvalNotes);
      
      // Show success message
      alert("Correspondence rejected. The rejection has been recorded.");
      
      // Close modal after a short delay
      setTimeout(() => {
        closeModal();
      }, 2000);
      
    } catch (error) {
      console.error("Error rejecting correspondence:", error);
      alert(`An error occurred during rejection: ${error.message}`);
    }
  }, [approverName, approvalNotes, closeModal]);

  // Handle e-signature initiation (placeholder for future implementation)
  const handleInitiateEsignature = useCallback(async () => {
    try {
      setEsignatureStatus('sent');
      
      // In a real implementation, this would integrate with an e-signature provider
      console.log("Initiating e-signature process with provider:", esignatureProvider);
      
      // Simulate e-signature URL generation
      const mockEsignatureUrl = `https://esign.example.com/sign/${Date.now()}`;
      setEsignatureUrl(mockEsignatureUrl);
      
      // Show success message
      alert(`E-signature request sent successfully! URL: ${mockEsignatureUrl}`);
      
    } catch (error) {
      console.error("Error initiating e-signature:", error);
      setEsignatureStatus('failed');
      alert(`An error occurred during e-signature initiation: ${error.message}`);
    }
  }, [esignatureProvider]);

  // Handle Supabase upsert
  const handleUpsertToSupabase = useCallback(async () => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      alert("Supabase client not available. Please try again.");
      return;
    }

    try {
      setUpsertStatus('processing');
      
      // Prepare data for upsert
      const upsertData = {
        category: category,
        company_id: company,
        project_id: project,
        contract_type: contractType,
        contractor_id: contractor,
        contract_id: contract,
        identifier: identifier,
        type: selectedType,
        storage_id: selectedStorageId,
        basepath: basepathText,
        correspondence_text: correspondenceText,
        agent_analysis: agentResults.analysis || {},
        specialist_comments: agentResults.specialistComments || {},
        final_response: agentResults.finalResponse || '',
        approval_status: approvalStatus,
        approver_name: approverName,
        approval_date: approvalDate,
        approval_notes: approvalNotes,
        esignature_status: esignatureStatus,
        esignature_provider: esignatureProvider,
        esignature_url: esignatureUrl,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      console.log("Upserting data to Supabase:", upsertData);
      
      // In a real implementation, this would perform the actual upsert
      // const { data, error } = await supabaseClient
      //   .from('correspondence_records')
      //   .upsert(upsertData)
      //   .select();
      
      // Simulate successful upsert
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setUpsertStatus('success');
      setUpsertResult({
        id: `corr_${Date.now()}`,
        message: "Correspondence record successfully saved to Supabase"
      });
      
      // Show success message
      alert("Correspondence record successfully saved to Supabase!");
      
      // Close modal after a short delay
      setTimeout(() => {
        closeModal();
      }, 2000);
      
    } catch (error) {
      console.error("Error upserting to Supabase:", error);
      setUpsertStatus('failed');
      alert(`An error occurred during upsert: ${error.message}`);
    }
  }, [
    supabaseClient, category, company, project, contractType, contractor, contract, identifier,
    selectedType, selectedStorageId, basepathText, correspondenceText, agentResults,
    approvalStatus, approverName, approvalDate, approvalNotes,
    esignatureStatus, esignatureProvider, esignatureUrl, closeModal
  ]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Correspondence Approval - Human Review
      </h2>
      <form id="correspondenceApprovalForm" style={formStyle}>

        {/* Category (Read-only) - Styled */}
        <div>
          <label htmlFor="corresp-category" style={labelStyle}>Category</label>
          <input
            type="text"
            style={readOnlyInputStyle}
            id="corresp-category"
            value={category}
            readOnly
          />
        </div>

        {/* --- Standard Supabase Dropdowns --- */}
        {/* Company Dropdown */}
        <div>
          <label htmlFor="corresp-company" style={labelStyle}>Company</label>
          <select
            style={selectStyle}
            id="corresp-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
          >
            <option value="" disabled>Select Company...</option>
            {companyOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* Project Dropdown */}
        <div>
          <label htmlFor="corresp-project" style={labelStyle}>Project</label>
          <select
            style={selectStyle}
            id="corresp-project"
            value={project}
            onChange={(e) => setProject(e.target.value)}
            required
          >
            <option value="" disabled>Select Project...</option>
            {projectOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* Contract Type Dropdown */}
        <div>
          <label htmlFor="corresp-contractType" style={labelStyle}>Contract Type</label>
          <select
            style={selectStyle}
            id="corresp-contractType"
            value={contractType}
            onChange={(e) => setContractType(e.target.value)}
            required
          >
            <option value="" disabled>Select Contract Type...</option>
            {contractTypeOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* Contractor Dropdown */}
        <div>
          <label htmlFor="corresp-contractor" style={labelStyle}>Contractor</label>
          <select
            style={selectStyle}
            id="corresp-contractor"
            value={contractor}
            onChange={(e) => setContractor(e.target.value)}
            required
          >
            <option value="" disabled>Select Contractor...</option>
            {contractorOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* Contract Dropdown */}
        <div>
          <label htmlFor="corresp-contract" style={labelStyle}>Contract</label>
          <select
            style={selectStyle}
            id="corresp-contract"
            value={contract}
            onChange={(e) => setContract(e.target.value)}
            required
          >
            <option value="" disabled>Select Contract...</option>
            {contractOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* Identifier Dropdown */}
        <div>
          <label htmlFor="corresp-identifier" style={labelStyle}>Identifier</label>
          <select
            style={selectStyle}
            id="corresp-identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          >
            <option value="" disabled>Select Identifier...</option>
            {identifierOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>
        {/* --- End Standard Dropdowns --- */}
        
        <div style={sectionHeaderStyle}>Document Classification</div>
        
        {/* Type Dropdown */}
        <div>
            <label htmlFor="corresp-type" style={labelStyle}>Type</label>
            <select
                id="corresp-type"
                style={selectStyle}
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
            >
                <option value="" disabled>Select Type...</option>
                <option value="Claim">Claim</option>
                <option value="Contractual">Contractual</option>
                <option value="General">General</option>
                <option value="Logistics">Logistics</option>
                <option value="Quotations">Quotations</option>
                <option value="Site Instruction">Site Instruction</option>
                <option value="Variation">Variation</option>
            </select>
        </div>

        {/* Storage Identifier */}
         <div>
             <label htmlFor="corresp-storageId" style={labelStyle}>Unique storage identifier</label>
             <input
                 type="text"
                 style={inputBaseStyle}
                 id="corresp-storageId"
                 value={selectedStorageId}
                 onChange={(e) => setSelectedStorageId(e.target.value)}
                 placeholder="Enter storage identifier"
             />
         </div>
        
        <div style={sectionHeaderStyle}>Correspondence Content</div>
        
        {/* Correspondence Textarea */}
        <div>
          <label htmlFor="corresp-text" style={labelStyle}>Correspondence Text</label>
          <textarea
            style={textareaStyle}
            id="corresp-text"
            rows="4"
            placeholder="Correspondence text..."
            value={correspondenceText}
            onChange={(e) => setCorrespondenceText(e.target.value)}
            readOnly
          ></textarea>
        </div>

        {/* Basepath Textarea */}
        <div style={{ marginTop: "15px" }}>
          <label htmlFor="corresp-basepath" style={labelStyle}>File download path</label>
          <textarea
            style={textareaStyle}
            id="corresp-basepath"
            rows="1"
            placeholder="Enter file download path"
            value={basepathText}
            onChange={(e) => setBasepathText(e.target.value)}
          ></textarea>
        </div>

        {/* Agent Results Section */}
        <div style={sectionHeaderStyle}>Agent Processing Results</div>
        <div style={agentResultsStyle}>
          <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
            <div style={agentStepStyle}>
              <strong>Analysis Summary:</strong>
              <div style={{ paddingLeft: '10px', fontSize: '0.9rem' }}>
                <div><strong>Sender:</strong> {agentResults.analysis?.sender || 'N/A'}</div>
                <div><strong>Recipient:</strong> {agentResults.analysis?.recipient || 'N/A'}</div>
                <div><strong>Date:</strong> {agentResults.analysis?.date || 'N/A'}</div>
                <div><strong>Subject:</strong> {agentResults.analysis?.subject || 'N/A'}</div>
                <div><strong>Key Issues:</strong>
                  <ul style={{ margin: '5px 0 0 20px', fontSize: '0.85rem' }}>
                    {agentResults.analysis?.keyIssues?.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    )) || <li>No key issues identified</li>}
                  </ul>
                </div>
              </div>
            </div>
            <div style={agentStepStyle}>
              <strong>Specialist Comments:</strong>
              <div style={{ paddingLeft: '10px', fontSize: '0.9rem' }}>
                <div><strong>Variations:</strong> {agentResults.specialistComments?.variations || 'N/A'}</div>
                <div><strong>Technical:</strong> {agentResults.specialistComments?.technical || 'N/A'}</div>
                <div><strong>Correspondence:</strong> {agentResults.specialistComments?.correspondence || 'N/A'}</div>
                <div><strong>Clauses:</strong> {agentResults.specialistComments?.clauses || 'N/A'}</div>
              </div>
            </div>
            <div style={agentStepStyle}>
              <strong>Final Response:</strong>
              <div style={{ 
                paddingLeft: '10px', 
                fontSize: '0.9rem',
                backgroundColor: '#f8f9fa',
                padding: '10px',
                borderRadius: '4px',
                marginTop: '5px'
              }}>
                <pre style={{ 
                  whiteSpace: 'pre-wrap', 
                  wordWrap: 'break-word',
                  margin: 0,
                  fontFamily: 'inherit',
                  fontSize: '0.85rem'
                }}>
                  {agentResults.finalResponse || 'No response generated'}
                </pre>
              </div>
            </div>
          </div>
        </div>

        {/* Approval Section */}
        <div style={sectionHeaderStyle}>Human Approval</div>
        <div style={approvalSectionStyle}>
          <div>
            <label htmlFor="approver-name" style={labelStyle}>Approver Name</label>
            <input
              type="text"
              style={inputBaseStyle}
              id="approver-name"
              value={approverName}
              onChange={(e) => setApproverName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>
          
          <div>
            <label htmlFor="approval-notes" style={labelStyle}>Approval/Rejection Notes</label>
            <textarea
              style={textareaStyle}
              id="approval-notes"
              rows="3"
              placeholder="Enter notes for approval or rejection..."
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              required={approvalStatus === 'rejected'}
            ></textarea>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
            <button
              type="button"
              style={successButtonStyle}
              onClick={handleApprove}
              disabled={approvalStatus === 'approved' || approvalStatus === 'rejected'}
            >
              {approvalStatus === 'approved' ? '✓ Approved' : 'Approve'}
            </button>
            <button
              type="button"
              style={dangerButtonStyle}
              onClick={handleReject}
              disabled={approvalStatus === 'approved' || approvalStatus === 'rejected'}
            >
              {approvalStatus === 'rejected' ? '✗ Rejected' : 'Reject'}
            </button>
          </div>
          
          {approvalStatus !== 'pending' && (
            <div style={{ 
              marginTop: '15px', 
              padding: '10px', 
              backgroundColor: approvalStatus === 'approved' ? '#d4edda' : '#f8d7da',
              border: `1px solid ${approvalStatus === 'approved' ? '#c3e6cb' : '#f5c6cb'}`,
              borderRadius: '4px',
              color: approvalStatus === 'approved' ? '#155724' : '#721c24'
            }}>
              <strong>Status:</strong> {approvalStatus === 'approved' ? 'Approved' : 'Rejected'} 
              {approvalDate && ` on ${approvalDate}`}
              {approverName && ` by ${approverName}`}
            </div>
          )}
        </div>

        {/* E-signature Section (Placeholder for future implementation) */}
        {approvalStatus === 'approved' && (
          <>
            <div style={sectionHeaderStyle}>E-Signature Process</div>
            <div style={esignatureSectionStyle}>
              <div>
                <label htmlFor="esignature-provider" style={labelStyle}>E-Signature Provider</label>
                <select
                  style={selectStyle}
                  id="esignature-provider"
                  value={esignatureProvider}
                  onChange={(e) => setEsignatureProvider(e.target.value)}
                >
                  <option value="docusign">DocuSign</option>
                  <option value="adobe">Adobe Sign</option>
                  <option value="hellosign">HelloSign</option>
                  <option value="panda">PandaDoc</option>
                </select>
              </div>
              
              {esignatureUrl && (
                <div style={{ marginTop: '10px' }}>
                  <label style={labelStyle}>E-Signature URL:</label>
                  <div style={{ 
                    padding: '8px', 
                    backgroundColor: '#e9ecef', 
                    borderRadius: '4px',
                    wordBreak: 'break-all',
                    fontSize: '0.8rem'
                  }}>
                    <a href={esignatureUrl} target="_blank" rel="noopener noreferrer">
                      {esignatureUrl}
                    </a>
                  </div>
                </div>
              )}
              
              <div style={{ marginTop: '15px' }}>
                <button
                  type="button"
                  style={primaryButtonStyle}
                  onClick={handleInitiateEsignature}
                  disabled={esignatureStatus === 'sent' || esignatureStatus === 'completed'}
                >
                  {esignatureStatus === 'sent' ? 'E-Signature Sent' : 'Send for E-Signature'}
                </button>
              </div>
              
              {esignatureStatus !== 'pending' && esignatureStatus !== 'pending' && (
                <div style={{ 
                  marginTop: '10px', 
                  padding: '8px', 
                  backgroundColor: esignatureStatus === 'sent' ? '#d1ecf1' : '#f8d7da',
                  border: `1px solid ${esignatureStatus === 'sent' ? '#bee5eb' : '#f5c6cb'}`,
                  borderRadius: '4px',
                  fontSize: '0.85rem'
                }}>
                  E-Signature Status: {esignatureStatus}
                </div>
              )}
            </div>
          </>
        )}

        {/* Upsert to Supabase Section */}
        {approvalStatus !== 'pending' && (
          <>
            <div style={sectionHeaderStyle}>Save to Database</div>
            <div style={upsertSectionStyle}>
              <div style={{ marginBottom: '15px' }}>
                <button
                  type="button"
                  style={primaryButtonStyle}
                  onClick={handleUpsertToSupabase}
                  disabled={upsertStatus === 'success' || upsertStatus === 'processing'}
                >
                  {upsertStatus === 'processing' ? 'Saving...' : 
                   upsertStatus === 'success' ? '✓ Saved to Supabase' : 
                   'Save Record to Supabase'}
                </button>
              </div>
              
              {upsertStatus !== 'pending' && (
                <div style={{ 
                  padding: '10px', 
                  backgroundColor: upsertStatus === 'success' ? '#d4edda' : 
                                  upsertStatus === 'failed' ? '#f8d7da' : '#d1ecf1',
                  border: `1px solid ${upsertStatus === 'success' ? '#c3e6cb' : 
                                    upsertStatus === 'failed' ? '#f5c6cb' : '#bee5eb'}`,
                  borderRadius: '4px',
                  fontSize: '0.85rem'
                }}>
                  {upsertStatus === 'success' ? '✓ ' : 
                   upsertStatus === 'failed' ? '✗ ' : '⟳ '}
                  {upsertStatus === 'success' ? 'Successfully saved to Supabase' : 
                   upsertStatus === 'failed' ? 'Failed to save to Supabase' : 
                   'Saving to Supabase...'}
                  {upsertResult && upsertResult.message && (
                    <div style={{ marginTop: '5px' }}>{upsertResult.message}</div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Close
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CorrespondenceApprovalModal;
