import React, { useState, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Renamed import

// --- Style Definitions (Copied from RiskAssessmentModal) ---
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

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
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

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};
// --- End Style Definitions ---

// Minutes Compile Modal Implementation
const MinutesCompileModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' }); // 'success' or 'error'

  // State for form fields (mirrored from RiskAssessmentModal for structure)
  // TODO: Adjust these fields based on actual requirements for Minutes Compile
  const [category, setCategory] = useState("Safety"); // Example: Might need Meeting Type?
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [identifier, setIdentifier] = useState(""); // Example: Might need Meeting ID?
  const [supabaseClient, setSupabaseClient] = useState(null); // State for the client instance
  const [previousMinutesFile, setPreviousMinutesFile] = useState(null); // State for Previous Minutes file
  const [transcriptFile, setTranscriptFile] = useState(null); // State for Transcript file

  // Placeholder state for dropdown options (mirrored)
  // TODO: Adjust or remove based on actual requirements
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]); // Example: Meeting ID options?

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[MinutesCompileModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[MinutesCompileModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[MinutesCompileModal] Setting Supabase client state.");
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[MinutesCompileModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
         console.error("[MinutesCompileModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Fetch dropdown options (mirrored - adjust as needed)
  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
       console.log("[MinutesCompileModal] Supabase client not ready or invalid for fetching options.");
       return;
    }
    console.log("[MinutesCompileModal] Supabase client is ready, fetching dropdown options (if applicable)...");

    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      // ... (fetching logic copied from RiskAssessmentModal) ...
       let isEffectMounted = true;
      try {
        console.log(`Fetching options for ${tableName}...`);
        const { data, error } = await supabaseClient
          .from(tableName)
          .select(`${idCol}, ${nameCol}`);

        if (error) {
          console.error(`Supabase error fetching ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched ${tableName} data:`, data);
        if (isEffectMounted) {
            setter(data ? data.map(item => ({ id: item[idCol], name: item[nameCol] })) : []);
        }
      } catch (error) {
        console.error(`Error fetching ${tableName} options:`, error.message);
        if (isEffectMounted) {
            setter([]);
        }
      }
    };

     const fetchDistinctOptions = async (tableName, columnName, setter) => {
        // ... (fetching logic copied from RiskAssessmentModal) ...
        let isEffectMounted = true;
        try {
          console.log(`Fetching distinct ${columnName} from ${tableName}...`);
          const { data, error } = await supabaseClient
            .from(tableName)
            .select(columnName);

          if (error) {
            console.error(`Supabase error fetching distinct ${columnName} from ${tableName}:`, error);
            throw error;
          }
          console.log(`Fetched distinct ${columnName} data:`, data);
          if (isEffectMounted) {
              const distinctValues = [...new Set(data.map(item => item[columnName]).filter(Boolean))];
              setter(distinctValues.map(value => ({ id: value, name: value })));
          }
        } catch (error) {
          console.error(`Error fetching distinct ${columnName} options:`, error.message);
          if (isEffectMounted) {
              setter([]);
          }
        }
      };

    // Fetch data for dropdowns (adjust/remove as needed for Minutes Compile)
    fetchTableOptions('companies', 'id', 'name', setCompanyOptions);
    fetchTableOptions('projects', 'id', 'name', setProjectOptions);
    fetchTableOptions('contractors', 'id', 'name', setContractorOptions);
    fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions);
    fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);

    // TODO: Fetch Identifiers (e.g., Meeting IDs) if needed
    console.log("TODO: Fetch Identifier options for Minutes Compile from Supabase");
    setIdentifierOptions([{ id: 'meeting1', name: 'Meeting Alpha (Placeholder)' }]);
  }, [supabaseClient]);

  // File input handlers
  const handlePreviousMinutesChange = (event) => {
    setPreviousMinutesFile(event.target.files[0]);
  };

  const handleTranscriptChange = (event) => {
    setTranscriptFile(event.target.files[0]);
  };

 const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' }); // Clear previous status

    if (!chatbot_id) {
        console.error("Error: chatbot_id is missing from modalProps.config");
        setSubmitStatus({ message: 'Configuration error: Chatbot ID is missing.', type: 'error' });
        setIsSubmitting(false);
        return;
    }

    // TODO: Determine the correct API endpoint.
    // const apiUrl = chatbot_endpoint || `YOUR_FLOWISE_N8N_ENDPOINT/${chatbot_id}`; // Replace with actual logic

    // Use FormData for file uploads
    const formData = new FormData();

    // Append standard form fields (adjust names based on Flowise/n8n expectations)
    formData.append('question', 'Compile Meeting Minutes'); // Or derive dynamically
    formData.append('overrideConfig[category]', category);
    formData.append('overrideConfig[company_id]', company);
    formData.append('overrideConfig[project_id]', project);
    formData.append('overrideConfig[contract_type]', contractType);
    formData.append('overrideConfig[contractor_id]', contractor);
    formData.append('overrideConfig[contract_id]', contract);
    formData.append('overrideConfig[identifier]', identifier); // e.g., meeting_id
    formData.append('overrideConfig[triggerPage]', triggerPage);
    // Add any other necessary text fields to overrideConfig

    // Append files if they exist
    // The keys ('previous_minutes', 'transcript') must match what Flowise/n8n expects
    if (previousMinutesFile) {
      formData.append('previous_minutes', previousMinutesFile, previousMinutesFile.name);
    }
    if (transcriptFile) {
      formData.append('transcript', transcriptFile, transcriptFile.name);
    }

    console.log("Submitting Minutes Compile to Flowise/n8n:", apiUrl);
    // Cannot easily log FormData content directly in a readable way before sending

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        // No 'Content-Type' header needed for FormData; browser sets it with boundary
        // Add Authorization header if required
        // headers: { 'Authorization': `Bearer ${your_token}` },
        body: formData,
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }

      const result = await response.json(); // Or response.text()

      console.log("Flowise/n8n API Success Response:", result);
      // TODO: Process the result (e.g., display compiled minutes, provide download link)
      setSubmitStatus({ message: 'Minutes compiled successfully! (Placeholder)', type: 'success' });
      // Example: Maybe the API returns a URL to the compiled document
      // if (result.documentUrl) {
      //   setSubmitStatus({ message: `Minutes ready: <a href="${result.documentUrl}" target="_blank">Download</a>`, type: 'success' });
      // }

      // Optionally close modal on success
      // setTimeout(closeModal, 3000);

    } catch (error) {
      console.error("Error submitting Minutes Compile:", error);
      setSubmitStatus({ message: `Submission failed: ${error.message}`, type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Minutes Compile
      </h2>
      {/* Using A-2400-03-01 prefix based on potential HTML partial naming convention */}
      <form id="A-2400-03-01-minutesCompileForm" onSubmit={handleSubmit} style={formStyle}>
        {/* Category (Example - Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-category" style={labelStyle}>
            Category/Type
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            // Consider if this should be disabled or have different options
          >
            <option value="Safety">Safety Meeting</option>
            <option value="Progress">Progress Meeting</option>
            {/* Add other relevant meeting types */}
          </select>
        </div>

        {/* Company Dropdown (Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-company" style={labelStyle}>
            Company
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-company"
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

        {/* Project Dropdown (Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-project" style={labelStyle}>
            Project
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-project"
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

        {/* Contract Type Dropdown (Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-contractType" style={labelStyle}>
            Contract Type
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-contractType"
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

        {/* Contractor Dropdown (Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-contractor" style={labelStyle}>
            Contractor
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-contractor"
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

        {/* Contract Dropdown (Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-contract" style={labelStyle}>
            Contract
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-contract"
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

        {/* Identifier Dropdown (Example: Meeting ID - Adapt/Remove) */}
        <div>
          <label htmlFor="A-2400-03-01-identifier" style={labelStyle}>
            Meeting Identifier
          </label>
          <select
            style={selectStyle}
            id="A-2400-03-01-identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          >
            <option value="" disabled>Select Meeting ID...</option>
            {identifierOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
        </div>

        {/* --- File Inputs --- */}
        {/* Previous Minutes File Input */}
        <div>
          <label htmlFor="A-2400-03-01-previousMinutes" style={labelStyle}>
            Previous Minutes
          </label>
          <input
            type="file"
            id="A-2400-03-01-previousMinutes"
            style={fileInputStyle}
            onChange={handlePreviousMinutesChange}
          />
        </div>

        {/* Transcript File Input */}
        <div>
          <label htmlFor="A-2400-03-01-transcript" style={labelStyle}>
            Transcript
          </label>
          <input
            type="file"
            id="A-2400-03-01-transcript"
            style={fileInputStyle}
            onChange={handleTranscriptChange}
          />
        </div>
        {/* --- End File Inputs --- */}
        {/* TODO: Add other specific fields for Minutes Compile here */}
        {/* Example:
        <div>
          <label htmlFor="A-2400-03-01-meetingDate" style={labelStyle}>Meeting Date</label>
          <input type="date" id="A-2400-03-01-meetingDate" style={inputBaseStyle} required />
        </div>
        <div>
          <label htmlFor="A-2400-03-01-minutesText" style={labelStyle}>Minutes Text</label>
          <textarea id="A-2400-03-01-minutesText" style={textareaStyle} rows="6" required></textarea>
        </div>
        */}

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
            {isSubmitting ? 'Compiling...' : 'Compile'}
          </button>
        </div>
        {/* Submission Status Message */}
        {submitStatus.message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da',
            color: submitStatus.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
            // Allow HTML rendering for links etc. if needed (use with caution)
            // dangerouslySetInnerHTML={{ __html: submitStatus.message }}
          }}>
             {/* Render simple text or use dangerouslySetInnerHTML if message contains HTML */}
             {submitStatus.message}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default MinutesCompileModal;
