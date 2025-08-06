"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["CorrespondenceReplyModal"],{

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

/***/ "./client/src/pages/0435-contracts-post-award/components/modals/0435-CorrespondenceReplyModal.js":
/*!*******************************************************************************************************!*\
  !*** ./client/src/pages/0435-contracts-post-award/components/modals/0435-CorrespondenceReplyModal.js ***!
  \*******************************************************************************************************/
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

// --- Style Definitions (from RiskAssessmentModal) ---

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
const readOnlyInputStyle = {
  ...inputBaseStyle,
  backgroundColor: "#e9ecef",
  cursor: "not-allowed"
}; // Style for read-only

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.8rem" // Match input font size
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
  color: "#000000",
  // Black text
  marginRight: "10px"
};
const smallButtonStyle = {
  // For Add/Edit/Delete
  ...buttonBaseStyle,
  padding: '5px 10px',
  fontSize: '0.7rem',
  marginRight: '5px',
  backgroundColor: '#f0f0f0',
  // Lighter gray
  color: '#333',
  border: '1px solid #ccc'
};
const smallDangerButtonStyle = {
  ...smallButtonStyle,
  backgroundColor: '#f8d7da',
  // Light red
  color: '#721c24',
  borderColor: '#f5c6cb'
};
const footerStyle = {
  marginTop: "20px",
  textAlign: "right"
};
const dropdownEditContainerStyle = {
  marginTop: '5px',
  display: 'flex',
  alignItems: 'center',
  gap: '5px'
};
const smallInputStyle = {
  // For Add/Edit text input
  ...inputBaseStyle,
  fontSize: '0.7rem',
  padding: '5px 8px',
  width: 'auto',
  // Adjust width as needed or make it flexible
  flexGrow: 1,
  // Allow input to take available space
  marginBottom: 0 // Remove bottom margin within the container
};
// --- End Style Definitions ---

const CorrespondenceReplyModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const triggerPage = modalProps?.triggerPage || "Unknown Page"; // Added triggerPage

  // --- State for Supabase-driven fields (from RiskAssessmentModal) ---
  const [company, setCompany] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [project, setProject] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractType, setContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractor, setContractor] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contract, setContract] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [identifier, setIdentifier] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // Assuming identifier might be relevant
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // Placeholder state for Supabase dropdown options
  const [companyOptions, setCompanyOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [projectOptions, setProjectOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractorOptions, setContractorOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractOptions, setContractOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [identifierOptions, setIdentifierOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]); // Assuming identifier might be relevant

  // --- State for existing fields ---
  const category = "Contracts"; // Fixed category
  const [selectedType, setSelectedType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Claim'); // Default from legacy HTML
  const [selectedStorageId, setSelectedStorageId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Claim- #CL001-logitics'); // Default from legacy HTML
  // const [promptText, setPromptText] = useState(''); // REMOVED
  const [basepathText, setBasepathText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [selectedFile, setSelectedFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // Reverted state name

  // State for *editable* dropdown options - Initialized from legacy HTML defaults
  const [typeOptions, setTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    value: 'Claim',
    text: 'Claim'
  }, {
    value: 'Contractual',
    text: 'Contractual'
  }, {
    value: 'General',
    text: 'General'
  }, {
    value: 'Logistics',
    text: 'Logistics'
  }, {
    value: 'Quotations',
    text: 'Quotations'
  }, {
    value: 'Site Instruction',
    text: 'Site Instruction'
  }, {
    value: 'Variation',
    text: 'Variation'
  }]);
  const [storageIdOptions, setStorageIdOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    value: 'Claim- #CL001-logitics',
    text: 'Claim- #CL001-logitics'
  }, {
    value: 'Site Instruction - #SI001-logitics',
    text: 'Site Instruction - #SI001-logitics'
  }, {
    value: 'Variation Notice- #VN001-logitics',
    text: 'Variation Notice- #VN001-logitics'
  }, {
    value: 'Working',
    text: 'Working'
  }]);

  // State for the input fields for adding/editing dropdown options
  const [newTypeOption, setNewTypeOption] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [newStorageIdOption, setNewStorageIdOption] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  console.log("CorrespondenceReplyModal Props:", modalProps);

  // --- Supabase Initialization and Data Fetching (from RiskAssessmentModal) ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[CorrespondenceReplyModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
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
    return () => {
      isMounted = false;
    };
  }, []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      console.log("[CorrespondenceReplyModal] Supabase client not ready or invalid for fetching options.");
      return;
    }
    console.log("[CorrespondenceReplyModal] Supabase client is ready, fetching dropdown options...");
    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      let isEffectMounted = true;
      try {
        console.log(`Fetching options for ${tableName}...`);
        const {
          data,
          error
        } = await supabaseClient.from(tableName).select(`${idCol}, ${nameCol}`);
        if (error) throw error;
        console.log(`Fetched ${tableName} data:`, data);
        if (isEffectMounted) {
          setter(data ? data.map(item => ({
            id: item[idCol],
            name: item[nameCol]
          })) : []);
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
        const {
          data,
          error
        } = await supabaseClient.from(tableName).select(columnName);
        if (error) throw error;
        console.log(`Fetched distinct ${columnName} data:`, data);
        if (isEffectMounted) {
          const distinctValues = [...new Set(data.map(item => item[columnName]).filter(Boolean))];
          setter(distinctValues.map(value => ({
            id: value,
            name: value
          })));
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
    setIdentifierOptions([{
      id: 'id1',
      name: 'Identifier Alpha (Placeholder)'
    }]); // Placeholder
  }, [supabaseClient]);
  // --- End Supabase ---

  const handleFileChange = event => {
    // Reverted handler name
    setSelectedFile(event.target.files[0]);
  };

  // --- Editable Dropdown Handlers (Preserved & Adapted) ---
  const handleTypeChange = newValue => setSelectedType(newValue);
  const handleStorageIdChange = newValue => setSelectedStorageId(newValue);
  const handleAddTypeOption = () => {
    const newOptionText = newTypeOption.trim();
    if (newOptionText && !typeOptions.some(opt => opt.value === newOptionText)) {
      setTypeOptions([...typeOptions, {
        value: newOptionText,
        text: newOptionText
      }]);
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
    setTypeOptions(typeOptions.map(opt => opt.value === selectedType ? {
      ...opt,
      text: newOptionText,
      value: newOptionText
    } : opt)); // Update both value and text for simplicity here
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
      setStorageIdOptions([...storageIdOptions, {
        value: newOptionText,
        text: newOptionText
      }]);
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
    setStorageIdOptions(storageIdOptions.map(opt => opt.value === selectedStorageId ? {
      ...opt,
      text: newOptionText,
      value: newOptionText
    } : opt));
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

  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    console.log("Submitting Correspondence Reply Modal...");

    // Log all form data (including new fields)
    console.log("Form Data Snapshot:");
    console.log({
      category,
      // Fixed
      company,
      // New
      project,
      // New
      contractType,
      // New
      contractor,
      // New
      contract,
      // New
      identifier,
      // New (if used)
      selectedType,
      // Editable dropdown
      selectedStorageId,
      // Editable dropdown
      // promptText, // REMOVED
      basepathText,
      selectedFile: selectedFile ? selectedFile.name : null,
      // Reverted log comment
      triggerPage // Added
    });

    // Construct FormData for Flowise (keeping original structure)
    const formData = new FormData();
    formData.append("pineconeNamespace", category); // Use fixed category
    formData.append("pineconeMetadataFilter", JSON.stringify({
      value: selectedType
    })); // Use selectedType state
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
    const flowiseEndpoint = "https://flowise-l8hx.onrender.com/api/v1/vector/upsert/227cb874-b943-4d82-8ee0-539402276a42";
    try {
      const response = await fetch(flowiseEndpoint, {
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
  }, [closeModal, category, company, project, contractType, contractor, contract, identifier,
  // Added dependencies
  selectedType, selectedStorageId, /* promptText, */basepathText, selectedFile,
  // Removed promptText dependency
  triggerPage // Added dependency
  ]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Correspondence Reply"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      id: "correspondenceReplyForm",
      onSubmit: e => {
        e.preventDefault();
        handleSubmit();
      },
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-category",
          style: labelStyle,
          children: "Category"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          style: readOnlyInputStyle // Apply read-only style
          ,
          id: "corresp-category",
          value: category // Use state variable
          ,
          readOnly: true
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-company",
          style: labelStyle,
          children: "Company"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-company",
          value: company,
          onChange: e => setCompany(e.target.value),
          required: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Company..."
          }), companyOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-project",
          style: labelStyle,
          children: "Project"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-project",
          value: project,
          onChange: e => setProject(e.target.value),
          required: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Project..."
          }), projectOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-contractType",
          style: labelStyle,
          children: "Contract Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-contractType",
          value: contractType,
          onChange: e => setContractType(e.target.value),
          required: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Contract Type..."
          }), contractTypeOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-contractor",
          style: labelStyle,
          children: "Contractor"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-contractor",
          value: contractor,
          onChange: e => setContractor(e.target.value),
          required: true,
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
          htmlFor: "corresp-contract",
          style: labelStyle,
          children: "Contract"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-contract",
          value: contract,
          onChange: e => setContract(e.target.value),
          required: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Contract..."
          }), contractOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id) // Assuming name is contract_number fetched
          )]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-identifier",
          style: labelStyle,
          children: "Identifier"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "corresp-identifier",
          value: identifier,
          onChange: e => setIdentifier(e.target.value)
          // required // Make optional or required as needed
          ,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Identifier..."
          }), identifierOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-type",
          style: labelStyle,
          children: "Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "corresp-type",
          style: selectStyle,
          value: selectedType,
          onChange: e => handleTypeChange(e.target.value),
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Type..."
          }), typeOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.value,
            children: opt.text
          }, opt.value))]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: dropdownEditContainerStyle,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "text",
            placeholder: "New/Edit option text",
            style: smallInputStyle,
            value: newTypeOption,
            onChange: e => setNewTypeOption(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallButtonStyle,
            onClick: handleAddTypeOption,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallButtonStyle,
            onClick: handleEditTypeOption,
            children: "Edit Selected"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            onClick: handleDeleteTypeOption,
            children: "Delete Selected"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-storageId",
          style: labelStyle,
          children: "Unique storage identifier"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "corresp-storageId",
          style: selectStyle,
          value: selectedStorageId,
          onChange: e => handleStorageIdChange(e.target.value),
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Identifier..."
          }), storageIdOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.value,
            children: opt.text
          }, opt.value))]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: dropdownEditContainerStyle,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "text",
            placeholder: "New/Edit option text",
            style: smallInputStyle,
            value: newStorageIdOption,
            onChange: e => setNewStorageIdOption(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallButtonStyle,
            onClick: handleAddStorageIdOption,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallButtonStyle,
            onClick: handleEditStorageIdOption,
            children: "Edit Selected"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            onClick: handleDeleteStorageIdOption,
            children: "Delete Selected"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-fileInput",
          style: labelStyle,
          children: "Files"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "file",
          style: fileInputStyle,
          id: "corresp-fileInput" // Reverted ID
          ,
          onChange: handleFileChange // Uses original handler
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          marginTop: "15px"
        },
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "corresp-basepath",
          style: labelStyle,
          children: "File download path"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("textarea", {
          style: textareaStyle,
          id: "corresp-basepath",
          rows: "1",
          placeholder: "Enter file download path",
          value: basepathText,
          onChange: e => setBasepathText(e.target.value)
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: footerStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: secondaryButtonStyle,
          onClick: closeModal,
          children: "Close"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "submit",
          style: primaryButtonStyle,
          children: "Generate "
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (CorrespondenceReplyModal);

/***/ })

}]);
//# sourceMappingURL=CorrespondenceReplyModal.CorrespondenceReplyModal.96ae40ae89bb87f93d14.chunk.js.map