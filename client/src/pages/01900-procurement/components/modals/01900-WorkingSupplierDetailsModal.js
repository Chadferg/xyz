import React, { useState, useEffect, useCallback } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions ---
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
  backgroundColor: "#FFA500", // Light orange
  color: "#000000", // Black text
  border: "1px solid #FF8C00",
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


const WorkingSupplierDetailsModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const [supabaseClient, setSupabaseClient] = useState(null);

   // State for entity type selection
   const [entityType, setEntityType] = useState("supplier"); // supplier or consultant
   
   // State for form fields
   const [selectedSupplierId, setSelectedSupplierId] = useState(''); // For both suppliers and consultants
   const [selectedContractType, setSelectedContractType] = useState("Contract type 1"); // Default from legacy HTML
   const [workingZoneValues, setWorkingZoneValues] = useState({}); // State for checked zones
   const [contractNo, setContractNo] = useState("");

   // State for dynamic options
   const [supplierOptions, setSupplierOptions] = useState([]); // For both suppliers and consultants
   const [contractTypeOptions, setContractTypeOptions] = useState([
     { id: "Contract type 1", name: "Contruction contract" },
    { id: "Contract type 2", name: "Lease agreements" },
    { id: "Contract type 3", name: "Work orders" },
  ]);
  const [workingZoneOptions, setWorkingZoneOptions] = useState([
    { id: "zone-western", value: "Western zone", label: "Western zone" },
    { id: "zone-eastern", value: "Eastern zone", label: "Eastern zone" },
    { id: "zone-special", value: "Special zone", label: "Special zone" },
   ]);

   // State for Add/Edit/Delete input fields
   const [newContractTypeOptionText, setNewContractTypeOptionText] = useState("");
   const [newWorkingZoneOptionText, setNewWorkingZoneOptionText] = useState("");


  console.log("WorkingSupplierDetailsModal Props:", modalProps);

  // --- Initialize Supabase Client ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[WorkingSupplierDetailsModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[WorkingSupplierDetailsModal] Supabase client obtained:", client ? "Yes" : "No", typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[WorkingSupplierDetailsModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[WorkingSupplierDetailsModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[WorkingSupplierDetailsModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // --- Fetch Entity Options from Supabase ---
  useEffect(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      console.log("[WorkingSupplierDetailsModal] Supabase client not ready or invalid for fetching options.");
      return;
    }
    console.log(`[WorkingSupplierDetailsModal] Supabase client is ready, fetching ${entityType} options...`);

    const fetchEntityOptions = async () => {
      let isEffectMounted = true; // Cleanup flag
      try {
        const tableName = entityType === 'supplier' ? 'suppliers' : 'consultants';
        console.log(`Fetching from ${tableName} table...`);
         
         const { data, error } = await supabaseClient
           .from(tableName)
           .select('id, name'); // Fetch ID and name column

         if (error) {
          console.error(`Supabase error fetching ${entityType}s:`, error);
           throw error;
          }
           
           if (isEffectMounted && Array.isArray(data)) {
               const mappedOptions = data.map(item => ({ id: item.id, name: item.name }));
               setSupplierOptions(mappedOptions);
         } else if (isEffectMounted) {
             console.log(`[WorkingSupplierDetailsModal] No ${entityType} data found or component unmounted.`);
             setSupplierOptions([]); // Ensure state is empty array if no data
         }
       } catch (error) {
         console.error(`Error fetching ${entityType} options:`, error.message);
         if (isEffectMounted) {
           setSupplierOptions([]);
         }
       }
       return () => { isEffectMounted = false; }; // Ensure cleanup function is active
     };

    fetchEntityOptions();

  }, [supabaseClient, entityType]);


   // --- Handlers for Form Elements ---
   const handleSupplierChange = (newValue) => setSelectedSupplierId(newValue);

   // --- Contract Type Handlers (with Supabase integration) ---
   const CONTRACT_TYPE_IDENTIFIER = 'contract_type';

   const handleContractTypeChange = (newValue) => setSelectedContractType(newValue);

   // Function to refetch options after modification (optional but good practice)
   const fetchContractTypeOptions = useCallback(async () => {
       if (!supabaseClient) return;
       try {
           console.log(`[WorkingSupplierDetailsModal] Refetching ${CONTRACT_TYPE_IDENTIFIER} options...`);
           const { data, error } = await supabaseClient
               .from('dropdown_options')
               .select('id, value') // Assuming 'value' holds the text, 'id' is the primary key
               .eq('type', CONTRACT_TYPE_IDENTIFIER); // Filter by type

           if (error) throw error;

           // Map to { id: id, name: value } format for consistency with local state
           const mappedOptions = data.map(item => ({ id: item.value, name: item.value })); // Use value for both id/name if no separate name column
           setContractTypeOptions(mappedOptions);
           console.log("[WorkingSupplierDetailsModal] Refetched contract type options:", mappedOptions);

       } catch (error) {
           console.error(`Error refetching ${CONTRACT_TYPE_IDENTIFIER} options:`, error.message);
           // Optionally set options to empty or show error
       }
   }, [supabaseClient]);

   const handleAddContractTypeOption = async () => {
       if (!supabaseClient) { alert("Database connection not available."); return; }
       const newValue = newContractTypeOptionText.trim();
       if (!newValue) { alert("Please enter text for the new contract type option."); return; }

       // Check if option already exists in DB for this type
       try {
           const { data: existing, error: checkError } = await supabaseClient
               .from('dropdown_options')
               .select('id')
               .eq('type', CONTRACT_TYPE_IDENTIFIER)
               .eq('value', newValue)
               .maybeSingle(); // Check if one exists

           if (checkError) throw checkError;
            if (existing) { alert("Contract type option already exists."); return; }

            // Get modal_id from props - adjust the key if necessary
            const currentModalId = modalProps?.modalId;
            if (!currentModalId) {
                alert("Error: Could not identify the current modal. Cannot add option.");
                console.error("modalProps or modalProps.modalId is missing", modalProps);
                return;
            }

            // Insert new option, including modal_id
            const { error: insertError } = await supabaseClient
                .from('dropdown_options')
                .insert({
                    type: CONTRACT_TYPE_IDENTIFIER,
                    value: newValue,
                    modal_id: currentModalId // Add modal_id here
                });

            if (insertError) throw insertError;

           alert("Contract type added successfully.");
           setNewContractTypeOptionText(""); // Clear input
           // Optimistic update or refetch
           setContractTypeOptions(prev => [...prev, { id: newValue, name: newValue }]); // Use value for id/name
       } catch (error) {
           console.error("Error adding contract type option:", error.message);
           alert(`Error adding option: ${error.message}`);
       }
   };

   const handleEditContractTypeOption = async () => {
       if (!supabaseClient) { alert("Database connection not available."); return; }
       const newValue = newContractTypeOptionText.trim();
       const oldValue = selectedContractType; // The currently selected value to edit

       if (!oldValue) { alert("Please select a contract type to edit."); return; }
       if (!newValue) { alert("Please enter the new text for the selected contract type."); return; }
       if (newValue === oldValue) { alert("New text is the same as the old one."); return; }

       try {
            // Check if the NEW value already exists for another option of the same type
            const { data: conflicting, error: checkError } = await supabaseClient
                .from('dropdown_options')
                .select('id')
                .eq('type', CONTRACT_TYPE_IDENTIFIER)
                .eq('value', newValue)
                .neq('value', oldValue) // Exclude the one we are editing
                .maybeSingle();

            if (checkError) throw checkError;
            if (conflicting) { alert("Another contract type option with the new text already exists."); return; }

           // Update the option in the database
           const { error: updateError } = await supabaseClient
               .from('dropdown_options')
               .update({ value: newValue })
               .eq('type', CONTRACT_TYPE_IDENTIFIER)
               .eq('value', oldValue); // Match the record to update

           if (updateError) throw updateError;

           alert("Contract type updated successfully.");
           setNewContractTypeOptionText(""); // Clear input
           // Optimistic update or refetch
           setContractTypeOptions(prev => prev.map(opt =>
               opt.id === oldValue ? { id: newValue, name: newValue } : opt // Update id/name to newValue
           ));
           setSelectedContractType(newValue); // Update selection to the new value

       } catch (error) {
           console.error("Error editing contract type option:", error.message);
           alert(`Error editing option: ${error.message}`);
       }
   };

   const handleDeleteContractTypeOption = async () => {
       if (!supabaseClient) { alert("Database connection not available."); return; }
       const valueToDelete = selectedContractType;

       if (!valueToDelete) { alert("Please select a contract type to delete."); return; }

       // Optional: Add confirmation dialog
       if (!window.confirm(`Are you sure you want to delete the contract type "${valueToDelete}"? This might affect existing contracts using this type.`)) {
           return;
       }

       try {
           // Delete the option from the database
           const { error: deleteError } = await supabaseClient
               .from('dropdown_options')
               .delete()
               .eq('type', CONTRACT_TYPE_IDENTIFIER)
               .eq('value', valueToDelete); // Match the record to delete

           if (deleteError) throw deleteError;

           alert("Contract type deleted successfully.");
           setNewContractTypeOptionText(""); // Clear input
           // Optimistic update or refetch
           const remainingOptions = contractTypeOptions.filter(opt => opt.id !== valueToDelete);
           setContractTypeOptions(remainingOptions);
           setSelectedContractType(remainingOptions.length > 0 ? remainingOptions[0].id : ""); // Select first remaining or empty

       } catch (error) {
           console.error("Error deleting contract type option:", error.message);
           alert(`Error deleting option: ${error.message}`);
       }
   };


  // --- Working Zone Handlers (with Supabase integration) ---
  const WORKING_ZONE_IDENTIFIER = 'working_zone';

   const fetchWorkingZoneOptions = useCallback(async () => {
       if (!supabaseClient) return;
       try {
           console.log(`[WorkingSupplierDetailsModal] Refetching ${WORKING_ZONE_IDENTIFIER} options...`);
           const { data, error } = await supabaseClient
               .from('dropdown_options')
               .select('id, value') // Assuming 'value' holds the text, 'id' is the primary key
               .eq('type', WORKING_ZONE_IDENTIFIER); // Filter by type

           if (error) throw error;

           // Map to { id: value, value: value, label: value } format for consistency with local state
           const mappedOptions = data.map(item => ({ id: item.value, value: item.value, label: item.value }));
           setWorkingZoneOptions(mappedOptions);
           console.log("[WorkingSupplierDetailsModal] Refetched working zone options:", mappedOptions);

       } catch (error) {
           console.error(`Error refetching ${WORKING_ZONE_IDENTIFIER} options:`, error.message);
       }
   }, [supabaseClient]);


  const handleWorkingZoneChange = (event) => {
    const { value, checked } = event.target;
    setWorkingZoneValues(prev => ({ ...prev, [value]: checked }));
  };

  const handleAddWorkingZoneOption = async () => {
      if (!supabaseClient) { alert("Database connection not available."); return; }
      const newValue = newWorkingZoneOptionText.trim();
      if (!newValue) { alert("Please enter text for the new working zone option."); return; }

      // Check if option already exists in DB for this type
      try {
          const { data: existing, error: checkError } = await supabaseClient
              .from('dropdown_options')
              .select('id')
              .eq('type', WORKING_ZONE_IDENTIFIER)
              .eq('value', newValue)
              .maybeSingle();

          if (checkError) throw checkError;
           if (existing) { alert("Working zone option already exists."); return; }

           // Get modal_id from props
           const currentModalId = modalProps?.modalId;
           if (!currentModalId) {
               alert("Error: Could not identify the current modal. Cannot add option.");
               console.error("modalProps or modalProps.modalId is missing", modalProps);
               return;
           }

           // Insert new option, including modal_id
           const { error: insertError } = await supabaseClient
               .from('dropdown_options')
               .insert({
                   type: WORKING_ZONE_IDENTIFIER,
                   value: newValue,
                   modal_id: currentModalId
               });

           if (insertError) throw insertError;

          alert("Working zone added successfully.");
          setNewWorkingZoneOptionText(""); // Clear input
          // Optimistic update or refetch
          setWorkingZoneOptions(prev => [...prev, { id: newValue, value: newValue, label: newValue }]);
      } catch (error) {
          console.error("Error adding working zone option:", error.message);
          alert(`Error adding option: ${error.message}`);
      }
  };

  const handleDeleteWorkingZoneOption = async () => {
      if (!supabaseClient) { alert("Database connection not available."); return; }
      // Find *checked* options to delete
      const valuesToDelete = Object.keys(workingZoneValues).filter(key => workingZoneValues[key]);

      if (valuesToDelete.length === 0) {
          alert("Please select (check) at least one working zone to delete.");
          return;
      }

      // Optional: Add confirmation dialog
      if (!window.confirm(`Are you sure you want to delete the selected working zone(s): ${valuesToDelete.join(', ')}? This might affect existing contracts using these zones.`)) {
          return;
      }

      try {
          // Delete the selected options from the database
          const { error: deleteError } = await supabaseClient
              .from('dropdown_options')
              .delete()
              .eq('type', WORKING_ZONE_IDENTIFIER)
              .in('value', valuesToDelete); // Match the records to delete

          if (deleteError) throw deleteError;

          alert("Selected working zone(s) deleted successfully.");
          setNewWorkingZoneOptionText(""); // Clear input

          // Optimistic update or refetch
          const remainingOptions = workingZoneOptions.filter(opt => !valuesToDelete.includes(opt.value));
          setWorkingZoneOptions(remainingOptions);
          // Clear the deleted values from the checked state
          const remainingValues = { ...workingZoneValues };
          valuesToDelete.forEach(val => delete remainingValues[val]);
          setWorkingZoneValues(remainingValues);

      } catch (error) {
          console.error("Error deleting working zone option(s):", error.message);
          alert(`Error deleting option(s): ${error.message}`);
      }
  };

   // --- End Handlers ---

   const handleSubmit = useCallback(async () => {
     console.log("Submitting Contract Details Modal...");

     if (!supabaseClient) {
       console.error("Supabase client not available for submission.");
       alert("Error: Database connection not available. Please try again.");
       return;
     }

     if (!selectedSupplierId) {
        alert(`Please select a ${entityType}.`);
        return;
     }

     const selectedZones = Object.keys(workingZoneValues).filter(key => workingZoneValues[key]);

     const submissionData = {
       [entityType === 'supplier' ? 'supplier_id' : 'consultant_id']: selectedSupplierId,
       contract_type: selectedContractType,
       working_zones: selectedZones, // Array of selected zone values
       contract_number: contractNo || null, // Use null if empty string
       entity_type: entityType, // Track which type of entity this contract is for
       // Add timestamps
       created_at: new Date().toISOString(),
       updated_at: new Date().toISOString(),
     };

     console.log(`Attempting to insert ${entityType} contract into 'contracts':`, submissionData);

     try {
       // Insert into contracts table (assuming it supports both entity types)
       const { data, error } = await supabaseClient
         .from('contracts')
         .insert([submissionData])
         .select();

       if (error) {
         console.error("Supabase insert error:", error);
         throw error;
       }

       console.log(`Successfully inserted ${entityType} contract data:`, data);
       alert(`${entityType.charAt(0).toUpperCase() + entityType.slice(1)} contract details submitted successfully!`);
       closeModal();

     } catch (error) {
       console.error(`Error submitting ${entityType} contract details:`, error.message);
       alert(`Error submitting details: ${error.message}`);
     }

   }, [
      closeModal,
      supabaseClient,
      selectedSupplierId,
      selectedContractType,
      workingZoneValues,
      contractNo,
   ]);

    return (
      <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        {entityType === "supplier" ? "Supplier Contract Details" : "Consultant Contract Details"}
      </h2>
      <form id="workingSupplierDetailsForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>
        
        {/* Entity Type Selection */}
        <div style={checkboxRadioContainerStyle}>
          <label style={labelStyle}>Entity Type</label>
          <label style={checkRadioLabelStyle}>
            <input
              type="radio"
              name="entityType"
              value="supplier"
              checked={entityType === "supplier"}
              onChange={(e) => setEntityType(e.target.value)}
              style={checkRadioInputStyle}
            />
            Supplier
          </label>
          <label style={checkRadioLabelStyle}>
            <input
              type="radio"
              name="entityType"
              value="consultant"
              checked={entityType === "consultant"}
              onChange={(e) => setEntityType(e.target.value)}
              style={checkRadioInputStyle}
            />
            Consultant
          </label>
        </div>

        {/* Entity Dropdown (Fetched from Supabase) */}
        <div>
          <label htmlFor="wsd-supplier" style={labelStyle}>
            {entityType === "supplier" ? "Supplier" : "Consultant"}
          </label>
          <select
            id="wsd-supplier"
            style={selectStyle}
            value={selectedSupplierId}
            onChange={(e) => handleSupplierChange(e.target.value)}
            required
          >
            <option value="" disabled>Select {entityType === "supplier" ? "Supplier" : "Consultant"}...</option>
            {supplierOptions.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
         </div>

         {/* Contract Type Dropdown (Locally Managed with DB interaction) */}
        <div>
          <label htmlFor="wsd-contractType" style={labelStyle}>Contract type</label>
          <select
            id="wsd-contractType"
            style={selectStyle}
            value={selectedContractType}
            onChange={(e) => handleContractTypeChange(e.target.value)}
          >
            {contractTypeOptions.map(opt => (
              <option key={opt.id} value={opt.id}>{opt.name}</option>
            ))}
          </select>
          {/* Add/Edit/Delete Controls */}
          <div style={dropdownEditContainerStyle}>
            <input
              type="text"
              placeholder="Enter text to add/edit"
              style={smallInputStyle}
              value={newContractTypeOptionText}
              onChange={(e) => setNewContractTypeOptionText(e.target.value)}
            />
            <button type="button" style={smallButtonStyle} onClick={handleAddContractTypeOption}>Add</button>
            <button type="button" style={smallButtonStyle} onClick={handleEditContractTypeOption}>Edit Selected</button>
            <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteContractTypeOption}>Delete Selected</button>
          </div>
        </div>


        {/* Working Zones Checkbox Group (Locally Managed with DB interaction) */}
        <div style={checkboxRadioContainerStyle}>
          <label style={labelStyle}>Working zones or areas</label>
          <div id="wsd-workingZone">
            {workingZoneOptions.map(opt => (
              <span key={opt.id} style={{ display: 'inline-block', marginRight: '15px' }}>
                <input
                  style={checkRadioInputStyle}
                  type="checkbox"
                  name="workingZone"
                  id={opt.id}
                  value={opt.value}
                  checked={!!workingZoneValues[opt.value]}
                  onChange={handleWorkingZoneChange}
                />
                <label style={checkRadioLabelStyle} htmlFor={opt.id}>{opt.label}</label>
              </span>
            ))}
          </div>
          {/* Add/Delete Controls */}
          <div style={dropdownEditContainerStyle}>
            <input
              type="text"
              placeholder="New zone name"
              style={smallInputStyle}
              value={newWorkingZoneOptionText}
              onChange={(e) => setNewWorkingZoneOptionText(e.target.value)}
            />
            <button type="button" style={smallButtonStyle} onClick={handleAddWorkingZoneOption}>Add</button>
            <button type="button" style={smallDangerButtonStyle} onClick={handleDeleteWorkingZoneOption}>Delete Selected</button>
          </div>
        </div>


        {/* Contract Number Input */}
        <div>
          <label htmlFor="wsd-contractNo" style={labelStyle}>
            Contract number
          </label>
          <input
            type="text"
            style={inputBaseStyle}
            id="wsd-contractNo"
            placeholder="Enter Contract number"
            value={contractNo}
            onChange={(e) => setContractNo(e.target.value)}
          />
        </div>

        {/* Footer Buttons - Styled */}
        <div style={footerStyle}>
          <button type="button" style={secondaryButtonStyle} onClick={closeModal}>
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

export default WorkingSupplierDetailsModal;
