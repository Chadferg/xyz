import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Added import

// --- Style Definitions (from RiskAssessmentModal) ---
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

const CorrespondenceReplyModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page"; // Added triggerPage

  // --- State for Supabase-driven fields (from RiskAssessmentModal) ---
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
  const [selectedType, setSelectedType] = useState('Claim'); // Default from legacy HTML
  const [selectedStorageId, setSelectedStorageId] = useState('Claim- #CL001-logitics'); // Default from legacy HTML
  // const [promptText, setPromptText] = useState(''); // REMOVED
  const [basepathText, setBasepathText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null); // Reverted state name

  // State for *editable* dropdown options - Initialized from legacy HTML defaults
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
  console.log("CorrespondenceReplyModal Props:", modalProps);

  // --- Supabase Initialization and Data Fetching (from RiskAssessmentModal) ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[CorrespondenceReplyModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[CorrespondenceReplyModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[CorrespondenceReplyModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[CorrespondenceReplyModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[CorrespondenceReplyModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
       console.log("[CorrespondenceReplyModal] Supabase client not ready or invalid for fetching options.");
       return;
    }
    console.log("[CorrespondenceReplyModal] Supabase client is ready, fetching dropdown options...");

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
  const handleFileChange = (event) => { // Reverted handler name
    setSelectedFile(event.target.files[0]);
  };

  // --- Editable Dropdown Handlers (Preserved & Adapted) ---
  const handleTypeChange = (newValue) => setSelectedType(newValue);
  const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue);

  const handleAddTypeOption = () => {
    const newOptionText = newTypeOption.trim();
    if (newOptionText && !typeOptions.some(opt => opt.value === newOptionText)) {
      setTypeOptions([...typeOptions, { value: newOptionText, text: newOptionText }]);
      setNewTypeOption(''); // Clear input after adding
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
      setTypeOptions(typeOptions.map(opt => opt.value === selectedType ? { ...opt, text: newOptionText, value: newOptionText } : opt)); // Update both value and text for simplicity here
      setSelectedType(newOptionText); // Update selection to the new value
      setNewTypeOption(''); // Clear input
  };
  const handleDeleteTypeOption = () => {
    if (!selectedType) {
        alert("Please select an option to delete.");
        return;
    }
    setTypeOptions(typeOptions.filter(opt => opt.value !== selectedType));
    // Reset selection if the deleted option was selected
    setSelectedType(typeOptions.length > 1 ? typeOptions.find(opt => opt.value !== selectedType)?.value || '' : '');
    setNewTypeOption(''); // Clear input
  };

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
  // --- End Editable Dropdown Handlers ---
  const handleSubmit = useCallback(async () => {
    console.log("Submitting Correspondence Reply Modal...");

    // Log all form data (including new fields)
    console.log("Form Data Snapshot:");
    console.log({
      category, // Fixed
      company, // New
      project, // New
      contractType, // New
      contractor, // New
      contract, // New
      identifier, // New (if used)
      selectedType, // Editable dropdown
      selectedStorageId, // Editable dropdown
      // promptText, // REMOVED
      basepathText,
      selectedFile: selectedFile ? selectedFile.name : null, // Reverted log comment
      triggerPage, // Added
    });
    // Construct FormData for Flowise (keeping original structure)
    const formData = new FormData();
    formData.append("pineconeNamespace", category); // Use fixed category
    formData.append("pineconeMetadataFilter", JSON.stringify({ value: selectedType })); // Use selectedType state
    formData.append("storageIdentifier", selectedStorageId);
    // formData.append("prompt", promptText); // REMOVED
    formData.append("basepath", basepathText);
    if (selectedFile) {
      formData.append("file", selectedFile);
    }

    // Log the data being sent to Flowise
    console.log("Submitting data to Flowise:");
    for (let [key, value] of formData.entries()) {
      if (value instanceof File) {
        console.log(`  ${key}: ${value.name} (type: ${value.type}, size: ${value.size} bytes)`);
      } else {
        console.log(`  ${key}: ${value}`);
      }
    }

    // TODO: Replace with environment variable or configuration

    try {
      const response = await fetch("/api/correspondence/reply", {
        method: "POST",
        body: formData // Send FormData directly
      });

      const data = await response.json(); // Assume JSON response

      if (!response.ok) {
        // Throw an error with details from the response if possible
        throw new Error(`HTTP error! status: ${response.status}, message: ${data?.message || response.statusText}`);
      }

      console.log("Flowise API Success:", data);
      alert("Operation completed successfully!"); // Consider a less intrusive notification

    } catch (error) {
      console.error("Error submitting to Flowise API:", error);
      alert(`An error occurred during submission: ${error.message}`);
    } finally {
      closeModal(); // Close modal regardless of success or failure
    }

  }, [
      closeModal,
      category, company, project, contractType, contractor, contract, identifier, // Added dependencies
      selectedType, selectedStorageId, /* promptText, */ basepathText, selectedFile, // Removed promptText dependency
      triggerPage // Added dependency
  ]);

  return (
    <Modal>
      {/* Using styles from RiskAssessmentModal */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Correspondence Reply
      </h2>
      {/* Removed modal-header, modal-body, modal-footer divs */}
      <form id="correspondenceReplyForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

        {/* Category (Read-only) - Styled */}
        <div>
          <label htmlFor="corresp-category" style={labelStyle}>Category</label>
          <input
            type="text"
            style={readOnlyInputStyle} // Apply read-only style
            id="corresp-category"
            value={category} // Use state variable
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
              <option key={opt.id} value={opt.id}>{opt.name}</option> // Assuming name is contract_number fetched
            ))}
          </select>
        </div>

        {/* Identifier Dropdown (Optional - based on RiskAssessmentModal) */}
        <div>
          <label htmlFor="corresp-identifier" style={labelStyle}>Identifier</label>
          <select
            style={selectStyle}
            id="corresp-identifier"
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
        {/* --- Editable Dropdowns (Preserved Functionality, Styled) --- */}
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
        {/* File Input - Styled & Reverted */}
        <div>
          <label htmlFor="corresp-fileInput" style={labelStyle}>Files</label>
          <input
            type="file"
            style={fileInputStyle}
            id="corresp-fileInput" // Reverted ID
            onChange={handleFileChange} // Uses original handler
          />
        </div>

        {/* REMOVED Additional Prompt Textarea */}

        {/* Basepath Textarea - Styled */}
        <div style={{ marginTop: "15px" }}> {/* Added margin since previous element removed */}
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
            Generate {/* Changed button text back */}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CorrespondenceReplyModal;
