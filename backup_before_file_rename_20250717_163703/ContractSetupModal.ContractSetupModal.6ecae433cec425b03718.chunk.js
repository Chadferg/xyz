"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["ContractSetupModal"],{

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

/***/ "./client/src/pages/0435-contracts-post-award/components/modals/0435-ContractSetupModal.js":
/*!*************************************************************************************************!*\
  !*** ./client/src/pages/0435-contracts-post-award/components/modals/0435-ContractSetupModal.js ***!
  \*************************************************************************************************/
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
// Removed import: DynamicDropdown
// TODO: Need a component for the dynamic accordion/radio structure or implement custom logic

// TODO: Implement styles or import from CSS module if needed

// --- Style Definitions (Copied from 0435-MinutesCompileModal) ---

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

const ContractSetupModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();

  // State for form fields
  const [selectedCategory, setSelectedCategory] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Public information'); // Default from legacy HTML
  const [contractorName, setContractorName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [address, setAddress] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [email, setEmail] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [phone, setPhone] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [contactPerson, setContactPerson] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [selectedContractType, setSelectedContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // New state for selected contract type
  const [selectedStorageId, setSelectedStorageId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Working'); // Default from legacy HTML
  // const [basepathText, setBasepathText] = useState(''); // REMOVED
  // const [selectedFile, setSelectedFile] = useState(null); // REMOVED
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for the client instance
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]); // State for fetched contract types
  const [newContractTypeOptionText, setNewContractTypeOptionText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // State for add/edit input

  // State for dynamic options - Initialized from legacy HTML defaults (Category & Storage ID only)
  const [categoryOptions, setCategoryOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    value: 'Public information',
    text: 'Contacts'
  } // Text differs in legacy HTML
  ]);
  const [storageIdOptions, setStorageIdOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    value: 'Working',
    text: 'Working'
  }, {
    value: 'Topic 1',
    text: 'Topic 1'
  }]);
  console.log("ContractSetupModal Props:", modalProps);
  const handleFileChange = event => {
    setSelectedFile(event.target.files[0]);
  };

  // --- Handlers for Dynamic Elements ---
  const handleCategoryChange = newValue => setSelectedCategory(newValue);
  // Note: Add/Edit/Delete handlers for Category dropdown are omitted as it seems fixed in legacy HTML

  const handleStorageIdChange = newValue => setSelectedStorageId(newValue);
  const handleAddStorageIdOption = newOptionText => {
    if (newOptionText && !storageIdOptions.some(opt => opt.value === newOptionText)) {
      setStorageIdOptions([...storageIdOptions, {
        value: newOptionText,
        text: newOptionText
      }]);
    } else if (storageIdOptions.some(opt => opt.value === newOptionText)) {
      alert("Option already exists.");
    }
  };
  const handleEditStorageIdOption = (newValue, newText) => {
    setStorageIdOptions(storageIdOptions.map(opt => opt.value === newValue ? {
      ...opt,
      text: newText
    } : opt));
  };
  const handleDeleteStorageIdOption = valueToDelete => {
    setStorageIdOptions(storageIdOptions.filter(opt => opt.value !== valueToDelete));
    if (selectedStorageId === valueToDelete) {
      setSelectedStorageId(storageIdOptions.length > 1 ? storageIdOptions.find(opt => opt.value !== valueToDelete).value : '');
    }
  };

  // --- Handlers for Contract Type Dropdown (Fetched) ---
  const handleContractTypeChange = newValue => setSelectedContractType(newValue);

  // Placeholder handlers for Add/Edit/Delete - Need actual Supabase logic
  const handleAddContractTypeOption = async () => {
    const newText = newContractTypeOptionText.trim();
    if (!newText) {
      alert("Please enter text for the new contract type.");
      return;
    }
    // TODO: Implement Supabase logic to add the new type.
    // This might involve adding it to a dedicated 'contract_types' table
    // or potentially updating an existing contract record (less ideal).
    // For now, just add locally and show alert.
    console.warn("TODO: Implement Supabase logic to ADD contract type:", newText);
    alert(`Placeholder: Add logic for "${newText}" not implemented.`);
    // Optimistically add to local state for demo purposes
    if (!contractTypeOptions.some(opt => opt.id === newText)) {
      setContractTypeOptions([...contractTypeOptions, {
        id: newText,
        name: newText
      }]);
      setNewContractTypeOptionText(""); // Clear input
    } else {
      alert("Option already exists locally.");
    }
  };
  const handleEditContractTypeOption = async () => {
    const newText = newContractTypeOptionText.trim();
    if (!selectedContractType) {
      alert("Please select a contract type to edit.");
      return;
    }
    if (!newText) {
      alert("Please enter the new text for the selected contract type.");
      return;
    }
    // TODO: Implement Supabase logic to edit the type.
    // This is complex if just modifying distinct values. Requires careful consideration
    // of how types are stored and potentially updating multiple contract records.
    console.warn("TODO: Implement Supabase logic to EDIT contract type:", selectedContractType, "to", newText);
    alert(`Placeholder: Edit logic for "${selectedContractType}" to "${newText}" not implemented.`);
    // Optimistically update local state
    if (!contractTypeOptions.some(opt => opt.id === newText && opt.id !== selectedContractType)) {
      setContractTypeOptions(contractTypeOptions.map(opt => opt.id === selectedContractType ? {
        id: newText,
        name: newText
      } : opt));
      setSelectedContractType(newText); // Update selection
      setNewContractTypeOptionText(""); // Clear input
    } else {
      alert("Another option with this text already exists locally.");
    }
  };
  const handleDeleteContractTypeOption = async () => {
    if (!selectedContractType) {
      alert("Please select a contract type to delete.");
      return;
    }
    // TODO: Implement Supabase logic to delete the type.
    // Very complex if just modifying distinct values. Might involve checking dependencies
    // and potentially preventing deletion if the type is in use.
    console.warn("TODO: Implement Supabase logic to DELETE contract type:", selectedContractType);
    alert(`Placeholder: Delete logic for "${selectedContractType}" not implemented.`);
    // Optimistically remove from local state
    const remainingOptions = contractTypeOptions.filter(opt => opt.id !== selectedContractType);
    setContractTypeOptions(remainingOptions);
    setSelectedContractType(remainingOptions.length > 0 ? remainingOptions[0].id : "");
    setNewContractTypeOptionText(""); // Clear input
  };

  // TODO: Implement handlers for the dynamic accordion (add/remove sub-levels, add/edit/remove radio buttons)

  // --- End Handlers ---

  // --- Initialize Supabase Client (from RiskAssessmentModal) ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[ContractSetupModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
        console.log("[ContractSetupModal] Supabase client obtained:", client ? "Yes" : "No", typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[ContractSetupModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[ContractSetupModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[ContractSetupModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // --- Fetch Dropdown Options from Supabase (from RiskAssessmentModal) ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      console.log("[ContractSetupModal] Supabase client not ready or invalid for fetching options.");
      return;
    }
    console.log("[ContractSetupModal] Supabase client is ready, fetching dropdown options...");

    // Fetch distinct Contract Types
    const fetchDistinctOptions = async (tableName, columnName, setter) => {
      let isEffectMounted = true; // Cleanup flag
      try {
        console.log(`Fetching distinct ${columnName} from ${tableName}...`);
        const {
          data,
          error
        } = await supabaseClient.from(tableName).select(columnName);
        if (error) {
          console.error(`Supabase error fetching distinct ${columnName} from ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched distinct ${columnName} data:`, data);
        if (isEffectMounted) {
          const distinctValues = [...new Set(data.map(item => item[columnName]).filter(Boolean))];
          // Ensure options have 'id' and 'name' properties for consistency
          setter(distinctValues.map(value => ({
            id: value,
            name: value
          })));
        }
      } catch (error) {
        console.error(`Error fetching distinct ${columnName} options:`, error.message);
        if (isEffectMounted) {
          setter([]);
        }
      }
      return () => {
        isEffectMounted = false;
      }; // Cleanup function
    };
    fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);
  }, [supabaseClient]);
  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    // TODO: Implement actual submission logic
    // TODO: Implement actual submission logic
    console.log("Submitting Contract Setup Modal..."); // Updated log message
    console.log("Category:", selectedCategory);
    console.log("Contractor Name:", contractorName);
    console.log("Address:", address);
    console.log("Email:", email);
    console.log("Phone:", phone);
    console.log("Contact Person:", contactPerson);
    console.log("Selected Contract Type:", selectedContractType); // Log new state
    // TODO: Log accordion state
    console.log("Storage ID:", selectedStorageId);
    // console.log("Basepath:", basepathText); // REMOVED
    // console.log("Selected File:", selectedFile ? selectedFile.name : 'None'); // REMOVED
    closeModal();
  }, [closeModal,
  // Keep closeModal
  selectedCategory,
  // Keep other form fields
  contractorName, address, email, phone, contactPerson, selectedContractType,
  // Add new state
  selectedStorageId
  // basepathText, // REMOVED
  // selectedFile // REMOVED
  /* TODO: Add accordion state dependency */]); // Update dependencies

  const handleUpdateServer = () => {
    // TODO: Implement update server logic
    console.log("Update Server button clicked...");
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Setting up of Contractors"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      onSubmit: e => e.preventDefault(),
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-category",
          style: labelStyle,
          children: "Category"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("select", {
          id: "cs-category",
          style: selectStyle // Apply style
          ,
          value: selectedCategory,
          onChange: e => handleCategoryChange(e.target.value),
          children: categoryOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.value,
            children: opt.text
          }, opt.value))
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-contractorName",
          style: labelStyle,
          children: "Contractor Name"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "cs-contractorName",
          style: inputBaseStyle // Apply style
          ,
          value: contractorName,
          onChange: e => setContractorName(e.target.value),
          placeholder: "Enter contractor name"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-address",
          style: labelStyle,
          children: "Address"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("textarea", {
          id: "cs-address",
          style: textareaStyle // Apply style
          ,
          rows: "2"
          // style={{ resize: 'vertical' }} // Included in textareaStyle
          ,
          value: address,
          onChange: e => setAddress(e.target.value),
          placeholder: "Enter address"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-email",
          style: labelStyle,
          children: "Email"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "email",
          id: "cs-email",
          style: inputBaseStyle // Apply style
          ,
          value: email,
          onChange: e => setEmail(e.target.value),
          placeholder: "Enter email address"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-phone",
          style: labelStyle,
          children: "Phone Number"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "tel",
          id: "cs-phone",
          style: inputBaseStyle // Apply style
          ,
          value: phone,
          onChange: e => setPhone(e.target.value),
          placeholder: "Enter phone number"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-contactPerson",
          style: labelStyle,
          children: "Contact Person"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "cs-contactPerson",
          style: inputBaseStyle // Apply style
          ,
          value: contactPerson,
          onChange: e => setContactPerson(e.target.value),
          placeholder: "Enter contact person name"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-contractType",
          style: labelStyle,
          children: "Contract Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "cs-contractType",
          style: selectStyle // Apply style
          ,
          value: selectedContractType,
          onChange: e => handleContractTypeChange(e.target.value),
          required: true // Make required if necessary
          ,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Contract Type..."
          }), contractTypeOptions.map(opt =>
          /*#__PURE__*/
          // Assuming fetched options have 'id' and 'name' properties
          (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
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
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "cs-storageId",
          style: labelStyle,
          children: "Unique storage identifier"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("select", {
          id: "cs-storageId",
          style: selectStyle // Apply style
          ,
          value: selectedStorageId,
          onChange: e => handleStorageIdChange(e.target.value),
          children: storageIdOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.value,
            children: opt.text
          }, opt.value))
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            marginTop: "5px",
            display: "flex",
            alignItems: "center"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "text",
            placeholder: "New option",
            style: {
              ...inputBaseStyle,
              marginBottom: "0",
              marginRight: "5px",
              flexGrow: 1,
              fontSize: "0.75rem",
              padding: "4px 8px"
            } // Adjusted style
            ,
            disabled: true // Keep disabled for now
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallSuccessButtonStyle,
            disabled: true,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallPrimaryButtonStyle,
            disabled: true,
            children: "Edit"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            disabled: true,
            children: "Delete"
          })]
        })]
      }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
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
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: primaryButtonStyle,
          onClick: handleUpdateServer,
          children: "Update Server"
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ContractSetupModal);

/***/ })

}]);
//# sourceMappingURL=ContractSetupModal.ContractSetupModal.6ecae433cec425b03718.chunk.js.map