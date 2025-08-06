"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["SafetyMinutesCompileModal"],{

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

/***/ "./client/src/pages/2400-safety/components/modals/2400-MinutesCompileModal.js":
/*!************************************************************************************!*\
  !*** ./client/src/pages/2400-safety/components/modals/2400-MinutesCompileModal.js ***!
  \************************************************************************************/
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



 // Renamed import

// --- Style Definitions (Copied from RiskAssessmentModal) ---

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
  fontWeight: "bold"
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
const footerStyle = {
  marginTop: "20px",
  textAlign: "right"
};
// --- End Style Definitions ---

// Minutes Compile Modal Implementation
const MinutesCompileModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";
  const chatbot_id = modalProps?.config?.chatbot_id; // Extract chatbot_id
  const chatbot_endpoint = modalProps?.config?.chatbot_endpoint; // Extract endpoint if available

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [submitStatus, setSubmitStatus] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
    message: '',
    type: ''
  }); // 'success' or 'error'

  // State for form fields (mirrored from RiskAssessmentModal for structure)
  // TODO: Adjust these fields based on actual requirements for Minutes Compile
  const [category, setCategory] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Safety"); // Example: Might need Meeting Type?
  const [company, setCompany] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [project, setProject] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractType, setContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractor, setContractor] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contract, setContract] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [identifier, setIdentifier] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // Example: Might need Meeting ID?
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for the client instance
  const [previousMinutesFile, setPreviousMinutesFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for Previous Minutes file
  const [transcriptFile, setTranscriptFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for Transcript file

  // Placeholder state for dropdown options (mirrored)
  // TODO: Adjust or remove based on actual requirements
  const [companyOptions, setCompanyOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [projectOptions, setProjectOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractorOptions, setContractorOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractOptions, setContractOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [identifierOptions, setIdentifierOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]); // Example: Meeting ID options?

  // Initialize Supabase client
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[MinutesCompileModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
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
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch dropdown options (mirrored - adjust as needed)
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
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
    };
    const fetchDistinctOptions = async (tableName, columnName, setter) => {
      // ... (fetching logic copied from RiskAssessmentModal) ...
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
    };

    // Fetch data for dropdowns (adjust/remove as needed for Minutes Compile)
    fetchTableOptions('companies', 'id', 'name', setCompanyOptions);
    fetchTableOptions('projects', 'id', 'name', setProjectOptions);
    fetchTableOptions('contractors', 'id', 'name', setContractorOptions);
    fetchTableOptions('contracts', 'id', 'contract_number', setContractOptions);
    fetchDistinctOptions('contracts', 'contract_type', setContractTypeOptions);

    // TODO: Fetch Identifiers (e.g., Meeting IDs) if needed
    console.log("TODO: Fetch Identifier options for Minutes Compile from Supabase");
    setIdentifierOptions([{
      id: 'meeting1',
      name: 'Meeting Alpha (Placeholder)'
    }]);
  }, [supabaseClient]);

  // File input handlers
  const handlePreviousMinutesChange = event => {
    setPreviousMinutesFile(event.target.files[0]);
  };
  const handleTranscriptChange = event => {
    setTranscriptFile(event.target.files[0]);
  };
  const handleSubmit = async event => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({
      message: '',
      type: ''
    }); // Clear previous status

    if (!chatbot_id) {
      console.error("Error: chatbot_id is missing from modalProps.config");
      setSubmitStatus({
        message: 'Configuration error: Chatbot ID is missing.',
        type: 'error'
      });
      setIsSubmitting(false);
      return;
    }

    // TODO: Determine the correct API endpoint.
    // const apiUrl = chatbot_endpoint || `YOUR_FLOWISE_N8N_ENDPOINT/${chatbot_id}`; // Replace with actual logic
    const apiUrl = `http://localhost:3001/api/flowise/${chatbot_id}`; // Example placeholder endpoint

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
        body: formData
      });
      if (!response.ok) {
        const errorBody = await response.text();
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }
      const result = await response.json(); // Or response.text()

      console.log("Flowise/n8n API Success Response:", result);
      // TODO: Process the result (e.g., display compiled minutes, provide download link)
      setSubmitStatus({
        message: 'Minutes compiled successfully! (Placeholder)',
        type: 'success'
      });
      // Example: Maybe the API returns a URL to the compiled document
      // if (result.documentUrl) {
      //   setSubmitStatus({ message: `Minutes ready: <a href="${result.documentUrl}" target="_blank">Download</a>`, type: 'success' });
      // }

      // Optionally close modal on success
      // setTimeout(closeModal, 3000);
    } catch (error) {
      console.error("Error submitting Minutes Compile:", error);
      setSubmitStatus({
        message: `Submission failed: ${error.message}`,
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Minutes Compile"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      id: "A-2400-03-01-minutesCompileForm",
      onSubmit: handleSubmit,
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-01-category",
          style: labelStyle,
          children: "Category/Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-category",
          value: category,
          onChange: e => setCategory(e.target.value)
          // Consider if this should be disabled or have different options
          ,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Safety",
            children: "Safety Meeting"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Progress",
            children: "Progress Meeting"
          })]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-01-company",
          style: labelStyle,
          children: "Company"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-company",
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
          htmlFor: "A-2400-03-01-project",
          style: labelStyle,
          children: "Project"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-project",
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
          htmlFor: "A-2400-03-01-contractType",
          style: labelStyle,
          children: "Contract Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-contractType",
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
          htmlFor: "A-2400-03-01-contractor",
          style: labelStyle,
          children: "Contractor"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-contractor",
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
          htmlFor: "A-2400-03-01-contract",
          style: labelStyle,
          children: "Contract"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-contract",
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
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-01-identifier",
          style: labelStyle,
          children: "Meeting Identifier"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-01-identifier",
          value: identifier,
          onChange: e => setIdentifier(e.target.value),
          required: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "",
            disabled: true,
            children: "Select Meeting ID..."
          }), identifierOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: opt.id,
            children: opt.name
          }, opt.id))]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-01-previousMinutes",
          style: labelStyle,
          children: "Previous Minutes"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "file",
          id: "A-2400-03-01-previousMinutes",
          style: fileInputStyle,
          onChange: handlePreviousMinutesChange
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-01-transcript",
          style: labelStyle,
          children: "Transcript"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "file",
          id: "A-2400-03-01-transcript",
          style: fileInputStyle,
          onChange: handleTranscriptChange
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
          children: isSubmitting ? 'Compiling...' : 'Compile'
        })]
      }), submitStatus.message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          marginTop: '15px',
          padding: '10px',
          borderRadius: '4px',
          backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da',
          color: submitStatus.type === 'success' ? '#155724' : '#721c24',
          border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          // Allow HTML rendering for links etc. if needed (use with caution)
          // dangerouslySetInnerHTML={{ __html: submitStatus.message }}
        },
        children: submitStatus.message
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (MinutesCompileModal);

/***/ })

}]);
//# sourceMappingURL=SafetyMinutesCompileModal.SafetyMinutesCompileModal.9539611d2fd5e0f9f5c6.chunk.js.map