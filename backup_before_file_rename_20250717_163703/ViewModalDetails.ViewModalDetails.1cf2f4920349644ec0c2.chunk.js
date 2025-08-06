"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["ViewModalDetails"],{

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

/***/ "./client/src/pages/0170-modal-management/components/0170-ViewModalDetails.js":
/*!************************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-ViewModalDetails.js ***!
  \************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var prop_types__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! prop-types */ "./client/node_modules/prop-types/index.js");
/* harmony import */ var _components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/components/0170-Modal */ "./client/src/components/modal/components/0170-Modal.js");
/* harmony import */ var _components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal.js */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");


 // Import the generic Modal component
 // For closing the modal

const ViewModalDetails = _ref => {
  let {
    modalData
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  if (!modalData) {
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      children: "Error: No modal data provided."
    });
  }

  // Basic styling for readability
  const detailStyle = {
    marginBottom: '10px',
    paddingBottom: '5px',
    borderBottom: '1px solid #eee'
  };
  const labelStyle = {
    fontWeight: 'bold',
    marginRight: '10px',
    minWidth: '150px',
    display: 'inline-block'
  };

  // Wrap the content in the Modal component
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "view-modal-details",
      style: {
        padding: '20px',
        maxHeight: '70vh',
        overflowY: 'auto'
      },
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("h2", {
        children: ["Modal Details: ", modalData.display_name, " (", modalData.modal_key, ")"]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Modal Key:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.modal_key
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Display Name:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.display_name
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Component Path:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.component_path
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Target Page Prefix:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.target_page_prefix || 'N/A'
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Target State:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.target_state || 'N/A'
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Chatbot ID:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.chatbot_id || 'N/A'
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "Type:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.is_legacy ? 'Legacy' : 'React'
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
        style: detailStyle,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          style: labelStyle,
          children: "ID:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
          children: modalData.id
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
        onClick: closeModal,
        style: {
          marginTop: '20px'
        },
        children: "Close"
      })]
    })
  });
};
ViewModalDetails.propTypes = {
  modalData: prop_types__WEBPACK_IMPORTED_MODULE_4__.shape({
    id: prop_types__WEBPACK_IMPORTED_MODULE_4__.oneOfType([prop_types__WEBPACK_IMPORTED_MODULE_4__.string, prop_types__WEBPACK_IMPORTED_MODULE_4__.number]).isRequired,
    // Allow string or number
    modal_key: prop_types__WEBPACK_IMPORTED_MODULE_4__.string.isRequired,
    display_name: prop_types__WEBPACK_IMPORTED_MODULE_4__.string.isRequired,
    component_path: prop_types__WEBPACK_IMPORTED_MODULE_4__.string.isRequired,
    target_page_prefix: prop_types__WEBPACK_IMPORTED_MODULE_4__.string,
    target_state: prop_types__WEBPACK_IMPORTED_MODULE_4__.string,
    chatbot_id: prop_types__WEBPACK_IMPORTED_MODULE_4__.string,
    is_legacy: prop_types__WEBPACK_IMPORTED_MODULE_4__.bool
    // Add other expected prop types
  }).isRequired
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ViewModalDetails);

/***/ })

}]);
//# sourceMappingURL=ViewModalDetails.ViewModalDetails.1cf2f4920349644ec0c2.chunk.js.map