import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Added import

// --- Style Definitions (from CorrespondenceReplyModal) ---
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
const textareaStyle = { ...inputBaseStyle, resize: "vertical" }; // Kept for consistency, though not used here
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

const UpsertPdfImageModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page"; // Added triggerPage

  // --- State for Supabase-driven fields (from CorrespondenceReplyModal) ---
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [identifier, setIdentifier] = useState(""); // Assuming identifier might be relevant
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Placeholder state for Supabase dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]); // Assuming identifier might be relevant

  // --- State for existing fields ---
  const category = "Contracts"; // Fixed category
  const [allocationValues, setAllocationValues] = useState({});
  const [docTypeValues, setDocTypeValues] = useState({});
  const [selectedStorageId, setSelectedStorageId] = useState('Working'); // Default from legacy HTML
  const [dataStorageUpdateMode, setDataStorageUpdateMode] = useState('Incremental'); // Default from legacy HTML
  const [selectedFile, setSelectedFile] = useState(null);

  // State for *editable* dropdown options - Initialized from legacy HTML defaults
  const [allocationOptions, setAllocationOptions] = useState([
    { id: 'alloc-pdfimg-option1', value: 'Corporate information', label: 'Corporate information' }, // Ensure unique IDs
    { id: 'alloc-pdfimg-option2', value: 'Company information', label: 'Company information' },
    { id: 'alloc-pdfimg-option3', value: 'Project information', label: 'Project information' },
  ]);
   const [docTypeOptions, setDocTypeOptions] = useState([
     { id: 'docType-pdfimg-option1', value: 'Contract agreement', label: 'Contract agreement' }, // Ensure unique IDs
     { id: 'docType-pdfimg-option2', value: 'Correspondence', label: 'Correspondence' },
     { id: 'docType-pdfimg-option3', value: 'Minutes of meeting', label: 'Minutes of meeting' },
     { id: 'docType-pdfimg-option4', value: 'Request for Quotation', label: 'Request for Quotation' },
     { id: 'docType-pdfimg-option5', value: 'Site Instruction', label: 'Site Instruction' },
     { id: 'docType-pdfimg-option6', value: 'Variation', label: 'Variation' },
   ]);
  const [storageIdOptions, setStorageIdOptions] = useState([
     { value: 'Working', text: 'Working' },
     { value: 'Topic 1', text: 'Topic 1' },
  ]);

  // State for the input fields for adding/editing dropdown options
  const [newAllocationOption, setNewAllocationOption] = useState('');
  const [newDocTypeOption, setNewDocTypeOption] = useState('');
  const [newStorageIdOption, setNewStorageIdOption] = useState('');
  console.log("UpsertPdfImageModal Props:", modalProps);

  // --- Supabase Initialization and Data Fetching (from CorrespondenceReplyModal) ---
   useEffect(() => {
     let isMounted = true;
     const initializeClient = async () => {
       try {
         console.log("[UpsertPdfImageModal] Attempting to get Supabase client...");
         const client = await supabaseClientModule.getSupabase();
         console.log("[UpsertPdfImageModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
         if (client && typeof client.from === 'function' && isMounted) {
            console.log("[UpsertPdfImageModal] Setting Supabase client state.");
            setSupabaseClient(client);
         } else if (isMounted) {
            console.error("[UpsertPdfImageModal] Failed to get valid Supabase client instance or component unmounted.");
         }
       } catch (error) {
          console.error("[UpsertPdfImageModal] Error initializing Supabase client:", error);
       }
     };
     initializeClient();
     return () => { isMounted = false; };
   }, []);

   useEffect(() => {
     if (!supabaseClient || typeof supabaseClient.from !== 'function') {
        console.log("[UpsertPdfImageModal] Supabase client not ready or invalid for fetching options.");
        return;
     }
     console.log("[UpsertPdfImageModal] Supabase client is ready, fetching dropdown options...");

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
     fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions); // Assuming 'contract_number' is the display name
     fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);

     // TODO: Fetch Identifiers if needed (Need table/column info)
     console.log("TODO: Fetch Identifier options from Supabase if required for this modal");
     setIdentifierOptions([{ id: 'id1', name: 'Identifier Alpha (Placeholder)' }]); // Placeholder

   }, [supabaseClient]);
   // --- End Supabase ---
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // --- Handlers for Editable Elements ---
  const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue);
  const handleAddStorageIdOption = () => {
    const newOptionText = newStorageIdOption.trim();
    if (newOptionText && !storageIdOptions.some(opt => opt.value === newOptionText)) {
      setStorageIdOptions([...storageIdOptions, { value: newOptionText, text: newOptionText }]);
      setNewStorageIdOption(''); // Clear input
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
      setSelectedStorageId(newOptionText); // Update selection
      setNewStorageIdOption(''); // Clear input
   };
  const handleDeleteStorageIdOption = () => {
     if (!selectedStorageId) {
         alert("Please select an option to delete.");
         return;
     }
     setStorageIdOptions(storageIdOptions.filter(opt => opt.value !== selectedStorageId));
     setSelectedStorageId(storageIdOptions.length > 1 ? storageIdOptions.find(opt => opt.value !== selectedStorageId)?.value || '' : '');
     setNewStorageIdOption(''); // Clear input
   };
  // Allocation Checkbox Handlers
  const handleAllocationChange = (value, isChecked) => {
      setAllocationValues(prev => ({ ...prev, [value]: isChecked }));
  };
  const handleAddAllocationOption = () => {
      const newOptionLabel = newAllocationOption.trim();
      if (newOptionLabel && !allocationOptions.some(opt => opt.value === newOptionLabel)) {
          const newId = `alloc-pdfimg-${Date.now()}`; // Simple unique ID
          setAllocationOptions([...allocationOptions, { id: newId, value: newOptionLabel, label: newOptionLabel }]);
          setNewAllocationOption(''); // Clear input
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
           const newId = `docType-pdfimg-${Date.now()}`;
           setDocTypeOptions([...docTypeOptions, { id: newId, value: newOptionLabel, label: newOptionLabel }]);
           setNewDocTypeOption(''); // Clear input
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

  const handleSubmit = useCallback(async () => { // Make async
    console.log("Submitting Upsert PDF Image Modal...");

    // Log all form data (including new base fields)
    console.log("Form Data Snapshot:");
    console.log({
      category, // Fixed
      company, // New
      project, // New
      contractType, // New
      contractor, // New
      contract, // New
      identifier, // New (if used)
      allocationValues, // Existing editable
      docTypeValues, // Existing editable
      selectedStorageId, // Existing editable
      dataStorageUpdateMode, // Existing
      selectedFile: selectedFile ? selectedFile.name : null, // Existing
      triggerPage, // Added
    });

    if (!selectedFile) {
        alert("Please select a file to upload.");
        return;
    }

    // Construct FormData for Flowise (PDF/Image likely needs FormData)
    const formData = new FormData();

    // Append standard fields (adjust keys based on Flowise endpoint requirements)
    formData.append("pineconeNamespace", category); // Example key
    formData.append("storageIdentifier", selectedStorageId); // Example key
    formData.append("cleanupMode", dataStorageUpdateMode); // Example key

    // Append metadata (adjust structure as needed by Flowise)
    const metadata = {
        allocationValues: Object.keys(allocationValues).filter(key => allocationValues[key]).join(","),
        docTypeValues: Object.keys(docTypeValues).filter(key => docTypeValues[key]).join(","),
        // Add base fields if needed
        // companyId: company,
        // projectId: project,
        // contractTypeId: contractType,
        // contractorId: contractor,
        // contractId: contract,
        // identifierId: identifier,
    };
    formData.append("metadata", JSON.stringify(metadata)); // Send metadata as JSON string

    // Append the file
    formData.append("file", selectedFile); // Key 'file' is common

    // Log the data being sent to Flowise
    console.log("Submitting data to Flowise (FormData):");
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: ${value.name} (type: ${value.type}, size: ${value.size} bytes)`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }

    // TODO: Determine the correct Flowise endpoint for PDF/Image upsert
    console.warn("Using placeholder Flowise endpoint for PDF/Image. Replace with actual endpoint ID.");

    try {
      const response = await fetch('/api/flowise/pdf-image-upsert', {
        method: "POST",
        body: formData, // Send FormData directly
        // Headers are typically not needed for FormData, browser sets Content-Type
      });

      const data = await response.json(); // Assume JSON response

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, message: ${data?.message || response.statusText}`);
      }

      console.log("Flowise API Success:", data);
      alert("Operation completed successfully!");

    } catch (error) {
      console.error("Error submitting to Flowise API:", error);
      alert(`An error occurred during submission: ${error.message}`);
    } finally {
      closeModal();
    }

  }, [
      closeModal, category, company, project, contractType, contractor, contract, identifier, // Added base fields
      allocationValues, docTypeValues, selectedStorageId, dataStorageUpdateMode, selectedFile, // Existing fields
      triggerPage // Added
  ]);

  return (
    <Modal>
      {/* Using styles from CorrespondenceReplyModal */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upsert PDF : Image Data
      </h2>
      <form id="upsertPdfImageForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

        {/* Discipline (Read-only) - Styled */}
        <div>
          <label htmlFor="upsert-pdfimg-category" style={labelStyle}>Discipline</label> {/* Changed Label */}
          <input
            type="text"
            style={readOnlyInputStyle} // Apply read-only style
            id="upsert-pdfimg-category"
            value={category} // Use state variable
            readOnly
          />
        </div>

        {/* --- Standard Supabase Dropdowns --- */}
        {/* Company Dropdown */}
        <div>
          <label htmlFor="upsert-pdfimg-company" style={labelStyle}>Company</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-company"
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
          <label htmlFor="upsert-pdfimg-project" style={labelStyle}>Project</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-project"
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
          <label htmlFor="upsert-pdfimg-contractType" style={labelStyle}>Contract Type</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-contractType"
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
          <label htmlFor="upsert-pdfimg-contractor" style={labelStyle}>Contractor</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-contractor"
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
          <label htmlFor="upsert-pdfimg-contract" style={labelStyle}>Contract</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-contract"
            value={contract}
            onChange={(e) => setContract(e.target.value)}
            required
          >
            <option value="" disabled>Select Contract...</option>
            {contractOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option> // Assuming name is contract_number fetched
            ))}
          </select>
        </div>

        {/* Identifier Dropdown (Optional - based on template) */}
        <div>
          <label htmlFor="upsert-pdfimg-identifier" style={labelStyle}>Identifier</label>
          <select
            style={selectStyle}
            id="upsert-pdfimg-identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            // required // Make optional or required as needed
          >
            <option value="" disabled>Select Identifier...</option>
            {identifierOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>
        {/* --- End Standard Dropdowns --- */}
        {/* --- Editable Elements (Styled) --- */}
        {/* Allocation Checkbox Group */}
        <div style={checkboxRadioContainerStyle}>
            <label style={labelStyle}>Allocation</label> {/* Main label */}
            <div id="upsert-pdfimg-allocation"> {/* Container for options */}
                {allocationOptions.map(opt => (
                    <span key={opt.id} style={{ display: 'inline-block', marginRight: '15px' }}> {/* Inline-block span */}
                        <input
                            style={checkRadioInputStyle}
                            type="checkbox"
                            name="allocation"
                            id={opt.id} // Use unique ID from state
                            value={opt.value}
                            checked={!!allocationValues[opt.value]}
                            onChange={(e) => handleAllocationChange(opt.value, e.target.checked)}
                        />
                        <label style={checkRadioLabelStyle} htmlFor={opt.id}>{opt.label}</label>
                    </span>
                ))}
            </div>
            {/* Add/Delete controls */}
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
            <label style={labelStyle}>Document type</label> {/* Main label */}
            <div id="upsert-pdfimg-docType"> {/* Container for options */}
                {docTypeOptions.map(opt => (
                    <span key={opt.id} style={{ display: 'inline-block', marginRight: '15px' }}> {/* Inline-block span */}
                        <input
                            style={checkRadioInputStyle}
                            type="checkbox"
                            name="docType"
                            id={opt.id} // Use unique ID from state
                            value={opt.value}
                            checked={!!docTypeValues[opt.value]}
                            onChange={(e) => handleDocTypeChange(opt.value, e.target.checked)}
                        />
                        <label style={checkRadioLabelStyle} htmlFor={opt.id}>{opt.label}</label>
                    </span>
                ))}
            </div>
            {/* Add/Delete controls */}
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
            <label htmlFor="upsert-pdfimg-storageId" style={labelStyle}>Unique storage identifier</label>
            <select
                id="upsert-pdfimg-storageId"
                style={selectStyle}
                value={selectedStorageId}
                onChange={(e) => handleStorageIdChange(e.target.value)}
            >
                 <option value="" disabled>Select Identifier...</option>
                {storageIdOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.text}</option>
                ))}
            </select>
            {/* Add/Edit/Delete controls */}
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
        {/* Data Storage Update Mode Radios - Styled */}
        <div style={checkboxRadioContainerStyle}>
          <label style={labelStyle}>Data storage update mode</label>
          <div>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgDataStorageUpdateMode" id="upsert-pdfimg-storage-full"
                     value="Full" checked={dataStorageUpdateMode === 'Full'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-storage-full">Full</label>
            </span>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgDataStorageUpdateMode" id="upsert-pdfimg-storage-incremental"
                     value="Incremental" checked={dataStorageUpdateMode === 'Incremental'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-storage-incremental">Incremental</label>
            </span>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input style={checkRadioInputStyle} type="radio" name="upsertPdfImgDataStorageUpdateMode" id="upsert-pdfimg-storage-none"
                     value="None" checked={dataStorageUpdateMode === 'None'} onChange={(e) => setDataStorageUpdateMode(e.target.value)} required />
              <label style={checkRadioLabelStyle} htmlFor="upsert-pdfimg-storage-none">None</label>
            </span>
          </div>
        </div>

        {/* File Input - Styled */}
        <div>
          <label htmlFor="upsert-pdfimg-fileInput" style={labelStyle}>Files (PDF/Image)</label>
          <input
            type="file"
            style={fileInputStyle}
            id="upsert-pdfimg-fileInput"
            onChange={handleFileChange}
            accept="application/pdf,image/*" // Accept PDF and any image type
          />
        </div>

        {/* Footer Buttons - Styled */}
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

export default UpsertPdfImageModal;
