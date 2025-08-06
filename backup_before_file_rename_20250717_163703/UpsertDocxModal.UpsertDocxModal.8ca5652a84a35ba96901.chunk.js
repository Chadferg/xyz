"use strict";
(self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || []).push([["UpsertDocxModal"],{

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

/***/ "./client/src/pages/0435-contracts-post-award/components/modals/0435-UpsertDocxModal.js":
/*!**********************************************************************************************!*\
  !*** ./client/src/pages/0435-contracts-post-award/components/modals/0435-UpsertDocxModal.js ***!
  \**********************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/components/0170-Modal */ "./client/src/components/modal/components/0170-Modal.js");
/* harmony import */ var _components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");



// Removed imports: DynamicDropdown, DynamicCheckboxGroup, DynamicRadioGroup

// TODO: Implement styles or import from CSS module if needed

const UpsertDocxModal = _ref => {
  let {
    modalProps
  } = _ref;
  const {
    closeModal
  } = (0,_components_modal_hooks_0170_useModal__WEBPACK_IMPORTED_MODULE_2__.useModal)();

  // State for form fields - Similar to other Upsert modals
  const [allocationValues, setAllocationValues] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({});
  const [docTypeValue, setDocTypeValue] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Contract agreement'); // Default from legacy HTML
  const [selectedStorageId, setSelectedStorageId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Working'); // Default from legacy HTML
  const [dataStorageUpdateMode, setDataStorageUpdateMode] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('Incremental'); // Default from legacy HTML
  const [textInput, setTextInput] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [isTextExpanded, setIsTextExpanded] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [selectedFile, setSelectedFile] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // State for dynamic options - Initialized from legacy HTML defaults
  const [allocationOptions, setAllocationOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    id: 'option1',
    value: 'Corporate information',
    label: 'Corporate information'
  }, {
    id: 'option2',
    value: 'Company information',
    label: 'Company information'
  }, {
    id: 'option3',
    value: 'Project information',
    label: 'Project information'
  }]);
  const [docTypeOptions, setDocTypeOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    id: 'medium-option1',
    value: 'Contract agreement',
    label: 'Contract agreement'
  }, {
    id: 'medium-option2',
    value: 'Correspondence',
    label: 'Correspondence'
  }, {
    id: 'medium-option3',
    value: 'Minutes of meeting',
    label: 'Minutes of meeting'
  }, {
    id: 'medium-option4',
    value: 'Request for Quotation',
    label: 'Request for Quotation'
  }, {
    id: 'medium-option5',
    value: 'Site Instruction',
    label: 'Site Instruction'
  }, {
    id: 'medium-option6',
    value: 'Variation',
    label: 'Variation'
  }]);
  const [storageIdOptions, setStorageIdOptions] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([{
    value: 'Working',
    text: 'Working'
  }, {
    value: 'Topic 1',
    text: 'Topic 1'
  }]);
  console.log("UpsertDocxModal Props:", modalProps);
  const handleFileChange = event => {
    setSelectedFile(event.target.files[0]);
  };

  // --- Handlers for Dynamic Elements ---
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
  const handleAllocationChange = newValues => setAllocationValues(newValues);
  const handleAddAllocationOption = newOptionLabel => {
    if (newOptionLabel && !allocationOptions.some(opt => opt.value === newOptionLabel)) {
      const newId = `alloc-${Date.now()}`;
      setAllocationOptions([...allocationOptions, {
        id: newId,
        value: newOptionLabel,
        label: newOptionLabel
      }]);
    } else if (allocationOptions.some(opt => opt.value === newOptionLabel)) {
      alert("Option already exists.");
    }
  };
  const handleDeleteAllocationOption = valuesToDelete => {
    setAllocationOptions(allocationOptions.filter(opt => !valuesToDelete.includes(opt.value)));
    const remainingValues = {};
    for (const key in allocationValues) {
      if (!valuesToDelete.includes(key)) {
        remainingValues[key] = allocationValues[key];
      }
    }
    setAllocationValues(remainingValues);
  };
  const handleDocTypeChange = newValue => setDocTypeValue(newValue);
  const handleAddDocTypeOption = newOptionLabel => {
    if (newOptionLabel && !docTypeOptions.some(opt => opt.value === newOptionLabel)) {
      const newId = `docType-${Date.now()}`;
      setDocTypeOptions([...docTypeOptions, {
        id: newId,
        value: newOptionLabel,
        label: newOptionLabel
      }]);
    } else if (docTypeOptions.some(opt => opt.value === newOptionLabel)) {
      alert("Option already exists.");
    }
  };
  const handleDeleteDocTypeOption = valueToDelete => {
    setDocTypeOptions(docTypeOptions.filter(opt => opt.value !== valueToDelete));
    if (docTypeValue === valueToDelete) {
      setDocTypeValue(docTypeOptions.length > 1 ? docTypeOptions.find(opt => opt.value !== valueToDelete).value : '');
    }
  };
  // --- End Handlers ---

  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    // Make async
    console.log("Submitting Upsert DOCX Modal...");

    // Construct requestData based on legacy script and component state
    const requestData = {
      overrideConfig: {
        pinecone_1: {
          pineconeApiKey: "64d25d05-709c-4d61-b0f2-acf06df6c091",
          // TODO: Use env var
          pineconeNamespace: "Contracts" // Fixed category
        },
        plainText_0: {
          text: textInput
        },
        postgresRecordManager_0: {
          host: "aws-0-eu-central-1.pooler.supabase.com",
          // TODO: Use env var
          database: "postgres",
          // TODO: Use env var
          port: 5432,
          // TODO: Use env var
          tableName: "",
          // TODO: Determine correct table name if needed
          namespace: "three",
          // TODO: Determine if this is correct/configurable
          cleanup: dataStorageUpdateMode,
          sourceIdKey: selectedStorageId
        },
        metadata: {
          // Filter allocationValues to get only checked ones, then join
          allocationValues: Object.keys(allocationValues).filter(key => allocationValues[key]).join(","),
          mediumValues: docTypeValue,
          // Radio button value is directly used
          modalText: textInput // Re-adding text here as per legacy script
        }
      }
    };

    // Add file if selected - Flowise might handle file uploads differently via API
    // The legacy script didn't seem to upload the file via this AJAX call.
    // If file upload is needed via this endpoint, the API structure might need adjustment.
    if (selectedFile) {
      console.warn("File selected, but legacy Flowise script did not seem to upload it via this AJAX call. File upload logic might need separate implementation or API adjustment.");
      // If needed, FormData might be required instead of JSON, or a separate upload step.
      // requestData.overrideConfig.file = selectedFile; // This likely won't work directly with JSON
    }
    console.log("Request Data for DOCX modal:", JSON.stringify(requestData, null, 2));

    // TODO: Replace with environment variable or configuration
    const flowiseEndpoint = "https://flowise-l8hx.onrender.com/api/v1/vector/upsert/258e6aa6-a5d8-4274-81cf-ed8f97e8c49c";
    try {
      const response = await fetch(flowiseEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestData)
      });
      const data = await response.json(); // Assume JSON response

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}, message: ${data?.message || response.statusText}`);
      }
      console.log("Flowise API Success:", data);
      alert("Operation completed successfully!");
    } catch (error) {
      console.error("Error submitting to Flowise API:", error);
      alert(`An error occurred during submission: ${error.message}`);
    } finally {
      closeModal();
    }
  }, [closeModal, allocationValues, docTypeValue, selectedStorageId, dataStorageUpdateMode, textInput, selectedFile]);
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(_components_modal_components_0170_Modal__WEBPACK_IMPORTED_MODULE_1__["default"], {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "modal-header",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("h6", {
        className: "modal-title",
        children: "Upsert DOCX Data"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
        type: "button",
        className: "btn-close",
        onClick: closeModal,
        "aria-label": "Close"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      className: "modal-body",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("form", {
        onSubmit: e => e.preventDefault(),
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            htmlFor: "upsert-docx-category",
            className: "form-label",
            children: "Category"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
            type: "text",
            className: "form-control",
            id: "upsert-docx-category",
            value: "Contracts",
            readOnly: true
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            className: "form-label",
            children: "Allocation"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
            id: "upsert-docx-allocation",
            className: "checkbox-container",
            children: allocationOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
              className: "form-check",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
                className: "form-check-input",
                type: "checkbox",
                name: "allocation",
                id: opt.id,
                value: opt.value,
                checked: !!allocationValues[opt.value],
                onChange: e => handleAllocationChange({
                  ...allocationValues,
                  [opt.value]: e.target.checked
                })
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
                className: "form-check-label",
                htmlFor: opt.id,
                children: opt.label
              })]
            }, opt.id))
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "mt-1",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              type: "text",
              placeholder: "New option",
              className: "form-control form-control-sm d-inline-block w-auto me-1"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-secondary btn-sm me-1",
              disabled: true,
              children: "Add"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-danger btn-sm",
              disabled: true,
              children: "Delete"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            className: "form-label",
            children: "Document type"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
            id: "upsert-docx-docType",
            className: "radio-container",
            children: docTypeOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
              className: "form-check",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
                className: "form-check-input",
                type: "radio",
                name: "docType",
                id: opt.id,
                value: opt.value,
                checked: docTypeValue === opt.value,
                onChange: e => handleDocTypeChange(e.target.value)
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
                className: "form-check-label",
                htmlFor: opt.id,
                children: opt.label
              })]
            }, opt.id))
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "mt-1",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              type: "text",
              placeholder: "New option",
              className: "form-control form-control-sm d-inline-block w-auto me-1"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-secondary btn-sm me-1",
              disabled: true,
              children: "Add"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-danger btn-sm",
              disabled: true,
              children: "Delete"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            htmlFor: "upsert-docx-storageId",
            className: "form-label",
            children: "Unique storage identifier"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("select", {
            id: "upsert-docx-storageId",
            className: "form-select",
            value: selectedStorageId,
            onChange: e => handleStorageIdChange(e.target.value),
            children: storageIdOptions.map(opt => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("option", {
              value: opt.value,
              children: opt.text
            }, opt.value))
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "mt-1",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              type: "text",
              placeholder: "New option",
              className: "form-control form-control-sm d-inline-block w-auto me-1"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-secondary btn-sm me-1",
              disabled: true,
              children: "Add"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-secondary btn-sm me-1",
              disabled: true,
              children: "Edit"
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
              type: "button",
              className: "btn btn-outline-danger btn-sm",
              disabled: true,
              children: "Delete"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            className: "form-label",
            children: "Data storage update mode"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "form-check",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              className: "form-check-input",
              type: "radio",
              name: "upsertDocxDataStorageUpdateMode",
              id: "upsert-docx-storage-full",
              value: "Full",
              checked: dataStorageUpdateMode === 'Full',
              onChange: e => setDataStorageUpdateMode(e.target.value),
              required: true
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
              className: "form-check-label",
              htmlFor: "upsert-docx-storage-full",
              children: "Full"
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "form-check",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              className: "form-check-input",
              type: "radio",
              name: "upsertDocxDataStorageUpdateMode",
              id: "upsert-docx-storage-incremental",
              value: "Incremental",
              checked: dataStorageUpdateMode === 'Incremental',
              onChange: e => setDataStorageUpdateMode(e.target.value),
              required: true
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
              className: "form-check-label",
              htmlFor: "upsert-docx-storage-incremental",
              children: "Incremental"
            })]
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
            className: "form-check",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
              className: "form-check-input",
              type: "radio",
              name: "upsertDocxDataStorageUpdateMode",
              id: "upsert-docx-storage-none",
              value: "None",
              checked: dataStorageUpdateMode === 'None',
              onChange: e => setDataStorageUpdateMode(e.target.value),
              required: true
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
              className: "form-check-label",
              htmlFor: "upsert-docx-storage-none",
              children: "None"
            })]
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            htmlFor: "upsert-docx-textInput",
            className: "form-label",
            children: "Text"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
            id: "expandCollapseBtn",
            className: `btn btn-secondary btn-sm expand-collapse-btn ${isTextExpanded ? 'expanded' : ''}`,
            type: "button",
            onClick: () => setIsTextExpanded(!isTextExpanded),
            style: {
              marginLeft: '10px',
              float: 'right'
            },
            children: isTextExpanded ? 'Collapse ➖' : 'Expand ➕'
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("textarea", {
            id: "upsert-docx-textInput",
            className: `form-control ${isTextExpanded ? 'expanded' : ''}`,
            rows: isTextExpanded ? "10" : "4",
            placeholder: "Enter your text here",
            value: textInput,
            onChange: e => setTextInput(e.target.value),
            style: {
              resize: 'vertical'
            }
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
            htmlFor: "upsert-docx-fileInput",
            className: "form-label",
            children: "Files"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
            type: "file",
            className: "form-control",
            id: "upsert-docx-fileInput",
            onChange: handleFileChange,
            accept: ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" // Specify DOCX acceptance
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "modal-footer",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
        type: "button",
        className: "btn btn-secondary",
        onClick: closeModal,
        children: "Close"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
        type: "button",
        className: "btn btn-primary",
        onClick: handleSubmit,
        children: "Submit"
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (UpsertDocxModal);

/***/ })

}]);
//# sourceMappingURL=UpsertDocxModal.UpsertDocxModal.8ca5652a84a35ba96901.chunk.js.map