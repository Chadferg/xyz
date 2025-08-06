"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["EditModal"],{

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

/***/ "./client/src/pages/0170-modal-management/components/0170-EditModal.js":
/*!*****************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-EditModal.js ***!
  \*****************************************************************************/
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

 // Assuming base Modal component

 // Import the update function

// Basic styling (reuse or adapt from AddNewModal)

const styles = {
  formGroup: {
    marginBottom: '15px'
  },
  label: {
    display: 'block',
    marginBottom: '5px',
    fontWeight: 'bold'
  },
  input: {
    width: '100%',
    padding: '8px',
    boxSizing: 'border-box'
  },
  inputDisabled: {
    width: '100%',
    padding: '8px',
    boxSizing: 'border-box',
    backgroundColor: '#eee',
    cursor: 'not-allowed'
  },
  select: {
    width: '100%',
    padding: '8px',
    boxSizing: 'border-box'
  },
  buttonGroup: {
    marginTop: '20px',
    textAlign: 'right'
  },
  button: {
    marginLeft: '10px',
    padding: '8px 15px'
  },
  error: {
    color: 'red',
    fontSize: '0.9em',
    marginTop: '5px'
  },
  commandTextArea: {
    width: '100%',
    minHeight: '80px',
    fontFamily: 'monospace',
    fontSize: '0.9em',
    padding: '5px',
    boxSizing: 'border-box',
    marginBottom: '10px',
    wordBreak: 'break-all',
    backgroundColor: '#f0f0f0'
  }
};
const EditModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  const {
    onSuccess,
    initialData
  } = modalProps; // Get callback and initial data

  // Form state
  const [modalKey, setModalKey] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(''); // Will be set from initialData and disabled
  const [displayName, setDisplayName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [componentPath, setComponentPath] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [description, setDescription] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [targetPagePrefix, setTargetPagePrefix] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [targetState, setTargetState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [chatbotId, setChatbotId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [integrationType, setIntegrationType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('None');
  const [interactionStyle, setInteractionStyle] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('None');
  const [isLegacy, setIsLegacy] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false); // Keep track of legacy status if needed
  const [errors, setErrors] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({});
  const [status, setStatus] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
    message: '',
    type: 'idle'
  }); // idle, loading, success, error

  // Pre-populate form when initialData is available
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (initialData) {
      setModalKey(initialData.modal_key || '');
      setDisplayName(initialData.display_name || '');
      setComponentPath(initialData.component_path || '');
      setDescription(initialData.description || '');
      setTargetPagePrefix(initialData.target_page_prefix || '');
      setTargetState(initialData.target_state || '');
      setChatbotId(initialData.chatbot_id || '');
      setIntegrationType(initialData.integration_type || 'None');
      setInteractionStyle(initialData.interaction_style || 'None');
      setIsLegacy(initialData.is_legacy || false);
    }
  }, [initialData]);
  const validateForm = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    const newErrors = {};
    // Don't validate modalKey as it's disabled
    if (!displayName.trim()) newErrors.displayName = 'Display Name is required.';
    if (!componentPath.trim()) {
      newErrors.componentPath = 'Component Path is required (e.g., @pages/...).';
    } else if (!componentPath.startsWith('@')) {
      newErrors.componentPath = 'Path should likely start with an alias (e.g., @pages/, @components/).';
    }
    if (targetPagePrefix.trim() && !/^\d{4}$/.test(targetPagePrefix.trim())) {
      newErrors.targetPagePrefix = 'If provided, Prefix must be 4 digits.';
    }
    if (integrationType !== 'None' && !chatbotId.trim()) {
      newErrors.chatbotId = 'Chatbot ID is required for selected Integration Type.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [displayName, componentPath, targetPagePrefix, integrationType, chatbotId]);
  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async event => {
    event.preventDefault();
    setStatus({
      message: '',
      type: 'idle'
    });
    if (!validateForm()) {
      return;
    }
    if (!initialData?.modal_key) {
      setStatus({
        message: 'Error: Original Modal Key not found.',
        type: 'error'
      });
      return;
    }
    setStatus({
      message: 'Updating configuration...',
      type: 'loading'
    });

    // Construct only the fields that can be updated
    const updatedData = {
      display_name: displayName.trim(),
      component_path: componentPath.trim(),
      description: description.trim() || null,
      target_page_prefix: targetPagePrefix.trim() || null,
      target_state: targetState.trim() || null,
      chatbot_id: chatbotId.trim() || null,
      integration_type: integrationType,
      interaction_style: interactionStyle
      // is_legacy is likely not editable, but include if needed
      // is_legacy: isLegacy
    };
    try {
      // Pass the original modalKey to identify the record to update
      await (0,_services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__.updateModalConfiguration)(initialData.modal_key, updatedData);
      setStatus({
        message: 'Configuration updated successfully!',
        type: 'success'
      });
      setTimeout(() => {
        closeModal();
        if (onSuccess) {
          onSuccess(); // Refresh the list
        }
      }, 1500);
    } catch (error) {
      console.error("Error updating modal configuration:", error);
      setStatus({
        message: `Error: ${error.message}`,
        type: 'error'
      });
    }
  }, [validateForm, initialData, displayName, componentPath, description, targetPagePrefix, targetState, chatbotId, integrationType, interactionStyle, closeModal, onSuccess]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("h2", {
      children: "Edit Modal Configuration"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("form", {
      onSubmit: handleSubmit,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "modalKey",
          style: styles.label,
          children: "Modal Key (Identifier - Cannot Edit):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "modalKey",
          value: modalKey,
          style: styles.inputDisabled // Use disabled style
          ,
          readOnly: true // Make it read-only
          ,
          disabled: true // Disable interaction
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "displayName",
          style: styles.label,
          children: "Display Name:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "displayName",
          value: displayName,
          onChange: e => setDisplayName(e.target.value),
          style: styles.input,
          placeholder: "e.g., Risk Assessment",
          "aria-describedby": "displayNameError"
        }), errors.displayName && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          id: "displayNameError",
          style: styles.error,
          children: errors.displayName
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "componentPath",
          style: styles.label,
          children: "Component Path (using alias):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "componentPath",
          value: componentPath,
          onChange: e => setComponentPath(e.target.value),
          style: styles.input,
          placeholder: "e.g., @pages/2400-safety/components/modals/2400-RiskAssessmentModal.js",
          "aria-describedby": "componentPathError"
        }), errors.componentPath && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          id: "componentPathError",
          style: styles.error,
          children: errors.componentPath
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "description",
          style: styles.label,
          children: "Description (Optional):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("textarea", {
          id: "description",
          value: description,
          onChange: e => setDescription(e.target.value),
          style: {
            ...styles.input,
            height: '60px'
          },
          placeholder: "Briefly describe the modal's purpose"
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "targetPagePrefix",
          style: styles.label,
          children: "Target Page Prefix (Optional, e.g., 2400):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "targetPagePrefix",
          value: targetPagePrefix,
          onChange: e => setTargetPagePrefix(e.target.value),
          maxLength: "4",
          style: styles.input,
          "aria-describedby": "targetPagePrefixError"
        }), errors.targetPagePrefix && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          id: "targetPagePrefixError",
          style: styles.error,
          children: errors.targetPagePrefix
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "targetState",
          style: styles.label,
          children: "Target State (Optional, e.g., Workspace):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "targetState",
          value: targetState,
          onChange: e => setTargetState(e.target.value),
          style: styles.input,
          placeholder: "Workspace, Upsert, Agents, etc."
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "integrationType",
          style: styles.label,
          children: "Integration Type:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "integrationType",
          value: integrationType,
          onChange: e => setIntegrationType(e.target.value),
          style: styles.select,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "None",
            children: "None"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Flowise",
            children: "Flowise"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "n8n",
            children: "n8n"
          })]
        })]
      }), integrationType !== 'None' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("label", {
          htmlFor: "interactionStyle",
          style: styles.label,
          children: "Interaction Style:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("select", {
          id: "interactionStyle",
          value: interactionStyle,
          onChange: e => setInteractionStyle(e.target.value),
          style: styles.select,
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "Input Form",
            children: "Input Form"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "No Input Form",
            children: "No Input Form"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("option", {
            value: "None",
            children: "None"
          })]
        })]
      }), integrationType !== 'None' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.formGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("label", {
          htmlFor: "chatbotId",
          style: styles.label,
          children: [integrationType === 'n8n' ? 'n8n Flow ID:' : 'Flowise Agent/Flow ID:', " (Required if Integrated)"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("input", {
          type: "text",
          id: "chatbotId",
          value: chatbotId,
          onChange: e => setChatbotId(e.target.value),
          style: styles.input,
          "aria-describedby": "chatbotIdError"
        }), errors.chatbotId && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("span", {
          id: "chatbotIdError",
          style: styles.error,
          children: errors.chatbotId
        })]
      }), status.message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("div", {
        style: {
          ...styles.formGroup,
          color: status.type === 'error' ? 'red' : 'green'
        },
        children: status.message
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsxs)("div", {
        style: styles.buttonGroup,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "button",
          onClick: closeModal,
          style: styles.button,
          disabled: status.type === 'loading',
          children: "Cancel"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_4__.jsx)("button", {
          type: "submit",
          style: {
            ...styles.button,
            fontWeight: 'bold'
          },
          disabled: status.type === 'loading',
          children: status.type === 'loading' ? 'Updating...' : 'Update Configuration'
        })]
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (EditModal);

/***/ })

}]);
//# sourceMappingURL=EditModal.EditModal.7efef1c3f7b4803453b6.chunk.js.map