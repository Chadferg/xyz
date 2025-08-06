"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["WorkingContractorDetailsModal"],{

/***/ "./client/src/components/modal/components/0170-Modal.js":
/*!**************************************************************!*\
  !*** ./client/src/components/modal/components/0170-Modal.js ***!
  \**************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var _components_modal_components_0170_ModalPortal__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/components/0170-ModalPortal */ "./client/src/components/modal/components/0170-ModalPortal.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

 // Updated path
 // Updated path
// Removed CSS module import: import styles from '@components/modal/styles/modal.module.css';

// Define styles as JS objects

const modalOverlayStyle = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};
const modalContentStyle = {
  backgroundColor: 'white',
  padding: '20px',
  borderRadius: '5px',
  minWidth: '500px',
  // Increased minWidth
  maxWidth: '90%',
  // Increased maxWidth
  maxHeight: '80%',
  overflowY: 'auto',
  position: 'relative'
};
const closeButtonStyle = {
  position: 'absolute',
  top: '10px',
  right: '10px',
  background: 'none',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
  color: '#333'
  // Note: :hover effect cannot be applied via inline styles easily
};

// Base Modal component providing the wrapper structure
// It expects the specific modal content as `children`
const Modal = _ref => {
  let {
    children,
    showCloseButton = true
  } = _ref;
  // Remove 'export' keyword
  // Get the closeModal function from the hook
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_1__.useModal)();

  // Note: We don't need `isOpen` from useModal here because
  // the ModalProvider's rendering logic already ensures this component
  // is only rendered when a modal should be open.

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_components_modal_components_0170_ModalPortal__WEBPACK_IMPORTED_MODULE_2__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      style: modalOverlayStyle,
      onClick: closeModal,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: modalContentStyle,
        onClick: e => e.stopPropagation(),
        children: [children, showCloseButton && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
          style: closeButtonStyle,
          onClick: closeModal,
          "aria-label": "Close modal" // Accessibility
          // Add hover effect via JS if needed, or rely on global styles
          ,
          children: "\xD7 "
        })]
      })
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (Modal); // Add default export

/***/ }),

/***/ "./client/src/components/modal/components/0170-ModalPortal.js":
/*!********************************************************************!*\
  !*** ./client/src/components/modal/components/0170-ModalPortal.js ***!
  \********************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ModalPortal: () => (/* binding */ ModalPortal),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_dom__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom */ "./client/node_modules/react-dom/index.js");



// Portal component to render modals outside the main app hierarchy
const ModalPortal = _ref => {
  let {
    children
  } = _ref;
  // Use a ref to hold the portal DOM element
  const elRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  if (!elRef.current) {
    // Create a div element if it doesn't exist
    elRef.current = document.createElement('div');
    // Add a class or ID for potential styling or identification
    elRef.current.setAttribute('id', 'modal-portal-container');
  }
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    // Get the portal element from the ref
    const modalRoot = elRef.current;
    // Append the portal element to the body when the component mounts
    document.body.appendChild(modalRoot);

    // Cleanup function: remove the portal element from the body when the component unmounts
    return () => {
      document.body.removeChild(modalRoot);
    };
  }, []); // Empty dependency array ensures this effect runs only once on mount/unmount

  // Use ReactDOM.createPortal to render children into the portal element
  return /*#__PURE__*/react_dom__WEBPACK_IMPORTED_MODULE_1__.createPortal(children, elRef.current);
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ModalPortal);

/***/ }),

/***/ "./client/src/pages/0435-contracts-post-award/components/modals/0435-WorkingContractorDetailsModal.js":
/*!************************************************************************************************************!*\
  !*** ./client/src/pages/0435-contracts-post-award/components/modals/0435-WorkingContractorDetailsModal.js ***!
  \************************************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/components/0170-Modal */ "./client/src/components/modal/components/0170-Modal.js");
/* harmony import */ var _components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @common/js/auth/0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");



 // Added import

// --- Style Definitions (Copied from 0435-ContractorSetupModal) ---

const formStyle = {
  // Basic form styling if needed
};
const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000",
  // Black text
  fontSize: "0.8rem" // Further reduced font size
};
const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px",
  // Replaces mb-3
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  // Important for width calculation
  backgroundColor: "#ffffff",
  // White background
  color: "#000000",
  // Black text
  fontSize: "0.8rem" // Further reduced font size
};
const selectStyle = {
  ...inputBaseStyle
};
const textareaStyle = {
  ...inputBaseStyle,
  resize: "vertical"
};
const fileInputStyle = {
  ...inputBaseStyle
}; // Can be further customized
const checkboxContainerStyle = {
  marginBottom: "15px"
}; // Style for checkbox group container
const formCheckStyle = {
  marginBottom: "5px"
}; // Style for individual checkbox item
const formCheckInputStyle = {
  marginRight: "5px"
}; // Style for checkbox input
const formCheckLabelStyle = {
  fontSize: "0.8rem",
  color: "#000000"
}; // Style for checkbox label

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  marginRight: "5px" // Add some spacing between buttons
};
const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9",
  // Light Orange (PeachPuff)
  color: "#000000" // Black text
};
const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc",
  // Light gray
  color: "#000000" // Black text
};

// Specific styles for Add/Edit/Delete buttons (smaller)
const smallButtonStyle = {
  ...buttonBaseStyle,
  padding: "4px 8px",
  // Smaller padding
  fontSize: "0.75rem",
  // Smaller font
  marginRight: "3px"
};
const smallSuccessButtonStyle = {
  ...smallButtonStyle,
  backgroundColor: "#90EE90"
}; // LightGreen
const smallPrimaryButtonStyle = {
  ...smallButtonStyle,
  backgroundColor: "#ADD8E6"
}; // LightBlue
const smallDangerButtonStyle = {
  ...smallButtonStyle,
  backgroundColor: "#F08080"
}; // LightCoral

const footerStyle = {
  marginTop: "20px",
  textAlign: "right"
};
// --- End Style Definitions ---

const WorkingContractorDetailsModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for the client instance

  // State for form fields
  const [selectedContractorId, setSelectedContractorId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // NEW: For Supabase dropdown
  // const [selectedCategory, setSelectedCategory] = useState("Public information"); // REMOVED Category state
  const [selectedContractType, setSelectedContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Contract type 1"); // Default from legacy HTML
  const [workingZoneValues, setWorkingZoneValues] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({}); // State for checked zones
  const [contractNo, setContractNo] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");

  // State for dynamic options
  const [contractorOptions, setContractorOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]); // NEW: Fetched from Supabase
  // const [categoryOptions, setCategoryOptions] = useState([ // REMOVED Category options state
  //   { id: "Public information", name: "Contracts information" },
  // ]);
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    id: "Contract type 1",
    name: "Contruction contract"
  },
  // Changed value/text to id/name
  {
    id: "Contract type 2",
    name: "Lease agreements"
  },
  // Changed value/text to id/name
  {
    id: "Contract type 3",
    name: "Work orders"
  } // Changed value/text to id/name
  ]);
  const [workingZoneOptions, setWorkingZoneOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([
  // Using 'id' for key, 'value' for checkbox value, 'label' for display text
  {
    id: "zone-western",
    value: "Western zone",
    label: "Western zone"
  }, {
    id: "zone-eastern",
    value: "Eastern zone",
    label: "Eastern zone"
  }, {
    id: "zone-special",
    value: "Special zone",
    label: "Special zone"
  }]);

  // State for Add/Edit/Delete input fields
  // const [newCategoryOptionText, setNewCategoryOptionText] = useState(""); // REMOVED Category input state
  const [newContractTypeOptionText, setNewContractTypeOptionText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [newWorkingZoneOptionText, setNewWorkingZoneOptionText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  console.log("WorkingContractorDetailsModal Props:", modalProps);

  // --- Initialize Supabase Client ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[WorkingContractorDetailsModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
        console.log("[WorkingContractorDetailsModal] Supabase client obtained:", client ? "Yes" : "No", typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[WorkingContractorDetailsModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[WorkingContractorDetailsModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[WorkingContractorDetailsModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // --- Fetch Contractor Options from Supabase ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      console.log("[WorkingContractorDetailsModal] Supabase client not ready or invalid for fetching options.");
      return;
    }
    console.log("[WorkingContractorDetailsModal] Supabase client is ready, fetching contractor options...");
    const fetchContractors = async () => {
      let isEffectMounted = true; // Cleanup flag
      try {
        console.log("Fetching contractors from contractors table...");
        // Fetch id and name (corrected column name)
        const {
          data,
          error
        } = await supabaseClient.from('contractors').select('id, name'); // Fetch ID and correct name column

        if (error) {
          console.error("Supabase error fetching contractors:", error);
          throw error;
        }
        // console.log("[WorkingContractorDetailsModal] Fetched contractors raw data:", data); // Removed log
        if (isEffectMounted && Array.isArray(data)) {
          // Check if data is an array
          // Removed internal checks/logs for brevity now that it's working
          // Map to { id: id, name: name } format
          const mappedOptions = data.map(item => ({
            id: item.id,
            name: item.name
          }));
          // console.log("[WorkingContractorDetailsModal] Mapped contractor options:", mappedOptions); // Removed log
          setContractorOptions(mappedOptions);
        } else if (isEffectMounted) {
          console.log("[WorkingContractorDetailsModal] No contractor data found or component unmounted.");
          setContractorOptions([]); // Ensure state is empty array if no data
        } else if (isEffectMounted) {
          console.log("[WorkingContractorDetailsModal] No contractor data found or component unmounted or data is not an array.");
          setContractorOptions([]); // Ensure state is empty array if no data or invalid data
        }
      } catch (error) {
        console.error("Error fetching contractor options:", error.message);
        if (isEffectMounted) {
          setContractorOptions([]);
        }
      }
      return () => {
        isEffectMounted = false;
      }; // Ensure cleanup function is active
    };
    fetchContractors();
  }, [supabaseClient]);

  // --- Handlers for Form Elements ---
  const handleContractorChange = newValue => setSelectedContractorId(newValue);

  // --- Category Handlers --- REMOVED ---
  // const handleCategoryChange = (newValue) => setSelectedCategory(newValue);
  // const handleAddCategoryOption = () => { ... };
  // const handleEditCategoryOption = () => { ... };
  // const handleDeleteCategoryOption = () => { ... };

  // --- Contract Type Handlers (with Supabase integration) ---
  const CONTRACT_TYPE_IDENTIFIER = 'contract_type'; // ASSUMPTION: Adjust if needed

  const handleContractTypeChange = newValue => setSelectedContractType(newValue);

  // Function to refetch options after modification (optional but good practice)
  const fetchContractTypeOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    if (!supabaseClient) return;
    try {
      console.log(`[WorkingContractorDetailsModal] Refetching ${CONTRACT_TYPE_IDENTIFIER} options...`);
      const {
        data,
        error
      } = await supabaseClient.from('dropdown_options').select('id, value') // Assuming 'value' holds the text, 'id' is the primary key
      .eq('type', CONTRACT_TYPE_IDENTIFIER); // Filter by type

      if (error) throw error;

      // Map to { id: id, name: value } format for consistency with local state
      const mappedOptions = data.map(item => ({
        id: item.value,
        name: item.value
      })); // Use value for both id/name if no separate name column
      setContractTypeOptions(mappedOptions);
      console.log("[WorkingContractorDetailsModal] Refetched contract type options:", mappedOptions);
    } catch (error) {
      console.error(`Error refetching ${CONTRACT_TYPE_IDENTIFIER} options:`, error.message);
      // Optionally set options to empty or show error
    }
  }, [supabaseClient]);

  // Initial fetch for Contract Types (if not already fetched elsewhere)
  // useEffect(() => {
  //     fetchContractTypeOptions();
  // }, [fetchContractTypeOptions]); // Depends on how options are initially loaded

  const handleAddContractTypeOption = async () => {
    if (!supabaseClient) {
      alert("Database connection not available.");
      return;
    }
    const newValue = newContractTypeOptionText.trim();
    if (!newValue) {
      alert("Please enter text for the new contract type option.");
      return;
    }

    // Check if option already exists in DB for this type
    try {
      const {
        data: existing,
        error: checkError
      } = await supabaseClient.from('dropdown_options').select('id').eq('type', CONTRACT_TYPE_IDENTIFIER).eq('value', newValue).maybeSingle(); // Check if one exists

      if (checkError) throw checkError;
      if (existing) {
        alert("Contract type option already exists.");
        return;
      }

      // Get modal_id from props - adjust the key if necessary
      const currentModalId = modalProps?.modalId;
      if (!currentModalId) {
        alert("Error: Could not identify the current modal. Cannot add option.");
        console.error("modalProps or modalProps.modalId is missing", modalProps);
        return;
      }

      // Insert new option, including modal_id
      const {
        error: insertError
      } = await supabaseClient.from('dropdown_options').insert({
        type: CONTRACT_TYPE_IDENTIFIER,
        value: newValue,
        modal_id: currentModalId // Add modal_id here
        /*, add other required fields like company_id if necessary */
      });
      if (insertError) throw insertError;
      alert("Contract type added successfully.");
      setNewContractTypeOptionText(""); // Clear input
      // Optimistic update or refetch
      setContractTypeOptions(prev => [...prev, {
        id: newValue,
        name: newValue
      }]); // Use value for id/name
      // await fetchContractTypeOptions(); // Alternatively refetch
    } catch (error) {
      console.error("Error adding contract type option:", error.message);
      alert(`Error adding option: ${error.message}`);
    }
  };
  const handleEditContractTypeOption = async () => {
    if (!supabaseClient) {
      alert("Database connection not available.");
      return;
    }
    const newValue = newContractTypeOptionText.trim();
    const oldValue = selectedContractType; // The currently selected value to edit

    if (!oldValue) {
      alert("Please select a contract type to edit.");
      return;
    }
    if (!newValue) {
      alert("Please enter the new text for the selected contract type.");
      return;
    }
    if (newValue === oldValue) {
      alert("New text is the same as the old one.");
      return;
    }
    try {
      // Check if the NEW value already exists for another option of the same type
      const {
        data: conflicting,
        error: checkError
      } = await supabaseClient.from('dropdown_options').select('id').eq('type', CONTRACT_TYPE_IDENTIFIER).eq('value', newValue).neq('value', oldValue) // Exclude the one we are editing
      .maybeSingle();
      if (checkError) throw checkError;
      if (conflicting) {
        alert("Another contract type option with the new text already exists.");
        return;
      }

      // Update the option in the database
      // We need to update based on the OLD value and type
      const {
        error: updateError
      } = await supabaseClient.from('dropdown_options').update({
        value: newValue
      }).eq('type', CONTRACT_TYPE_IDENTIFIER).eq('value', oldValue); // Match the record to update

      if (updateError) throw updateError;
      alert("Contract type updated successfully.");
      setNewContractTypeOptionText(""); // Clear input
      // Optimistic update or refetch
      setContractTypeOptions(prev => prev.map(opt => opt.id === oldValue ? {
        id: newValue,
        name: newValue
      } : opt // Update id/name to newValue
      ));
      setSelectedContractType(newValue); // Update selection to the new value
      // await fetchContractTypeOptions(); // Alternatively refetch
    } catch (error) {
      console.error("Error editing contract type option:", error.message);
      alert(`Error editing option: ${error.message}`);
    }
  };
  const handleDeleteContractTypeOption = async () => {
    if (!supabaseClient) {
      alert("Database connection not available.");
      return;
    }
    const valueToDelete = selectedContractType;
    if (!valueToDelete) {
      alert("Please select a contract type to delete.");
      return;
    }

    // Optional: Add confirmation dialog
    if (!window.confirm(`Are you sure you want to delete the contract type "${valueToDelete}"? This might affect existing contracts using this type.`)) {
      return;
    }
    try {
      // Delete the option from the database
      const {
        error: deleteError
      } = await supabaseClient.from('dropdown_options').delete().eq('type', CONTRACT_TYPE_IDENTIFIER).eq('value', valueToDelete); // Match the record to delete

      if (deleteError) throw deleteError;
      alert("Contract type deleted successfully.");
      setNewContractTypeOptionText(""); // Clear input
      // Optimistic update or refetch
      const remainingOptions = contractTypeOptions.filter(opt => opt.id !== valueToDelete);
      setContractTypeOptions(remainingOptions);
      setSelectedContractType(remainingOptions.length > 0 ? remainingOptions[0].id : ""); // Select first remaining or empty
      // await fetchContractTypeOptions(); // Alternatively refetch
    } catch (error) {
      console.error("Error deleting contract type option:", error.message);
      alert(`Error deleting option: ${error.message}`);
    }
  };

  // --- Working Zone Handlers (with Supabase integration) ---
  const WORKING_ZONE_IDENTIFIER = 'working_zone'; // ASSUMPTION: Adjust if needed

  // Function to refetch options after modification (optional but good practice)
  const fetchWorkingZoneOptions = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    if (!supabaseClient) return;
    try {
      console.log(`[WorkingContractorDetailsModal] Refetching ${WORKING_ZONE_IDENTIFIER} options...`);
      const {
        data,
        error
      } = await supabaseClient.from('dropdown_options').select('id, value') // Assuming 'value' holds the text, 'id' is the primary key
      .eq('type', WORKING_ZONE_IDENTIFIER); // Filter by type

      if (error) throw error;

      // Map to { id: value, value: value, label: value } format for consistency with local state
      // Using value for id, value, and label as there's only one text field in dropdown_options
      const mappedOptions = data.map(item => ({
        id: item.value,
        value: item.value,
        label: item.value
      }));
      setWorkingZoneOptions(mappedOptions);
      console.log("[WorkingContractorDetailsModal] Refetched working zone options:", mappedOptions);
    } catch (error) {
      console.error(`Error refetching ${WORKING_ZONE_IDENTIFIER} options:`, error.message);
      // Optionally set options to empty or show error
    }
  }, [supabaseClient]);

  // Initial fetch for Working Zones (if not already fetched elsewhere)
  // useEffect(() => {
  //     fetchWorkingZoneOptions();
  // }, [fetchWorkingZoneOptions]); // Depends on how options are initially loaded

  const handleWorkingZoneChange = event => {
    const {
      value,
      checked
    } = event.target;
    setWorkingZoneValues(prev => ({
      ...prev,
      [value]: checked
    }));
  };
  const handleAddWorkingZoneOption = async () => {
    if (!supabaseClient) {
      alert("Database connection not available.");
      return;
    }
    const newValue = newWorkingZoneOptionText.trim(); // This is the zone name
    if (!newValue) {
      alert("Please enter text for the new working zone option.");
      return;
    }

    // Check if option already exists in DB for this type
    try {
      const {
        data: existing,
        error: checkError
      } = await supabaseClient.from('dropdown_options').select('id').eq('type', WORKING_ZONE_IDENTIFIER).eq('value', newValue).maybeSingle(); // Check if one exists

      if (checkError) throw checkError;
      if (existing) {
        alert("Working zone option already exists.");
        return;
      }

      // Get modal_id from props - adjust the key if necessary
      const currentModalId = modalProps?.modalId;
      if (!currentModalId) {
        alert("Error: Could not identify the current modal. Cannot add option.");
        console.error("modalProps or modalProps.modalId is missing", modalProps);
        return;
      }

      // Insert new option, including modal_id
      const {
        error: insertError
      } = await supabaseClient.from('dropdown_options').insert({
        type: WORKING_ZONE_IDENTIFIER,
        value: newValue,
        modal_id: currentModalId // Add modal_id here
        /*, add other required fields like company_id if necessary */
      });
      if (insertError) throw insertError;
      alert("Working zone added successfully.");
      setNewWorkingZoneOptionText(""); // Clear input
      // Optimistic update or refetch
      setWorkingZoneOptions(prev => [...prev, {
        id: newValue,
        value: newValue,
        label: newValue
      }]); // Use value for id/value/label
      // await fetchWorkingZoneOptions(); // Alternatively refetch
    } catch (error) {
      console.error("Error adding working zone option:", error.message);
      alert(`Error adding option: ${error.message}`);
    }
  };

  // Note: Editing individual zone names isn't directly supported by the UI (only add/delete)
  // If editing is needed, the UI would need an "Edit Selected" button similar to Contract Type.

  const handleDeleteWorkingZoneOption = async () => {
    if (!supabaseClient) {
      alert("Database connection not available.");
      return;
    }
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
      const {
        error: deleteError
      } = await supabaseClient.from('dropdown_options').delete().eq('type', WORKING_ZONE_IDENTIFIER).in('value', valuesToDelete); // Match the records to delete

      if (deleteError) throw deleteError;
      alert("Selected working zone(s) deleted successfully.");
      setNewWorkingZoneOptionText(""); // Clear input

      // Optimistic update or refetch
      const remainingOptions = workingZoneOptions.filter(opt => !valuesToDelete.includes(opt.value));
      setWorkingZoneOptions(remainingOptions);
      // Clear the deleted values from the checked state
      const remainingValues = {
        ...workingZoneValues
      };
      valuesToDelete.forEach(val => delete remainingValues[val]);
      setWorkingZoneValues(remainingValues);
      // await fetchWorkingZoneOptions(); // Alternatively refetch
    } catch (error) {
      console.error("Error deleting working zone option(s):", error.message);
      alert(`Error deleting option(s): ${error.message}`);
    }
  };

  // --- End Handlers ---

  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    // Make async
    console.log("Submitting Contract Details Modal...");
    if (!supabaseClient) {
      console.error("Supabase client not available for submission.");
      alert("Error: Database connection not available. Please try again.");
      return;
    }
    if (!selectedContractorId) {
      alert("Please select a contractor.");
      return;
    }
    const selectedZones = Object.keys(workingZoneValues).filter(key => workingZoneValues[key]);
    const submissionData = {
      contractor_id: selectedContractorId,
      contract_type: selectedContractType,
      // Assuming type ID matches the text for now
      working_zones: selectedZones,
      // Array of selected zone values
      contract_number: contractNo || null // Use null if empty string
      // Add other relevant fields if they exist in your 'contracts' table
      // e.g., created_by, company_id, etc.
    };
    console.log("Attempting to insert into 'contracts':", submissionData);
    try {
      // Assuming your table is named 'contracts'
      const {
        data,
        error
      } = await supabaseClient.from('contracts').insert([submissionData]) // insert expects an array of objects
      .select(); // Optionally select the inserted data back

      if (error) {
        console.error("Supabase insert error:", error);
        throw error; // Re-throw to be caught by the catch block
      }
      console.log("Successfully inserted contract data:", data);
      alert("Contract details submitted successfully!");
      closeModal(); // Close modal on success
    } catch (error) {
      console.error("Error submitting contract details:", error.message);
      alert(`Error submitting details: ${error.message}`);
      // Decide if you want to close the modal on error or keep it open
      // closeModal();
    }
  }, [closeModal, supabaseClient,
  // Add supabaseClient as dependency
  selectedContractorId, selectedContractType, workingZoneValues, contractNo
  // Keep options states as dependencies ONLY if their *local* changes should prevent submission
  // or if you were also submitting option updates (which we are not doing here)
  // contractTypeOptions,
  // workingZoneOptions
  ]);

  // Removed rendering log
  // console.log("[WorkingContractorDetailsModal] Rendering with contractorOptions:", contractorOptions);

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Contract details "
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      onSubmit: e => e.preventDefault(),
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "wcd-contractor",
          style: labelStyle,
          children: "Contractor"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "wcd-contractor",
          style: selectStyle // Apply style
          ,
          value: selectedContractorId,
          onChange: e => handleContractorChange(e.target.value),
          required: true // Make required if necessary
          ,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Contractor..."
          }), contractorOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "wcd-contractType",
          style: labelStyle,
          children: "Contract type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("select", {
          id: "wcd-contractType",
          style: selectStyle // Apply style
          ,
          value: selectedContractType,
          onChange: e => handleContractTypeChange(e.target.value),
          children: contractTypeOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            marginTop: "5px",
            display: "flex",
            alignItems: "center"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "text",
            placeholder: "Enter text to add/edit",
            style: {
              ...inputBaseStyle,
              marginBottom: "0",
              marginRight: "5px",
              flexGrow: 1,
              fontSize: "0.75rem",
              padding: "4px 8px"
            } // Adjusted style
            ,
            value: newContractTypeOptionText,
            onChange: e => setNewContractTypeOptionText(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallSuccessButtonStyle,
            onClick: handleAddContractTypeOption,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallPrimaryButtonStyle,
            onClick: handleEditContractTypeOption,
            children: "Edit Selected"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            onClick: handleDeleteContractTypeOption,
            children: "Delete Selected"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: checkboxContainerStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          style: labelStyle,
          children: "Working zones or areas"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
          id: "wcd-workingZone",
          children: workingZoneOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
            style: formCheckStyle,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
              style: formCheckInputStyle,
              type: "checkbox",
              name: "workingZone" // Keep name consistent if needed for form submission
              ,
              id: opt.id // Use unique id from state
              ,
              value: opt.value // Use value from state
              ,
              checked: !!workingZoneValues[opt.value] // Check based on value in workingZoneValues state
              ,
              onChange: handleWorkingZoneChange // Use the updated handler
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
              style: formCheckLabelStyle,
              htmlFor: opt.id,
              children: opt.label
            })]
          }, opt.id))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            marginTop: "5px",
            display: "flex",
            alignItems: "center"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "text",
            placeholder: "New zone name",
            style: {
              ...inputBaseStyle,
              marginBottom: "0",
              marginRight: "5px",
              flexGrow: 1,
              fontSize: "0.75rem",
              padding: "4px 8px"
            } // Adjusted style
            ,
            value: newWorkingZoneOptionText,
            onChange: e => setNewWorkingZoneOptionText(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallSuccessButtonStyle,
            onClick: handleAddWorkingZoneOption,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            onClick: handleDeleteWorkingZoneOption,
            children: "Delete Selected"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "wcd-contractNo",
          style: labelStyle,
          children: "Contract number"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          style: inputBaseStyle // Apply style
          ,
          id: "wcd-contractNo",
          placeholder: "Enter Contract number",
          value: contractNo,
          onChange: e => setContractNo(e.target.value)
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: footerStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: secondaryButtonStyle,
          onClick: closeModal,
          children: "Close"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: primaryButtonStyle,
          onClick: handleSubmit,
          children: "Submit"
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (WorkingContractorDetailsModal);

/***/ })

}]);
//# sourceMappingURL=WorkingContractorDetailsModal.WorkingContractorDetailsModal.527690262183bc34ea0d.chunk.js.map