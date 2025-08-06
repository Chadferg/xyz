"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["SafetyRiskAssessmentModal"],{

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

/***/ "./client/src/pages/2400-safety/components/modals/2400-RiskAssessmentModal.js":
/*!************************************************************************************!*\
  !*** ./client/src/pages/2400-safety/components/modals/2400-RiskAssessmentModal.js ***!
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

// --- Style Definitions ---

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

// Actual Risk Assessment Modal Implementation
const RiskAssessmentModal = _ref => {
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

  // State for form fields based on legacy handler
  const [category, setCategory] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Safety"); // Fixed based on handler logic?
  const [company, setCompany] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [project, setProject] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractType, setContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractor, setContractor] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contract, setContract] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [identifier, setIdentifier] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [supabaseClient, setSupabaseClient] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null); // State for the client instance

  // Placeholder state for dropdown options
  const [companyOptions, setCompanyOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [projectOptions, setProjectOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractTypeOptions, setContractTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractorOptions, setContractorOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [contractOptions, setContractOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [identifierOptions, setIdentifierOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);

  // Initialize Supabase client
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true; // Flag to prevent state update if component unmounts
    const initializeClient = async () => {
      try {
        console.log("[RiskAssessmentModal] Attempting to get Supabase client...");
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
        console.log("[RiskAssessmentModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[RiskAssessmentModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[RiskAssessmentModal] Failed to get valid Supabase client instance or component unmounted.");
          // Optionally set an error state here to inform the user
        }
      } catch (error) {
        console.error("[RiskAssessmentModal] Error initializing Supabase client:", error);
        // Optionally set an error state here
      }
    };
    initializeClient();
    return () => {
      isMounted = false;
    }; // Cleanup function
  }, []); // Run only once on mount

  // Fetch dropdown options *after* Supabase client is initialized
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      // Add explicit check for .from
      console.log("[RiskAssessmentModal] Supabase client not ready or invalid for fetching options.");
      return; // Don't fetch if client is not initialized or invalid
    }
    console.log("[RiskAssessmentModal] Supabase client is ready, fetching dropdown options...");

    // Helper function to fetch from a given table
    const fetchTableOptions = async (tableName, idCol, nameCol, setter) => {
      let isEffectMounted = true; // Cleanup flag for this async operation
      try {
        console.log(`Fetching options for ${tableName}...`);
        const {
          data,
          error
        } = await supabaseClient // Use the client instance from state
        .from(tableName).select(`${idCol}, ${nameCol}`);
        if (error) {
          console.error(`Supabase error fetching ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched ${tableName} data:`, data);
        // Map data for select options only if component is still mounted
        if (isEffectMounted) {
          setter(data ? data.map(item => ({
            id: item[idCol],
            name: item[nameCol]
          })) : []);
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
        const {
          data,
          error
        } = await supabaseClient // Use the client instance from state
        .from(tableName).select(columnName);
        if (error) {
          console.error(`Supabase error fetching distinct ${columnName} from ${tableName}:`, error);
          throw error;
        }
        console.log(`Fetched distinct ${columnName} data:`, data);
        // Get unique values and map them only if component is still mounted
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
    setIdentifierOptions([{
      id: 'id1',
      name: 'Identifier Alpha (Placeholder)'
    }]);
  }, [supabaseClient]); // Re-run this effect when supabaseClient is set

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

    // TODO: Determine the correct API endpoint. Use chatbot_endpoint if provided, otherwise construct or use a default.
    // const apiUrl = chatbot_endpoint || `YOUR_FLOWISE_N8N_ENDPOINT/${chatbot_id}`; // Replace with actual logic
    const apiUrl = `http://localhost:3001/api/flowise/${chatbot_id}`; // Example placeholder endpoint

    const payload = {
      // Structure the payload according to your Flowise/n8n workflow expectations
      question: "Generate Risk Assessment",
      // Or derive from form/config
      overrideConfig: {
        // Pass form data here, matching the expected variables in your Flowise/n8n flow
        category,
        company_id: company,
        // Assuming ID is sent
        project_id: project,
        // Assuming ID is sent
        contract_type: contractType,
        contractor_id: contractor,
        // Assuming ID is sent
        contract_id: contract,
        // Assuming ID is sent
        identifier,
        // Add any other relevant data
        triggerPage
      }
    };
    console.log("Submitting to Flowise/n8n:", apiUrl);
    console.log("Payload:", JSON.stringify(payload, null, 2));
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // Add any necessary Authorization headers (e.g., JWT token)
          // 'Authorization': `Bearer ${your_token}`
        },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errorBody = await response.text(); // Read error body as text
        console.error("API Error Response:", errorBody);
        throw new Error(`API request failed with status ${response.status}: ${errorBody}`);
      }
      const result = await response.json(); // Or response.text() if it's not JSON

      console.log("Flowise/n8n API Success Response:", result);
      // TODO: Process the result - display it, update state, etc.
      setSubmitStatus({
        message: 'Risk assessment generated successfully! (Placeholder)',
        type: 'success'
      });
      // Example: Displaying a text response
      // if (result.text) {
      //   setSubmitStatus({ message: `API Response: ${result.text}`, type: 'success' });
      // }

      // Optionally close modal on success after a delay
      // setTimeout(closeModal, 2000);
    } catch (error) {
      console.error("Error submitting to Flowise/n8n:", error);
      setSubmitStatus({
        message: `Submission failed: ${error.message}`,
        type: 'error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Risk Assessment"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      id: "A-riskAssessmentForm",
      onSubmit: handleSubmit,
      style: formStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-category",
          style: labelStyle,
          children: "Category"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("select", {
          style: selectStyle,
          id: "A-2400-03-03-category",
          value: category,
          onChange: e => setCategory(e.target.value),
          disabled: true,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Safety",
            children: "Safety"
          })
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-company",
          style: labelStyle,
          children: "Company"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-company",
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-project",
          style: labelStyle,
          children: "Project"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-project",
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-contractType",
          style: labelStyle,
          children: "Contract Type"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-contractType",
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-contractor",
          style: labelStyle,
          children: "Contractor"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-contractor",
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-contract",
          style: labelStyle,
          children: "Contract"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-contract",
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "A-2400-03-03-identifier",
          style: labelStyle,
          children: "Identifier"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2400-03-03-identifier",
          value: identifier,
          onChange: e => setIdentifier(e.target.value),
          required: true,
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
        style: footerStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: secondaryButtonStyle,
          onClick: closeModal,
          children: "Close"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "submit",
          style: primaryButtonStyle,
          children: isSubmitting ? 'Generating...' : 'Generate'
        })]
      }), submitStatus.message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          marginTop: '15px',
          padding: '10px',
          borderRadius: '4px',
          backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da',
          // Green for success, Red for error
          color: submitStatus.type === 'success' ? '#155724' : '#721c24',
          // Dark text colors
          border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
        },
        children: submitStatus.message
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (RiskAssessmentModal);

/***/ })

}]);
//# sourceMappingURL=SafetyRiskAssessmentModal.SafetyRiskAssessmentModal.9ba5b6049ad7dc252514.chunk.js.map