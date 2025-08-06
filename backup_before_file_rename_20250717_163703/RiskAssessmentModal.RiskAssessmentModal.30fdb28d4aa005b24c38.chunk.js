"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["RiskAssessmentModal"],{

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

/***/ "./client/src/pages/2025-quantity-surveying/components/modals/2025-RiskAssessmentModal.js":
/*!************************************************************************************************!*\
  !*** ./client/src/pages/2025-quantity-surveying/components/modals/2025-RiskAssessmentModal.js ***!
  \************************************************************************************************/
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


 // Corrected path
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
  fontSize: "0.9rem" // Smaller font size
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
  fontSize: "0.9rem" // Smaller font size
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

// Actual Quantity Surveying Risk Assessment Modal Implementation
const QuantitySurveyingRiskAssessmentModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const triggerPage = modalProps?.triggerPage || "Unknown Page";

  // State for form fields based on legacy handler
  const [category, setCategory] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("Quantity Surveying"); // Updated category
  const [company, setCompany] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [project, setProject] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractType, setContractType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contractor, setContractor] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [contract, setContract] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [riskAssessmentScope, setRiskAssessmentScope] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // Renamed for clarity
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
        console.log("[QuantitySurveyingRiskAssessmentModal] Attempting to get Supabase client..."); // Updated log
        const client = await _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__["default"].getSupabase();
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
    return () => {
      isMounted = false;
    }; // Cleanup function
  }, []); // Run only once on mount

  // Fetch dropdown options *after* Supabase client is initialized
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabaseClient || typeof supabaseClient.from !== 'function') {
      // Add explicit check for .from
      console.log("[QuantitySurveyingRiskAssessmentModal] Supabase client not ready or invalid for fetching options."); // Updated log
      return; // Don't fetch if client is not initialized or invalid
    }
    console.log("[QuantitySurveyingRiskAssessmentModal] Supabase client is ready, fetching dropdown options..."); // Updated log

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

  const handleSubmit = event => {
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
      triggerPage
    });
    // TODO: Implement actual Flowise API call or interaction
    alert("Submit logic placeholder - check console for data.");
    // closeModal(); // Optionally close modal on submit
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      style: {
        color: "#000000",
        marginBottom: "20px"
      },
      children: "Quantity Surveying Risk Assessment "
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      id: "A-qsRiskAssessmentForm",
      onSubmit: handleSubmit,
      style: formStyle,
      children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-category",
          style: labelStyle,
          children: [" ", "Category"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-category" /* Updated ID */,
          value: category,
          onChange: e => setCategory(e.target.value),
          disabled: true,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Quantity Surveying",
            children: "Quantity Surveying"
          }), " "]
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-company",
          style: labelStyle,
          children: [" ", "Company"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-company" /* Updated ID */,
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-project",
          style: labelStyle,
          children: [" ", "Project"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-project" /* Updated ID */,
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-contractType",
          style: labelStyle,
          children: [" ", "Contract Type"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-contractType" /* Updated ID */,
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-contractor",
          style: labelStyle,
          children: [" ", "Contractor"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-contractor" /* Updated ID */,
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-contract",
          style: labelStyle,
          children: [" ", "Contract"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-contract" /* Updated ID */,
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
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-riskAssessmentScope",
          style: labelStyle,
          children: [" ", "Risk Assessment Scope"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("textarea", {
          style: textareaStyle,
          id: "A-2025-03-03-riskAssessmentScope" /* Updated ID */,
          rows: "4",
          placeholder: "Describe the scope of work for risk assessment...",
          value: riskAssessmentScope,
          onChange: e => setRiskAssessmentScope(e.target.value),
          required: true
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "A-2025-03-03-identifier",
          style: labelStyle,
          children: [" ", "Identifier"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          style: selectStyle,
          id: "A-2025-03-03-identifier" /* Updated ID */,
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
          children: "Submit "
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (QuantitySurveyingRiskAssessmentModal); // Updated export

/***/ })

}]);
//# sourceMappingURL=RiskAssessmentModal.RiskAssessmentModal.30fdb28d4aa005b24c38.chunk.js.map