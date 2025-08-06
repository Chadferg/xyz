import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Added import
// Removed import: import DynamicDropdown from '@components/dropdown/00170-DynamicDropdown';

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

const MinutesCompileModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page"; // Added triggerPage

  // --- State for existing fields ---
  const category = "Contracts"; // Fixed category
  const [minutesGenerationMode, setMinutesGenerationMode] =
    useState("Detailed"); // Default from legacy HTML
  const [selectedMeetingType, setSelectedMeetingType] = useState("Adhoc"); // Default from legacy HTML
  const [basepathText, setBasepathText] = useState("");

  // --- State from 2400 Modal (Adapted) ---
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [supabaseClient, setSupabaseClient] = useState(null); // State for the client instance
  const [previousMinutesFile, setPreviousMinutesFile] = useState(null); // State for Previous Minutes file
  const [transcriptFile, setTranscriptFile] = useState(null); // Renamed from selectedFile

  // Placeholder state for NEW dropdown options (fetched from Supabase)
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);

  // --- State for EXISTING locally managed dropdowns ---
  const [localMeetingTypeOptions, setLocalMeetingTypeOptions] = useState([
    // Renamed to avoid conflict
    { value: "Adhoc", text: "Adhoc meeting" },
    { value: "Commercial", text: "Commercial meeting" },
    { value: "Progress", text: "Progress meeting" },
  ]);

  // State for managing the input fields for add/edit
  const [newMeetingTypeOptionText, setNewMeetingTypeOptionText] = useState("");

  console.log("MinutesCompileModal Props:", modalProps);

  // --- Initialize Supabase Client (from 2400) ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log(
          "[0435-MinutesCompileModal] Attempting to get Supabase client..."
        );
        const client = await supabaseClientModule.getSupabase();
        console.log(
          "[0435-MinutesCompileModal] Supabase client obtained:",
          client ? "Yes" : "No",
          typeof client
        );
        if (client && typeof client.from === "function" && isMounted) {
          console.log(
            "[0435-MinutesCompileModal] Setting Supabase client state."
          );
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error(
            "[0435-MinutesCompileModal] Failed to get valid Supabase client instance or component unmounted."
          );
        }
      } catch (error) {
        console.error(
          "[0435-MinutesCompileModal] Error initializing Supabase client:",
          error
        );
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // --- Fetch Dropdown Options from Supabase (from 2400) ---
  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== "function") {
      console.log(
        "[0435-MinutesCompileModal] Supabase client not ready or invalid for fetching options."
      );
      return;
    }
    console.log(
      "[0435-MinutesCompileModal] Supabase client is ready, fetching dropdown options..."
    );

    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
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
          setter(
            data
              ? data.map((item) => ({ id: item[idCol], name: item[nameCol] }))
              : []
          );
        }
      } catch (error) {
        console.error(`Error fetching ${tableName} options:`, error.message);
        if (isEffectMounted) {
          setter([]);
        }
      }
      return () => {
        isEffectMounted = false;
      }; // Cleanup function
    };

    const fetchDistinctOptions = async (tableName, columnName, setter) => {
      let isEffectMounted = true;
      try {
        console.log(`Fetching distinct ${columnName} from ${tableName}...`);
        const { data, error } = await supabaseClient
          .from(tableName)
          .select(columnName);

        if (error) {
          console.error(
            `Supabase error fetching distinct ${columnName} from ${tableName}:`,
            error
          );
          throw error;
        }
        console.log(`Fetched distinct ${columnName} data:`, data);
        if (isEffectMounted) {
          const distinctValues = [
            ...new Set(data.map((item) => item[columnName]).filter(Boolean)),
          ];
          setter(distinctValues.map((value) => ({ id: value, name: value })));
        }
      } catch (error) {
        console.error(
          `Error fetching distinct ${columnName} options:`,
          error.message
        );
        if (isEffectMounted) {
          setter([]);
        }
      }
      return () => {
        isEffectMounted = false;
      }; // Cleanup function
    };

    // Fetch data for NEW dropdowns
    fetchTableOptions("companies", "id", "name", setCompanyOptions);
    fetchTableOptions("projects", "id", "name", setProjectOptions);
    fetchTableOptions("contractors", "id", "name", setContractorOptions);
    fetchTableOptions("contracts", "id", "contract_number", setContractOptions);
    fetchDistinctOptions("contracts", "contract_type", setContractTypeOptions);

    // REMOVED Identifier fetching logic
  }, [supabaseClient]);

  // --- File Input Handlers (Adapted from 2400) ---
  const handlePreviousMinutesChange = (event) => {
    setPreviousMinutesFile(event.target.files[0]);
  };

  const handleTranscriptChange = (event) => {
    // Renamed from handleFileChange
    setTranscriptFile(event.target.files[0]);
  };

  // --- LOCAL Dropdown Handlers (Retained from 0435 - Meeting Type Only) ---
  const handleMeetingTypeChange = (newValue) =>
    setSelectedMeetingType(newValue);
  // const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue); // REMOVED - This line was already commented out, ensuring it's gone

  // REMOVED Duplicate State Declaration: const [newMeetingTypeOptionText, setNewMeetingTypeOptionText] = useState("");
  // const [newStorageIdOptionText, setNewStorageIdOptionText] = useState(""); // REMOVED

  const handleAddMeetingTypeOption = () => {
    const newText = newMeetingTypeOptionText.trim();
    if (
      newText &&
      !localMeetingTypeOptions.some((opt) => opt.value === newText)
    ) {
      setLocalMeetingTypeOptions([
        ...localMeetingTypeOptions,
        { value: newText, text: newText },
      ]);
      setNewMeetingTypeOptionText(""); // Clear input
    } else if (!newText) {
      alert("Please enter text for the new option.");
    } else {
      alert("Option already exists.");
    }
  };
  const handleEditMeetingTypeOption = () => {
    const newText = newMeetingTypeOptionText.trim();
    if (!selectedMeetingType) {
      alert("Please select an option to edit.");
      return;
    }
    if (!newText) {
      alert("Please enter the new text for the selected option.");
      return;
    }
    // Prevent editing to a value that already exists (unless it's the current value)
    if (
      localMeetingTypeOptions.some(
        (opt) => opt.value === newText && opt.value !== selectedMeetingType
      )
    ) {
      alert("An option with this text already exists.");
      return;
    }
    setLocalMeetingTypeOptions(
      localMeetingTypeOptions.map((opt) =>
        opt.value === selectedMeetingType
          ? { value: newText, text: newText }
          : opt
      )
    );
    setSelectedMeetingType(newText); // Update selection to the new value
    setNewMeetingTypeOptionText(""); // Clear input
  };
  const handleDeleteMeetingTypeOption = () => {
    if (!selectedMeetingType) {
      alert("Please select an option to delete.");
      return;
    }
    const valueToDelete = selectedMeetingType;
    const remainingOptions = localMeetingTypeOptions.filter(
      (opt) => opt.value !== valueToDelete
    );
    setLocalMeetingTypeOptions(remainingOptions);
    // Select the first remaining option or clear selection if none left
    setSelectedMeetingType(
      remainingOptions.length > 0 ? remainingOptions[0].value : ""
    );
    setNewMeetingTypeOptionText(""); // Clear input
  };

  // REMOVED Storage ID Handlers (handleAddStorageIdOption, handleEditStorageIdOption, handleDeleteStorageIdOption)

  // --- End LOCAL Dropdown Handlers ---

  const handleSubmit = useCallback(() => {
    // TODO: Implement actual submission logic
    // TODO: Implement actual submission logic
    console.log("Submitting Minutes Compile Modal...");
    console.log("Minutes Generation Mode:", minutesGenerationMode);
    console.log("Selected Meeting Type (Local):", selectedMeetingType);
    // console.log("Selected Storage ID (Local):", selectedStorageId); // REMOVED
    // console.log("Data Storage Update Mode:", dataStorageUpdateMode); // REMOVED
    // console.log("Prompt Text:", promptText); // REMOVED
    console.log("Basepath Text:", basepathText);
    // console.log("Selected File:", selectedFile ? selectedFile.name : 'None'); // Old state
    console.log("--- Data from 2400 Fields (excluding removed) ---");
    console.log({
      company,
      project,
      contractType,
      contractor,
      contract,
      // identifier, // REMOVED
      previousMinutesFile: previousMinutesFile
        ? previousMinutesFile.name
        : null,
      transcriptFile: transcriptFile ? transcriptFile.name : null,
    });
    // TODO: Implement actual submission logic including file uploads and Supabase interactions
    alert("Submit logic placeholder - check console for combined data.");
    // closeModal(); // Optionally close modal on submit
  }, [
    closeModal,
    minutesGenerationMode,
    selectedMeetingType,
    // selectedStorageId, // REMOVED from dependencies
    // dataStorageUpdateMode, promptText, // REMOVED from dependencies
    basepathText, // Existing state
    company,
    project,
    contractType,
    contractor,
    contract, // identifier, // REMOVED from dependencies
    previousMinutesFile,
    transcriptFile, // New file state
  ]);

  return (
    <Modal>
      {/* Using h2 and styles from CorrespondenceReplyModal */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Minutes of Meeting Compilation
      </h2>
      <form id="minutesCompileForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

        {/* Category (Read-only) - Styled */}
        <div>
          <label htmlFor="minutes-category" style={labelStyle}>Category</label>
          <input
            type="text"
            style={readOnlyInputStyle} // Apply read-only style
            id="minutes-category"
            value={category} // Use state variable
            readOnly
          />
        </div>

        {/* --- Standard Supabase Dropdowns --- */}
        {/* Company Dropdown */}
        <div>
          <label htmlFor="minutes-company" style={labelStyle}>Company</label>
          <select
            style={selectStyle}
            id="minutes-company"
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
          <label htmlFor="minutes-project" style={labelStyle}>Project</label>
          <select
            style={selectStyle}
            id="minutes-project"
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
          <label htmlFor="minutes-contractType" style={labelStyle}>Contract Type</label>
          <select
            style={selectStyle}
            id="minutes-contractType"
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
          <label htmlFor="minutes-contractor" style={labelStyle}>Contractor</label>
          <select
            style={selectStyle}
            id="minutes-contractor"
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
          <label htmlFor="minutes-contract" style={labelStyle}>Contract</label>
          <select
            style={selectStyle}
            id="minutes-contract"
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
        {/* --- End Standard Dropdowns --- */}


        {/* --- Existing Fields from 0435 (Applying inline styles) --- */}
        {/* Minutes Generation Mode Radios */}
        <div style={checkboxRadioContainerStyle}>
          <label style={labelStyle}>Minutes Generation Mode</label>
          <div> {/* Container for radio options */}
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input
                style={checkRadioInputStyle}
                type="radio"
                name="minutesGenerationMode"
                id="minutes-concise"
                value="Concise"
                checked={minutesGenerationMode === "Concise"}
                onChange={(e) => setMinutesGenerationMode(e.target.value)}
              />
              <label style={checkRadioLabelStyle} htmlFor="minutes-concise">
                Concise points
              </label>
            </span>
            <span style={{ display: 'inline-block', marginRight: '15px' }}>
              <input
                style={checkRadioInputStyle}
                type="radio"
                name="minutesGenerationMode"
                id="minutes-detailed"
                value="Detailed"
                checked={minutesGenerationMode === "Detailed"}
                onChange={(e) => setMinutesGenerationMode(e.target.value)}
              />
              <label style={checkRadioLabelStyle} htmlFor="minutes-detailed">
                Detailed by discipline
              </label>
            </span>
          </div>
        </div>

        {/* Meeting Type Dropdown (Locally Managed) */}
        <div>
          <label htmlFor="minutes-meetingTypeLocal" style={labelStyle}>
            Type of meeting (Locally Managed)
          </label>
          <select
            id="minutes-meetingTypeLocal"
            style={selectStyle}
            value={selectedMeetingType}
            onChange={(e) => handleMeetingTypeChange(e.target.value)}
          >
            {localMeetingTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.text}
              </option>
            ))}
          </select>
          {/* Add/Edit/Delete Controls */}
          <div style={dropdownEditContainerStyle}>
            <input
              type="text"
              placeholder="Enter text to add/edit"
              style={smallInputStyle}
              value={newMeetingTypeOptionText}
              onChange={(e) => setNewMeetingTypeOptionText(e.target.value)}
            />
            <button
              type="button"
              style={smallButtonStyle} // Use generic small button style
              onClick={handleAddMeetingTypeOption}
            >
              Add
            </button>
            <button
              type="button"
              style={smallButtonStyle} // Use generic small button style
              onClick={handleEditMeetingTypeOption}
            >
              Edit Selected
            </button>
            <button
              type="button"
              style={smallDangerButtonStyle} // Use danger style for delete
              onClick={handleDeleteMeetingTypeOption}
            >
              Delete Selected
            </button>
          </div>
        </div>

        {/* --- File Inputs (Applying inline styles) --- */}
        {/* Previous Minutes File Input */}
        <div>
          <label htmlFor="minutes-previousMinutes" style={labelStyle}>
            Previous Minutes
          </label>
          <input
            type="file"
            id="minutes-previousMinutes"
            style={fileInputStyle}
            onChange={handlePreviousMinutesChange}
          />
        </div>

        {/* Transcript File Input */}
        <div>
          <label htmlFor="minutes-transcript" style={labelStyle}>
            Transcript
          </label>
          <input
            type="file"
            id="minutes-transcript"
            style={fileInputStyle}
            onChange={handleTranscriptChange}
          />
        </div>
        {/* --- End File Inputs --- */}

        {/* Basepath Textarea */}
        <div>
          <label htmlFor="minutes-basepath" style={labelStyle}>
            File download path
          </label>
          <textarea
            id="minutes-basepath"
            rows="1"
            style={textareaStyle}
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
            Submit
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default MinutesCompileModal;
