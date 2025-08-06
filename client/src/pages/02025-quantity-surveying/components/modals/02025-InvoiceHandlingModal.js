import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions (Copied and Adjusted) ---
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

const selectStyle = { ...inputBaseStyle }; // Added select style
const fileInputStyle = { ...inputBaseStyle }; // Can be further customized
const readOnlyInputStyle = { ...inputBaseStyle, backgroundColor: "#e9ecef", cursor: "not-allowed" }; // Added read-only style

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

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};
// --- End Style Definitions ---


const InvoiceHandlingModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const [supabaseClient, setSupabaseClient] = useState(null);

  // State for invoice handling fields
  const [invoiceFile, setInvoiceFile] = useState(null);
  // Add other relevant state if needed, e.g., invoice details extracted

  // State for Supabase-driven fields (Copied from UpsertDocxModal and adjusted)
  const [company, setCompany] = useState("");
  const [project, setProject] = useState("");
  const [contractType, setContractType] = useState("");
  const [contractor, setContractor] = useState("");
  const [contract, setContract] = useState("");
  const [identifier, setIdentifier] = useState(""); // Assuming Identifier is needed

  // Placeholder state for Supabase dropdown options (Copied from UpsertDocxModal and adjusted)
  const [companyOptions, setCompanyOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [contractTypeOptions, setContractTypeOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);
  const [contractOptions, setContractOptions] = useState([]);
  const [identifierOptions, setIdentifierOptions] = useState([]); // Assuming Identifier is needed

  console.log("InvoiceHandlingModal Props:", modalProps);

  // --- Handler for Invoice File Input ---
  const handleInvoiceFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setInvoiceFile(event.target.files[0]);
      console.log("Invoice file selected:", event.target.files[0].name);
    }
  };

  // --- Supabase Data Fetching (Copied from UpsertDocxModal and adjusted) ---
   // Use the supabaseClient prop directly
   useEffect(() => {
     if (!supabaseClient || typeof supabaseClient.from !== 'function') {
        console.log("[InvoiceHandlingModal] Supabase client prop not provided or invalid for fetching options.");
        return;
     }
     console.log("[InvoiceHandlingModal] Supabase client prop is ready, fetching dropdown options...");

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

     // Fetch data for standard dropdowns (Adjust table/column names as needed for Invoice Handling)
     fetchTableOptions('companies', 'id', 'name', setCompanyOptions); // Assuming 'companies' table exists
     fetchTableOptions('projects', 'id', 'name', setProjectOptions); // Assuming 'projects' table exists
     fetchTableOptions('contractors', 'id', 'name', setContractorOptions); // Assuming 'contractors' table exists
     fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions); // Assuming 'contracts' table exists
     fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions); // Assuming 'contracts' table with 'contract_type' column

     // TODO: Fetch Identifiers if needed (Need table/column info for Invoice Handling)
     console.log("TODO: Fetch Identifier options from Supabase if required for this modal");
     setIdentifierOptions([{ id: 'id1', name: 'Identifier Alpha (Placeholder)' }]); // Placeholder

   }, [supabaseClient]);
   // --- End Supabase ---


  const handleSubmit = useCallback(() => {
    // TODO: Implement actual invoice processing logic
    console.log("Submitting Invoice Handling Modal...");
    console.log("Invoice File:", invoiceFile ? invoiceFile.name : 'None');
    // Log other field values
    console.log("Company:", company);
    console.log("Project:", project);
    console.log("Contract Type:", contractType);
    console.log("Contractor:", contractor);
    console.log("Contract:", contract);
    console.log("Identifier:", identifier);

    // Example: Call an API or function to upload and process the invoice
    // await processInvoice(invoiceFile, { company, project, ... });
    alert("Placeholder: Invoice handling logic not implemented.");
    closeModal();
  }, [
      closeModal,
      invoiceFile,
      company, project, contractType, contractor, contract, identifier // Add new dependencies
  ]);


  return (
    <Modal>
      {/* Updated Title */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Invoice Handling (Quantity Surveying) {/* Updated Title */}
      </h2>
      <form id="invoiceHandlingForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

           {/* --- Invoice Handling Fields --- */}

           {/* Discipline Field (Read-only) */}
           <div>
               <label htmlFor="ih-discipline" style={labelStyle}>Discipline</label>
               <input
                   type="text"
                   id="ih-discipline"
                   style={readOnlyInputStyle} // Use read-only style
                   value="Quantity Surveying" // Set the value
                   readOnly // Make it read-only
               />
           </div>

           {/* Company Field (Dropdown) */}
           <div>
               <label htmlFor="ih-company" style={labelStyle}>Company</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-company"
                   value={company} // Bind state
                   onChange={(e) => setCompany(e.target.value)} // Update state
                   required
               >
                   <option value="" disabled>Select Company...</option>
                   {companyOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Project Field (Dropdown) */}
           <div>
               <label htmlFor="ih-project" style={labelStyle}>Project</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-project"
                   value={project} // Bind state
                   onChange={(e) => setProject(e.target.value)} // Update state
                   required
               >
                   <option value="" disabled>Select Project...</option>
                   {projectOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Contract Type Field (Dropdown) */}
           <div>
               <label htmlFor="ih-contractType" style={labelStyle}>Contract Type</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-contractType"
                   value={contractType} // Bind state
                   onChange={(e) => setContractType(e.target.value)} // Update state
                   required
               >
                   <option value="" disabled>Select Contract Type...</option>
                   {contractTypeOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Contractor Field (Dropdown) */}
           <div>
               <label htmlFor="ih-contractor" style={labelStyle}>Contractor</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-contractor"
                   value={contractor} // Bind state
                   onChange={(e) => setContractor(e.target.value)} // Update state
                   required
               >
                   <option value="" disabled>Select Contractor...</option>
                   {contractorOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Contract Field (Dropdown) */}
           <div>
               <label htmlFor="ih-contract" style={labelStyle}>Contract</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-contract"
                   value={contract} // Bind state
                   onChange={(e) => setContract(e.target.value)} // Update state
                   required
               >
                   <option value="" disabled>Select Contract...</option>
                   {contractOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Identifier Field (Dropdown - Assuming needed) */}
           <div>
               <label htmlFor="ih-identifier" style={labelStyle}>Identifier</label>
               <select
                   style={selectStyle} // Use select style
                   id="ih-identifier"
                   value={identifier} // Bind state
                   onChange={(e) => setIdentifier(e.target.value)} // Update state
               >
                   <option value="" disabled>Select Identifier...</option>
                   {identifierOptions.map((opt) => (
                       <option key={opt.id} value={opt.id}>{opt.name}</option>
                   ))}
               </select>
           </div>

           {/* Add other fields as needed, e.g., Invoice Number, Date, Amount */}
           {/* --- End Invoice Handling Fields --- */}


           {/* Invoice File Field */}
           <div>
               <label htmlFor="ih-invoiceFile" style={labelStyle}>Invoice File</label>
               <input
                   type="file"
                   id="ih-invoiceFile"
                   style={fileInputStyle}
                   onChange={handleInvoiceFileChange}
                   // Add accept attribute if needed, e.g., accept=".pdf,.xml,.csv"
                   required
               />
               {invoiceFile && <p style={{fontSize: '0.7rem', marginTop: '5px'}}>Selected: {invoiceFile.name}</p>}
           </div>

        {/* Footer Buttons - Styled */}
        <div style={footerStyle}>
          <button type="button" style={secondaryButtonStyle} onClick={closeModal}>Close</button>
          <button type="submit" style={primaryButtonStyle}>Process Invoice</button>
        </div>
      </form>
    </Modal>
  );
};

export default InvoiceHandlingModal;
