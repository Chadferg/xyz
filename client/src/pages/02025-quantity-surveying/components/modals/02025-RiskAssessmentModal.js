import React, { useState, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal"; // Corrected path
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Renamed import

// --- Style Definitions ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.9rem", // Smaller font size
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
  fontSize: "0.9rem", // Smaller font size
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

// Actual Quantity Surveying Risk Assessment Modal Implementation
const QuantitySurveyingRiskAssessmentModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // State for form fields based on legacy handler
  const [category, setCategory] = useState("Quantity Surveying"); // Updated category
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [riskAssessmentScope, setRiskAssessmentScope] = useState(""); // Renamed for clarity
  const [identifier, setIdentifier] = useState("");
  const [supabaseClient, setSupabaseClient] = useState(null); // State for the client instance

  // Placeholder state for dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]);

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true; // Flag to prevent state update if component unmounts
    const initializeClient = async () => {
      try {
        console.log("[QuantitySurveyingRiskAssessmentModal] Attempting to get Supabase client..."); // Updated log
        const client = await supabaseClientModule.getSupabase();
        console.log("[QuantitySurveyingRiskAssessmentModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client); // Updated log
        if (client && typeof client.from === 'function' && isMounted) {
           console.log("[QuantitySurveyingRiskAssessmentModal] Setting Supabase client state."); // Updated log
           setSupabaseClient(client);
        } else if (isMounted) {
           console.error("[QuantitySurveyingRiskAssessmentModal] Failed to get valid Supabase client instance or component unmounted."); // Updated log
           // Optionally set an error state here to inform the user
        }
      } catch (error) {
         console.error("[QuantitySurveyingRiskAssessmentModal] Error initializing Supabase client:", error); // Updated log
         // Optionally set an error state here
      }
    };
    initializeClient();
    return () => { isMounted = false; }; // Cleanup function
  }, []); // Run only once on mount

  // Fetch dropdown options *after* Supabase client is initialized
  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') { // Add explicit check for .from
       console.log("[QuantitySurveyingRiskAssessmentModal] Supabase client not ready or invalid for fetching options."); // Updated log
       return; // Don't fetch if client is not initialized or invalid
    }
    console.log("[QuantitySurveyingRiskAssessmentModal] Supabase client is ready, fetching dropdown options..."); // Updated log

    // Helper function to fetch from a given table
    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      let isEffectMounted = true; // Cleanup flag for this async operation
      try {
        console.log(`Fetching options for ${tableName}...`);
        const { data, error } = await supabaseClient // Use the client instance from state
          .from(tableName)
          .select(`${idCol}, ${nameCol}`);

        if (error) {
          console.error(`Supabase error fetching ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched ${tableName} data:`, data);
        // Map data for select options only if component is still mounted
        if (isEffectMounted) {
            setter(data ? data.map(item => ({ id: item[idCol], name: item[nameCol] })) : []);
        }
      } catch (error) {
        console.error(`Error fetching ${tableName} options:`, error.message);
        if (isEffectMounted) {
            setter([]); // Set empty array on error
        }
      }
      // Return cleanup function for the async operation if needed, though less critical here
      // return () => { isEffectMounted = false; };
    };

     // Helper function to fetch distinct values for a column
     const fetchDistinctOptions = async (tableName, columnName, setter) => {
        let isEffectMounted = true; // Cleanup flag
        try {
          console.log(`Fetching distinct ${columnName} from ${tableName}...`);
          const { data, error } = await supabaseClient // Use the client instance from state
            .from(tableName)
            .select(columnName);

          if (error) {
            console.error(`Supabase error fetching distinct ${columnName} from ${tableName}:`, error);
            throw error;
          }
          console.log(`Fetched distinct ${columnName} data:`, data);
          // Get unique values and map them only if component is still mounted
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
       // Return cleanup function for the async operation if needed
       // return () => { isEffectMounted = false; };
      };

    // Fetch data for known dropdowns
    fetchTableOptions('companies', 'id', 'name', setCompanyOptions);
    fetchTableOptions('projects', 'id', 'name', setProjectOptions);
    fetchTableOptions('contractors', 'id', 'name', setContractorOptions);
    fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions);
    fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);

    // TODO: Fetch Identifiers (Need table/column info)
    console.log("TODO: Fetch Identifier options from Supabase");
    setIdentifierOptions([{ id: 'id1', name: 'Identifier Alpha (Placeholder)' }]);


  }, [supabaseClient]); // Re-run this effect when supabaseClient is set

  const handleSubmit = (event) => {
    event.preventDefault();
    // Log form data for now - replace with actual Flowise interaction later
    console.log("Quantity Surveying Risk Assessment Submitted:"); // Updated log
    console.log({
      category,
      company,
      project,
      contractType,
      contractor,
      contract,
      riskAssessmentScope,
      identifier,
      triggerPage,
    });
    // TODO: Implement actual Flowise API call or interaction
    alert("Submit logic placeholder - check console for data.");
    // closeModal(); // Optionally close modal on submit
  };

  return (
    <Modal>
      {" "}
      {/* Use the base Modal component */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Quantity Surveying Risk Assessment {/* Updated Title */}
      </h2>
      <form id="A-qsRiskAssessmentForm" onSubmit={handleSubmit} style={formStyle}> {/* Updated ID */}
        {/* Category */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-category" style={labelStyle}> {/* Updated ID */}
            Category
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-category" /* Updated ID */
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled
          >
            <option value="Quantity Surveying">Quantity Surveying</option> {/* Updated Value */}
          </select>
        </div>

        {/* Company Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-company" style={labelStyle}> {/* Updated ID */}
            Company
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-company" /* Updated ID */
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Company...
            </option>
            {companyOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Project Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-project" style={labelStyle}> {/* Updated ID */}
            Project
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-project" /* Updated ID */
            value={project}
            onChange={(e) => setProject(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Project...
            </option>
            {projectOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Contract Type Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-contractType" style={labelStyle}> {/* Updated ID */}
            Contract Type
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-contractType" /* Updated ID */
            value={contractType}
            onChange={(e) => setContractType(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Contract Type...
            </option>
            {contractTypeOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Contractor Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-contractor" style={labelStyle}> {/* Updated ID */}
            Contractor
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-contractor" /* Updated ID */
            value={contractor}
            onChange={(e) => setContractor(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Contractor...
            </option>
            {contractorOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Contract Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-contract" style={labelStyle}> {/* Updated ID */}
            Contract
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-contract" /* Updated ID */
            value={contract}
            onChange={(e) => setContract(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Contract...
            </option>
            {contractOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
        </div>

        {/* Risk Assessment Scope Textarea */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-riskAssessmentScope" style={labelStyle}> {/* Updated ID */}
            Risk Assessment Scope
          </label>
          <textarea
            style={textareaStyle}
            id="A-2025-03-03-riskAssessmentScope" /* Updated ID */
            rows="4"
            placeholder="Describe the scope of work for risk assessment..."
            value={riskAssessmentScope}
            onChange={(e) => setRiskAssessmentScope(e.target.value)}
            required
          ></textarea>
        </div>

        {/* Identifier Dropdown */}
        <div>
          {" "}
          {/* Replaced mb-3 div */}
          <label htmlFor="A-2025-03-03-identifier" style={labelStyle}> {/* Updated ID */}
            Identifier
          </label>
          <select
            style={selectStyle}
            id="A-2025-03-03-identifier" /* Updated ID */
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          >
            <option value="" disabled>
              Select Identifier...
            </option>
            {identifierOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.name}
              </option>
            ))}
          </select>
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
            Submit {/* Changed button text */}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default QuantitySurveyingRiskAssessmentModal; // Updated export
