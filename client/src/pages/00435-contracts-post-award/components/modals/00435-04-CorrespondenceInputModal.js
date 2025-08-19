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

const smallButtonStyle = {
    ...buttonBaseStyle,
    padding: '5px 10px',
    fontSize: '0.7rem',
    marginRight: '5px',
    backgroundColor: '#f0f0f0',
    color: '#333',
    border: '1px solid #ccc',
};

const smallDangerButtonStyle = {
    ...smallButtonStyle,
    backgroundColor: '#f8d7da',
    color: '#721c24',
    borderColor: '#f5c6cb',
};

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};

const dropdownEditContainerStyle = {
    marginTop: '5px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
};

const smallInputStyle = {
    ...inputBaseStyle,
    fontSize: '0.7rem',
    padding: '5px 8px',
    width: 'auto',
    flexGrow: 1,
    marginBottom: 0,
};

const sectionHeaderStyle = {
  backgroundColor: '#f8f9fa',
  padding: '10px 15px',
  margin: '20px -15px 15px -15px',
  borderBottom: '2px solid #3498db',
  fontWeight: '600',
  color: '#2c3e50',
};

const agentProcessingStyle = {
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

const agentStepActiveStyle = {
  ...agentStepStyle,
  backgroundColor: '#bbdefb',
  fontWeight: '500',
};

// --- End Style Definitions ---

const CorrespondenceInputModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // --- State for Supabase-driven fields ---
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Placeholder state for Supabase dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]);

  // --- State for existing fields ---
  const category = "Contracts";
  const [selectedType, setSelectedType] = useState('Claim');
  const [selectedStorageId, setSelectedStorageId] = useState('Claim- #CL001-logitics');
  const [basepathText, setBasepathText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [correspondenceText, setCorrespondenceText] = useState(''); // New state for correspondence input

  // Agent processing state
  const [isAgentProcessing, setIsAgentProcessing] = useState(false);
  const [agentProgress, setAgentProgress] = useState(0);
  const [agentCurrentStep, setAgentCurrentStep] = useState('');
  const [agentResults, setAgentResults] = useState(null);
  const [showAgentResults, setShowAgentResults] = useState(false);

  // State for *editable* dropdown options
  const [typeOptions, setTypeOptions] = useState([
    { value: 'Claim', text: 'Claim' },
    { value: 'Contractual', text: 'Contractual' },
    { value: 'General', text: 'General' },
    { value: 'Logistics', text: 'Logistics' },
    { value: 'Quotations', text: 'Quotations' },
    { value: 'Site Instruction', text: 'Site Instruction' },
    { value: 'Variation', text: 'Variation' },
  ]);
  const [storageIdOptions, setStorageIdOptions] = useState([
    { value: 'Claim- #CL001-logitics', text: 'Claim- #CL001-logitics' },
    { value: 'Site Instruction - #SI001-logitics', text: 'Site Instruction - #SI001-logitics' },
    { value: 'Variation Notice- #VN001-logitics', text: 'Variation Notice- #VN001-logitics' },
    { value: 'Working', text: 'Working' },
  ]);

  // State for the input fields for adding/editing dropdown options
  const [newTypeOption, setNewTypeOption] = useState('');
  const [newStorageIdOption, setNewStorageIdOption] = useState('');
  console.log("CorrespondenceInputModal Props:", modalProps);

  // --- Supabase Initialization and Data Fetching ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[CorrespondenceInputModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[CorrespondenceInputModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[CorrespondenceInputModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[CorrespondenceInputModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[CorrespondenceInputModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
       console.log("[CorrespondenceInputModal] Supabase client not ready or invalid for fetching options.");
       return;
    }
    console.log("[CorrespondenceInputModal] Supabase client is ready, fetching dropdown options...");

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
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // --- Editable Dropdown Handlers ---
  const handleTypeChange = (newValue) => setSelectedType(newValue);
  const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue);

  const handleAddTypeOption = () => {
    const newOptionText = newTypeOption.trim();
    if (newOptionText && !typeOptions.some(opt => opt.value === newOptionText)) {
      setTypeOptions([...typeOptions, { value: newOptionText, text: newOptionText }]);
      setNewTypeOption('');
    } else if (!newOptionText) {
       alert("Please enter a value for the new option.");
    } else {
       alert("Option already exists.");
    }
  };
  const handleEditTypeOption = () => {
      const newOptionText = newTypeOption.trim();
      if (!selectedType) {
          alert("Please select an option to edit.");
          return;
      }
      if (!newOptionText) {
          alert("Please enter the new text for the selected option.");
          return;
      }
      if (typeOptions.some(opt => opt.value === newOptionText && opt.value !== selectedType)) {
          alert("An option with this text already exists.");
          return;
      }
      setTypeOptions(typeOptions.map(opt => opt.value === selectedType ? { ...opt, text: newOptionText, value: newOptionText } : opt));
      setSelectedType(newOptionText);
      setNewTypeOption('');
  };
  const handleDeleteTypeOption = () => {
    if (!selectedType) {
        alert("Please select an option to delete.");
        return;
    }
    setTypeOptions(typeOptions.filter(opt => opt.value !== selectedType));
    setSelectedType(typeOptions.length > 1 ? typeOptions.find(opt => opt.value !== selectedType)?.value || '' : '');
    setNewTypeOption('');
  };

  const handleAddStorageIdOption = () => {
     const newOptionText = newStorageIdOption.trim();
     if (newOptionText && !storageIdOptions.some(opt => opt.value === newOptionText)) {
       setStorageIdOptions([...storageIdOptions, { value: newOptionText, text: newOptionText }]);
       setNewStorageIdOption('');
     } else if (!newOptionText) {
        alert("Please enter a value for the new option.");
     } else {
        alert("Option already exists.");
     }
   };
  const handleEditStorageIdOption = () => {
      const newOptionText = newStorageIdOption.trim();
      if (!selectedStorageId) {
          alert("Please select an option to edit.");
          return;
      }
       if (!newOptionText) {
           alert("Please enter the new text for the selected option.");
           return;
       }
      if (storageIdOptions.some(opt => opt.value === newOptionText && opt.value !== selectedStorageId)) {
           alert("An option with this text already exists.");
           return;
       }
      setStorageIdOptions(storageIdOptions.map(opt => opt.value === selectedStorageId ? { ...opt, text: newOptionText, value: newOptionText } : opt));
      setSelectedStorageId(newOptionText);
      setNewStorageIdOption('');
   };
  const handleDeleteStorageIdOption = () => {
     if (!selectedStorageId) {
         alert("Please select an option to delete.");
         return;
     }
     setStorageIdOptions(storageIdOptions.filter(opt => opt.value !== selectedStorageId));
     setSelectedStorageId(storageIdOptions.length > 1 ? storageIdOptions.find(opt => opt.value !== selectedStorageId)?.value || '' : '');
     setNewStorageIdOption('');
   };
  // --- End Editable Dropdown Handlers ---
  
  // New handler for processing correspondence with LangChain agent
  const handleSubmit = useCallback(async () => {
    console.log("Processing Correspondence with LangChain Agent...");

    // Validate required fields
    if (!correspondenceText.trim() && !selectedFile) {
      alert("Please enter correspondence text or select a file to process.");
      return;
    }

    // Log all form data
    console.log("Form Data Snapshot:");
    console.log({
      category,
      company,
      project,
      contractType,
      contractor,
      contract,
      identifier,
      selectedType,
      selectedStorageId,
      basepathText,
      selectedFile: selectedFile ? selectedFile.name : null,
      correspondenceText: correspondenceText.substring(0, 100) + '...',
      triggerPage,
    });

    try {
      // Show processing message
      setIsAgentProcessing(true);
      setAgentProgress(0);
      setAgentCurrentStep('Initializing agent...');
      
      // Get text content from either text input or file
      let fullTextContent = correspondenceText;
      
      if (selectedFile) {
        // For now, we'll simulate file content extraction
        // In a real implementation, this would extract text from the file
        console.log("Processing file:", selectedFile.name);
        console.log("File type:", selectedFile.type);
        
        // Simulate file content extraction
        const simulatedFileContent = `[File Content from ${selectedFile.name}]
Subject: Contract Variation Request - Extension of Time
Date: 2025-08-15
From: Contractor ABC Construction Ltd
To: Project Manager - Mega Infrastructure Project

Dear Project Manager,

We hereby submit this formal request for an extension of time due to weather delays affecting our foundation work.

Reference Documents:
- Contract Clause 8.1 - Time Extensions
- Variation Instruction VI-003
- Previous correspondence REF-2025-001
- Drawing No. STR-BD-105 Rev C
- Concrete Cube Test Register CCTR-DHBEP-Phase1

Key Issues:
1. Adverse weather conditions from July 15-25, 2025
2. Delay in foundation concrete pouring by 10 days
3. Impact on critical path activities
4. Request for 14-day extension to contract timeline

We have documented evidence of the weather conditions and their impact on our work progress.

Best regards,
Site Manager
ABC Construction Ltd`;
        
        // Combine text input with file content if both are present
        fullTextContent = correspondenceText ? `${correspondenceText}\n\n[File Content]\n${simulatedFileContent}` : simulatedFileContent;
      }
      
      // Simulate agent processing with progress updates
      const steps = [
        'Analyzing correspondence...',
        'Extracting document identifiers...',
        'Retrieving relevant documents...',
        'Consulting specialist agents...',
        'Contracts manager review...',
        'Formatting final response...'
      ];
      
      for (let i = 0; i < steps.length; i++) {
        setAgentCurrentStep(steps[i]);
        setAgentProgress(((i + 1) / steps.length) * 100);
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate processing time
      }
      
      // Simulate successful response
      const mockResults = {
        analysis: {
          sender: "Contractor ABC",
          recipient: "Project Manager",
          date: new Date().toISOString().split('T')[0],
          subject: "Request for Extension of Time",
          keyIssues: [
            "Delay in foundation work due to weather",
            "Request for 14-day extension",
            "Impact on critical path activities"
          ],
          referencedDocuments: [
            "Contract Clause 8.1 - Time Extensions",
            "Variation Instruction VI-003",
            "Previous correspondence REF-2025-001"
          ]
        },
        specialistComments: {
          variations: "Variation Instruction VI-003 supports the contractor's position regarding weather delays.",
          technical: "Foundation work delays are consistent with site conditions report.",
          correspondence: "Previous correspondence REF-2025-001 confirms weather impact discussions.",
          clauses: "Contract Clause 8.1 provides grounds for time extension request."
        },
        finalResponse: `Dear Contractor ABC,

Thank you for your correspondence dated ${new Date().toISOString().split('T')[0]} regarding the request for extension of time.

After reviewing the submitted documentation and consulting with relevant parties, we acknowledge the weather-related delays that have impacted the foundation work. The Variation Instruction VI-003 and previous correspondence REF-2025-001 support your position.

We approve a 14-day extension to the contract timeline, subject to the following conditions:
1. Updated program showing revised critical path
2. Mitigation measures for remaining works
3. Regular progress reporting as per contract requirements

Please submit the required documentation within 7 days of this approval.

Best regards,
Project Manager`
      };
      
      setAgentResults(mockResults);
      setShowAgentResults(true);
      setIsAgentProcessing(false);
      
      // Send results to chatbot if available
      try {
        const chatbotContainer = document.querySelector('.document-chatbot-container');
        if (chatbotContainer && typeof window !== 'undefined' && window.ChatbotBase) {
          // Format the results for chatbot display
          const chatbotMessage = `## Correspondence Analysis Results

**Sender:** ${mockResults.analysis.sender}
**Recipient:** ${mockResults.analysis.recipient}
**Date:** ${mockResults.analysis.date}
**Subject:** ${mockResults.analysis.subject}

**Key Issues Identified:**
${mockResults.analysis.keyIssues.map(issue => `- ${issue}`).join('\n')}

**Specialist Comments:**
- **Variations:** ${mockResults.specialistComments.variations}
- **Technical:** ${mockResults.specialistComments.technical}
- **Correspondence:** ${mockResults.specialistComments.correspondence}
- **Clauses:** ${mockResults.specialistComments.clauses}

**Recommended Response:**
${mockResults.finalResponse}`;

          // Send message to chatbot
          const event = new CustomEvent('chatbotMessage', {
            detail: {
              message: chatbotMessage,
              type: 'agent_result'
            }
          });
          chatbotContainer.dispatchEvent(event);
          
          console.log("Results sent to chatbot successfully");
        }
      } catch (chatbotError) {
        console.warn("Could not send results to chatbot:", chatbotError);
      }
      
      console.log("LangChain agent processing completed successfully");
      
    } catch (error) {
      console.error("Error processing correspondence with LangChain agent:", error);
      setIsAgentProcessing(false);
      alert(`An error occurred during processing: ${error.message}`);
    }

  }, [
      closeModal,
      category, company, project, contractType, contractor, contract, identifier,
      selectedType, selectedStorageId, basepathText, selectedFile, correspondenceText,
      triggerPage
  ]);

  // Handle approval and move to second modal
  const handleApproveAndContinue = useCallback(() => {
    if (!agentResults) {
      alert("No agent results to approve.");
      return;
    }
    
    // Open the approval modal with the agent results
    const { openModal } = useModal();
    openModal('CorrespondenceApprovalModal', {
      modalTitle: "Correspondence Approval",
      triggerPage: "0435-contracts-post-award",
      agentResults: agentResults,
      formData: {
        category,
        company,
        project,
        contractType,
        contractor,
        contract,
        identifier,
        selectedType,
        selectedStorageId,
        basepathText,
        selectedFile: selectedFile ? selectedFile.name : null,
        correspondenceText: correspondenceText.substring(0, 100) + '...'
      }
    });
    
    // Close current modal
    closeModal();
  }, [agentResults, closeModal, category, company, project, contractType, contractor, contract, identifier,
      selectedType, selectedStorageId, basepathText, selectedFile, correspondenceText]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Correspondence Input - Agent Processing
      </h2>
      <form id="correspondenceInputForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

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
        
        {/* --- Editable Dropdowns --- */}
        {/* Type Dropdown (Editable) */}
        <div>
            <label htmlFor="corresp-type" style={labelStyle}>Type</label>
            <select
                id="corresp-type"
                style={selectStyle}
                value={selectedType}
                onChange={(e) => handleTypeChange(e.target.value)}
            >
                <option value="" disabled>Select Type...</option>
                {typeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.text}</option>
                ))}
            </select>
            <div style={dropdownEditContainerStyle}>
                <input
                    type="text"
                    placeholder="New/Edit option text"
                    style={smallInputStyle}
                    value={newTypeOption}
                    onChange={(e) => setNewTypeOption(e.target.value)}
                />
                <button type="button" style={smallButtonStyle} onClick={handleAddTypeOption}>Add</button>
                <button type="button" style={smallButtonStyle} onClick={handleEditTypeOption}>Edit Selected</button>
                <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteTypeOption}>Delete Selected</button>
            </div>
        </div>

        {/* Storage Identifier Dropdown (Editable) */}
         <div>
             <label htmlFor="corresp-storageId" style={labelStyle}>Unique storage identifier</label>
             <select
                 id="corresp-storageId"
                 style={selectStyle}
                 value={selectedStorageId}
                 onChange={(e) => handleStorageIdChange(e.target.value)}
             >
                 <option value="" disabled>Select Identifier...</option>
                 {storageIdOptions.map(opt => (
                     <option key={opt.value} value={opt.value}>{opt.text}</option>
                 ))}
             </select>
             <div style={dropdownEditContainerStyle}>
                 <input
                     type="text"
                     placeholder="New/Edit option text"
                     style={smallInputStyle}
                     value={newStorageIdOption}
                     onChange={(e) => setNewStorageIdOption(e.target.value)}
                 />
                 <button type="button" style={smallButtonStyle} onClick={handleAddStorageIdOption}>Add</button>
                 <button type="button" style={smallButtonStyle} onClick={handleEditStorageIdOption}>Edit Selected</button>
                 <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteStorageIdOption}>Delete Selected</button>
             </div>
         </div>
        {/* --- End Editable Dropdowns --- */}
        
        <div style={sectionHeaderStyle}>Correspondence Content</div>
        
        {/* New Correspondence Textarea */}
        <div>
          <label htmlFor="corresp-text" style={labelStyle}>Correspondence Text</label>
          <textarea
            style={textareaStyle}
            id="corresp-text"
            rows="8"
            placeholder="Paste the incoming correspondence text here..."
            value={correspondenceText}
            onChange={(e) => setCorrespondenceText(e.target.value)}
            required
          ></textarea>
        </div>

        {/* File Input */}
        <div>
          <label htmlFor="corresp-fileInput" style={labelStyle}>Files (Optional)</label>
          <input
            type="file"
            style={fileInputStyle}
            id="corresp-fileInput"
            onChange={handleFileChange}
          />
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

        {/* Agent Processing Section */}
        {isAgentProcessing && (
          <div style={agentProcessingStyle}>
            <h4>Agent Processing...</h4>
            <div style={{ marginBottom: '10px' }}>{agentCurrentStep}</div>
            <div style={{ width: '100%', backgroundColor: '#e0e0e0', borderRadius: '4px', height: '8px' }}>
              <div 
                style={{ 
                  width: `${agentProgress}%`, 
                  backgroundColor: '#2196f3', 
                  height: '100%', 
                  borderRadius: '4px',
                  transition: 'width 0.5s ease'
                }}
              ></div>
            </div>
          </div>
        )}

        {/* Agent Results Section */}
        {showAgentResults && agentResults && (
          <div style={agentProcessingStyle}>
            <h4>Agent Processing Complete</h4>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <div style={agentStepStyle}>
                <strong>Analysis Summary:</strong>
                <div style={{ paddingLeft: '10px', fontSize: '0.9rem' }}>
                  <div><strong>Sender:</strong> {agentResults.analysis.sender}</div>
                  <div><strong>Recipient:</strong> {agentResults.analysis.recipient}</div>
                  <div><strong>Date:</strong> {agentResults.analysis.date}</div>
                  <div><strong>Subject:</strong> {agentResults.analysis.subject}</div>
                  <div><strong>Key Issues:</strong>
                    <ul style={{ margin: '5px 0 0 20px', fontSize: '0.85rem' }}>
                      {agentResults.analysis.keyIssues.map((issue, index) => (
                        <li key={index}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <div style={agentStepStyle}>
                <strong>Specialist Comments:</strong>
                <div style={{ paddingLeft: '10px', fontSize: '0.9rem' }}>
                  <div><strong>Variations:</strong> {agentResults.specialistComments.variations}</div>
                  <div><strong>Technical:</strong> {agentResults.specialistComments.technical}</div>
                  <div><strong>Correspondence:</strong> {agentResults.specialistComments.correspondence}</div>
                  <div><strong>Clauses:</strong> {agentResults.specialistComments.clauses}</div>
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
                    {agentResults.finalResponse}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
            disabled={isAgentProcessing}
          >
            Close
          </button>
          <button 
            type="submit" 
            style={primaryButtonStyle}
            disabled={isAgentProcessing}
          >
            {isAgentProcessing ? 'Processing...' : 'Process with Agent'}
          </button>
          {showAgentResults && agentResults && (
            <button
              type="button"
              style={{...primaryButtonStyle, backgroundColor: '#4CAF50', marginLeft: '10px'}}
              onClick={handleApproveAndContinue}
            >
              Approve & Continue
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default CorrespondenceInputModal;
