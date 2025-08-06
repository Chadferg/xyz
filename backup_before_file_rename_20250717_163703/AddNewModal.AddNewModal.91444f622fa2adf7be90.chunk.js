"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["AddNewModal"],{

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

/***/ "./client/src/pages/0170-modal-management/components/0170-AddNewModal.js":
/*!*******************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-AddNewModal.js ***!
  \*******************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/components/0170-Modal */ "./client/src/components/modal/components/0170-Modal.js");
/* harmony import */ var _components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var _services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../services/modalConfigService.js */ "./client/src/services/modalConfigService.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

 // Base modal structure

 // Use relative path instead of alias
// Assuming a utility exists to fetch Supabase data - replace with actual import if needed for validation
// import { getSupabaseData } from '@utils/supabaseClient';

// Define styles as JS objects (or import from a shared style file if preferred)

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '15px'
};
const labelStyle = {
  fontWeight: 'bold',
  marginBottom: '5px',
  display: 'block' // Ensure labels take full width
};
const inputStyle = {
  padding: '8px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  width: 'calc(100% - 18px)',
  // Adjust width considering padding and border
  marginBottom: '10px' // Add some space below inputs
};
const selectStyle = {
  padding: '8px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  width: '100%',
  marginBottom: '10px'
};
const buttonContainerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  // Space out buttons
  marginTop: '20px'
};
const buttonStyle = {
  padding: '10px 15px',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer'
};
const primaryButtonStyle = {
  ...buttonStyle,
  backgroundColor: '#007bff',
  color: 'white'
};
const secondaryButtonStyle = {
  ...buttonStyle,
  backgroundColor: '#6c757d',
  color: 'white'
};
const confirmationStyle = {
  marginTop: '20px',
  padding: '15px',
  border: '1px solid #ccc',
  borderRadius: '5px',
  backgroundColor: '#f8f9fa'
};
const codeBlockStyle = {
  backgroundColor: '#e9ecef',
  padding: '10px',
  borderRadius: '4px',
  fontFamily: 'monospace',
  whiteSpace: 'pre-wrap',
  // Allow wrapping
  wordBreak: 'break-all',
  // Break long words/strings
  marginTop: '10px'
};
const AddNewModal = _ref => {
  let {
    onSuccess
  } = _ref;
  // Receive onSuccess callback (refreshModals)
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const [step, setStep] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(1); // 1: Form, 2: Confirmation

  // Form State
  const [modalName, setModalName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [pagePrefix, setPagePrefix] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [targetState, setTargetState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [sequence, setSequence] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(10); // Default sequence
  const [modalType, setModalType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('React'); // Default to React
  const [interactionStyle, setInteractionStyle] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Input Form'); // Default
  const [flowOrAgentId, setFlowOrAgentId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [componentPath, setComponentPath] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // Needed for React type

  // Derived state for confirmation/generation
  const [generatedModalKey, setGeneratedModalKey] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [generatedDisplayName, setGeneratedDisplayName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [clinePrompt, setClinePrompt] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // State to hold the generated prompt for Cline
  const [isSubmitting, setIsSubmitting] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false); // State for loading indicator
  const [errorMessage, setErrorMessage] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // State for error messages

  // Generate modal key and display name when moving to confirmation
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (step === 2) {
      // Example Key Generation (adjust logic as needed)
      // Format: A-<PagePrefix>-<SequencePadded>-<TargetStateSimplified>-modal-<NameSimplified>
      const sequencePadded = String(sequence).padStart(2, '0');
      const targetStateSimplified = targetState.toLowerCase().replace(/[^a-z0-9]/g, '') || 'default';
      const nameSimplified = modalName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const key = `A-${pagePrefix}-${sequencePadded}-${targetStateSimplified}-modal-${nameSimplified}`;
      setGeneratedModalKey(key);
      setGeneratedDisplayName(modalName); // Use the entered name directly for display
    }
  }, [step, pagePrefix, sequence, targetState, modalName]);
  const handleNext = e => {
    e.preventDefault(); // Prevent default form submission
    // TODO: Add validation logic here
    if (!modalName || !pagePrefix || !targetState) {
      alert("Please fill in Modal Name, Page Prefix, and Target State.");
      return;
    }
    if (modalType === 'React' && !componentPath) {
      alert("Please provide the Component Path for React modals.");
      return;
    }
    if ((interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && !flowOrAgentId) {
      alert("Please provide the Flowise/n8n ID for integration modals.");
      return;
    }
    setStep(2); // Move to confirmation step
  };
  const handleBack = () => {
    setStep(1); // Go back to form
  };

  // Helper function to derive PascalCase component name from path
  const getComponentNameFromPath = path => {
    if (!path) return 'NewModalComponent';
    // Extract filename after the last '/'
    const filenameWithPrefix = path.substring(path.lastIndexOf('/') + 1).replace('.js', '');
    // Remove potential numerical prefix like 'XXXX-' if present before converting
    const filename = filenameWithPrefix.replace(/^\d+-/, '');
    // Convert kebab-case or snake_case to PascalCase (simplified)
    return filename.split(/[-_]/).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('');
  };

  // Helper function to guess the page component path (adjust if needed)
  const getTargetPageComponentPath = prefix => {
    // This is a placeholder - needs a reliable way to map prefix to page component path
    // For now, returning a generic placeholder path
    console.warn("Target page component path determination needs implementation.");
    return `client/src/pages/${prefix}-<page-name>/components/${prefix}-<page-name>-page.js`; // Placeholder
  };

  // This function is called when the user confirms in the UI.
  // It saves the config to DB and then prepares the prompt for Cline.
  const handleConfirmAndNotify = async () => {
    setIsSubmitting(true);
    setErrorMessage(''); // Clear previous errors

    const newConfigData = {
      modal_key: generatedModalKey,
      display_name: generatedDisplayName,
      target_page_prefix: pagePrefix,
      target_state: targetState,
      sequence: sequence,
      component_path: modalType === 'React' ? componentPath : null,
      chatbot_id: flowOrAgentId || null,
      is_legacy: modalType === 'Legacy',
      interaction_style: interactionStyle,
      // Determine integration_type based on interaction_style
      integration_type: interactionStyle === 'Input Form' || interactionStyle === 'No Input Form' ? 'flowise' : null // Assuming flowise, adjust if n8n is possible
    };
    try {
      const addedConfig = await (0,_services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__.addModalConfiguration)(newConfigData);
      console.log('Modal configuration added successfully:', addedConfig);

      // --- Generate Prompt for Cline ---
      const componentName = getComponentNameFromPath(componentPath);
      const targetPageComponentPath = getTargetPageComponentPath(pagePrefix); // Use helper

      const prompt = `Okay Cline, the modal configuration for '${generatedModalKey}' has been added to the database. Please perform the following steps:

1.  **Create Component File:**
    *   Path: \`${componentPath ? `client/src/${componentPath.replace(/^@\/?/, '')}` : 'N/A (Not a React Component)'}\`
    *   Content (if React component):
        \`\`\`javascript
        import React from 'react';
        import Modal from '@components/modal/components/0170-Modal';
        import { useModal } from '@components/modal/hooks/0170-useModal';

        const ${componentName} = ({ modalProps }) => {
          const { closeModal } = useModal();
          // Destructure expected props passed via openModal's second argument
          const { chatbot_id, /* add other expected props here */ } = modalProps || {};

          console.log("Modal Props Received in ${componentName}:", modalProps);

          // TODO: Implement modal content and logic here
          // Example: Use chatbot_id if provided: {chatbot_id || 'N/A'}

          return (
            <Modal>
              <h2>${generatedDisplayName}</h2>
              <p>Modal Key: ${generatedModalKey}</p>
              <p>Component Path: ${componentPath || 'N/A'}</p>
              {/* --- Add modal body content below --- */}


              {/* --- Add modal body content above --- */}
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Close</button>
              {/* Add other buttons like Submit if needed */}
            </Modal>
          );
        };

        export default ${componentName};
        \`\`\`

2.  **Add Trigger Button:**
    *   Target Page Component: \`${targetPageComponentPath}\` (Verify this path is correct for page prefix ${pagePrefix})
    *   Add the following import to the top of the target page component:
        \`import { useModal } from '@components/modal/hooks/0170-useModal';\`
    *   Add the following hook call inside the component function:
        \`const { openModal } = useModal();\`
    *   Add the following button code where the trigger should be placed (e.g., near the element related to target state "${targetState}"):
        \`\`\`jsx
        <button
          type="button"
          className="btn btn-primary" // Or other appropriate classes
          onClick={() => openModal('${generatedModalKey}', { /* Pass any required props here */ ${flowOrAgentId ? `chatbot_id: '${flowOrAgentId}'` : ''} })}
        >
          ${generatedDisplayName} {/* Or a more concise button text */}
        </button>
        \`\`\`

3.  **Rebuild:** After completing the above steps, remind the user that a rebuild is needed: \`cd client && npm run build\`

Please confirm once these steps are complete.`;
      setClinePrompt(prompt); // Store the generated prompt
      setStep(3); // Move to final step showing the prompt
    } catch (error) {
      console.error("Error adding modal configuration:", error);
      setErrorMessage(`Failed to add configuration: ${error.message || 'Unknown error'}`);
      // Stay on step 2 (confirmation) to show the error
    } finally {
      setIsSubmitting(false);
    }
  };
  const renderForm = () => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
    onSubmit: handleNext,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      style: labelStyle,
      htmlFor: "modal-name",
      children: "Modal Name (Display Name):"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
      id: "modal-name",
      type: "text",
      style: inputStyle,
      value: modalName,
      onChange: e => setModalName(e.target.value),
      placeholder: "e.g., Submit Safety Report",
      required: true
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      style: labelStyle,
      htmlFor: "page-prefix",
      children: "Target Page Prefix:"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
      id: "page-prefix",
      type: "text",
      style: inputStyle,
      value: pagePrefix,
      onChange: e => setPagePrefix(e.target.value),
      placeholder: "e.g., 2400",
      required: true
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      style: labelStyle,
      htmlFor: "target-state",
      children: "Target State:"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
      id: "target-state",
      type: "text",
      style: inputStyle,
      value: targetState,
      onChange: e => setTargetState(e.target.value),
      placeholder: "e.g., SubmitReportButton",
      required: true
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      style: labelStyle,
      htmlFor: "sequence",
      children: "Sequence:"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
      id: "sequence",
      type: "number",
      style: inputStyle,
      value: sequence,
      onChange: e => setSequence(parseInt(e.target.value, 10)),
      min: "0",
      required: true
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
      style: labelStyle,
      htmlFor: "modal-type",
      children: "Modal Type:"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
      id: "modal-type",
      style: selectStyle,
      value: modalType,
      onChange: e => setModalType(e.target.value),
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
        value: "React",
        children: "React Component"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
        value: "Legacy",
        children: "Legacy JS"
      })]
    }), modalType === 'React' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
        style: labelStyle,
        htmlFor: "component-path",
        children: "Component Path:"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
        id: "component-path",
        type: "text",
        style: inputStyle,
        value: componentPath,
        onChange: e => setComponentPath(e.target.value),
        placeholder: "e.g., @components/modal/specific-modals/0170-NewModal.js",
        required: modalType === 'React'
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
        style: labelStyle,
        htmlFor: "interaction-style",
        children: "Interaction Style:"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
        id: "interaction-style",
        style: selectStyle,
        value: interactionStyle,
        onChange: e => setInteractionStyle(e.target.value),
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
          value: "Standard",
          children: "Standard React Modal"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
          value: "Input Form",
          children: "Integration - Input Form"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
          value: "No Input Form",
          children: "Integration - No Input Form"
        })]
      })]
    }), (interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.Fragment, {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
        style: labelStyle,
        htmlFor: "flow-agent-id",
        children: "Flowise/n8n ID:"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
        id: "flow-agent-id",
        type: "text",
        style: inputStyle,
        value: flowOrAgentId,
        onChange: e => setFlowOrAgentId(e.target.value),
        placeholder: "Enter the Flowise Chatflow ID or n8n Webhook Path ID",
        required: interactionStyle !== 'Standard'
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: buttonContainerStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
        type: "button",
        style: secondaryButtonStyle,
        onClick: closeModal,
        children: "Cancel"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
        type: "submit",
        style: primaryButtonStyle,
        children: "Next: Review"
      })]
    })]
  });
  const renderConfirmation = () => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
    style: confirmationStyle,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
      children: "Review New Modal Configuration"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
      children: "Please review the details below. A unique Modal Key will be generated."
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("ul", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Display Name:"
        }), " ", generatedDisplayName]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Target Page Prefix:"
        }), " ", pagePrefix]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Target State:"
        }), " ", targetState]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Sequence:"
        }), " ", sequence]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Modal Type:"
        }), " ", modalType]
      }), modalType === 'React' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Component Path:"
        }), " ", componentPath]
      }), modalType === 'React' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Interaction Style:"
        }), " ", interactionStyle]
      }), (interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Flowise/n8n ID:"
        }), " ", flowOrAgentId]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("li", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("strong", {
          children: "Generated Modal Key:"
        }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("code", {
          children: generatedModalKey
        })]
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
      children: "If correct, click \"Confirm and Notify Cline\"."
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      style: buttonContainerStyle,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
        type: "button",
        style: secondaryButtonStyle,
        onClick: handleBack,
        children: "Back"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
        type: "button",
        style: primaryButtonStyle,
        onClick: handleConfirmAndNotify,
        children: "Confirm and Notify Cline"
      })]
    })]
  });
  const renderNotifyStep = () => {
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h3", {
        children: "Modal Configuration Saved!"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("p", {
        children: "The configuration has been saved to the database. Please copy the following instructions and send them to Cline in the chat to create the necessary code:"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: codeBlockStyle,
        children: clinePrompt
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: buttonContainerStyle,
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          style: primaryButtonStyle,
          onClick: () => {
            closeModal();
            if (onSuccess) onSuccess(); // Call the refresh callback if provided
          },
          children: "Close"
        })
      })]
    });
  };
  return (
    /*#__PURE__*/
    // Using showCloseButton={false} as we have explicit Cancel/Close buttons
    (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
      showCloseButton: false,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
        children: "Add New Modal Configuration"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: formStyle,
        children: [step === 1 && renderForm(), step === 2 && renderConfirmation(), step === 3 && renderNotifyStep()]
      })]
    })
  );
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (AddNewModal);

/***/ })

}]);
//# sourceMappingURL=AddNewModal.AddNewModal.91444f622fa2adf7be90.chunk.js.map