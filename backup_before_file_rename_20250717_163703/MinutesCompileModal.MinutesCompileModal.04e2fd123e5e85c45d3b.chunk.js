"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["MinutesCompileModal"],{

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

/***/ "./client/src/pages/0435-contracts-post-award/components/modals/0435-MinutesCompileModal.js":
/*!**************************************************************************************************!*\
  !*** ./client/src/pages/0435-contracts-post-award/components/modals/0435-MinutesCompileModal.js ***!
  \**************************************************************************************************/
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
// Removed import: import DynamicDropdown from '@components/dropdown/0170-DynamicDropdown';

// --- Style Definitions (Copied from 2400-MinutesCompileModal) ---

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

const MinutesCompileModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();

  // State for form fields
  const [minutesGenerationMode, setMinutesGenerationMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Detailed"); // Default from legacy HTML
  const [selectedMeetingType, setSelectedMeetingType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Adhoc"); // Default from legacy HTML
  // const [selectedStorageId, setSelectedStorageId] = useState("Adhoc - #MoM001"); // REMOVED
  // const [dataStorageUpdateMode, setDataStorageUpdateMode] = useState('Incremental'); // REMOVED
  // const [promptText, setPromptText] = useState(''); // REMOVED
  const [basepathText, setBasepathText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  // const [selectedFile, setSelectedFile] = useState(null); // Replaced by transcriptFile

  // --- State from 2400 Modal (Adapted) ---
  const [company, setCompany] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [project, setProject] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractType, setContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractor, setContractor] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contract, setContract] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  // const [identifier, setIdentifier] = useState(""); // REMOVED
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for the client instance
  const [previousMinutesFile, setPreviousMinutesFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for Previous Minutes file
  const [transcriptFile, setTranscriptFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // Renamed from selectedFile

  // Placeholder state for NEW dropdown options (fetched from Supabase)
  const [companyOptions, setCompanyOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [projectOptions, setProjectOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractorOptions, setContractorOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractOptions, setContractOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  // const [identifierOptions, setIdentifierOptions] = useState([]); // REMOVED

  // --- State for EXISTING locally managed dropdowns ---
  const [localMeetingTypeOptions, setLocalMeetingTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([
  // Renamed to avoid conflict
  {
    value: "Adhoc",
    text: "Adhoc meeting"
  }, {
    value: "Commercial",
    text: "Commercial meeting"
  }, {
    value: "Progress",
    text: "Progress meeting"
  }]);
  // const [localStorageIdOptions, setLocalStorageIdOptions] = useState([ // REMOVED
  //   // Renamed to avoid conflict
  //   { value: "Adhoc - #MoM001", text: "Adhoc- #MoM001" },
  //   { value: "Commercial - #MoM001", text: "Commercial- #MoM001" },
  //   { value: "Progress - #MoM001", text: "Progress- #MoM001" },
  //   { value: "Working", text: "Working" },
  // ]);

  console.log("MinutesCompileModal Props:", modalProps);

  // --- Initialize Supabase Client (from 2400) ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[0435-MinutesCompileModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
        console.log("[0435-MinutesCompileModal] Supabase client obtained:", client ? "Yes" : "No", typeof client);
        if (client && typeof client.from === "function" && isMounted) {
          console.log("[0435-MinutesCompileModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[0435-MinutesCompileModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[0435-MinutesCompileModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // --- Fetch Dropdown Options from Supabase (from 2400) ---
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== "function") {
      console.log("[0435-MinutesCompileModal] Supabase client not ready or invalid for fetching options.");
      return;
    }
    console.log("[0435-MinutesCompileModal] Supabase client is ready, fetching dropdown options...");
    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      let isEffectMounted = true;
      try {
        console.log(`Fetching options for ${tableName}...`);
        const {
          data,
          error
        } = await supabaseClient.from(tableName).select(`${idCol}, ${nameCol}`);
        if (error) {
          console.error(`Supabase error fetching ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched ${tableName} data:`, data);
        if (isEffectMounted) {
          setter(data ? data.map(item => ({
            id: item[idCol],
            name: item[nameCol]
          })) : []);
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

    // Fetch data for NEW dropdowns
    fetchTableOptions("companies", "id", "name", setCompanyOptions);
    fetchTableOptions("projects", "id", "name", setProjectOptions);
    fetchTableOptions("contractors", "id", "name", setContractorOptions);
    fetchTableOptions("contracts", "id", "contract_number", setContractOptions);
    fetchDistinctOptions("contracts", "contract_type", setContractTypeOptions);

    // REMOVED Identifier fetching logic
  }, [supabaseClient]);

  // --- File Input Handlers (Adapted from 2400) ---
  const handlePreviousMinutesChange = event => {
    setPreviousMinutesFile(event.target.files[0]);
  };
  const handleTranscriptChange = event => {
    // Renamed from handleFileChange
    setTranscriptFile(event.target.files[0]);
  };

  // --- LOCAL Dropdown Handlers (Retained from 0435 - Meeting Type Only) ---
  const handleMeetingTypeChange = newValue => setSelectedMeetingType(newValue);
  // const handleStorageIdChange = (newValue) => setSelectedStorageId(newValue); // REMOVED - This line was already commented out, ensuring it's gone

  // State for managing the input fields for add/edit
  const [newMeetingTypeOptionText, setNewMeetingTypeOptionText] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  // const [newStorageIdOptionText, setNewStorageIdOptionText] = useState(""); // REMOVED

  const handleAddMeetingTypeOption = () => {
    const newText = newMeetingTypeOptionText.trim();
    if (newText && !localMeetingTypeOptions.some(opt => opt.value === newText)) {
      setLocalMeetingTypeOptions([...localMeetingTypeOptions, {
        value: newText,
        text: newText
      }]);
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
    if (localMeetingTypeOptions.some(opt => opt.value === newText && opt.value !== selectedMeetingType)) {
      alert("An option with this text already exists.");
      return;
    }
    setLocalMeetingTypeOptions(localMeetingTypeOptions.map(opt => opt.value === selectedMeetingType ? {
      value: newText,
      text: newText
    } : opt));
    setSelectedMeetingType(newText); // Update selection to the new value
    setNewMeetingTypeOptionText(""); // Clear input
  };
  const handleDeleteMeetingTypeOption = () => {
    if (!selectedMeetingType) {
      alert("Please select an option to delete.");
      return;
    }
    const valueToDelete = selectedMeetingType;
    const remainingOptions = localMeetingTypeOptions.filter(opt => opt.value !== valueToDelete);
    setLocalMeetingTypeOptions(remainingOptions);
    // Select the first remaining option or clear selection if none left
    setSelectedMeetingType(remainingOptions.length > 0 ? remainingOptions[0].value : "");
    setNewMeetingTypeOptionText(""); // Clear input
  };

  // REMOVED Storage ID Handlers (handleAddStorageIdOption, handleEditStorageIdOption, handleDeleteStorageIdOption)

  // --- End LOCAL Dropdown Handlers ---

  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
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
      previousMinutesFile: previousMinutesFile ? previousMinutesFile.name : null,
      transcriptFile: transcriptFile ? transcriptFile.name : null
    });
    // TODO: Implement actual submission logic including file uploads and Supabase interactions
    alert("Submit logic placeholder - check console for combined data.");
    // closeModal(); // Optionally close modal on submit
  }, [closeModal, minutesGenerationMode, selectedMeetingType,
  // selectedStorageId, // REMOVED from dependencies
  // dataStorageUpdateMode, promptText, // REMOVED from dependencies
  basepathText,
  // Existing state
  company, project, contractType, contractor, contract,
  // identifier, // REMOVED from dependencies
  previousMinutesFile, transcriptFile // New file state
  ]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Minutes of Meeting Compilation"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      onSubmit: e => e.preventDefault(),
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-category",
          style: labelStyle,
          children: "Category"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          style: inputBaseStyle // Apply style
          ,
          id: "minutes-category",
          value: "Contracts" // Assuming fixed category
          ,
          readOnly: true
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-company",
          style: labelStyle,
          children: "Company"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "minutes-company",
          style: selectStyle // Apply style
          ,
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
          htmlFor: "minutes-project",
          style: labelStyle,
          children: "Project"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "minutes-project",
          style: selectStyle // Apply style
          ,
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
          htmlFor: "minutes-contractType",
          style: labelStyle,
          children: "Contract Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "minutes-contractType",
          style: selectStyle // Apply style
          ,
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
          htmlFor: "minutes-contractor",
          style: labelStyle,
          children: "Contractor"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "minutes-contractor",
          style: selectStyle // Apply style
          ,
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
          htmlFor: "minutes-contract",
          style: labelStyle,
          children: "Contract"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "minutes-contract",
          style: selectStyle // Apply style
          ,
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
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          marginBottom: "15px"
        },
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          style: labelStyle,
          children: "Minutes Generation Mode"
        }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          style: {
            marginBottom: "5px"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "radio",
            name: "minutesGenerationMode",
            id: "minutes-concise",
            value: "Concise",
            checked: minutesGenerationMode === "Concise",
            onChange: e => setMinutesGenerationMode(e.target.value),
            style: {
              marginRight: "5px"
            } // Add spacing
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
            htmlFor: "minutes-concise",
            style: {
              fontSize: "0.8rem",
              color: "#000000"
            },
            children: "Concise points"
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
            type: "radio",
            name: "minutesGenerationMode",
            id: "minutes-detailed",
            value: "Detailed",
            checked: minutesGenerationMode === "Detailed",
            onChange: e => setMinutesGenerationMode(e.target.value),
            style: {
              marginRight: "5px"
            } // Add spacing
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
            htmlFor: "minutes-detailed",
            style: {
              fontSize: "0.8rem",
              color: "#000000"
            },
            children: "Detailed by discipline"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-meetingTypeLocal",
          style: labelStyle,
          children: "Type of meeting (Locally Managed)"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("select", {
          id: "minutes-meetingTypeLocal",
          style: selectStyle // Apply style
          ,
          value: selectedMeetingType,
          onChange: e => handleMeetingTypeChange(e.target.value),
          children: localMeetingTypeOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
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
            value: newMeetingTypeOptionText,
            onChange: e => setNewMeetingTypeOptionText(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallSuccessButtonStyle,
            onClick: handleAddMeetingTypeOption,
            children: "Add"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallPrimaryButtonStyle,
            onClick: handleEditMeetingTypeOption,
            children: "Edit Selected"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
            type: "button",
            style: smallDangerButtonStyle,
            onClick: handleDeleteMeetingTypeOption,
            children: "Delete Selected"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          marginTop: "15px"
        },
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-previousMinutes",
          style: labelStyle,
          children: "Previous Minutes"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "file",
          id: "minutes-previousMinutes",
          style: fileInputStyle // Apply style
          ,
          onChange: handlePreviousMinutesChange
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-transcript",
          style: labelStyle,
          children: "Transcript"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "file",
          id: "minutes-transcript",
          style: fileInputStyle // Apply style
          ,
          onChange: handleTranscriptChange
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: {
          marginTop: "15px"
        },
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "minutes-basepath",
          style: labelStyle,
          children: "File download path"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("textarea", {
          id: "minutes-basepath",
          rows: "1",
          style: textareaStyle // Apply style
          ,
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
          type: "button",
          style: primaryButtonStyle,
          onClick: handleSubmit,
          children: "Submit "
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (MinutesCompileModal);

/***/ })

}]);
//# sourceMappingURL=MinutesCompileModal.MinutesCompileModal.04e2fd123e5e85c45d3b.chunk.js.map