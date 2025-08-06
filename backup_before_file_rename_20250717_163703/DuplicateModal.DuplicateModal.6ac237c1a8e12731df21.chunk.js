"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["DuplicateModal"],{

/***/ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0170-modal-management/css/0170-modal-management.css":
/*!***************************************************************************************************************************!*\
  !*** ./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0170-modal-management/css/0170-modal-management.css ***!
  \***************************************************************************************************************************/
/***/ ((module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../../node_modules/css-loader/dist/runtime/sourceMaps.js */ "./client/node_modules/css-loader/dist/runtime/sourceMaps.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../node_modules/css-loader/dist/runtime/api.js */ "./client/node_modules/css-loader/dist/runtime/api.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
// Imports


var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
// Module
___CSS_LOADER_EXPORT___.push([module.id, `.modalTable {
  width: 100%; /* Make table take full width */
  border-collapse: collapse; /* Optional: improves border appearance */
  margin-top: 15px;
  font-size: 0.9em; /* Reduce font size */
  /* table-layout: auto; is the default, removed fixed layout */
}

.modalTable th,
.modalTable td {
  border: 1px solid #ddd; /* Optional: add borders */
  padding: 8px;
  text-align: left;
  /* white-space: nowrap; /* Keep or remove based on desired wrapping behavior */
  /* Removed overflow and text-overflow */
}

/* Target the Actions column (now the 9th) */
.modalTable th:nth-child(9),
.modalTable td:nth-child(9) {
  text-align: center; /* Center the content (buttons) */
  /* Let width be determined automatically for now */
  white-space: nowrap; /* Prevent buttons themselves from wrapping if cell gets too narrow */
}

/* Style and space buttons in the Actions column (now the 9th) */
.modalTable td:nth-child(9) button {
  margin: 0 4px; /* Add 4px margin on left and right */
  padding: 4px 8px; /* Adjust padding for smaller buttons */
  font-size: 0.85em; /* Slightly smaller font */
  border: 1px solid #ccc; /* Add a light border */
  border-radius: 3px;
  cursor: pointer;
  background-color: #FFDAB9; /* Light Orange/Peach background */
  color: #000000; /* Black text */
  transition: background-color 0.2s ease; /* Smooth hover transition */
}

/* Hover effect for action buttons (now the 9th) */
.modalTable td:nth-child(9) button:hover {
  background-color: #FFA07A; /* Darker shade of orange/peach on hover (LightSalmon) */
  border-color: #aaa;
}


/* Optional: If you WANT a specific column (e.g., Description) to wrap, add this: */
/*
.modalTable th:nth-child(X), .modalTable td:nth-child(X) {
  white-space: normal;
  min-width: 300px; /* Or desired width * /
}
*/
/* Replace X with the correct column index (e.g., 5 for Component Path if that's the 5th column) */


.modalTable th {
  background-color: #FFF0E1; /* Light Peach/Orange background for header */
  font-weight: bold;
}

/* --- Styles for Duplicate Modal Form --- */

.modal-form-container {
  background-color: #ffffff; /* White background */
  color: #000000; /* Black text */
  padding: 20px;
  border-radius: 5px; /* Optional: slightly rounded corners */
}

.modal-form-container h2 {
  margin-top: 0;
  margin-bottom: 20px;
  color: #000000; /* Ensure heading is black */
  border-bottom: 1px solid #eee; /* Subtle separator */
  padding-bottom: 10px;
}

.modal-form-container p {
  margin-bottom: 15px;
  line-height: 1.5;
}

.modal-form-container .form-group {
  display: flex;
  align-items: center; /* Vertically align label and input */
  margin-bottom: 15px; /* Space between form groups */
  flex-wrap: wrap; /* Allow wrapping on smaller screens */
}

.modal-form-container .form-group label {
  flex: 0 0 200px; /* Fixed width for labels */
  margin-right: 10px; /* Space between label and input */
  font-weight: bold;
  text-align: right; /* Align label text to the right */
}

.modal-form-container .form-group input[type="text"],
.modal-form-container .form-group select {
  flex: 1 1 auto; /* Allow input/select to grow */
  padding: 10px; /* Larger padding */
  font-size: 1em; /* Standard font size */
  border: 1px solid #ccc;
  border-radius: 4px;
  min-width: 250px; /* Minimum width */
}

.modal-form-container .form-group input[disabled] {
  background-color: #f0f0f0; /* Grey background for disabled inputs */
  cursor: not-allowed;
}

.modal-form-container .form-group small,
.modal-form-container .form-note {
  flex-basis: 100%; /* Make notes take full width */
  margin-left: 210px; /* Align with inputs (label width + margin) */
  font-size: 0.85em;
  color: #555;
  margin-top: 5px;
}

.modal-form-container .form-actions {
  margin-top: 25px;
  padding-top: 15px;
  border-top: 1px solid #eee; /* Separator */
  text-align: right; /* Align buttons to the right */
}

.modal-form-container .form-actions button {
  padding: 10px 20px; /* Larger buttons */
  font-size: 1em;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-left: 10px;
  transition: background-color 0.2s ease;
}

.modal-form-container .form-actions button[type="submit"] {
  background-color: #ffcc80; /* Light Orange */
  color: #000000; /* Black text */
}

.modal-form-container .form-actions button[type="submit"]:hover {
  background-color: #ffb74d; /* Slightly darker orange on hover */
}

.modal-form-container .form-actions button[type="button"] {
  background-color: #e0e0e0; /* Light grey for cancel/close */
  color: #000000;
}

.modal-form-container .form-actions button[type="button"]:hover {
  background-color: #bdbdbd; /* Darker grey on hover */
}

.modal-form-container .form-actions button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
  opacity: 0.7;
}

.modal-form-container .error-message {
  color: #d32f2f; /* Red for errors */
  background-color: #ffebee;
  border: 1px solid #d32f2f;
  padding: 10px;
  border-radius: 4px;
  margin-top: 15px;
}

.modal-form-container .success-message {
  color: #388e3c; /* Green for success */
  background-color: #e8f5e9;
  border: 1px solid #388e3c;
  padding: 15px;
  border-radius: 4px;
  margin-top: 15px;
}

.modal-form-container .success-message pre {
  background-color: #f0f0f0;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: #333; /* Darker text for code block */
}
`, "",{"version":3,"sources":["webpack://./client/src/pages/0170-modal-management/css/0170-modal-management.css"],"names":[],"mappings":"AAAA;EACE,WAAW,EAAE,+BAA+B;EAC5C,yBAAyB,EAAE,yCAAyC;EACpE,gBAAgB;EAChB,gBAAgB,EAAE,qBAAqB;EACvC,6DAA6D;AAC/D;;AAEA;;EAEE,sBAAsB,EAAE,0BAA0B;EAClD,YAAY;EACZ,gBAAgB;EAChB,8EAA8E;EAC9E,uCAAuC;AACzC;;AAEA,4CAA4C;AAC5C;;EAEE,kBAAkB,EAAE,iCAAiC;EACrD,kDAAkD;EAClD,mBAAmB,EAAE,qEAAqE;AAC5F;;AAEA,gEAAgE;AAChE;EACE,aAAa,EAAE,qCAAqC;EACpD,gBAAgB,EAAE,uCAAuC;EACzD,iBAAiB,EAAE,0BAA0B;EAC7C,sBAAsB,EAAE,uBAAuB;EAC/C,kBAAkB;EAClB,eAAe;EACf,yBAAyB,EAAE,kCAAkC;EAC7D,cAAc,EAAE,eAAe;EAC/B,sCAAsC,EAAE,4BAA4B;AACtE;;AAEA,kDAAkD;AAClD;EACE,yBAAyB,EAAE,wDAAwD;EACnF,kBAAkB;AACpB;;;AAGA,mFAAmF;AACnF;;;;;CAKC;AACD,kGAAkG;;;AAGlG;EACE,yBAAyB,EAAE,6CAA6C;EACxE,iBAAiB;AACnB;;AAEA,4CAA4C;;AAE5C;EACE,yBAAyB,EAAE,qBAAqB;EAChD,cAAc,EAAE,eAAe;EAC/B,aAAa;EACb,kBAAkB,EAAE,uCAAuC;AAC7D;;AAEA;EACE,aAAa;EACb,mBAAmB;EACnB,cAAc,EAAE,4BAA4B;EAC5C,6BAA6B,EAAE,qBAAqB;EACpD,oBAAoB;AACtB;;AAEA;EACE,mBAAmB;EACnB,gBAAgB;AAClB;;AAEA;EACE,aAAa;EACb,mBAAmB,EAAE,qCAAqC;EAC1D,mBAAmB,EAAE,8BAA8B;EACnD,eAAe,EAAE,sCAAsC;AACzD;;AAEA;EACE,eAAe,EAAE,2BAA2B;EAC5C,kBAAkB,EAAE,kCAAkC;EACtD,iBAAiB;EACjB,iBAAiB,EAAE,kCAAkC;AACvD;;AAEA;;EAEE,cAAc,EAAE,+BAA+B;EAC/C,aAAa,EAAE,mBAAmB;EAClC,cAAc,EAAE,uBAAuB;EACvC,sBAAsB;EACtB,kBAAkB;EAClB,gBAAgB,EAAE,kBAAkB;AACtC;;AAEA;EACE,yBAAyB,EAAE,wCAAwC;EACnE,mBAAmB;AACrB;;AAEA;;EAEE,gBAAgB,EAAE,+BAA+B;EACjD,kBAAkB,EAAE,6CAA6C;EACjE,iBAAiB;EACjB,WAAW;EACX,eAAe;AACjB;;AAEA;EACE,gBAAgB;EAChB,iBAAiB;EACjB,0BAA0B,EAAE,cAAc;EAC1C,iBAAiB,EAAE,+BAA+B;AACpD;;AAEA;EACE,kBAAkB,EAAE,mBAAmB;EACvC,cAAc;EACd,YAAY;EACZ,kBAAkB;EAClB,eAAe;EACf,iBAAiB;EACjB,sCAAsC;AACxC;;AAEA;EACE,yBAAyB,EAAE,iBAAiB;EAC5C,cAAc,EAAE,eAAe;AACjC;;AAEA;EACE,yBAAyB,EAAE,oCAAoC;AACjE;;AAEA;EACE,yBAAyB,EAAE,gCAAgC;EAC3D,cAAc;AAChB;;AAEA;EACE,yBAAyB,EAAE,yBAAyB;AACtD;;AAEA;EACE,yBAAyB;EACzB,mBAAmB;EACnB,YAAY;AACd;;AAEA;EACE,cAAc,EAAE,mBAAmB;EACnC,yBAAyB;EACzB,yBAAyB;EACzB,aAAa;EACb,kBAAkB;EAClB,gBAAgB;AAClB;;AAEA;EACE,cAAc,EAAE,sBAAsB;EACtC,yBAAyB;EACzB,yBAAyB;EACzB,aAAa;EACb,kBAAkB;EAClB,gBAAgB;AAClB;;AAEA;EACE,yBAAyB;EACzB,aAAa;EACb,kBAAkB;EAClB,gBAAgB;EAChB,qBAAqB;EACrB,qBAAqB;EACrB,WAAW,EAAE,+BAA+B;AAC9C","sourcesContent":[".modalTable {\n  width: 100%; /* Make table take full width */\n  border-collapse: collapse; /* Optional: improves border appearance */\n  margin-top: 15px;\n  font-size: 0.9em; /* Reduce font size */\n  /* table-layout: auto; is the default, removed fixed layout */\n}\n\n.modalTable th,\n.modalTable td {\n  border: 1px solid #ddd; /* Optional: add borders */\n  padding: 8px;\n  text-align: left;\n  /* white-space: nowrap; /* Keep or remove based on desired wrapping behavior */\n  /* Removed overflow and text-overflow */\n}\n\n/* Target the Actions column (now the 9th) */\n.modalTable th:nth-child(9),\n.modalTable td:nth-child(9) {\n  text-align: center; /* Center the content (buttons) */\n  /* Let width be determined automatically for now */\n  white-space: nowrap; /* Prevent buttons themselves from wrapping if cell gets too narrow */\n}\n\n/* Style and space buttons in the Actions column (now the 9th) */\n.modalTable td:nth-child(9) button {\n  margin: 0 4px; /* Add 4px margin on left and right */\n  padding: 4px 8px; /* Adjust padding for smaller buttons */\n  font-size: 0.85em; /* Slightly smaller font */\n  border: 1px solid #ccc; /* Add a light border */\n  border-radius: 3px;\n  cursor: pointer;\n  background-color: #FFDAB9; /* Light Orange/Peach background */\n  color: #000000; /* Black text */\n  transition: background-color 0.2s ease; /* Smooth hover transition */\n}\n\n/* Hover effect for action buttons (now the 9th) */\n.modalTable td:nth-child(9) button:hover {\n  background-color: #FFA07A; /* Darker shade of orange/peach on hover (LightSalmon) */\n  border-color: #aaa;\n}\n\n\n/* Optional: If you WANT a specific column (e.g., Description) to wrap, add this: */\n/*\n.modalTable th:nth-child(X), .modalTable td:nth-child(X) {\n  white-space: normal;\n  min-width: 300px; /* Or desired width * /\n}\n*/\n/* Replace X with the correct column index (e.g., 5 for Component Path if that's the 5th column) */\n\n\n.modalTable th {\n  background-color: #FFF0E1; /* Light Peach/Orange background for header */\n  font-weight: bold;\n}\n\n/* --- Styles for Duplicate Modal Form --- */\n\n.modal-form-container {\n  background-color: #ffffff; /* White background */\n  color: #000000; /* Black text */\n  padding: 20px;\n  border-radius: 5px; /* Optional: slightly rounded corners */\n}\n\n.modal-form-container h2 {\n  margin-top: 0;\n  margin-bottom: 20px;\n  color: #000000; /* Ensure heading is black */\n  border-bottom: 1px solid #eee; /* Subtle separator */\n  padding-bottom: 10px;\n}\n\n.modal-form-container p {\n  margin-bottom: 15px;\n  line-height: 1.5;\n}\n\n.modal-form-container .form-group {\n  display: flex;\n  align-items: center; /* Vertically align label and input */\n  margin-bottom: 15px; /* Space between form groups */\n  flex-wrap: wrap; /* Allow wrapping on smaller screens */\n}\n\n.modal-form-container .form-group label {\n  flex: 0 0 200px; /* Fixed width for labels */\n  margin-right: 10px; /* Space between label and input */\n  font-weight: bold;\n  text-align: right; /* Align label text to the right */\n}\n\n.modal-form-container .form-group input[type=\"text\"],\n.modal-form-container .form-group select {\n  flex: 1 1 auto; /* Allow input/select to grow */\n  padding: 10px; /* Larger padding */\n  font-size: 1em; /* Standard font size */\n  border: 1px solid #ccc;\n  border-radius: 4px;\n  min-width: 250px; /* Minimum width */\n}\n\n.modal-form-container .form-group input[disabled] {\n  background-color: #f0f0f0; /* Grey background for disabled inputs */\n  cursor: not-allowed;\n}\n\n.modal-form-container .form-group small,\n.modal-form-container .form-note {\n  flex-basis: 100%; /* Make notes take full width */\n  margin-left: 210px; /* Align with inputs (label width + margin) */\n  font-size: 0.85em;\n  color: #555;\n  margin-top: 5px;\n}\n\n.modal-form-container .form-actions {\n  margin-top: 25px;\n  padding-top: 15px;\n  border-top: 1px solid #eee; /* Separator */\n  text-align: right; /* Align buttons to the right */\n}\n\n.modal-form-container .form-actions button {\n  padding: 10px 20px; /* Larger buttons */\n  font-size: 1em;\n  border: none;\n  border-radius: 4px;\n  cursor: pointer;\n  margin-left: 10px;\n  transition: background-color 0.2s ease;\n}\n\n.modal-form-container .form-actions button[type=\"submit\"] {\n  background-color: #ffcc80; /* Light Orange */\n  color: #000000; /* Black text */\n}\n\n.modal-form-container .form-actions button[type=\"submit\"]:hover {\n  background-color: #ffb74d; /* Slightly darker orange on hover */\n}\n\n.modal-form-container .form-actions button[type=\"button\"] {\n  background-color: #e0e0e0; /* Light grey for cancel/close */\n  color: #000000;\n}\n\n.modal-form-container .form-actions button[type=\"button\"]:hover {\n  background-color: #bdbdbd; /* Darker grey on hover */\n}\n\n.modal-form-container .form-actions button:disabled {\n  background-color: #cccccc;\n  cursor: not-allowed;\n  opacity: 0.7;\n}\n\n.modal-form-container .error-message {\n  color: #d32f2f; /* Red for errors */\n  background-color: #ffebee;\n  border: 1px solid #d32f2f;\n  padding: 10px;\n  border-radius: 4px;\n  margin-top: 15px;\n}\n\n.modal-form-container .success-message {\n  color: #388e3c; /* Green for success */\n  background-color: #e8f5e9;\n  border: 1px solid #388e3c;\n  padding: 15px;\n  border-radius: 4px;\n  margin-top: 15px;\n}\n\n.modal-form-container .success-message pre {\n  background-color: #f0f0f0;\n  padding: 10px;\n  border-radius: 4px;\n  margin-top: 10px;\n  white-space: pre-wrap;\n  word-wrap: break-word;\n  color: #333; /* Darker text for code block */\n}\n"],"sourceRoot":""}]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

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

/***/ "./client/src/pages/0170-modal-management/components/0170-DuplicateModal.js":
/*!**********************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-DuplicateModal.js ***!
  \**********************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_components_0170_Modal_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/components/0170-Modal.js */ "./client/src/components/modal/components/0170-Modal.js");
/* harmony import */ var _components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal.js */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var _services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../services/modalConfigService.js */ "./client/src/services/modalConfigService.js");
/* harmony import */ var _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @common/js/auth/0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
/* harmony import */ var _css_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../css/0170-modal-management.css */ "./client/src/pages/0170-modal-management/css/0170-modal-management.css");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

 // Corrected path


// Removed import for loadSupabaseSettings as we call RPC directly now
// import { loadSupabaseSettings } from "@common/js/ui/0200-ui-display-supabase.js";
 // Import actual Supabase client getter
 // Corrected path to existing CSS

const DuplicateModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_2__.useModal)();
  // Destructure props, including existingModals
  const {
    initialData,
    onSuccess,
    existingModals
  } = modalProps;

  // Separate state for form parts and calculated values
  const [targetPrefix, setTargetPrefix] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [modalType, setModalType] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("01"); // Default to Workspace
  const [description, setDescription] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [nextSequence, setNextSequence] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("001");
  const [generatedKey, setGeneratedKey] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [generatedPath, setGeneratedPath] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)("");
  const [displayName, setDisplayName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // Keep display name separate
  // State for other fields copied from initialData
  const [otherFields, setOtherFields] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({});

  // State for page list fetching
  const [pagesList, setPagesList] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [pagesLoading, setPagesLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true); // Start loading until auth state known
  const [pagesError, setPagesError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [isLoading, setIsLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [needsRebuild, setNeedsRebuild] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [copyPrompt, setCopyPrompt] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(""); // State for the copy prompt

  // State for Supabase client and user data
  const [supabase, setSupabase] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [currentUser, setCurrentUser] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // Fetch Supabase client on mount
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    let isMounted = true;
    const getClient = async () => {
      console.log("[DuplicateModal] Attempting to fetch Supabase client...");
      try {
        const client = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_4__.getSupabase)();
        if (isMounted) {
          setSupabase(client);
          console.log("[DuplicateModal] Supabase client state SET:", !!client);
          if (!client) {
            setPagesError("Supabase client not available.");
            setPagesLoading(false);
          }
        }
      } catch (error) {
        console.error("[DuplicateModal] Error fetching Supabase client:", error);
        if (isMounted) {
          setPagesError("Error initializing Supabase client.");
          setPagesLoading(false);
        }
      }
    };
    getClient();
    return () => {
      isMounted = false;
    };
  }, []);

  // --- Define fetchPages as a separate async function ---
  // --- Define fetchPages to call the new RPC function ---
  const fetchPages = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async supabaseClient => {
    // No longer needs user object
    let isMounted = true;
    console.log("[DuplicateModal] fetchPages called (using get_top_level_pages RPC).");
    setPagesLoading(true);
    setPagesError(null);
    if (!supabaseClient) {
      console.error("[DuplicateModal] fetchPages: Supabase client is not available.");
      setPagesError("Supabase client not ready.");
      setPagesLoading(false);
      return;
    }
    try {
      // Call the new RPC function directly
      const {
        data: fetchedPages,
        error: rpcError
      } = await supabaseClient.rpc('get_top_level_pages');
      if (rpcError) {
        console.error("[DuplicateModal] RPC Error fetching page list:", rpcError);
        throw new Error(`RPC Error: ${rpcError.message}`);
      }
      console.log("[DuplicateModal] Raw pages received from RPC:", fetchedPages);
      if (!fetchedPages) {
        console.warn("[DuplicateModal] get_top_level_pages RPC returned null or undefined.");
        if (isMounted) {
          setPagesList([]);
          setPagesError("Failed to load page list: No pages returned from RPC.");
        }
        return;
      }

      // Map the result (already filtered by the RPC function)
      const pages = fetchedPages.map(page => ({
        prefix: page.section_id,
        // Use the column names returned by the RPC
        name: page.section_name || `Unnamed (${page.section_id})`
      }));
      // Sorting is handled by the RPC function's ORDER BY clause

      console.log("[DuplicateModal] Mapped pages for dropdown:", pages);
      if (isMounted) {
        setPagesList(pages);
        // Set initial target prefix based on fetched pages and initialData
        if (initialData?.target_page_prefix && pages.some(p => p.prefix === initialData.target_page_prefix)) {
          setTargetPrefix(initialData.target_page_prefix);
        } else if (pages.length > 0) {
          setTargetPrefix(pages[0].prefix); // Default to first page if initial not found or not set
        } else {
          setTargetPrefix(""); // No pages available
        }
      }
    } catch (err) {
      console.error("[DuplicateModal] Error in fetchPages:", err);
      if (isMounted) {
        setPagesError(`Failed to load page list: ${err.message}`);
        setPagesList([]);
      }
    } finally {
      console.log("[DuplicateModal] fetchPages finished.");
      if (isMounted) setPagesLoading(false);
    }
  }, [initialData] // Keep initialData dependency for setting the initial prefix
  );

  // Listen to auth state changes
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!supabase) {
      console.log("[DuplicateModal] Auth listener waiting for Supabase client...");
      setPagesLoading(true);
      setPagesError(null);
      return;
    }
    console.log("[DuplicateModal] Setting up onAuthStateChange listener.");
    const {
      data: {
        subscription
      }
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log(`[DuplicateModal] Auth Event: ${event}`, "Session available:", !!session);
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
        console.log("[DuplicateModal] Auth Event: SIGNED_IN or INITIAL_SESSION. Fetching user via getUser().");
        const {
          data: {
            user
          },
          error: getUserError
        } = await supabase.auth.getUser();
        if (getUserError) {
          console.error("[DuplicateModal] Error calling getUser() after auth event:", getUserError);
          setCurrentUser(null);
          setPagesList([]);
          setPagesError("Failed to verify user session.");
          setPagesLoading(false);
        } else if (user) {
          console.log("[DuplicateModal] Auth Event: User confirmed via getUser(). Setting currentUser and calling fetchPages.");
          setCurrentUser(user);
          // Call fetchPages with just the supabase client now
          await fetchPages(supabase);
        } else {
          console.warn("[DuplicateModal] Auth Event: SIGNED_IN/INITIAL_SESSION but getUser() returned no user. Setting error.");
          setCurrentUser(null);
          setPagesList([]);
          setPagesError("No active user session found. Please log in.");
          setPagesLoading(false);
        }
      } else if (event === 'SIGNED_OUT') {
        console.log("[DuplicateModal] Auth Event: SIGNED_OUT. Clearing user and setting error.");
        setCurrentUser(null);
        setPagesList([]);
        setPagesError("No active user session found. Please log in.");
        setPagesLoading(false);
      } else {
        console.log("[DuplicateModal] Auth Event: Other event type -", event);
      }
    });

    // Cleanup subscription on component unmount
    return () => {
      console.log("[DuplicateModal] Cleaning up Auth listener.");
      subscription?.unsubscribe();
    };
  }, [supabase, fetchPages]); // Rerun when supabase client is ready or fetchPages definition changes

  // Initialize form state (runs after initialData is available)
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (initialData) {
      // Pre-fill prefix from original, but allow user to change
      if (pagesList.length > 0 || pagesError) {
        setTargetPrefix(initialData.target_page_prefix || (pagesList.length > 0 ? pagesList[0].prefix : ""));
      }
      // Copy other non-key fields
      setOtherFields({
        target_state: initialData.target_state || "",
        chatbot_id: initialData.chatbot_id || "",
        integration_type: initialData.integration_type || "None",
        interaction_style: initialData.interaction_style || "Input Form"
      });
      // Clear fields specific to the new modal
      setModalType("01");
      setDescription("");
      setDisplayName("");
      setNextSequence("001");
      setGeneratedKey("");
      setGeneratedPath("");
    }
  }, [initialData, pagesList, pagesError]);

  // Helper to format sequence number
  const formatSequence = num => {
    return String(num).padStart(3, "0");
  };

  // Helper to convert description to PascalCase
  const toPascalCase = str => {
    if (!str) return "";
    return str.split(/[-_]/).map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join("");
  };

  // Calculate next sequence
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (!targetPrefix || !modalType || !existingModals) {
      setNextSequence("001");
      return;
    }
    const prefix = targetPrefix;
    const type = modalType;
    let maxSequence = 0;
    existingModals.forEach(modal => {
      if (modal.modal_key) {
        const match = modal.modal_key.match(/^(\d{4})-(\d{2})-(\d{3})-(.+)$/);
        if (match) {
          const [, existingPrefix, existingType, existingSequenceStr] = match;
          if (existingPrefix === prefix && existingType === type) {
            const existingSequence = parseInt(existingSequenceStr, 10);
            if (!isNaN(existingSequence) && existingSequence > maxSequence) {
              maxSequence = existingSequence;
            }
          }
        }
      }
    });
    const nextSeqNum = maxSequence + 1;
    setNextSequence(formatSequence(nextSeqNum));
  }, [targetPrefix, modalType, existingModals]);

  // Generate key and path
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const prefix = targetPrefix;
    const type = modalType;
    const sequence = nextSequence;
    const desc = description;
    const componentName = toPascalCase(desc);
    if (prefix && type && sequence && desc && componentName) {
      const key = `${prefix}-${type}-${sequence}-${desc}`;
      const path = `@pages/${prefix}/components/modals/${prefix}-${type}-${sequence}-${componentName}.js`;
      setGeneratedKey(key);
      setGeneratedPath(path);
    } else {
      setGeneratedKey("");
      setGeneratedPath("");
    }
  }, [targetPrefix, modalType, nextSequence, description]);

  // Handle changes for other fields
  const handleOtherFieldChange = e => {
    const {
      name,
      value
    } = e.target;
    setOtherFields(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle form submission
  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async e => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    setNeedsRebuild(false);
    setCopyPrompt("");
    if (!generatedKey || !displayName || !generatedPath || !targetPrefix) {
      setError("Prefix, Type, Description, Display Name are required.");
      setIsLoading(false);
      return;
    }
    const dataToSubmit = {
      modal_key: generatedKey,
      display_name: displayName,
      component_path: generatedPath,
      target_page_prefix: targetPrefix,
      ...otherFields,
      is_legacy: false
    };
    console.log("[DuplicateModal] Submitting generated data:", dataToSubmit);
    try {
      await (0,_services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__.addModalConfiguration)(dataToSubmit);
      console.log("[DuplicateModal] Configuration duplicated successfully.");
      setNeedsRebuild(true);
      setError(null);
      const sourcePath = initialData?.component_path; // Get source path from initial data
      const destinationPath = dataToSubmit.component_path;
      if (sourcePath && destinationPath && sourcePath !== destinationPath) {
        // Describe the target page generically using the prefix
        const targetPageDescription = `the main page component file for the target page (prefix: ${targetPrefix})`;

        // Generate the button code snippet using backticks and template literals
        const buttonCodeSnippet = `
<button
  type="button"
  className="A-${targetPrefix}-modal-trigger-button" {/* Adjust class if needed */}
  onClick={() =>
    openModal("${generatedKey}", { triggerPage: '${targetPrefix}' }) {/* Use targetPrefix for triggerPage? */}
  }
>
  ${displayName} {/* Use the display name */}
</button>
`.trim(); // Trim leading/trailing whitespace

        // Generate the combined prompt using backticks and markdown
        const prompt = `**Next Steps:**

1.  **Copy Component File:**
    Please copy the component file from:
    \`${sourcePath}\`
    to:
    \`${destinationPath}\`

2.  **Add Trigger Button:**
    Please add the following button code to the appropriate section (e.g., within the correct state conditional) in ${targetPageDescription}:

    \`\`\`html
    ${buttonCodeSnippet}
    \`\`\`
`; // Use markdown code block

        setCopyPrompt(prompt); // Set the combined prompt
      } else if (sourcePath && destinationPath && sourcePath === destinationPath) {
        setCopyPrompt("Note: Component path is the same as the original. Button addition instructions not generated.");
      } else {
        setCopyPrompt("Could not generate copy/button prompt (missing source or destination path).");
      }
      if (onSuccess) onSuccess(); // Call success callback if provided
    } catch (err) {
      console.error("[DuplicateModal] Error duplicating config:", err);
      setError(`Failed to duplicate: ${err.message || "Unknown error"}`);
      setNeedsRebuild(false);
    } finally {
      setIsLoading(false);
    }
  }, [generatedKey, displayName, generatedPath, targetPrefix, otherFields, initialData, _services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_3__.addModalConfiguration, onSuccess, closeModal]);

  // Handle modal close
  const handleClose = () => {
    setError(null);
    setNeedsRebuild(false);
    setCopyPrompt("");
    closeModal();
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_components_modal_components_0170_Modal_js__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
      className: "modal-form-container",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("h2", {
        children: "Duplicate Modal Configuration"
      }), initialData ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("form", {
        onSubmit: handleSubmit,
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("p", {
          children: ["Duplicating: ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("strong", {
            children: initialData.display_name
          }), " (", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("code", {
            children: initialData.modal_key
          }), ")."]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
          children: "Define properties for the new modal. Key and Path are generated."
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "target_page_prefix",
            children: "Target Page*:"
          }), pagesLoading ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            value: "Loading pages...",
            disabled: true
          }) : pagesError ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            value: `Error: ${pagesError}`,
            disabled: true,
            style: {
              color: "red"
            }
          }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("select", {
            id: "target_page_prefix",
            name: "target_page_prefix",
            value: targetPrefix,
            onChange: e => setTargetPrefix(e.target.value),
            required: true,
            disabled: pagesList.length === 0,
            children: [pagesList.length === 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "",
              children: "No pages available"
            }), pagesList.map(page => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: page.prefix,
              children: page.name
            }, page.prefix))]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "modalType",
            children: "Modal Type*:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("select", {
            id: "modalType",
            name: "modalType",
            value: modalType,
            onChange: e => setModalType(e.target.value),
            required: true,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "01",
              children: "01 - Workspace"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "02",
              children: "02 - Upsert"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "03",
              children: "03 - Agent"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            children: "Next Sequence Number:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            value: nextSequence,
            readOnly: true,
            disabled: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("small", {
            children: "Calculated based on prefix and type."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "description",
            children: "Description*:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            id: "description",
            name: "description",
            value: description,
            onChange: e => setDescription(e.target.value),
            placeholder: "e.g., RiskWorkspace",
            required: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("small", {
            children: "Used for Key and Path generation."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            children: "Generated Modal Key:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            value: generatedKey,
            readOnly: true,
            disabled: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            children: "Generated Component Path:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            value: generatedPath,
            readOnly: true,
            disabled: true
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
            className: "form-note",
            children: "Ensure you manually create this file."
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "display_name",
            children: "Display Name*:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            id: "display_name",
            name: "display_name",
            value: displayName,
            onChange: e => setDisplayName(e.target.value),
            placeholder: "User-friendly name",
            required: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("hr", {
          style: {
            margin: "20px 0"
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
          children: "Optional Fields:"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "target_state",
            children: "Target State:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            id: "target_state",
            name: "target_state",
            value: otherFields.target_state || "",
            onChange: handleOtherFieldChange,
            placeholder: "e.g., editingItem"
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "chatbot_id",
            children: "Chatbot ID:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("input", {
            type: "text",
            id: "chatbot_id",
            name: "chatbot_id",
            value: otherFields.chatbot_id || "",
            onChange: handleOtherFieldChange
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "integration_type",
            children: "Integration Type:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("select", {
            id: "integration_type",
            name: "integration_type",
            value: otherFields.integration_type || "None",
            onChange: handleOtherFieldChange,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "None",
              children: "None"
            }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "Flowise",
              children: "Flowise"
            }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "n8n",
              children: "n8n"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-group",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("label", {
            htmlFor: "interaction_style",
            children: "Interaction Style:"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("select", {
            id: "interaction_style",
            name: "interaction_style",
            value: otherFields.interaction_style || "Input Form",
            onChange: handleOtherFieldChange,
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "Input Form",
              children: "Input Form"
            }), " ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("option", {
              value: "No Input Form",
              children: "No Input Form"
            })]
          })]
        }), error && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
          className: "error-message",
          children: error
        }), needsRebuild && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "success-message",
          style: {
            marginTop: '15px',
            padding: '10px',
            border: '1px solid green',
            backgroundColor: '#e8f5e9'
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("p", {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("strong", {
              children: "Success!"
            }), " Config saved."]
          }), copyPrompt && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("strong", {
                children: "Next Step:"
              })
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
              children: "Ask me to create the component file:"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("pre", {
              style: {
                whiteSpace: 'pre-wrap',
                wordWrap: 'break-word',
                backgroundColor: '#f0f0f0',
                padding: '8px',
                borderRadius: '4px',
                marginTop: '5px'
              },
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("code", {
                children: copyPrompt
              })
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("p", {
            style: {
              marginTop: '10px'
            },
            children: ["A ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("strong", {
              children: "rebuild"
            }), " is required."]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)("div", {
          className: "form-actions",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("button", {
            type: "submit",
            disabled: isLoading || needsRebuild,
            children: isLoading ? "Duplicating..." : "Confirm Duplicate"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("button", {
            type: "button",
            onClick: handleClose,
            disabled: isLoading,
            children: needsRebuild ? "Close" : "Cancel"
          })]
        })]
      }) : /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("p", {
        children: "Loading original modal data..."
      })]
    })
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (DuplicateModal);

/***/ }),

/***/ "./client/src/pages/0170-modal-management/css/0170-modal-management.css":
/*!******************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/css/0170-modal-management.css ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./client/node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/styleDomAPI.js */ "./client/node_modules/style-loader/dist/runtime/styleDomAPI.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/insertBySelector.js */ "./client/node_modules/style-loader/dist/runtime/insertBySelector.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/setAttributesWithoutAttributes.js */ "./client/node_modules/style-loader/dist/runtime/setAttributesWithoutAttributes.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/insertStyleElement.js */ "./client/node_modules/style-loader/dist/runtime/insertStyleElement.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! !../../../../node_modules/style-loader/dist/runtime/styleTagTransform.js */ "./client/node_modules/style-loader/dist/runtime/styleTagTransform.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! !!../../../../node_modules/css-loader/dist/cjs.js!./0170-modal-management.css */ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0170-modal-management/css/0170-modal-management.css");

      
      
      
      
      
      
      
      
      

var options = {};

options.styleTagTransform = (_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default());
options.setAttributes = (_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default());
options.insert = _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default().bind(null, "head");
options.domAPI = (_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default());
options.insertStyleElement = (_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default());

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_6__["default"], options);




       /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_6__["default"] && _node_modules_css_loader_dist_cjs_js_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals ? _node_modules_css_loader_dist_cjs_js_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals : undefined);


/***/ })

}]);
//# sourceMappingURL=DuplicateModal.DuplicateModal.6ac237c1a8e12731df21.chunk.js.map