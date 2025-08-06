import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions (Copied) ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px", // Replaces mb-3
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box", // Important for width calculation
  backgroundColor: "#ffffff", // White background
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle }; // Can be further customized
const readOnlyInputStyle = { ...inputBaseStyle, backgroundColor: "#e9ecef", cursor: "not-allowed" }; // Style for read-only
const checkboxRadioContainerStyle = { marginBottom: '15px' }; // Container for checkboxes/radios
const checkRadioLabelStyle = { marginRight: '10px', fontSize: '0.8rem', color: '#000000', fontWeight: 'normal' }; // Style for individual labels
const checkRadioInputStyle = { marginRight: '5px' }; // Style for the input itself

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.8rem", // Match input font size
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9", // Light Orange (PeachPuff)
  color: "#000000", // Black text
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc", // Light gray
  color: "#000000", // Black text
  marginRight: "10px",
};

const smallButtonStyle = { // For Add/Edit/Delete
    ...buttonBaseStyle,
    padding: '5px 10px',
    fontSize: '0.7rem',
    marginRight: '5px',
    backgroundColor: '#f0f0f0', // Lighter gray
    color: '#333',
    border: '1px solid #ccc',
};

const smallDangerButtonStyle = {
    ...smallButtonStyle,
    backgroundColor: '#f8d7da', // Light red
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

const smallInputStyle = { // For Add/Edit text input
    ...inputBaseStyle,
    fontSize: '0.7rem',
    padding: '5px 8px',
    width: 'auto', // Adjust width as needed or make it flexible
    flexGrow: 1, // Allow input to take available space
    marginBottom: 0, // Remove bottom margin within the container
};
// --- End Style Definitions ---

// Base URL for Flowise - TODO: Move to config/env variable

// Renamed component
const QuantitySurveyingUpsertPdfImageModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  // Destructure props passed from the page component
  const { triggerPage, modalConfig, onFlowSuccess } = modalProps || {};

  // --- State for Supabase-driven fields ---
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState(""); // Consider renaming
  const [contractor, setContractor] = useState(""); // Consider renaming
  const [contract, setContract] = useState(""); // Consider renaming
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
  const category = "Discipline"; // Changed category
  const [allocationValues, setAllocationValues] = useState({});
  const [docTypeValues, setDocTypeValues] = useState({}); // Changed from single value to object for checkboxes
  const [selectedStorageId, setSelectedStorageId] = useState('Working');
  const [dataStorageUpdateMode, setDataStorageUpdateMode] = useState('Incremental');
  const [selectedFile, setSelectedFile] = useState(null);

  // State for *editable* dropdown options
  const [allocationOptions, setAllocationOptions] = useState([
    { id: 'alloc-pdfimg-qs-option1', value: 'Corporate information', label: 'Corporate information' }, // Unique IDs
    { id: 'alloc-pdfimg-qs-option2', value: 'Company information', label: 'Company information' },
    { id: 'alloc-pdfimg-qs-option3', value: 'Project information', label: 'Project information' },
    // TODO: Review/Update allocation options for Quantity Surveying
  ]);
   const [docTypeOptions, setDocTypeOptions] = useState([
     { id: 'docType-pdfimg-qs-option1', value: 'Contract agreement', label: 'Contract agreement' }, // Unique IDs
     { id: 'docType-pdfimg-qs-option2', value: 'Correspondence', label: 'Correspondence' },
     { id: 'docType-pdfimg-qs-option3', value: 'Minutes of meeting', label: 'Minutes of meeting' },
     { id: 'docType-pdfimg-qs-option4', value: 'Request for Quotation', label: 'Request for Quotation' },
     { id: 'docType-pdfimg-qs-option5', value: 'Site Instruction', label: 'Site Instruction' },
     { id: 'docType-pdfimg-qs-option6', value: 'Variation', label: 'Variation' },
     // TODO: Review/Update doc type options for Quantity Surveying
   ]);
  const [storageIdOptions, setStorageIdOptions] = useState([
     { value: 'Working', text: 'Working' },
     { value: 'Topic 1', text: 'Topic 1' },
     // TODO: Review/Update storage ID options if needed
  ]);

  // State for the input fields for adding/editing dropdown options
  const [newAllocationOption, setNewAllocationOption] = useState('');
  const [newDocTypeOption, setNewDocTypeOption] = useState('');
  const [newStorageIdOption, setNewStorageIdOption] = useState('');
  console.log("QuantitySurveyingUpsertPdfImageModal Props:", modalProps); // Updated log

  // --- Supabase Initialization and Data Fetching ---
   useEffect(() => {
     let isMounted = true;
     const initializeClient = async () => {
       try {
         console.log("[QuantitySurveyingUpsertPdfImageModal] Attempting to get Supabase client...");
         const client = await supabaseClientModule.getSupabase();
         console.log("[QuantitySurveyingUpsertPdfImageModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client); // Updated log
         if (client && typeof client.from === 'function' && isMounted) {
            console.log("[QuantitySurveyingUpsertPdfImageModal] Setting Supabase client state."); // Updated log
            setSupabaseClient(client);
         } else if (isMounted) {
            console.error("[QuantitySurveyingUpsertPdfImageModal] Failed to get valid Supabase client instance or component unmounted."); // Updated log
         }
       } catch (error) {
          console.error("[QuantitySurveyingUpsertPdfImageModal] Error initializing Supabase client:", error); // Updated log
       }
     };
     initializeClient();
     return () => { isMounted = false; };
   }, []);

   useEffect(() => {
     if (!supabaseClient || typeof supabaseClient.from !== 'function') {
        console.log("[QuantitySurveyingUpsertPdfImageModal] Supabase client not ready or invalid for fetching options."); // Updated log
        return;
     }
     console.log("[QuantitySurveyingUpsertPdfImageModal] Supabase client is ready, fetching dropdown options..."); // Updated log

     const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
       let isEffectMounted = true;
       try {
      // Fixed fetch call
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
      // Fixed fetch call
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

     // Fetch data for standard dropdowns (Keep or adjust as needed for QS context)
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

  // --- Handlers for Editable Elements (Copied, review if changes needed for QS) ---
  const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue);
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
  // Allocation Checkbox Handlers
  const handleAllocationChange = (value, isChecked) => {
      setAllocationValues(prev => ({ ...prev, [value]: isChecked }));
  };
  const handleAddAllocationOption = () => {
      const newOptionLabel = newAllocationOption.trim();
      if (newOptionLabel && !allocationOptions.some(opt => opt.value === newOptionLabel)) {
          const newId = `alloc-pdfimg-qs-${Date.now()}`; // Unique ID
          setAllocationOptions([...allocationOptions, { id: newId, value: newOptionLabel, label: newOptionLabel }]);
          setNewAllocationOption('');
      } else if (!newOptionLabel) {
          alert("Please enter a value for the new option.");
      } else {
          alert("Option already exists.");
      }
  };
  const handleDeleteAllocationOption = () => {
      const checkedValues = Object.keys(allocationValues).filter(key => allocationValues[key]);
      if (checkedValues.length === 0) {
          alert("Please check the allocation option(s) you want to delete.");
          return;
      }
      const valuesToDelete = new Set(checkedValues);
      setAllocationOptions(allocationOptions.filter(opt => !valuesToDelete.has(opt.value)));
      const remainingValues = { ...allocationValues };
      valuesToDelete.forEach(val => delete remainingValues[val]);
      setAllocationValues(remainingValues);
      alert(`Deleted options: ${checkedValues.join(', ')}`);
  };
   // Document Type Checkbox Handlers
   const handleDocTypeChange = (value, isChecked) => {
       setDocTypeValues(prev => ({ ...prev, [value]: isChecked }));
   };
   const handleAddDocTypeOption = () => {
       const newOptionLabel = newDocTypeOption.trim();
       if (newOptionLabel && !docTypeOptions.some(opt => opt.value === newOptionLabel)) {
           const newId = `docType-pdfimg-qs-${Date.now()}`; // Unique ID
           setDocTypeOptions([...docTypeOptions, { id: newId, value: newOptionLabel, label: newOptionLabel }]);
           setNewDocTypeOption('');
       } else if (!newOptionLabel) {
           alert("Please enter a value for the new option.");
       } else {
           alert("Option already exists.");
       }
   };
    const handleDeleteDocTypeOption = () => {
        const checkedValues = Object.keys(docTypeValues).filter(key => docTypeValues[key]);
        if (checkedValues.length === 0) {
            alert("Please check the document type option(s) you want to delete.");
            return;
        }
        const valuesToDelete = new Set(checkedValues);
        setDocTypeOptions(docTypeOptions.filter(opt => !valuesToDelete.has(opt.value)));
        const remainingValues = { ...docTypeValues };
        valuesToDelete.forEach(val => delete remainingValues[val]);
        setDocTypeValues(remainingValues);
        alert(`Deleted options: ${checkedValues.join(', ')}`);
    };
  // --- End Handlers ---

  const handleSubmit = useCallback(async () => {
    console.log("Submitting Quantity Surveying Upsert PDF/Image Modal...");

    // --- Validation ---
    if (!modalConfig) {
      console.error("Error: Modal configuration is missing.");
      alert("Configuration error: Cannot submit the form.");
      return;
    }
    if (!modalConfig.chatbot_id) {
      console.error("Error: chatbot_id is missing in modal configuration.");
      console.warn("Proceeding without a valid Flowise endpoint ID. The flow will likely fail.");
      // alert("Configuration error: Flow endpoint ID is missing.");
      // return;
    }
     if (typeof onFlowSuccess !== 'function') {
       console.error("Error: onFlowSuccess callback is not provided or not a function.");
       alert("Configuration error: Cannot update page state after submission.");
       // return;
     }
     if (!selectedFile) {
         alert("Please select a PDF or Image file to upload.");
         return;
     }

    // --- Log Form Data ---
    console.log("Form Data Snapshot:", {
      category, company, project, contractType, contractor, contract, identifier,
      allocationValues, docTypeValues, selectedStorageId, dataStorageUpdateMode,
      selectedFile: selectedFile ? selectedFile.name : null,
      triggerPage: triggerPage || "Unknown Page",
    });

    // --- Construct FormData for Flowise ---
    const formData = new FormData();
    formData.append("pineconeNamespace", category);
    formData.append("storageIdentifier", selectedStorageId);
    formData.append("cleanupMode", dataStorageUpdateMode);

    // Construct metadata object
    const metadata = {
        allocationValues: Object.keys(allocationValues).filter(key => allocationValues[key]).join(","),
        docTypeValues: Object.keys(docTypeValues).filter(key => docTypeValues[key]).join(","),
        // Add base fields
        companyId: company,
        projectId: project,
        contractTypeId: contractType,
        contractorId: contractor,
        contractId: contract,
        identifierId: identifier,
        // Add filename
        fileName: selectedFile.name,
    };
    formData.append("metadata", JSON.stringify(metadata)); // Stringify metadata
    formData.append("file", selectedFile); // Append the file object

    console.log("Submitting data to Flowise (FormData):");
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: ${value.name} (type: ${value.type}, size: ${value.size} bytes)`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }

    // --- Construct Flowise Endpoint ---
    const flowiseBaseUrl = process.env.REACT_APP_FLOWISE_HOST || 'http://localhost:3000';
    const chatbot_id = modalConfig?.chatbot_id;
    const flowiseEndpoint = chatbot_id
      ? `${flowiseBaseUrl}/api/v1/prediction/${chatbot_id}`
      : null;

    // --- API Call ---
    if (!flowiseEndpoint) {
      console.warn("Flowise endpoint cannot be constructed because chatbot_id is missing. Skipping API call.");
      closeModal();
      return;
    }
    try {
      console.log("Sending request to Flowise...");
      const response = await fetch(flowiseEndpoint, {
        method: "POST",
        body: formData, // Send FormData
      });

      const data = await response.json(); // Attempt to parse JSON

      if (!response.ok) {
        console.error("Flowise API Error Response:", data);
        throw new Error(`HTTP error! status: ${response.status}, message: ${data?.message || response.statusText}`);
      }

      console.log("Flowise API Success:", data);
      alert("Operation completed successfully!");

      // --- Trigger Page State Update ---
      if (typeof onFlowSuccess === 'function') {
        console.log(`Calling onFlowSuccess with target state: ${modalConfig.target_state}`);
        onFlowSuccess(modalConfig.target_state);
      } else {
         console.warn("onFlowSuccess callback is missing, cannot update page state.");
      }

    } catch (error) {
      console.error("Error submitting to Flowise API:", error);
      alert(`An error occurred during submission: ${error.message}`);
      // Do not call onFlowSuccess on error
    } finally {
      console.log("Closing modal.");
      closeModal();
    }

  }, [
      closeModal, category, company, project, contractType, contractor, contract, identifier,
      allocationValues, docTypeValues, selectedStorageId, dataStorageUpdateMode, selectedFile,
      triggerPage, modalConfig, onFlowSuccess // Add new dependencies
  ]);

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upsert PDF/Image Data (Quantity Surveying) {/* Updated Title */}
      </h2>
      <form id="upsertPdfImageFormQS" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}> {/* Updated ID */}

        {/* Category (Read-only) - Changed value */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-category" style={labelStyle}>Discipline</label> {/* Changed Label */}
          <input
            type="text"
            style={readOnlyInputStyle}
            id="upsert-pdfimg-qs-category"
            value="Quantity Surveying" // Changed Value
            readOnly
          />
        </div>

        {/* --- Standard Supabase Dropdowns (Review/Adjust for QS context) --- */}
        {/* Company Dropdown */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-company" style={labelStyle}>Company</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-company"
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
          <label htmlFor="upsert-pdfimg-qs-project" style={labelStyle}>Project</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-project"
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

        {/* Contract Type Dropdown (Consider renaming/repurposing) */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-contractType" style={labelStyle}>Contract Type</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-contractType"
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

        {/* Contractor Dropdown (Consider renaming/repurposing) */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-contractor" style={labelStyle}>Contractor</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-contractor"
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

        {/* Contract Dropdown (Consider renaming/repurposing) */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-contract" style={labelStyle}>Contract</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-contract"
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
          <label htmlFor="upsert-pdfimg-qs-identifier" style={labelStyle}>Identifier</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-qs-identifier"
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
        {/* --- Editable Elements (Review/Adjust for QS context) --- */}
        {/* Allocation Checkbox Group */}
        <div style={checkboxRadioContainerStyle}>
            <label style={labelStyle}>Allocation</label>
            <div id="upsert-pdfimg-qs-allocation">
                {allocationOptions.map(opt => (
                    <span key={opt.id} style={{ display: 'inline-block', marginRight: '15px' }}>
                        <input
                            style={checkRadioInputStyle}
                            type="checkbox"
                            name="allocationPdfImgQS" // Changed name
                            id={opt.id} // Use unique ID from state
                            value={opt.value}
                            checked={!!allocationValues[opt.value]}
                            onChange={(e) => handleAllocationChange(opt.value, e.target.checked)}
                        />
                        <label style={checkRadioLabelStyle} htmlFor={opt.id}>{opt.label}</label>
                    </span>
                ))}
            </div>
            <div style={dropdownEditContainerStyle}>
                <input
                    type="text"
                    placeholder="New option label"
                    style={smallInputStyle}
                    value={newAllocationOption}
                    onChange={(e) => setNewAllocationOption(e.target.value)}
                />
                <button type="button" style={smallButtonStyle} onClick={handleAddAllocationOption}>Add</button>
                <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteAllocationOption}>Delete Checked</button>
            </div>
        </div>
        {/* Document Type Checkbox Group */}
        <div style={checkboxRadioContainerStyle}>
            <label style={labelStyle}>Document type</label>
            <div id="upsert-pdfimg-qs-docType">
                {docTypeOptions.map(opt => (
                    <span key={opt.id} style={{ display: 'inline-block', marginRight: '15px' }}>
                        <input
                            style={checkRadioInputStyle}
                            type="checkbox"
                            name="docTypePdfImgQS" // Changed name
                            id={opt.id} // Use unique ID from state
                            value={opt.value}
                            checked={!!docTypeValues[opt.value]}
                            onChange={(e) => handleDocTypeChange(opt.value, e.target.checked)}
                        />
                        <label style={checkRadioLabelStyle} htmlFor={opt.id}>{opt.label}</label>
                    </span>
                ))}
            </div>
            <div style={dropdownEditContainerStyle}>
                <input
                    type="text"
                    placeholder="New option label"
                    style={smallInputStyle}
                    value={newDocTypeOption}
                    onChange={(e) => setNewDocTypeOption(e.target.value)}
                />
                <button type="button" style={smallButtonStyle} onClick={handleAddDocTypeOption}>Add</button>
                <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteDocTypeOption}>Delete Checked</button>
            </div>
        </div>
        {/* Storage Identifier Dropdown (Editable) */}
        <div>
            <label htmlFor="upsert-pdfimg-qs-storageId" style={labelStyle}>Unique storage identifier</label>
            <select
                id="upsert-pdfimg-qs-storageId"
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
        {/* --- End Editable Elements --- */}
        {/* Data Storage Update Mode Radios */}
        <div style={checkboxRadioContainerStyle}>
          <label style={labelStyle}>Data storage update mode</label>
          <div>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgQSDataStorageUpdateMode" id="upsert-pdfimg-qs-storage-full"
                     value="Full" checked={dataStorageUpdateMode === 'Full'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-qs-storage-full">Full</label>
            </span>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgQSDataStorageUpdateMode" id="upsert-pdfimg-qs-storage-incremental"
                     value="Incremental" checked={dataStorageUpdateMode === 'Incremental'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-qs-storage-incremental">Incremental</label>
            </span>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgQSDataStorageUpdateMode" id="upsert-pdfimg-qs-storage-none"
                     value="None" checked={dataStorageUpdateMode === 'None'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-qs-storage-none">None</label>
            </span>
          </div>
        </div>

        {/* File Input */}
        <div>
          <label htmlFor="upsert-pdfimg-qs-fileInput" style={labelStyle}>Files (PDF/Image)</label>
          <input
            type="file"
            style={fileInputStyle}
            id="upsert-pdfimg-qs-fileInput"
            onChange={handleFileChange}
            accept="application/pdf,image/*"
          />
        </div>

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Close
          </button>
          <button type="submit" style={primaryButtonStyle}>
            Submit
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default QuantitySurveyingUpsertPdfImageModal; // Updated export
