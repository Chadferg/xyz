/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0165-all-components.css":
/*!***************************************************************************************************************!*\
  !*** ./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0165-all-components.css ***!
  \***************************************************************************************************************/
/***/ ((module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../../node_modules/css-loader/dist/runtime/sourceMaps.js */ "./client/node_modules/css-loader/dist/runtime/sourceMaps.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../node_modules/css-loader/dist/runtime/api.js */ "./client/node_modules/css-loader/dist/runtime/api.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_pages_0165_ui_settings_0165_styles_css__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! -!../../../../node_modules/css-loader/dist/cjs.js!../../../pages/0165-ui-settings/0165-styles.css */ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0165-ui-settings/0165-styles.css");
// Imports



var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
___CSS_LOADER_EXPORT___.i(_node_modules_css_loader_dist_cjs_js_pages_0165_ui_settings_0165_styles_css__WEBPACK_IMPORTED_MODULE_2__["default"]);
// Module
___CSS_LOADER_EXPORT___.push([module.id, `/**
 * Component Styles Index (0165-all-components.css)
 * 
 * Core styles for the UI settings page.
 */
`, "",{"version":3,"sources":["webpack://./client/src/common/css/components/0165-all-components.css"],"names":[],"mappings":"AAAA;;;;EAIE","sourcesContent":["/**\n * Component Styles Index (0165-all-components.css)\n * \n * Core styles for the UI settings page.\n */\n\n@import '../../../pages/0165-ui-settings/0165-styles.css';\n"],"sourceRoot":""}]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0200-all-accordion.css":
/*!**************************************************************************************************************!*\
  !*** ./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0200-all-accordion.css ***!
  \**************************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, `/* Accordion Menu Styles */

:root {
  /* Original Orange */
  --orange-main: #ffa500;
  --orange-light: #ffe4cc;
  --orange-medium: #ffd4a3;
  --orange-hover: #ffb84d;
}

/* Menu Container */
.menu-container {
  /* Fixed Width */
  position: fixed;
  top: 60px;
  right: 0;
  width: 250px; /* Changed width */
  height: calc(100vh - 60px);
  background-color: #fff;
  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);
  z-index: 2100; /* Reverted z-index */
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  right: -250px; /* Adjust initial hidden position */
  transition:
    right 0.4s cubic-bezier(0.4, 0, 0.2, 1), /* Transition right property */
    opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.menu-container.visible {
  /* Show by moving into view */
  right: 0;
  pointer-events: auto;
  opacity: 1;
}

/* Toggle Button */
#toggle-accordion {
  /* Original Styles */
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 2101;
  background: #fff;
  border: none;
  border-radius: 50%;
  width: 30px; /* Reduced by 25% */
  height: 30px; /* Reduced by 25% */
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

#toggle-accordion:hover,
#toggle-accordion.active {
  /* Original Styles */
  background-color: var(--orange-light);
  transform: scale(1.05);
}

#toggle-accordion.active {
  /* Original Styles */
  background-color: var(--orange-medium);
}

#toggle-accordion.active .icon {
  /* Original Styles */
  color: var(--orange-hover);
}

#toggle-accordion .icon {
  /* Original Styles - Modified to use width/height for SVG */
  width: 18px;  /* Reduced by 25% */
  height: 18px; /* Reduced by 25% */
  color: var(--orange-main);
  transition: color 0.3s ease;
}

/* Accordion Container */
.accordion-container {
  /* Original Scrollbar */
  width: 100%;
  height: 100%; /* Changed from 100vh */
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  scroll-behavior: smooth;
  /* Hide scrollbar for Chrome/Safari/Opera */
  &::-webkit-scrollbar {
    width: 6px;
  }
  /* Track */
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 3px;
  }
  /* Handle */
  &::-webkit-scrollbar-thumb {
    background: var(--orange-main);
    border-radius: 3px;
    transition: background-color 0.3s ease;
  }
  /* Handle on hover */
  &::-webkit-scrollbar-thumb:hover {
    background: var(--orange-hover);
  }
  /* Firefox scrollbar */
  scrollbar-width: thin;
  scrollbar-color: var(--orange-main) #f1f1f1;
}

/* Accordion Wrapper (Added) */
.accordion-wrapper {
  width: 100%;
  height: 100%;
  position: relative; /* Added for potential absolute positioning inside */
}

/* Accordion Menu */
.accordion-menu {
  width: 100%;
}

/* Accordion Sections */
.accordion-section {
  margin-bottom: 5px;
  border-radius: 4px;
  overflow: hidden; /* Restored */
}

/* Accordion Subsections */
.accordion-subsection {
  /* padding-left: 15px; */ /* Removed to allow link alignment */
  margin-top: 5px;
}

/* Accordion Buttons */
.accordion-button {
  /* Original Styles */
  width: 225px; /* Changed width */
  margin: 0 auto; /* Center button */
  min-height: 44px;
  padding: 10px 15px;
  background: var(--orange-main);
  border: none;
  text-align: left;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  border-radius: 4px;
}

.accordion-button:hover {
  /* Original Styles */
  background-color: var(--orange-light);
}

.accordion-button[aria-expanded="true"] {
  /* Original Styles */
  background-color: var(--orange-medium);
}

.accordion-button .title {
  /* Original Styles */
  flex-grow: 1;
  margin-right: 30px;
  font-size: 14px;
  color: #000;
}

.accordion-button .icon {
  /* Original Styles */
  font-size: 18px;
  min-width: 20px;
  text-align: center;
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  color: var(--orange-main);
}

.accordion-button[aria-expanded="true"] .icon {
  /* Original Styles */
  transform: translateY(-50%) rotate(180deg);
  color: var(--orange-hover);
}

/* Accordion Content */
.accordion-content {
  /* Original Styles */
  max-height: 0; /* Restored */
  overflow: hidden; /* Restored */
  background: #fff;
  transition: /* Restored max-height transition */
    max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1),
    padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.3s ease;
  padding: 0;
  visibility: hidden;
  opacity: 0;
}

.accordion-content[aria-hidden="false"] {
  max-height: 1000px; /* Removed !important */
  padding: 10px 0;
  visibility: visible;
  opacity: 1;
  /* Keep default overflow: hidden */
}

/* Subsections Container */
.subsections-container {
  margin: 0;
  padding: 0;
}

/* Subsection Content */
.accordion-subsection .accordion-content {
  padding-left: 15px;
  /* Inherit initial state: max-height 0, overflow hidden, opacity 0, visibility hidden */
  transition: /* Restored max-height transition */
    max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1),
    padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.3s ease;
}

/* Use aria-hidden for subsection expansion, similar to main sections */
.accordion-subsection .accordion-content[aria-hidden="false"] {
  padding: 5px 0 5px 15px; /* Keep specific padding */
  max-height: 1000px; /* Removed !important */
  opacity: 1;
  visibility: visible;
  /* Keep default overflow: hidden */
}

/* Links Container */
.links-container {
  margin: 0;
  padding: 0;
  /* Rely on parent .accordion-content's max-height/overflow to hide */
  /* opacity: 0; */
  /* visibility: hidden; */
  /* transition: opacity 0.3s ease; */ /* Transition handled by parent */
}

/* General rule for visible links container (using aria-hidden for main sections) */
.accordion-content[aria-hidden="false"] .links-container {
  opacity: 1;
  visibility: visible;
  display: block; /* Ensure it takes up space */
}

/* Specific rule for links container within expanded subsections (now using aria-hidden) */
.accordion-subsection .accordion-content[aria-hidden="false"] .links-container {
  opacity: 1;
  visibility: visible;
  display: block; /* Ensure it takes up space */
}

/* Accordion Links */
.accordion-link-container {
  padding: 4px 15px;
  /* Rely on parent .accordion-content's max-height/overflow to hide */
  /* opacity: 0; */
  /* transition: opacity 0.3s ease; */ /* Transition handled by parent */
}

/* Rule to make links opaque when parent container is visible (using aria-hidden for main sections) */
.accordion-content[aria-hidden="false"]
  .links-container
  .accordion-link-container {
  opacity: 1;
}

/* Specific rule for subsection link containers (now using aria-hidden) */
.accordion-subsection
  .accordion-content[aria-hidden="false"]
  .links-container
  .accordion-link-container {
  opacity: 1;
}

.accordion-link {
  /* Original Styles */
  color: #333;
  text-decoration: none;
  display: block;
  width: 200px; /* Set specific width */
  padding: 8px 15px;
  margin: 2px 13px 2px auto; /* Align right edge with button above */
  border-radius: 4px;
  background-color: #fff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 14px;
}

.accordion-link:hover {
  /* Original Styles */
  background-color: var(--orange-light);
  text-decoration: none;
  transform: translateX(5px);
}

.accordion-link:active {
  /* Original Styles */
  background-color: var(--orange-medium);
}

/* Subsection Styles */
.accordion-subsection {
  margin: 5px 0;
}

.accordion-subsection .accordion-button {
  /* Original Styles */
  font-size: 13px;
  min-height: 36px;
  background: var(--orange-light);
  padding: 8px 15px;
}

.accordion-subsection .accordion-button:hover {
  /* Original Styles */
  background-color: var(--orange-light);
}

.accordion-subsection .accordion-button[aria-expanded="true"] {
  /* Original Styles */
  background-color: var(--orange-medium);
}

.accordion-subsection .accordion-link {
  /* Original Styles */
  padding: 6px 15px; /* Removed specific left padding */
  font-size: 13px;
  /* Width and margin are inherited from .accordion-link */
}

.accordion-subsection .links-container {
  /* padding-left: 15px; */ /* Removed to allow proper right alignment */
}

/* Selected State */ /* Original Styles */
.accordion-button.selected,
.accordion-link.selected {
  background-color: var(--orange-main);
  color: white;
}

.accordion-button.selected .icon {
  color: white;
}

/* Responsive Design */
@media (max-width: 768px) {
  .accordion-link {
    padding: 6px 12px;
  }

  .accordion-subsection {
    padding-left: 10px;
  }
}

/* Accessibility */
.accordion-button:focus,
.accordion-link:focus {
  /* Original Styles */
  outline: 2px solid var(--orange-main);
  outline-offset: -2px;
}

/* Link icons */
.link-icon {
  /* Original Styles */
  margin-right: 8px;
  opacity: 0.7;
  color: var(--orange-main);
  transition: color 0.3s ease;
}

.accordion-link:hover .link-icon {
  /* Original Styles */
  color: var(--orange-hover);
}

/* Ensure chatbot remains visible */
/* #chatbot-container {
  position: fixed !important;
  bottom: 20px !important;
  right: 20px !important;
  z-index: 5000 !important;
  pointer-events: auto !important;
  display: block !important;
  width: auto !important;
  height: auto !important;
} */

/* #chatbot-container > div,
#chatbot-container iframe { */
/*  z-index: 5000 !important;
} */

/* Ensure proper stacking context */
/* .menu-container, */ /* Removed menu-container from this rule */
.toast-container,
.loading-indicator {
  z-index: 2100; 
}
/* #toggle-accordion uses its specific z-index: 2101 defined earlier */

.d-none {
  display: none !important;
}
`, "",{"version":3,"sources":["webpack://./client/src/common/css/components/0200-all-accordion.css"],"names":[],"mappings":"AAAA,0BAA0B;;AAE1B;EACE,oBAAoB;EACpB,sBAAsB;EACtB,uBAAuB;EACvB,wBAAwB;EACxB,uBAAuB;AACzB;;AAEA,mBAAmB;AACnB;EACE,gBAAgB;EAChB,eAAe;EACf,SAAS;EACT,QAAQ;EACR,YAAY,EAAE,kBAAkB;EAChC,0BAA0B;EAC1B,sBAAsB;EACtB,yCAAyC;EACzC,aAAa,EAAE,qBAAqB;EACpC,gBAAgB;EAChB,oBAAoB;EACpB,UAAU;EACV,aAAa,EAAE,mCAAmC;EAClD;;6CAE2C;AAC7C;;AAEA;EACE,6BAA6B;EAC7B,QAAQ;EACR,oBAAoB;EACpB,UAAU;AACZ;;AAEA,kBAAkB;AAClB;EACE,oBAAoB;EACpB,eAAe;EACf,SAAS;EACT,WAAW;EACX,aAAa;EACb,gBAAgB;EAChB,YAAY;EACZ,kBAAkB;EAClB,WAAW,EAAE,mBAAmB;EAChC,YAAY,EAAE,mBAAmB;EACjC,aAAa;EACb,mBAAmB;EACnB,uBAAuB;EACvB,eAAe;EACf,wCAAwC;EACxC,iDAAiD;AACnD;;AAEA;;EAEE,oBAAoB;EACpB,qCAAqC;EACrC,sBAAsB;AACxB;;AAEA;EACE,oBAAoB;EACpB,sCAAsC;AACxC;;AAEA;EACE,oBAAoB;EACpB,0BAA0B;AAC5B;;AAEA;EACE,2DAA2D;EAC3D,WAAW,GAAG,mBAAmB;EACjC,YAAY,EAAE,mBAAmB;EACjC,yBAAyB;EACzB,2BAA2B;AAC7B;;AAEA,wBAAwB;AACxB;EACE,uBAAuB;EACvB,WAAW;EACX,YAAY,EAAE,uBAAuB;EACrC,aAAa;EACb,gBAAgB;EAChB,kBAAkB;EAClB,uBAAuB;EACvB,2CAA2C;EAC3C;IACE,UAAU;EACZ;EACA,UAAU;EACV;IACE,mBAAmB;IACnB,kBAAkB;EACpB;EACA,WAAW;EACX;IACE,8BAA8B;IAC9B,kBAAkB;IAClB,sCAAsC;EACxC;EACA,oBAAoB;EACpB;IACE,+BAA+B;EACjC;EACA,sBAAsB;EACtB,qBAAqB;EACrB,2CAA2C;AAC7C;;AAEA,8BAA8B;AAC9B;EACE,WAAW;EACX,YAAY;EACZ,kBAAkB,EAAE,oDAAoD;AAC1E;;AAEA,mBAAmB;AACnB;EACE,WAAW;AACb;;AAEA,uBAAuB;AACvB;EACE,kBAAkB;EAClB,kBAAkB;EAClB,gBAAgB,EAAE,aAAa;AACjC;;AAEA,0BAA0B;AAC1B;EACE,wBAAwB,EAAE,oCAAoC;EAC9D,eAAe;AACjB;;AAEA,sBAAsB;AACtB;EACE,oBAAoB;EACpB,YAAY,EAAE,kBAAkB;EAChC,cAAc,EAAE,kBAAkB;EAClC,gBAAgB;EAChB,kBAAkB;EAClB,8BAA8B;EAC9B,YAAY;EACZ,gBAAgB;EAChB,eAAe;EACf,aAAa;EACb,8BAA8B;EAC9B,mBAAmB;EACnB,iDAAiD;EACjD,kBAAkB;EAClB,kBAAkB;AACpB;;AAEA;EACE,oBAAoB;EACpB,qCAAqC;AACvC;;AAEA;EACE,oBAAoB;EACpB,sCAAsC;AACxC;;AAEA;EACE,oBAAoB;EACpB,YAAY;EACZ,kBAAkB;EAClB,eAAe;EACf,WAAW;AACb;;AAEA;EACE,oBAAoB;EACpB,eAAe;EACf,eAAe;EACf,kBAAkB;EAClB,kBAAkB;EAClB,WAAW;EACX,QAAQ;EACR,2BAA2B;EAC3B,iDAAiD;EACjD,yBAAyB;AAC3B;;AAEA;EACE,oBAAoB;EACpB,0CAA0C;EAC1C,0BAA0B;AAC5B;;AAEA,sBAAsB;AACtB;EACE,oBAAoB;EACpB,aAAa,EAAE,aAAa;EAC5B,gBAAgB,EAAE,aAAa;EAC/B,gBAAgB;EAChB;;;qBAGmB;EACnB,UAAU;EACV,kBAAkB;EAClB,UAAU;AACZ;;AAEA;EACE,kBAAkB,EAAE,uBAAuB;EAC3C,eAAe;EACf,mBAAmB;EACnB,UAAU;EACV,kCAAkC;AACpC;;AAEA,0BAA0B;AAC1B;EACE,SAAS;EACT,UAAU;AACZ;;AAEA,uBAAuB;AACvB;EACE,kBAAkB;EAClB,uFAAuF;EACvF;;;qBAGmB;AACrB;;AAEA,uEAAuE;AACvE;EACE,uBAAuB,EAAE,0BAA0B;EACnD,kBAAkB,EAAE,uBAAuB;EAC3C,UAAU;EACV,mBAAmB;EACnB,kCAAkC;AACpC;;AAEA,oBAAoB;AACpB;EACE,SAAS;EACT,UAAU;EACV,oEAAoE;EACpE,gBAAgB;EAChB,wBAAwB;EACxB,mCAAmC,EAAE,iCAAiC;AACxE;;AAEA,mFAAmF;AACnF;EACE,UAAU;EACV,mBAAmB;EACnB,cAAc,EAAE,6BAA6B;AAC/C;;AAEA,0FAA0F;AAC1F;EACE,UAAU;EACV,mBAAmB;EACnB,cAAc,EAAE,6BAA6B;AAC/C;;AAEA,oBAAoB;AACpB;EACE,iBAAiB;EACjB,oEAAoE;EACpE,gBAAgB;EAChB,mCAAmC,EAAE,iCAAiC;AACxE;;AAEA,qGAAqG;AACrG;;;EAGE,UAAU;AACZ;;AAEA,yEAAyE;AACzE;;;;EAIE,UAAU;AACZ;;AAEA;EACE,oBAAoB;EACpB,WAAW;EACX,qBAAqB;EACrB,cAAc;EACd,YAAY,EAAE,uBAAuB;EACrC,iBAAiB;EACjB,yBAAyB,EAAE,uCAAuC;EAClE,kBAAkB;EAClB,sBAAsB;EACtB,iDAAiD;EACjD,eAAe;AACjB;;AAEA;EACE,oBAAoB;EACpB,qCAAqC;EACrC,qBAAqB;EACrB,0BAA0B;AAC5B;;AAEA;EACE,oBAAoB;EACpB,sCAAsC;AACxC;;AAEA,sBAAsB;AACtB;EACE,aAAa;AACf;;AAEA;EACE,oBAAoB;EACpB,eAAe;EACf,gBAAgB;EAChB,+BAA+B;EAC/B,iBAAiB;AACnB;;AAEA;EACE,oBAAoB;EACpB,qCAAqC;AACvC;;AAEA;EACE,oBAAoB;EACpB,sCAAsC;AACxC;;AAEA;EACE,oBAAoB;EACpB,iBAAiB,EAAE,kCAAkC;EACrD,eAAe;EACf,wDAAwD;AAC1D;;AAEA;EACE,wBAAwB,EAAE,4CAA4C;AACxE;;AAEA,mBAAmB,EAAE,oBAAoB;AACzC;;EAEE,oCAAoC;EACpC,YAAY;AACd;;AAEA;EACE,YAAY;AACd;;AAEA,sBAAsB;AACtB;EACE;IACE,iBAAiB;EACnB;;EAEA;IACE,kBAAkB;EACpB;AACF;;AAEA,kBAAkB;AAClB;;EAEE,oBAAoB;EACpB,qCAAqC;EACrC,oBAAoB;AACtB;;AAEA,eAAe;AACf;EACE,oBAAoB;EACpB,iBAAiB;EACjB,YAAY;EACZ,yBAAyB;EACzB,2BAA2B;AAC7B;;AAEA;EACE,oBAAoB;EACpB,0BAA0B;AAC5B;;AAEA,mCAAmC;AACnC;;;;;;;;;GASG;;AAEH;6BAC6B;AAC7B;GACG;;AAEH,mCAAmC;AACnC,qBAAqB,EAAE,0CAA0C;AACjE;;EAEE,aAAa;AACf;AACA,sEAAsE;;AAEtE;EACE,wBAAwB;AAC1B","sourcesContent":["/* Accordion Menu Styles */\n\n:root {\n  /* Original Orange */\n  --orange-main: #ffa500;\n  --orange-light: #ffe4cc;\n  --orange-medium: #ffd4a3;\n  --orange-hover: #ffb84d;\n}\n\n/* Menu Container */\n.menu-container {\n  /* Fixed Width */\n  position: fixed;\n  top: 60px;\n  right: 0;\n  width: 250px; /* Changed width */\n  height: calc(100vh - 60px);\n  background-color: #fff;\n  box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);\n  z-index: 2100; /* Reverted z-index */\n  overflow: hidden;\n  pointer-events: none;\n  opacity: 0;\n  right: -250px; /* Adjust initial hidden position */\n  transition:\n    right 0.4s cubic-bezier(0.4, 0, 0.2, 1), /* Transition right property */\n    opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.menu-container.visible {\n  /* Show by moving into view */\n  right: 0;\n  pointer-events: auto;\n  opacity: 1;\n}\n\n/* Toggle Button */\n#toggle-accordion {\n  /* Original Styles */\n  position: fixed;\n  top: 20px;\n  right: 20px;\n  z-index: 2101;\n  background: #fff;\n  border: none;\n  border-radius: 50%;\n  width: 30px; /* Reduced by 25% */\n  height: 30px; /* Reduced by 25% */\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);\n  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n#toggle-accordion:hover,\n#toggle-accordion.active {\n  /* Original Styles */\n  background-color: var(--orange-light);\n  transform: scale(1.05);\n}\n\n#toggle-accordion.active {\n  /* Original Styles */\n  background-color: var(--orange-medium);\n}\n\n#toggle-accordion.active .icon {\n  /* Original Styles */\n  color: var(--orange-hover);\n}\n\n#toggle-accordion .icon {\n  /* Original Styles - Modified to use width/height for SVG */\n  width: 18px;  /* Reduced by 25% */\n  height: 18px; /* Reduced by 25% */\n  color: var(--orange-main);\n  transition: color 0.3s ease;\n}\n\n/* Accordion Container */\n.accordion-container {\n  /* Original Scrollbar */\n  width: 100%;\n  height: 100%; /* Changed from 100vh */\n  padding: 20px;\n  overflow-y: auto;\n  overflow-x: hidden;\n  scroll-behavior: smooth;\n  /* Hide scrollbar for Chrome/Safari/Opera */\n  &::-webkit-scrollbar {\n    width: 6px;\n  }\n  /* Track */\n  &::-webkit-scrollbar-track {\n    background: #f1f1f1;\n    border-radius: 3px;\n  }\n  /* Handle */\n  &::-webkit-scrollbar-thumb {\n    background: var(--orange-main);\n    border-radius: 3px;\n    transition: background-color 0.3s ease;\n  }\n  /* Handle on hover */\n  &::-webkit-scrollbar-thumb:hover {\n    background: var(--orange-hover);\n  }\n  /* Firefox scrollbar */\n  scrollbar-width: thin;\n  scrollbar-color: var(--orange-main) #f1f1f1;\n}\n\n/* Accordion Wrapper (Added) */\n.accordion-wrapper {\n  width: 100%;\n  height: 100%;\n  position: relative; /* Added for potential absolute positioning inside */\n}\n\n/* Accordion Menu */\n.accordion-menu {\n  width: 100%;\n}\n\n/* Accordion Sections */\n.accordion-section {\n  margin-bottom: 5px;\n  border-radius: 4px;\n  overflow: hidden; /* Restored */\n}\n\n/* Accordion Subsections */\n.accordion-subsection {\n  /* padding-left: 15px; */ /* Removed to allow link alignment */\n  margin-top: 5px;\n}\n\n/* Accordion Buttons */\n.accordion-button {\n  /* Original Styles */\n  width: 225px; /* Changed width */\n  margin: 0 auto; /* Center button */\n  min-height: 44px;\n  padding: 10px 15px;\n  background: var(--orange-main);\n  border: none;\n  text-align: left;\n  cursor: pointer;\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n  position: relative;\n  border-radius: 4px;\n}\n\n.accordion-button:hover {\n  /* Original Styles */\n  background-color: var(--orange-light);\n}\n\n.accordion-button[aria-expanded=\"true\"] {\n  /* Original Styles */\n  background-color: var(--orange-medium);\n}\n\n.accordion-button .title {\n  /* Original Styles */\n  flex-grow: 1;\n  margin-right: 30px;\n  font-size: 14px;\n  color: #000;\n}\n\n.accordion-button .icon {\n  /* Original Styles */\n  font-size: 18px;\n  min-width: 20px;\n  text-align: center;\n  position: absolute;\n  right: 15px;\n  top: 50%;\n  transform: translateY(-50%);\n  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n  color: var(--orange-main);\n}\n\n.accordion-button[aria-expanded=\"true\"] .icon {\n  /* Original Styles */\n  transform: translateY(-50%) rotate(180deg);\n  color: var(--orange-hover);\n}\n\n/* Accordion Content */\n.accordion-content {\n  /* Original Styles */\n  max-height: 0; /* Restored */\n  overflow: hidden; /* Restored */\n  background: #fff;\n  transition: /* Restored max-height transition */\n    max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1),\n    padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),\n    opacity 0.3s ease;\n  padding: 0;\n  visibility: hidden;\n  opacity: 0;\n}\n\n.accordion-content[aria-hidden=\"false\"] {\n  max-height: 1000px; /* Removed !important */\n  padding: 10px 0;\n  visibility: visible;\n  opacity: 1;\n  /* Keep default overflow: hidden */\n}\n\n/* Subsections Container */\n.subsections-container {\n  margin: 0;\n  padding: 0;\n}\n\n/* Subsection Content */\n.accordion-subsection .accordion-content {\n  padding-left: 15px;\n  /* Inherit initial state: max-height 0, overflow hidden, opacity 0, visibility hidden */\n  transition: /* Restored max-height transition */\n    max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1),\n    padding 0.3s cubic-bezier(0.4, 0, 0.2, 1),\n    opacity 0.3s ease;\n}\n\n/* Use aria-hidden for subsection expansion, similar to main sections */\n.accordion-subsection .accordion-content[aria-hidden=\"false\"] {\n  padding: 5px 0 5px 15px; /* Keep specific padding */\n  max-height: 1000px; /* Removed !important */\n  opacity: 1;\n  visibility: visible;\n  /* Keep default overflow: hidden */\n}\n\n/* Links Container */\n.links-container {\n  margin: 0;\n  padding: 0;\n  /* Rely on parent .accordion-content's max-height/overflow to hide */\n  /* opacity: 0; */\n  /* visibility: hidden; */\n  /* transition: opacity 0.3s ease; */ /* Transition handled by parent */\n}\n\n/* General rule for visible links container (using aria-hidden for main sections) */\n.accordion-content[aria-hidden=\"false\"] .links-container {\n  opacity: 1;\n  visibility: visible;\n  display: block; /* Ensure it takes up space */\n}\n\n/* Specific rule for links container within expanded subsections (now using aria-hidden) */\n.accordion-subsection .accordion-content[aria-hidden=\"false\"] .links-container {\n  opacity: 1;\n  visibility: visible;\n  display: block; /* Ensure it takes up space */\n}\n\n/* Accordion Links */\n.accordion-link-container {\n  padding: 4px 15px;\n  /* Rely on parent .accordion-content's max-height/overflow to hide */\n  /* opacity: 0; */\n  /* transition: opacity 0.3s ease; */ /* Transition handled by parent */\n}\n\n/* Rule to make links opaque when parent container is visible (using aria-hidden for main sections) */\n.accordion-content[aria-hidden=\"false\"]\n  .links-container\n  .accordion-link-container {\n  opacity: 1;\n}\n\n/* Specific rule for subsection link containers (now using aria-hidden) */\n.accordion-subsection\n  .accordion-content[aria-hidden=\"false\"]\n  .links-container\n  .accordion-link-container {\n  opacity: 1;\n}\n\n.accordion-link {\n  /* Original Styles */\n  color: #333;\n  text-decoration: none;\n  display: block;\n  width: 200px; /* Set specific width */\n  padding: 8px 15px;\n  margin: 2px 13px 2px auto; /* Align right edge with button above */\n  border-radius: 4px;\n  background-color: #fff;\n  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n  font-size: 14px;\n}\n\n.accordion-link:hover {\n  /* Original Styles */\n  background-color: var(--orange-light);\n  text-decoration: none;\n  transform: translateX(5px);\n}\n\n.accordion-link:active {\n  /* Original Styles */\n  background-color: var(--orange-medium);\n}\n\n/* Subsection Styles */\n.accordion-subsection {\n  margin: 5px 0;\n}\n\n.accordion-subsection .accordion-button {\n  /* Original Styles */\n  font-size: 13px;\n  min-height: 36px;\n  background: var(--orange-light);\n  padding: 8px 15px;\n}\n\n.accordion-subsection .accordion-button:hover {\n  /* Original Styles */\n  background-color: var(--orange-light);\n}\n\n.accordion-subsection .accordion-button[aria-expanded=\"true\"] {\n  /* Original Styles */\n  background-color: var(--orange-medium);\n}\n\n.accordion-subsection .accordion-link {\n  /* Original Styles */\n  padding: 6px 15px; /* Removed specific left padding */\n  font-size: 13px;\n  /* Width and margin are inherited from .accordion-link */\n}\n\n.accordion-subsection .links-container {\n  /* padding-left: 15px; */ /* Removed to allow proper right alignment */\n}\n\n/* Selected State */ /* Original Styles */\n.accordion-button.selected,\n.accordion-link.selected {\n  background-color: var(--orange-main);\n  color: white;\n}\n\n.accordion-button.selected .icon {\n  color: white;\n}\n\n/* Responsive Design */\n@media (max-width: 768px) {\n  .accordion-link {\n    padding: 6px 12px;\n  }\n\n  .accordion-subsection {\n    padding-left: 10px;\n  }\n}\n\n/* Accessibility */\n.accordion-button:focus,\n.accordion-link:focus {\n  /* Original Styles */\n  outline: 2px solid var(--orange-main);\n  outline-offset: -2px;\n}\n\n/* Link icons */\n.link-icon {\n  /* Original Styles */\n  margin-right: 8px;\n  opacity: 0.7;\n  color: var(--orange-main);\n  transition: color 0.3s ease;\n}\n\n.accordion-link:hover .link-icon {\n  /* Original Styles */\n  color: var(--orange-hover);\n}\n\n/* Ensure chatbot remains visible */\n/* #chatbot-container {\n  position: fixed !important;\n  bottom: 20px !important;\n  right: 20px !important;\n  z-index: 5000 !important;\n  pointer-events: auto !important;\n  display: block !important;\n  width: auto !important;\n  height: auto !important;\n} */\n\n/* #chatbot-container > div,\n#chatbot-container iframe { */\n/*  z-index: 5000 !important;\n} */\n\n/* Ensure proper stacking context */\n/* .menu-container, */ /* Removed menu-container from this rule */\n.toast-container,\n.loading-indicator {\n  z-index: 2100; \n}\n/* #toggle-accordion uses its specific z-index: 2101 defined earlier */\n\n.d-none {\n  display: none !important;\n}\n"],"sourceRoot":""}]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0165-ui-settings/0165-styles.css":
/*!********************************************************************************************************!*\
  !*** ./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0165-ui-settings/0165-styles.css ***!
  \********************************************************************************************************/
/***/ ((module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../node_modules/css-loader/dist/runtime/sourceMaps.js */ "./client/node_modules/css-loader/dist/runtime/sourceMaps.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../node_modules/css-loader/dist/runtime/api.js */ "./client/node_modules/css-loader/dist/runtime/api.js");
/* harmony import */ var _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1__);
// Imports


var ___CSS_LOADER_EXPORT___ = _node_modules_css_loader_dist_runtime_api_js__WEBPACK_IMPORTED_MODULE_1___default()((_node_modules_css_loader_dist_runtime_sourceMaps_js__WEBPACK_IMPORTED_MODULE_0___default()));
// Module
___CSS_LOADER_EXPORT___.push([module.id, `/* UI Settings Page Styles */

/* Layout */
.page-container {
  display: flex;
  min-height: 100vh;
  background-color: #f8f9fa;
}

/* Main Content */
.container {
  flex: 1;
  padding: 2rem;
  margin-left: 300px; /* Match accordion width */
  max-width: calc(100% - 300px);
  background-color: #fff;
}

/* Settings Section */
.settings-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.settings-section h2 {
  margin-bottom: 1.5rem;
  color: #333;
}

.settings-section h3 {
  margin-bottom: 1rem;
  color: #555;
}

/* Form Controls */
.form-check-input {
  width: 1.25em;
  height: 1.25em;
  margin-top: 0.25em;
  background-color: #fff;
  border: 2px solid #ddd;
  border-radius: 0.25em;
  cursor: pointer;
}

.form-check-input:checked {
  background-color: #ffa500;
  border-color: #ffa500;
}

.form-check-input:focus {
  border-color: #ffa500;
  box-shadow: 0 0 0 0.25rem rgba(255, 165, 0, 0.25);
}

.form-check-label {
  margin-left: 0.5rem;
  cursor: pointer;
}

/* Card Styles */
.card {
  border: 1px solid #eee;
  border-radius: 0.5rem;
  transition: box-shadow 0.3s ease;
}

.card:hover {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.card-body {
  padding: 1.25rem;
}

.card-title {
  color: #333;
  font-size: 1.1rem;
}

/* Subsection Styles */
.border-start {
  border-left: 2px solid #eee !important;
}

/* RTL Support */
[dir="rtl"] {
  .form-check-label {
    margin-left: 0;
    margin-right: 0.5rem;
  }

  .container {
    margin-left: 0;
    margin-right: 300px;
  }

  .border-start {
    border-left: none !important;
    border-right: 2px solid #eee !important;
  }
}

/* Debug Panel */
.debug-panel {
  margin-top: 2rem;
  padding: 1rem;
  background-color: #f8f9fa;
  border-radius: 0.5rem;
}

.debug-panel h3 {
  color: #333;
  margin-bottom: 1rem;
}

/* Custom Button Styles (using accordion colors) */
:root {
  /* Re-define accordion colors here or ensure they are globally available */
  --orange-main: #ffa500;
  --orange-light: #ffe4cc;
  --orange-medium: #ffd4a3;
  --orange-hover: #ffb84d;
  --gray-secondary: #6c757d; /* Bootstrap secondary gray */
  --gray-secondary-hover: #5a6268; /* Darker gray for hover */
}

/* Base custom button */
.btn-custom {
  display: inline-block;
  font-weight: 400;
  line-height: 1.5;
  color: #212529;
  text-align: center;
  text-decoration: none;
  vertical-align: middle;
  cursor: pointer;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  background-color: transparent;
  border: 1px solid transparent;
  padding: 0.375rem 0.75rem;
  font-size: 1rem;
  border-radius: 0.25rem;
  transition: color .15s ease-in-out,background-color .15s ease-in-out,border-color .15s ease-in-out,box-shadow .15s ease-in-out;
}

/* Primary Orange Button */
.btn-custom-primary {
  color: #fff;
  background-color: var(--orange-main);
  border-color: var(--orange-main);
}

.btn-custom-primary:hover {
  color: #fff;
  background-color: var(--orange-hover);
  border-color: var(--orange-hover);
}

/* Secondary Gray Button */
.btn-custom-secondary {
  color: #fff;
  background-color: var(--gray-secondary);
  border-color: var(--gray-secondary);
}

.btn-custom-secondary:hover {
  color: #fff;
  background-color: var(--gray-secondary-hover);
  border-color: var(--gray-secondary-hover);
}

/* Info Button (using lighter orange for distinction) */
.btn-custom-info {
  color: #000; /* Black text for better contrast on light orange */
  background-color: var(--orange-light);
  border-color: var(--orange-light);
}

.btn-custom-info:hover {
  color: #000;
  background-color: var(--orange-medium); /* Use medium orange for hover */
  border-color: var(--orange-medium);
}

/* Small button variant */
.btn-sm {
    padding: 0.25rem 0.5rem;
    font-size: .875rem;
    border-radius: 0.2rem;
}

.debug-panel pre {
  background-color: #fff;
  padding: 1rem;
  border-radius: 0.25rem;
  overflow-x: auto;
}

/* Loading State */
.loading-spinner {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ffa500;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error State */
.alert-danger {
  background-color: #fff3f3;
  color: #dc3545;
  border: 1px solid #ffcdd2;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}
`, "",{"version":3,"sources":["webpack://./client/src/pages/0165-ui-settings/0165-styles.css"],"names":[],"mappings":"AAAA,4BAA4B;;AAE5B,WAAW;AACX;EACE,aAAa;EACb,iBAAiB;EACjB,yBAAyB;AAC3B;;AAEA,iBAAiB;AACjB;EACE,OAAO;EACP,aAAa;EACb,kBAAkB,EAAE,0BAA0B;EAC9C,6BAA6B;EAC7B,sBAAsB;AACxB;;AAEA,qBAAqB;AACrB;EACE,mBAAmB;EACnB,eAAe;EACf,sBAAsB;EACtB,qBAAqB;EACrB,yCAAyC;AAC3C;;AAEA;EACE,qBAAqB;EACrB,WAAW;AACb;;AAEA;EACE,mBAAmB;EACnB,WAAW;AACb;;AAEA,kBAAkB;AAClB;EACE,aAAa;EACb,cAAc;EACd,kBAAkB;EAClB,sBAAsB;EACtB,sBAAsB;EACtB,qBAAqB;EACrB,eAAe;AACjB;;AAEA;EACE,yBAAyB;EACzB,qBAAqB;AACvB;;AAEA;EACE,qBAAqB;EACrB,iDAAiD;AACnD;;AAEA;EACE,mBAAmB;EACnB,eAAe;AACjB;;AAEA,gBAAgB;AAChB;EACE,sBAAsB;EACtB,qBAAqB;EACrB,gCAAgC;AAClC;;AAEA;EACE,wCAAwC;AAC1C;;AAEA;EACE,gBAAgB;AAClB;;AAEA;EACE,WAAW;EACX,iBAAiB;AACnB;;AAEA,sBAAsB;AACtB;EACE,sCAAsC;AACxC;;AAEA,gBAAgB;AAChB;EACE;IACE,cAAc;IACd,oBAAoB;EACtB;;EAEA;IACE,cAAc;IACd,mBAAmB;EACrB;;EAEA;IACE,4BAA4B;IAC5B,uCAAuC;EACzC;AACF;;AAEA,gBAAgB;AAChB;EACE,gBAAgB;EAChB,aAAa;EACb,yBAAyB;EACzB,qBAAqB;AACvB;;AAEA;EACE,WAAW;EACX,mBAAmB;AACrB;;AAEA,kDAAkD;AAClD;EACE,0EAA0E;EAC1E,sBAAsB;EACtB,uBAAuB;EACvB,wBAAwB;EACxB,uBAAuB;EACvB,yBAAyB,EAAE,6BAA6B;EACxD,+BAA+B,EAAE,0BAA0B;AAC7D;;AAEA,uBAAuB;AACvB;EACE,qBAAqB;EACrB,gBAAgB;EAChB,gBAAgB;EAChB,cAAc;EACd,kBAAkB;EAClB,qBAAqB;EACrB,sBAAsB;EACtB,eAAe;EACf,yBAAyB;EACzB,sBAAsB;EACtB,iBAAiB;EACjB,6BAA6B;EAC7B,6BAA6B;EAC7B,yBAAyB;EACzB,eAAe;EACf,sBAAsB;EACtB,8HAA8H;AAChI;;AAEA,0BAA0B;AAC1B;EACE,WAAW;EACX,oCAAoC;EACpC,gCAAgC;AAClC;;AAEA;EACE,WAAW;EACX,qCAAqC;EACrC,iCAAiC;AACnC;;AAEA,0BAA0B;AAC1B;EACE,WAAW;EACX,uCAAuC;EACvC,mCAAmC;AACrC;;AAEA;EACE,WAAW;EACX,6CAA6C;EAC7C,yCAAyC;AAC3C;;AAEA,uDAAuD;AACvD;EACE,WAAW,EAAE,mDAAmD;EAChE,qCAAqC;EACrC,iCAAiC;AACnC;;AAEA;EACE,WAAW;EACX,sCAAsC,EAAE,gCAAgC;EACxE,kCAAkC;AACpC;;AAEA,yBAAyB;AACzB;IACI,uBAAuB;IACvB,kBAAkB;IAClB,qBAAqB;AACzB;;AAEA;EACE,sBAAsB;EACtB,aAAa;EACb,sBAAsB;EACtB,gBAAgB;AAClB;;AAEA,kBAAkB;AAClB;EACE,aAAa;EACb,uBAAuB;EACvB,mBAAmB;EACnB,iBAAiB;AACnB;;AAEA;EACE,WAAW;EACX,YAAY;EACZ,yBAAyB;EACzB,6BAA6B;EAC7B,kBAAkB;EAClB,kCAAkC;AACpC;;AAEA;EACE,KAAK,uBAAuB,EAAE;EAC9B,OAAO,yBAAyB,EAAE;AACpC;;AAEA,gBAAgB;AAChB;EACE,yBAAyB;EACzB,cAAc;EACd,yBAAyB;EACzB,aAAa;EACb,qBAAqB;EACrB,mBAAmB;AACrB","sourcesContent":["/* UI Settings Page Styles */\n\n/* Layout */\n.page-container {\n  display: flex;\n  min-height: 100vh;\n  background-color: #f8f9fa;\n}\n\n/* Main Content */\n.container {\n  flex: 1;\n  padding: 2rem;\n  margin-left: 300px; /* Match accordion width */\n  max-width: calc(100% - 300px);\n  background-color: #fff;\n}\n\n/* Settings Section */\n.settings-section {\n  margin-bottom: 2rem;\n  padding: 1.5rem;\n  background-color: #fff;\n  border-radius: 0.5rem;\n  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);\n}\n\n.settings-section h2 {\n  margin-bottom: 1.5rem;\n  color: #333;\n}\n\n.settings-section h3 {\n  margin-bottom: 1rem;\n  color: #555;\n}\n\n/* Form Controls */\n.form-check-input {\n  width: 1.25em;\n  height: 1.25em;\n  margin-top: 0.25em;\n  background-color: #fff;\n  border: 2px solid #ddd;\n  border-radius: 0.25em;\n  cursor: pointer;\n}\n\n.form-check-input:checked {\n  background-color: #ffa500;\n  border-color: #ffa500;\n}\n\n.form-check-input:focus {\n  border-color: #ffa500;\n  box-shadow: 0 0 0 0.25rem rgba(255, 165, 0, 0.25);\n}\n\n.form-check-label {\n  margin-left: 0.5rem;\n  cursor: pointer;\n}\n\n/* Card Styles */\n.card {\n  border: 1px solid #eee;\n  border-radius: 0.5rem;\n  transition: box-shadow 0.3s ease;\n}\n\n.card:hover {\n  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);\n}\n\n.card-body {\n  padding: 1.25rem;\n}\n\n.card-title {\n  color: #333;\n  font-size: 1.1rem;\n}\n\n/* Subsection Styles */\n.border-start {\n  border-left: 2px solid #eee !important;\n}\n\n/* RTL Support */\n[dir=\"rtl\"] {\n  .form-check-label {\n    margin-left: 0;\n    margin-right: 0.5rem;\n  }\n\n  .container {\n    margin-left: 0;\n    margin-right: 300px;\n  }\n\n  .border-start {\n    border-left: none !important;\n    border-right: 2px solid #eee !important;\n  }\n}\n\n/* Debug Panel */\n.debug-panel {\n  margin-top: 2rem;\n  padding: 1rem;\n  background-color: #f8f9fa;\n  border-radius: 0.5rem;\n}\n\n.debug-panel h3 {\n  color: #333;\n  margin-bottom: 1rem;\n}\n\n/* Custom Button Styles (using accordion colors) */\n:root {\n  /* Re-define accordion colors here or ensure they are globally available */\n  --orange-main: #ffa500;\n  --orange-light: #ffe4cc;\n  --orange-medium: #ffd4a3;\n  --orange-hover: #ffb84d;\n  --gray-secondary: #6c757d; /* Bootstrap secondary gray */\n  --gray-secondary-hover: #5a6268; /* Darker gray for hover */\n}\n\n/* Base custom button */\n.btn-custom {\n  display: inline-block;\n  font-weight: 400;\n  line-height: 1.5;\n  color: #212529;\n  text-align: center;\n  text-decoration: none;\n  vertical-align: middle;\n  cursor: pointer;\n  -webkit-user-select: none;\n  -moz-user-select: none;\n  user-select: none;\n  background-color: transparent;\n  border: 1px solid transparent;\n  padding: 0.375rem 0.75rem;\n  font-size: 1rem;\n  border-radius: 0.25rem;\n  transition: color .15s ease-in-out,background-color .15s ease-in-out,border-color .15s ease-in-out,box-shadow .15s ease-in-out;\n}\n\n/* Primary Orange Button */\n.btn-custom-primary {\n  color: #fff;\n  background-color: var(--orange-main);\n  border-color: var(--orange-main);\n}\n\n.btn-custom-primary:hover {\n  color: #fff;\n  background-color: var(--orange-hover);\n  border-color: var(--orange-hover);\n}\n\n/* Secondary Gray Button */\n.btn-custom-secondary {\n  color: #fff;\n  background-color: var(--gray-secondary);\n  border-color: var(--gray-secondary);\n}\n\n.btn-custom-secondary:hover {\n  color: #fff;\n  background-color: var(--gray-secondary-hover);\n  border-color: var(--gray-secondary-hover);\n}\n\n/* Info Button (using lighter orange for distinction) */\n.btn-custom-info {\n  color: #000; /* Black text for better contrast on light orange */\n  background-color: var(--orange-light);\n  border-color: var(--orange-light);\n}\n\n.btn-custom-info:hover {\n  color: #000;\n  background-color: var(--orange-medium); /* Use medium orange for hover */\n  border-color: var(--orange-medium);\n}\n\n/* Small button variant */\n.btn-sm {\n    padding: 0.25rem 0.5rem;\n    font-size: .875rem;\n    border-radius: 0.2rem;\n}\n\n.debug-panel pre {\n  background-color: #fff;\n  padding: 1rem;\n  border-radius: 0.25rem;\n  overflow-x: auto;\n}\n\n/* Loading State */\n.loading-spinner {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  min-height: 200px;\n}\n\n.spinner {\n  width: 40px;\n  height: 40px;\n  border: 4px solid #f3f3f3;\n  border-top: 4px solid #ffa500;\n  border-radius: 50%;\n  animation: spin 1s linear infinite;\n}\n\n@keyframes spin {\n  0% { transform: rotate(0deg); }\n  100% { transform: rotate(360deg); }\n}\n\n/* Error State */\n.alert-danger {\n  background-color: #fff3f3;\n  color: #dc3545;\n  border: 1px solid #ffcdd2;\n  padding: 1rem;\n  border-radius: 0.5rem;\n  margin-bottom: 1rem;\n}\n"],"sourceRoot":""}]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./client/src/common/css/components/0165-all-components.css":
/*!******************************************************************!*\
  !*** ./client/src/common/css/components/0165-all-components.css ***!
  \******************************************************************/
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
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_0165_all_components_css__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! !!../../../../node_modules/css-loader/dist/cjs.js!./0165-all-components.css */ "./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0165-all-components.css");

      
      
      
      
      
      
      
      
      

var options = {};

options.styleTagTransform = (_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default());
options.setAttributes = (_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default());
options.insert = _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default().bind(null, "head");
options.domAPI = (_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default());
options.insertStyleElement = (_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default());

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_0165_all_components_css__WEBPACK_IMPORTED_MODULE_6__["default"], options);




       /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_0165_all_components_css__WEBPACK_IMPORTED_MODULE_6__["default"] && _node_modules_css_loader_dist_cjs_js_0165_all_components_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals ? _node_modules_css_loader_dist_cjs_js_0165_all_components_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals : undefined);


/***/ }),

/***/ "./client/src/common/css/components/0200-all-accordion.css":
/*!*****************************************************************!*\
  !*** ./client/src/common/css/components/0200-all-accordion.css ***!
  \*****************************************************************/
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
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! !!../../../../node_modules/css-loader/dist/cjs.js!./0200-all-accordion.css */ "./client/node_modules/css-loader/dist/cjs.js!./client/src/common/css/components/0200-all-accordion.css");

      
      
      
      
      
      
      
      
      

var options = {};

options.styleTagTransform = (_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default());
options.setAttributes = (_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default());
options.insert = _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default().bind(null, "head");
options.domAPI = (_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default());
options.insertStyleElement = (_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default());

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_6__["default"], options);




       /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_6__["default"] && _node_modules_css_loader_dist_cjs_js_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals ? _node_modules_css_loader_dist_cjs_js_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals : undefined);


/***/ }),

/***/ "./client/src/common/js/auth/0175-auth-config.js":
/*!*******************************************************!*\
  !*** ./client/src/common/js/auth/0175-auth-config.js ***!
  \*******************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @common/js/config/0200-environment.js */ "./client/src/common/js/config/0200-environment.js");
/**
 * Authentication Configuration
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

 // Corrected import path

// Public paths that don't require authentication
const publicPaths = ['/0100-user-login/', '/0150-user-signup/', '/0175-auth-callback/'];

// Check if a path is public
const isPublic = function () {
  let path = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : window.location.pathname;
  // --- Development Bypass for Modal Management Page ---
  // Allow access to modal management page without login only in local dev environment
  if (_common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.isLocal && path.includes('/0170-modal-management.html')) {
    console.warn(`[Auth Config] DEV MODE: Treating ${path} as public for review.`);
    return true;
  }
  // --- End Development Bypass ---
  return publicPaths.some(publicPath => path.includes(publicPath));
};

// Get redirect URL for auth (needs to be absolute)
const getRedirectUrl = () => {
  const origin = window.location.origin;
  // Return absolute URL
  return `${origin}/0175-auth-callback.html`;
};

// Get login URL (relative path for deployment)
const getLoginUrl = () => {
  // Return path relative to the site root, assuming dist2 is served at root
  return '/0100-login.html';
};

// Auth configuration
const authConfig = {
  publicPaths,
  isPublic,
  getRedirectUrl,
  getLoginUrl,
  // Default redirect paths (relative to site root, assuming dist2 is served at root)
  defaultLoginPath: '/0100-login.html',
  defaultHomePath: '/0100-home.html',
  // Session configuration
  sessionCheckInterval: 5000,
  // 5 seconds
  maxSessionCheckAttempts: 3,
  sessionCheckRetryDelay: 1000,
  // 1 second
  // Password requirements
  passwordRequirements: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true
  },
  // Environment configuration
  isLocal: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.isLocal,
  debug: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.debug,
  supabase: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.supabase,
  google: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.google
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (authConfig);

/***/ }),

/***/ "./client/src/common/js/auth/0175-auth-core.js":
/*!*****************************************************!*\
  !*** ./client/src/common/js/auth/0175-auth-core.js ***!
  \*****************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
/* harmony import */ var _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./0175-auth-config.js */ "./client/src/common/js/auth/0175-auth-config.js");
/**
 * Core authentication functionality
 */



console.log('🔄 [Auth Core] Module loading...');
class AuthCore {
  constructor() {
    this.sessionCheckInterval = null;
    this.currentSession = null;
    this.isCheckingSession = false;
    this.authStateListener = null;
    this.sessionLock = null;
    this.sessionCheckAttempts = 0;
    this.maxSessionCheckAttempts = 3;
    this.sessionCheckRetryDelay = 1000; // 1 second
    this.userInputRequired = true; // Flag to track if user input is required

    // Bind methods
    this.initialize = this.initialize.bind(this);
    this.checkSession = this.checkSession.bind(this);
    this.startSessionChecking = this.startSessionChecking.bind(this);
    this.stopSessionChecking = this.stopSessionChecking.bind(this);
    this.handleNoSession = this.handleNoSession.bind(this);
    this.signOut = this.signOut.bind(this);
    this.getSession = this.getSession.bind(this);
    this.getUser = this.getUser.bind(this);
    this.initAuthStateListener = this.initAuthStateListener.bind(this);
    this.acquireSessionLock = this.acquireSessionLock.bind(this);
    this.releaseSessionLock = this.releaseSessionLock.bind(this);
    this.signup = this.signup.bind(this);
  }

  /**
   * Initialize the auth core functionality
   */
  async initialize() {
    try {
      console.log('🔄 [Auth Core] Initializing...', {
        userInputRequired: this.userInputRequired,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });

      // Check if we're on the login page
      const isLoginPage = window.location.pathname.includes('/0100-user-login/');
      if (isLoginPage) {
        console.log('✋ [Auth Core] On login page, waiting for user input', {
          pathname: window.location.pathname,
          timestamp: new Date().toISOString()
        });
        return; // Don't proceed with auto-auth on login page
      }
      await this.checkSession();
      this.startSessionChecking();
      this.initAuthStateListener();
      console.log('✅ [Auth Core] Initialized successfully', {
        currentUrl: window.location.href,
        origin: window.location.origin,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ [Auth Core] Initialization failed:', {
        error: error.message,
        stack: error.stack,
        currentUrl: window.location.href,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Check if current path is public
   */
  isPublicPath() {
    let path = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : window.location.pathname;
    console.log('🔍 [Auth Core] Checking if path is public:', {
      path,
      currentUrl: window.location.href,
      timestamp: new Date().toISOString()
    });
    const isPublic = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_1__["default"].isPublic(path);
    console.log('🔒 [Auth Core] Public path check result:', {
      path,
      isPublic,
      timestamp: new Date().toISOString()
    });
    return isPublic;
  }

  /**
   * Check the current session status
   */
  async checkSession() {
    if (this.isCheckingSession) {
      console.log('⏳ [Auth Core] Session check already in progress', {
        timestamp: new Date().toISOString()
      });
      return;
    }
    try {
      this.isCheckingSession = true;
      const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)();
      console.log('🔄 [Auth Core] Checking session...', {
        userInputRequired: this.userInputRequired,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      const {
        data: {
          session
        },
        error
      } = await supabase.auth.getSession();
      if (error) {
        throw error;
      }
      if (!session) {
        console.log('⚠️ [Auth Core] No valid session found', {
          currentUrl: window.location.href,
          origin: window.location.origin,
          pathname: window.location.pathname,
          timestamp: new Date().toISOString()
        });

        // Check if current path is public before redirecting
        const currentPath = window.location.pathname;
        const isPublic = this.isPublicPath(currentPath);
        console.log('🔒 [Auth Core] Public path check:', {
          isPublic,
          pathname: currentPath,
          timestamp: new Date().toISOString()
        });

        // Only redirect if path is not public, not on login page, and NOT in development mode
        const isDevelopment = "development" === 'development';
        if (!isPublic && this.userInputRequired && !currentPath.includes('/0100-user-login/') && !isDevelopment) {
          console.log('↪️ [Auth Core] Redirecting to login page (not development)', {
            from: currentPath,
            isDevelopment,
            timestamp: new Date().toISOString()
          });
          await this.handleNoSession();
        } else {
          console.log('✅ [Auth Core] No redirect needed:', {
            isPublic,
            isLoginPage: currentPath.includes('/0100-user-login/'),
            isDevelopment,
            pathname: currentPath,
            timestamp: new Date().toISOString()
          });
        }
        return;
      }
      this.currentSession = session;
      this.sessionCheckAttempts = 0;
      console.log('✅ [Auth Core] Session check successful', {
        userId: session.user.id,
        email: session.user.email,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ [Auth Core] Session check failed:', {
        error: error.message,
        stack: error.stack,
        attempts: this.sessionCheckAttempts + 1,
        maxAttempts: this.maxSessionCheckAttempts,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      this.sessionCheckAttempts++;
      if (this.sessionCheckAttempts >= this.maxSessionCheckAttempts) {
        await this.handleNoSession();
      }
      throw error;
    } finally {
      this.isCheckingSession = false;
    }
  }

  /**
   * Start periodic session checking
   */
  startSessionChecking() {
    if (this.sessionCheckInterval) {
      return;
    }
    const checkInterval = 5000; // 5 seconds
    this.sessionCheckInterval = setInterval(async () => {
      try {
        await this.checkSession();
      } catch (error) {
        console.log('❌ [Auth Core] Periodic session check failed:', {
          error: error.message,
          stack: error.stack,
          currentUrl: window.location.href,
          pathname: window.location.pathname,
          timestamp: new Date().toISOString()
        });
      }
    }, checkInterval);
    console.log('🔄 [Auth Core] Started periodic session checking', {
      interval: checkInterval,
      currentUrl: window.location.href,
      pathname: window.location.pathname,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Stop periodic session checking
   */
  stopSessionChecking() {
    if (this.sessionCheckInterval) {
      clearInterval(this.sessionCheckInterval);
      this.sessionCheckInterval = null;
      console.log('⏹️ [Auth Core] Stopped periodic session checking', {
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Handle case when no session exists or access is unauthorized
   */
  async handleNoSession() {
    this.currentSession = null;
    this.stopSessionChecking();
    const currentPath = window.location.pathname;
    const isDevelopment = "development" === 'development';

    // If we're in development, on the login page, or it's a public path, no need to redirect
    if (isDevelopment || currentPath.includes('/0100-user-login/') || this.isPublicPath(currentPath)) {
      console.log('ℹ️ [Auth Core] No redirect needed:', {
        isDevelopment,
        pathname: currentPath,
        isPublic: this.isPublicPath(currentPath),
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Store current path for post-login redirect
    if (!currentPath.includes('/0175-auth-callback/')) {
      localStorage.setItem('intendedPath', currentPath);
      console.log('💾 [Auth Core] Stored current path:', {
        path: currentPath,
        timestamp: new Date().toISOString()
      });
    }

    // Redirect to login
    const loginUrl = `${window.location.origin}/pages/0100-user-login/0100-user-login.html`;
    console.log('↪️ [Auth Core] Redirecting to login:', {
      from: currentPath,
      to: loginUrl,
      timestamp: new Date().toISOString()
    });
    window.location.replace(loginUrl);
  }

  /**
   * Handle successful sign in
   */
  async handleSignedIn(session) {
    // Update internal state
    this.currentSession = session;
    this.startSessionChecking();

    // Skip redirect if we're on the auth callback page
    if (window.location.pathname.includes('/0175-auth-callback/')) {
      console.log('⏭️ [Auth Core] Skipping redirect on callback page', {
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Get stored path or default to home
    const storedPath = localStorage.getItem('intendedPath') || '/pages/0100-home/0100-home.html'; // Updated home path
    const redirectUrl = `${window.location.origin}${storedPath}`;

    // Clear stored path
    localStorage.removeItem('intendedPath');

    // Perform redirect
    console.log('↪️ [Auth Core] Redirecting after sign in:', {
      from: window.location.pathname,
      to: redirectUrl,
      timestamp: new Date().toISOString()
    });
    window.location.replace(redirectUrl);
  }

  /**
   * Sign out the current user
   */
  async signOut() {
    try {
      console.log('🔄 [Auth Core] Signing out user...', {
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)();
      const {
        error
      } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      console.log('✅ [Auth Core] User signed out successfully', {
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      await this.handleNoSession();
    } catch (error) {
      console.log('❌ [Auth Core] Sign out failed:', {
        error: error.message,
        stack: error.stack,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Get the current session
   */
  getSession() {
    return this.currentSession;
  }

  /**
   * Get the current user
   */
  getUser() {
    return this.currentSession?.user;
  }

  /**
   * Initialize the auth state change listener
   */
  async initAuthStateListener() {
    if (this.authStateListener) {
      return;
    }
    try {
      const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)();
      this.authStateListener = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('🔄 [Auth Core] Auth state changed:', {
          event,
          hasSession: !!session,
          userId: session?.user?.id,
          email: session?.user?.email,
          currentUrl: window.location.href,
          pathname: window.location.pathname,
          userInputRequired: this.userInputRequired,
          timestamp: new Date().toISOString()
        });
        if (event === 'SIGNED_OUT') {
          await this.handleNoSession();
        } else if (event === 'SIGNED_IN' && !this.userInputRequired) {
          await this.handleSignedIn(session);
        }
      });
      console.log('✅ [Auth Core] Auth state listener initialized', {
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.log('❌ [Auth Core] Failed to initialize auth state listener:', {
        error: error.message,
        stack: error.stack,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }

  /**
   * Acquire a lock for session operations
   */
  async acquireSessionLock() {
    if (this.sessionLock) {
      return false;
    }
    this.sessionLock = true;
    return true;
  }

  /**
   * Release the session operations lock
   */
  releaseSessionLock() {
    this.sessionLock = false;
  }

  /**
   * Sign up a new user
   */
  async signup(email, password, role) {
    try {
      console.log('🔄 [Auth Core] Starting user signup:', {
        email,
        role,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)();
      const {
        data,
        error
      } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            role
          }
        }
      });
      if (error) {
        throw error;
      }
      console.log('✅ [Auth Core] User signup successful:', {
        userId: data.user?.id,
        email: data.user?.email,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      return data;
    } catch (error) {
      console.log('❌ [Auth Core] Signup failed:', {
        error: error.message,
        stack: error.stack,
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
  }
}

// Create singleton instance
const authCore = new AuthCore();

// Attach to window for backward compatibility
window.authCore = authCore;
console.log('✅ [Auth Core] Module loaded');

// Export singleton instance as default
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (authCore);

/***/ }),

/***/ "./client/src/common/js/auth/0175-supabase-client.js":
/*!***********************************************************!*\
  !*** ./client/src/common/js/auth/0175-supabase-client.js ***!
  \***********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__),
/* harmony export */   getSupabase: () => (/* binding */ getSupabase),
/* harmony export */   resetSupabaseClient: () => (/* binding */ resetSupabaseClient)
/* harmony export */ });
/* harmony import */ var _supabase_supabase_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @supabase/supabase-js */ "./client/node_modules/@supabase/supabase-js/dist/module/index.js");
/* harmony import */ var _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./0175-auth-config.js */ "./client/src/common/js/auth/0175-auth-config.js");
console.log(`>>> [Supabase Client] MODULE LOADED. Path: ${window.location.pathname}`); // Log module load

/**
 * @fileoverview Supabase Client Module
 */

console.log("🔄 [Supabase Client] Module loading (after initial log)...");
 // Import createClient


// Create Supabase client singleton
let supabaseInstance = null;
let initializationPromise = null;

/**
 * Validate URL
 * @param {string} url URL to validate
 * @returns {boolean} True if valid
 */
function validateUrl(url) {
  try {
    new URL(url);
    return true;
  } catch (error) {
    console.log("❌ Invalid URL:", {
      url,
      error: error.message,
      timestamp: new Date().toISOString()
    });
    return false;
  }
}

/**
 * Wait for auth config to be available
 * @param {number} maxAttempts Maximum number of attempts
 * @param {number} interval Interval between attempts in milliseconds
 * @returns {Promise<void>}
 */
async function waitForAuthConfig() {
  let maxAttempts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 20;
  let interval = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 250;
  let attempts = 0;
  while (attempts < maxAttempts) {
    if (_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"] && typeof _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].getRedirectUrl === "function") {
      console.log("✅ Auth config loaded successfully");
      return;
    }
    console.log(`⏳ Waiting for auth config (attempt ${attempts + 1}/${maxAttempts})`);
    await new Promise(resolve => setTimeout(resolve, interval));
    attempts++;
  }
  throw new Error("Auth config not available after maximum attempts");
}

/**
 * Initialize Supabase client with retries
 * @param {number} maxRetries Maximum number of retry attempts
 * @param {number} retryDelay Delay between retries in milliseconds
 * @returns {Promise<Object>} Initialized Supabase client
 */
async function initializeSupabase() {
  let maxRetries = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : 20;
  let retryDelay = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 250;
  console.log(`>>> [Supabase Client] initializeSupabase called. Path: ${window.location.pathname}`); // Log start

  // Ensure DOM is ready before checking window.supabase
  if (document.readyState !== "complete") {
    console.log("⏳ DOM not complete, waiting to initialize Supabase...");
    await new Promise(resolve => {
      const listener = () => {
        window.removeEventListener("DOMContentLoaded", listener);
        resolve();
      };
      window.addEventListener("DOMContentLoaded", listener);
    });
    console.log("✅ DOM complete, proceeding with Supabase initialization.");
  }
  let attempts = 0;
  while (attempts < maxRetries) {
    try {
      // No longer need to wait for window.supabase

      // If instance already exists, return it
      if (supabaseInstance) {
        console.log("♻️ Reusing existing Supabase instance");
        return supabaseInstance;
      }

      // Wait for auth config to be available
      await waitForAuthConfig();

      // Get redirect URL
      const redirectUrl = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].getRedirectUrl();
      console.log(">>> [Supabase Client] Initializing Supabase with redirect URL:", {
        // Enhanced Log
        url: redirectUrl,
        origin: window.location.origin,
        currentPath: window.location.pathname,
        timestamp: new Date().toISOString()
      });

      // Validate redirect URL
      if (!validateUrl(redirectUrl)) {
        throw new Error("Invalid redirect URL");
      }

      // Validate Supabase configuration
      if (!validateUrl(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].supabase.url)) {
        throw new Error("Invalid Supabase URL");
      }

      // Create client configuration
      const clientConfig = {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          storage: localStorage,
          storageKey: "supabase.auth.token",
          // Auth configuration
          site_url: window.location.origin,
          redirectTo: redirectUrl,
          debug: _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].isLocal,
          // flowType: 'implicit', // REMOVED - Use default (PKCE recommended and likely enabled)
          // OAuth configuration
          oauth: {
            providers: ["google"],
            scopes: {
              google: "email profile"
            }
          }
        },
        global: {
          headers: {
            "X-Client-Info": "construct-ai",
            "X-Client-Origin": window.location.origin
          }
        }
      };
      console.log("🔧 Creating Supabase client with config:", {
        url: _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].supabase.url,
        config: clientConfig,
        timestamp: new Date().toISOString()
      });

      // Use the imported createClient function
      const client = (0,_supabase_supabase_js__WEBPACK_IMPORTED_MODULE_1__.createClient)(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].supabase.url, _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].supabase.anonKey, clientConfig);

      // Test that the client is working
      console.log("🔍 Testing Supabase client connection (calling getSession)...");
      const {
        data: {
          session
        },
        error: sessionError
      } = await client.auth.getSession();
      console.log(">>> [Supabase Client] getSession completed.", {
        hasSession: !!session,
        sessionError
      }); // Log getSession result

      if (sessionError) {
        throw new Error(`Session check failed: ${sessionError.message}`);
      }
      console.log("📊 Initial session check:", {
        hasSession: !!session,
        user: session?.user?.email,
        timestamp: new Date().toISOString()
      });

      // --- Initial Redirect Logic ---
      const currentPathOnInit = window.location.pathname;
      const isPublicPathOnInit = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].isPublic(currentPathOnInit);
      const isOnLoginPathOnInit = currentPathOnInit.includes(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath);
      const isRootPath = currentPathOnInit === "/";
      console.log(">>> [Supabase Client] Initial Redirect Check:", {
        currentPathOnInit,
        hasSession: !!session,
        isPublicPath: isPublicPathOnInit,
        isOnLoginPath: isOnLoginPathOnInit,
        loginPath: _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath,
        homePath: _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath,
        isRootPath: isRootPath
      });
      if (isRootPath) {
        if (!session) {
          // No session on root path -> Redirect to Login
          console.log(">>> [Supabase Client] Initial check: No session on Root path -> Redirecting to Login.");
          console.log(`>>> [Supabase Client] REDIRECTING (2) to: ${_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath}`); // Log before redirect
          window.location.replace(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath);
          return client; // Prevent further execution
        } else {
          // Session found on root path -> Redirect to Home
          console.log(">>> [Supabase Client] Initial check: Session found on Root path -> Redirecting to Home.");
          console.log(`>>> [Supabase Client] REDIRECTING (3) to: ${_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath}`); // Log before redirect
          window.location.replace(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath);
          return client; // Prevent further execution
        }
      } else if (session && isOnLoginPathOnInit) {
        // Session exists AND on the login page -> Redirect to Home
        console.log(">>> [Supabase Client] Initial check: Session found on Login page -> Redirecting to Home.");
        console.log(`>>> [Supabase Client] REDIRECTING (4) to: ${_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath}`); // Log before redirect
        window.location.replace(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath);
        return client;
      } else if (!session && !isPublicPathOnInit && !isOnLoginPathOnInit) {
        // No session AND on a protected page (not login, not public, not root) -> Redirect to Login
        console.log(">>> [Supabase Client] Initial check: No session on Protected page -> Redirecting to Login.");
        console.log(`>>> [Supabase Client] REDIRECTING (5) to: ${_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath}`); // Log before redirect
        window.location.replace(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath);
        return client;
      } else {
        // All other cases (e.g., session on protected page, no session on public page) -> No immediate redirect needed
        console.log(">>> [Supabase Client] Initial check: No immediate redirect needed for this path/session state.");
      }
      // --- End Initial Redirect Logic ---

      // Set up auth state change listener
      client.auth.onAuthStateChange((event, session) => {
        console.log(">>> [Supabase Client] onAuthStateChange triggered:", {
          // Enhanced Log
          event,
          hasSession: !!session,
          user: session?.user?.email,
          path: window.location.pathname,
          timestamp: new Date().toISOString()
        });
        const currentPath = window.location.pathname;
        console.log(">>> [Supabase Client] onAuthStateChange - Current Path:", currentPath);

        // REMOVED check to skip handling on callback page - Listener MUST run here for PKCE
        // if (currentPath.includes("0175-auth-callback.html")) { ... }

        // Restore SIGNED_IN handling for PKCE flow
        if (event === "SIGNED_IN" && session) {
          console.log(">>> [Supabase Client] 'SIGNED_IN' event received with session:", session); // Log entry and session object
          console.log("✅ User signed in:", {
            email: session.user?.email,
            // Use optional chaining just in case
            id: session.user?.id,
            path: currentPath,
            timestamp: new Date().toISOString()
          });

          // Get stored path or default to home
          const intendedPath = localStorage.getItem("intendedPath");
          const defaultPath = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultHomePath;
          console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_IN - Paths:", {
            intendedPath,
            defaultPath
          });
          const storedPath = intendedPath || defaultPath;
          // Clear intendedPath after retrieving it
          if (intendedPath) {
            localStorage.removeItem("intendedPath");
            console.log(">>> [Supabase Client] Cleared intendedPath from localStorage.");
          }
          const finalRedirectUrl = `${window.location.origin}${storedPath}`;
          console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_IN - Redirecting:", {
            to: finalRedirectUrl,
            from: currentPath,
            timestamp: new Date().toISOString()
          });
          console.log(">>> [Supabase Client] SIGNED_IN: Redirecting now..."); // Log before redirect
          window.location.replace(finalRedirectUrl);
        } else if (event === "SIGNED_OUT") {
          console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_OUT:", {
            path: currentPath,
            isPublic: _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].isPublic(currentPath),
            // Check current path
            timestamp: new Date().toISOString()
          });

          // Only redirect if not on a public page and not already on login
          if (!_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].isPublic(currentPath) && !currentPath.includes(_0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath) && !currentPath.includes("0175-auth-callback.html")) {
            console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_OUT - Storing current path:", currentPath);
            localStorage.setItem("intendedPath", currentPath);
            const loginRedirectPath = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_0__["default"].defaultLoginPath;
            console.log(">>> [Supabase Client] onAuthStateChange - SIGNED_OUT - Redirecting to login:", {
              to: loginRedirectPath,
              from: currentPath,
              timestamp: new Date().toISOString()
            });
            window.location.replace(loginRedirectPath);
          }
        }
      });

      // Explicitly call getSession again AFTER setting up the listener
      // This might help sync state if the URL fragment was processed before the listener was ready
      console.log(">>> [Supabase Client] Explicitly calling getSession() again after setting up listener...");
      await client.auth.getSession();
      console.log(">>> [Supabase Client] Explicit getSession() call complete.");
      supabaseInstance = client;
      console.log("✅ Supabase client initialized successfully");
      return client;
    } catch (error) {
      attempts++;
      if (error.message === "Supabase not loaded") {
        console.log(`⏳ Waiting for Supabase script (attempt ${attempts}/${maxRetries})`);
      } else {
        console.log(`❌ Supabase initialization attempt ${attempts} failed:`, {
          message: error.message,
          stack: error.stack,
          type: error.constructor.name,
          attempt: attempts,
          maxRetries,
          timestamp: new Date().toISOString()
        });
      }
      if (attempts === maxRetries) {
        const finalError = new Error(`Failed to initialize Supabase after ${maxRetries} attempts: ${error.message}`);
        console.log("💥 Supabase initialization failed completely:", {
          error: finalError,
          originalError: error,
          timestamp: new Date().toISOString()
        });
        throw finalError;
      }
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }
}

/**
 * Get Supabase client instance
 * @returns {Promise<Object>} Supabase client instance
 */
async function getSupabase() {
  console.log(`>>> [Supabase Client] getSupabase called. Current Path: ${window.location.pathname}`); // Log entry into getSupabase

  // Return existing instance if available
  if (supabaseInstance) {
    // console.log("♻️ Returning existing Supabase instance"); // Reduce console noise
    return supabaseInstance;
  }

  // Return existing initialization promise if in progress
  if (initializationPromise) {
    console.log("⏳ Waiting for existing initialization to complete");
    return initializationPromise;
  }

  // Initialize new instance
  console.log("🚀 Starting new Supabase initialization...");
  initializationPromise = initializeSupabase(); // No need for await here, just store the promise

  try {
    const client = await initializationPromise; // Await the promise here
    console.log("✅ Supabase client obtained via getSupabase");
    return client;
  } catch (error) {
    console.log("❌ Error getting Supabase client via getSupabase:", {
      message: error.message,
      stack: error.stack,
      // Optional: might be too verbose
      type: error.constructor.name,
      timestamp: new Date().toISOString()
    });
    throw error; // Re-throw the error after logging
  } finally {
    initializationPromise = null; // Clear the promise regardless of outcome
  }
}

// Remove attachment to window, rely on ES module imports
// window.getSupabase = getSupabase;

/**
 * Reset Supabase client instance
 * Useful for handling authentication errors or session issues
 */
function resetSupabaseClient() {
  supabaseInstance = null;
  initializationPromise = null;
  console.log("🔄 Supabase client reset");
}

// Remove attachment to window, rely on ES module imports
// window.resetSupabaseClient = resetSupabaseClient;

// Add error event listener to catch any unhandled errors
window.addEventListener("error", event => {
  if (event.error?.message?.includes("Supabase") || event.error?.message?.includes("auth") || event.error?.message?.includes("session")) {
    console.log("🚨 Unhandled Supabase error:", {
      message: event.error?.message,
      stack: event.error?.stack,
      type: event.error?.constructor.name,
      path: window.location.pathname,
      timestamp: new Date().toISOString()
    });
    // Reset client on critical errors
    if (event.error?.message?.includes("Failed to fetch") || error.message?.includes("NetworkError")) {
      resetSupabaseClient();
    }
  }
});

// Add unhandled rejection listener to catch any unhandled promises
window.addEventListener("unhandledrejection", event => {
  if (event.reason?.message?.includes("Supabase") || event.reason?.message?.includes("auth") || event.reason?.message?.includes("session")) {
    console.log("🚨 Unhandled Supabase promise rejection:", {
      message: event.reason?.message,
      stack: event.reason?.stack,
      type: event.reason?.constructor.name,
      path: window.location.pathname,
      timestamp: new Date().toISOString()
    });
    // Reset client on critical errors
    if (event.reason?.message?.includes("Failed to fetch") || event.reason?.message?.includes("NetworkError")) {
      resetSupabaseClient();
    }
  }
});
console.log("✅ [Supabase Client] Module loaded");

// Export default for ES modules
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = ({
  getSupabase,
  resetSupabaseClient
});

/***/ }),

/***/ "./client/src/common/js/config/0100-environment.js":
/*!*********************************************************!*\
  !*** ./client/src/common/js/config/0100-environment.js ***!
  \*********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   environment: () => (/* binding */ environment),
/* harmony export */   getEnvironmentConfig: () => (/* binding */ getEnvironmentConfig),
/* harmony export */   resolvePath: () => (/* binding */ resolvePath)
/* harmony export */ });
/**
 * Environment Configuration
 * Provides environment-specific settings for the application
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 * @chatbot - Points to src/modules/chat
 * @assets - Points to src/common/assets
 */

// Create environment object with defaults
// Using hardcoded development values to bypass process.env issues
const environment = {
  environment: "development",
  apiUrl: "http://localhost:3001",
  apiHost: "http://localhost:3001",
  isLocal: true,
  debug: false,
  // Set debug to false or a specific value as needed
  google: {
    clientId: "",
    // Add actual ID if needed for testing, otherwise leave blank
    clientSecret: "",
    // Add actual secret if needed for testing, otherwise leave blank
    scopes: ["profile", "email"],
    redirectUri: window.location.origin // Use current origin for dev
  },
  supabase: {
    url: "",
    // Add actual Supabase URL if needed for testing
    anonKey: "" // Add actual Supabase anon key if needed for testing
  },
  flowise: {
    endpoint: "https://flowise-l8hx.onrender.com",
    // Default Flowise endpoint
    chatflowId: "68d0aed3-0e29-4f79-a0c0-41507423d913",
    // Default Flowise chatflow ID
    apiKey: "OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw=" // Default Flowise API key
  }
};

// Log environment state on load
console.log('[Environment Debug] Configuration:', {
  environment: environment.environment,
  hasGoogleConfig: !!environment.google.clientId,
  hasSupabaseConfig: !!(environment.supabase.url && environment.supabase.anonKey),
  hasFlowiseConfig: !!(environment.flowise.endpoint && environment.flowise.chatflowId),
  origin: window.location.origin
});

/**
 * Get environment configuration
 * @returns {Object} Environment configuration object
 */
function getEnvironmentConfig() {
  return environment;
}

/**
 * Resolve paths based on environment
 * @param {string} path - Relative path to resolve
 * @returns {string} Resolved path
 */
function resolvePath(path) {
  if (environment.environment === 'production') {
    if (!path.startsWith('/')) {
      path = `/${path}`;
    }
    return `${environment.apiUrl}${path}`;
  }
  return path;
}

/***/ }),

/***/ "./client/src/common/js/config/0200-environment.js":
/*!*********************************************************!*\
  !*** ./client/src/common/js/config/0200-environment.js ***!
  \*********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   environment: () => (/* binding */ environment),
/* harmony export */   getEnvironmentConfig: () => (/* binding */ getEnvironmentConfig),
/* harmony export */   resolvePath: () => (/* binding */ resolvePath)
/* harmony export */ });
/**
 * Environment Configuration
 * Provides environment-specific settings for the application
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 * @chatbot - Points to src/modules/chat
 * @assets - Points to src/common/assets
 */

console.log('[Environment Debug] TOP OF FILE 0200-environment.js'); // Log entry

// Create environment object with defaults
// Using hardcoded development values to bypass process.env issues

console.log('[Environment Debug] BEFORE defining export const environment'); // Log before definition

const environment = {
  environment: "development",
  apiUrl: "http://localhost:3001",
  apiHost: "http://localhost:3001",
  // Assuming apiHost should also use API_URL
  isLocal: true,
  debug: false,
  // Set debug to false or a specific value as needed
  google: {
    clientId: "568426014014-a1tob5iatjb3terhj2tc2rmnp2cqpce4.apps.googleusercontent.com",
    // Updated Client ID
    clientSecret: "",
    // Add actual secret if needed for testing, otherwise leave blank
    scopes: ["profile", "email"],
    redirectUri: typeof window !== 'undefined' ? window.location.origin : '' // Use current origin for dev, check window exists
  },
  supabase: {
    url: "https://mseizswoiwyewsidknta.supabase.co",
    // Add actual Supabase URL if needed for testing
    anonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU" // Add actual Supabase anon key if needed for testing
  },
  flowise: {
    endpoint: "https://flowise-l8hx.onrender.com",
    // Default Flowise endpoint
    chatflowId: "68d0aed3-0e29-4f79-a0c0-41507423d913",
    // Default Flowise chatflow ID
    apiKey: "OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw=" // Default Flowise API key
  }
};
console.log('[Environment Debug] AFTER defining export const environment'); // Log after definition

// Log environment state on load
// Check if running in a browser environment before accessing window
if (typeof window !== 'undefined') {
  console.log('[Environment Debug] Configuration:', {
    environment: environment.environment,
    hasGoogleConfig: !!environment.google.clientId,
    hasSupabaseConfig: !!(environment.supabase.url && environment.supabase.anonKey),
    hasFlowiseConfig: !!(environment.flowise.endpoint && environment.flowise.chatflowId),
    origin: window.location.origin
  });
} else {
  console.log('[Environment Debug] Configuration (non-browser):', {
    environment: environment.environment
    // Avoid logging window-dependent properties
  });
}

/**
 * Get environment configuration
 * @returns {Object} Environment configuration object
 */
function getEnvironmentConfig() {
  return environment;
}

/**
 * Resolve paths based on environment
 * @param {string} path - Relative path to resolve
 * @returns {string} Resolved path
 */
function resolvePath(path) {
  if (environment.environment === 'production') {
    if (!path.startsWith('/')) {
      path = `/${path}`;
    }
    return `${environment.apiUrl}${path}`;
  }
  return path;
}

/***/ }),

/***/ "./client/src/common/js/config/0200-i18n-config.js":
/*!*********************************************************!*\
  !*** ./client/src/common/js/config/0200-i18n-config.js ***!
  \*********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   changeLanguage: () => (/* binding */ changeLanguage),
/* harmony export */   initializeI18n: () => (/* binding */ initializeI18n)
/* harmony export */ });
/* harmony import */ var i18next__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! i18next */ "./client/node_modules/i18next/dist/esm/i18next.js");
/* harmony import */ var i18next_http_backend__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! i18next-http-backend */ "./client/node_modules/i18next-http-backend/esm/index.js");
/* harmony import */ var jquery__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! jquery */ "./client/node_modules/jquery/dist/jquery.js");
/* harmony import */ var jquery_i18next__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! jquery-i18next */ "./client/node_modules/jquery-i18next/index.js");
/* harmony import */ var react_i18next__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react-i18next */ "./client/node_modules/react-i18next/dist/es/index.js");
/* harmony import */ var _0200_environment_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./0200-environment.js */ "./client/src/common/js/config/0200-environment.js");
/* harmony import */ var _other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../other/0200-all-common.js */ "./client/src/common/js/other/0200-all-common.js");








// i18n configuration with support for multiple languages including RTL
const i18nConfig = {
  fallbackLng: "en",
  supportedLngs: ["en", "pt", "es", "fr", "ar", "zu", "xh", "sw", "de"],
  backend: {
    loadPath: (lngs, namespaces) => {
      const currentLang = localStorage.getItem("userLanguage") || "en";
      // Only load translations for current language
      if (lngs[0] !== currentLang) {
        (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("⚠️ [i18n] Skipping language:", lngs[0]);
        return null;
      }
      const ns = namespaces[0];
      const path = `/locales/${currentLang}/${ns}.json`;

      // Log path for debugging
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Loading namespace:", ns);
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Current language:", currentLang);
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Translation path:", path);

      // Log the path and attempt to fetch it to verify it exists
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Loading translations from:", path);
      fetch(path).then(response => {
        if (!response.ok) {
          (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Failed to load translations from:", path, response.status);
          (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Full URL:", new URL(path, window.location.origin).href);
        } else {
          (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] Successfully loaded translations from:", path);
        }
      }).catch(error => {
        (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Error loading translations:", error);
        (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Full URL:", new URL(path, window.location.origin).href);
      });
      return path;
    }
  },
  ns: ["0165-settings", "0200-accordion"],
  defaultNS: "0165-settings",
  keySeparator: ".",
  nsSeparator: ":",
  debug: true,
  initImmediate: false
};

// Initialize i18next with jQuery integration
async function initializeI18n() {
  let options = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
  (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Starting initialization...");
  try {
    // Get stored language
    const storedLanguage = localStorage.getItem("userLanguage");
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Stored language:", storedLanguage);
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Initializing i18next...", {
      defaultConfig: i18nConfig,
      pageOptions: options,
      mergedConfig: {
        ...i18nConfig,
        lng: storedLanguage || i18nConfig.fallbackLng,
        initImmediate: false,
        ...options
      }
    });

    // Initialize i18next with absolute paths
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Initializing i18next...");
    // Determine namespaces: Use options.ns if provided (even if empty), otherwise use defaults from i18nConfig
    const namespacesToUse = options.hasOwnProperty('ns') ? options.ns : i18nConfig.ns;
    const initPromise = i18next__WEBPACK_IMPORTED_MODULE_0__["default"].use(i18next_http_backend__WEBPACK_IMPORTED_MODULE_1__["default"]).use(react_i18next__WEBPACK_IMPORTED_MODULE_4__.initReactI18next).init({
      ...i18nConfig,
      // Spread defaults first
      ...options,
      // Spread page-specific options (overrides defaults like debug, etc.)
      ns: namespacesToUse,
      // Explicitly set namespaces based on logic above
      lng: storedLanguage || i18nConfig.fallbackLng,
      initImmediate: false
      // Note: Removed spreading options again here as ns is now explicitly set
    });

    // Wait for initialization
    await initPromise;

    // Verify initialization
    if (!i18next__WEBPACK_IMPORTED_MODULE_0__["default"].isInitialized) {
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] i18next failed to initialize");
      throw new Error("i18next failed to initialize");
    }

    // Load required namespaces (use the same logic as for init)
    // Check if namespacesToUse is defined and has length before loading
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Loading required namespaces:", namespacesToUse);
    if (namespacesToUse && namespacesToUse.length > 0) {
      await i18next__WEBPACK_IMPORTED_MODULE_0__["default"].loadNamespaces(namespacesToUse);
    } else {
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("ℹ️ [i18n] No specific namespaces requested for loading.");
    }

    // Always verify translations for debugging
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Verifying translations...");
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("📦 [i18n] All loaded resources:", i18next__WEBPACK_IMPORTED_MODULE_0__["default"].store.data);
    const currentLangResources = i18next__WEBPACK_IMPORTED_MODULE_0__["default"].store.data[i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language];
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🌍 [i18n] Current language resources:", currentLangResources);

    // Only verify accordion translations if accordion namespace is being used
    // Use the correct variable 'namespacesToUse' here
    if (namespacesToUse && namespacesToUse.includes("0200-accordion")) {
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🎯 [i18n] Verifying accordion translations...");
      const accordionTranslations = i18next__WEBPACK_IMPORTED_MODULE_0__["default"].getResourceBundle(i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language, "0200-accordion");
      (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("📚 [i18n] Accordion translations loaded:", accordionTranslations);
    }
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] i18next initialized with config:", {
      language: i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language,
      namespaces: i18next__WEBPACK_IMPORTED_MODULE_0__["default"].options.ns,
      defaultNS: i18next__WEBPACK_IMPORTED_MODULE_0__["default"].options.defaultNS,
      loadPath: i18next__WEBPACK_IMPORTED_MODULE_0__["default"].options.backend.loadPath
    });

    // Initialize jquery-i18next
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Initializing jquery-i18next...");
    jquery_i18next__WEBPACK_IMPORTED_MODULE_3__.init(i18next__WEBPACK_IMPORTED_MODULE_0__["default"], jquery__WEBPACK_IMPORTED_MODULE_2__, {
      useOptionsAttr: true,
      parseDefaultValueFromContent: false
    });
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] jquery-i18next initialized");

    // Handle RTL languages
    const rtlLanguages = ["ar"];
    const isRTL = rtlLanguages.includes(i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language);
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language;
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] RTL settings applied:", {
      isRTL,
      language: i18next__WEBPACK_IMPORTED_MODULE_0__["default"].language
    });

    // Add RTL class if needed
    if (isRTL) {
      jquery__WEBPACK_IMPORTED_MODULE_2__("body").addClass("rtl");
    } else {
      jquery__WEBPACK_IMPORTED_MODULE_2__("body").removeClass("rtl");
    }

    // Trigger initial translation
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Applying initial translations...");
    jquery__WEBPACK_IMPORTED_MODULE_2__("body").localize();
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] Initial translations applied");
    return i18next__WEBPACK_IMPORTED_MODULE_0__["default"];
  } catch (error) {
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Initialization error:", error);
    throw error;
  }
}

// Handle language change with RTL support
async function changeLanguage(lng) {
  (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("🔄 [i18n] Changing language to:", lng);
  const rtlLanguages = ["ar"];
  const isRTL = rtlLanguages.includes(lng);
  try {
    // Update storage before reload
    localStorage.setItem("userLanguage", lng);

    // Update document settings
    document.documentElement.lang = lng;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    if (isRTL) {
      jquery__WEBPACK_IMPORTED_MODULE_2__("body").addClass("rtl");
    } else {
      jquery__WEBPACK_IMPORTED_MODULE_2__("body").removeClass("rtl");
    }
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("✅ [i18n] Language settings updated, reloading page...");

    // Reload page to load new language translations
    window.location.reload();
  } catch (error) {
    (0,_other_0200_all_common_js__WEBPACK_IMPORTED_MODULE_6__.log)("❌ [i18n] Error changing language:", error);
    throw error;
  }
}

// Export functions for use in other modules


/***/ }),

/***/ "./client/src/common/js/other/0200-all-common.js":
/*!*******************************************************!*\
  !*** ./client/src/common/js/other/0200-all-common.js ***!
  \*******************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   capitalizeFirst: () => (/* binding */ capitalizeFirst),
/* harmony export */   debounce: () => (/* binding */ debounce),
/* harmony export */   deepClone: () => (/* binding */ deepClone),
/* harmony export */   deleteCookie: () => (/* binding */ deleteCookie),
/* harmony export */   eventSystem: () => (/* binding */ eventSystem),
/* harmony export */   formatDate: () => (/* binding */ formatDate),
/* harmony export */   formatFileSize: () => (/* binding */ formatFileSize),
/* harmony export */   generateUUID: () => (/* binding */ generateUUID),
/* harmony export */   getCookie: () => (/* binding */ getCookie),
/* harmony export */   getElement: () => (/* binding */ getElement),
/* harmony export */   hideLoading: () => (/* binding */ hideLoading),
/* harmony export */   isEmpty: () => (/* binding */ isEmpty),
/* harmony export */   isLocalEnvironment: () => (/* binding */ isLocalEnvironment),
/* harmony export */   log: () => (/* binding */ log),
/* harmony export */   safeJSONParse: () => (/* binding */ safeJSONParse),
/* harmony export */   setCookie: () => (/* binding */ setCookie),
/* harmony export */   showLoading: () => (/* binding */ showLoading),
/* harmony export */   throttle: () => (/* binding */ throttle),
/* harmony export */   toCamelCase: () => (/* binding */ toCamelCase),
/* harmony export */   truncate: () => (/* binding */ truncate),
/* harmony export */   validateEmail: () => (/* binding */ validateEmail)
/* harmony export */ });
/* harmony import */ var _pages_0100_home_js_0100_environment_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @pages/0100-home/js/0100-environment.js */ "./client/src/pages/0100-home/js/0100-environment.js");
/**
 * @fileoverview Common Utilities Module
 * Provides shared utility functions and event system
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

 // Updated import path
// Initialize environment configuration
const env = _pages_0100_home_js_0100_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment;
const envConfig = {
  isProduction: _pages_0100_home_js_0100_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.isProduction,
  apiUrl: _pages_0100_home_js_0100_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.apiUrl,
  debug: _pages_0100_home_js_0100_environment_js__WEBPACK_IMPORTED_MODULE_0__.environment.debug
};
console.log("📦 Loading common utilities...");

/**
 * Event System for handling application-wide events
 */
class EventSystem {
  constructor() {
    this.events = new Map();
  }
  on(event, handler) {
    if (!this.events.has(event)) {
      this.events.set(event, new Set());
    }
    this.events.get(event).add(handler);
  }
  emit(event, data) {
    const handlers = this.events.get(event);
    if (handlers) {
      for (const handler of handlers) {
        handler(data);
      }
    }
  }
  off(event, handler) {
    const handlers = this.events.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }
}

// Create global event system instance
const eventSystem = new EventSystem();

/**
 * Log a message with optional data
 * @param {string} message - The message to log
 * @param {*} [data] - Optional data to log
 */
function log(message, data) {
  if (envConfig.debug) {
    if (data) {
      console.log(message, data);
      // Emit log event for potential listeners
      eventSystem.emit("log", {
        message,
        data
      });
    } else {
      console.log(message);
      // Emit log event for potential listeners
      eventSystem.emit("log", {
        message
      });
    }
  }
}

/**
 * Get an element by ID with error handling
 * @param {string} id - The element ID
 * @returns {HTMLElement} The found element
 * @throws {Error} If element not found
 */
function getElement(id) {
  const element = document.getElementById(id);
  if (!element) {
    const error = new Error(`Element not found: ${id}`);
    eventSystem.emit("error", {
      type: "ElementNotFound",
      error
    });
    throw error;
  }
  return element;
}

/**
 * Check if running in local environment
 * @returns {boolean} True if local environment
 */
function isLocalEnvironment() {
  return window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
}

/**
 * Show loading indicator
 * @param {string} message - Optional loading message
 */
function showLoading() {
  let message = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : "Loading...";
  try {
    const loadingIndicator = getElement("loading-indicator");
    loadingIndicator.style.display = "block";
    loadingIndicator.setAttribute("aria-label", message);
    eventSystem.emit("loading:start", {
      message
    });
  } catch (error) {
    log("❌ Error showing loading indicator:", error);
  }
}

/**
 * Hide loading indicator
 */
function hideLoading() {
  try {
    const loadingIndicator = getElement("loading-indicator");
    loadingIndicator.style.display = "none";
    eventSystem.emit("loading:end");
  } catch (error) {
    log("❌ Error hiding loading indicator:", error);
  }
}

/**
 * Format a date string
 * @param {string|Date} date - The date to format
 * @returns {string} Formatted date string
 */
function formatDate(date) {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

/**
 * Validate an email address
 * @param {string} email - The email to validate
 * @returns {boolean} True if valid
 */
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

/**
 * Create a debounced function
 * @param {Function} func - The function to debounce
 * @param {number} wait - The debounce delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return function () {
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Create a throttled function
 * @param {Function} func - The function to throttle
 * @param {number} limit - The throttle limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit) {
  let inThrottle = false;
  return function () {
    if (!inThrottle) {
      func(...arguments);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Generate a UUID
 * @returns {string} A UUID string
 */
function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    const v = c === "x" ? r : r & 0x3 | 0x8;
    return v.toString(16);
  });
}

/**
 * Deep clone an object
 * @param {*} obj - The object to clone
 * @returns {*} Cloned object
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Safely parse JSON
 * @param {string} str - The string to parse
 * @param {*} fallback - Fallback value if parsing fails
 * @returns {*} Parsed object or fallback
 */
function safeJSONParse(str) {
  let fallback = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
  try {
    return JSON.parse(str);
  } catch (e) {
    eventSystem.emit("error", {
      type: "JSONParseError",
      error: e
    });
    return fallback;
  }
}

/**
 * Get a cookie value by name
 * @param {string} name - Cookie name
 * @returns {string|null} Cookie value or null
 */
function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : null;
}

/**
 * Set a cookie
 * @param {string} name - Cookie name
 * @param {string} value - Cookie value
 * @param {number} days - Days until expiration
 */
function setCookie(name, value) {
  let days = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 7;
  const d = new Date();
  d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/`;
}

/**
 * Delete a cookie
 * @param {string} name - Cookie name
 */
function deleteCookie(name) {
  setCookie(name, "", -1);
}

/**
 * Format file size
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size string
 */
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

/**
 * Check if a value is empty
 * @param {*} value - Value to check
 * @returns {boolean} True if empty
 */
function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "object") return Object.keys(value).length === 0;
  return false;
}

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalizeFirst(str) {
  if (typeof str !== "string" || !str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert string to camelCase
 * @param {string} str - String to convert
 * @returns {string} camelCase string
 */
function toCamelCase(str) {
  return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (letter, index) => index === 0 ? letter.toLowerCase() : letter.toUpperCase()).replace(/\s+/g, "");
}

/**
 * Truncate a string
 * @param {string} str - String to truncate
 * @param {number} length - Max length
 * @param {string} ending - Ending string
 * @returns {string} Truncated string
 */
function truncate(str) {
  let length = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 50;
  let ending = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : "...";
  if (str.length > length) {
    return str.substring(0, length - ending.length) + ending;
  }
  return str;
}

// Initialize event listeners for common events
eventSystem.on("error", _ref => {
  let {
    type,
    error
  } = _ref;
  console.error(`❌ Error [${type}]:`, error);
});
console.log("✅ Common utilities loaded");

// Export public API


/***/ }),

/***/ "./client/src/common/js/ui/0200-ui-display-defaults.js":
/*!*************************************************************!*\
  !*** ./client/src/common/js/ui/0200-ui-display-defaults.js ***!
  \*************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   defaultMockSettings: () => (/* binding */ defaultMockSettings)
/* harmony export */ });
/**
 * @fileoverview Default UI Display Settings
 * Provides fallback settings for the accordion menu when database settings are unavailable
 */

/**
 * Default mock settings for local development and fallback
 * Each section's visibility is set to true by default
 * Parent IDs use base numbers (e.g., 5)
 * Child IDs use parent number + incremental (e.g., 501, 502)
 */
const defaultMockSettings = [{
  option_id: 1,
  is_visible: true,
  parent_id: null
},
// Home
{
  option_id: 2,
  is_visible: true,
  parent_id: null
},
// Administration
{
  option_id: 3,
  is_visible: true,
  parent_id: null
},
// Commercial
{
  option_id: 4,
  is_visible: true,
  parent_id: null
},
// Construction mgmt
{
  option_id: 5,
  is_visible: true,
  parent_id: null
},
// Contracts
{
  option_id: 501,
  is_visible: true,
  parent_id: 5
},
// Pre-award (child of Contracts)
{
  option_id: 502,
  is_visible: true,
  parent_id: 5
},
// Post-award (child of Contracts)
{
  option_id: 6,
  is_visible: true,
  parent_id: null
},
// Design
{
  option_id: 601,
  is_visible: true,
  parent_id: 6
},
// Architectural (child of Design)
{
  option_id: 602,
  is_visible: true,
  parent_id: 6
},
// Chemical engineering (child of Design)
{
  option_id: 603,
  is_visible: true,
  parent_id: 6
},
// Civil engineering (child of Design)
{
  option_id: 604,
  is_visible: true,
  parent_id: 6
},
// Electrical engineering (child of Design)
{
  option_id: 605,
  is_visible: true,
  parent_id: 6
},
// Mechanical engineering (child of Design)
{
  option_id: 7,
  is_visible: true,
  parent_id: null
},
// Directors
{
  option_id: 701,
  is_visible: true,
  parent_id: 7
},
// Board of Directors (child of Directors)
{
  option_id: 702,
  is_visible: true,
  parent_id: 7
},
// Director: Construction (child of Directors)
{
  option_id: 703,
  is_visible: true,
  parent_id: 7
},
// Director: Contracts (child of Directors)
{
  option_id: 704,
  is_visible: true,
  parent_id: 7
},
// Director: Engineering (child of Directors)
{
  option_id: 705,
  is_visible: true,
  parent_id: 7
},
// Director: Finance (child of Directors)
{
  option_id: 706,
  is_visible: true,
  parent_id: 7
},
// Director: HSE (child of Directors)
{
  option_id: 707,
  is_visible: true,
  parent_id: 7
},
// Director: Logistics (child of Directors)
{
  option_id: 708,
  is_visible: true,
  parent_id: 7
},
// Director: Procurement (child of Directors)
{
  option_id: 709,
  is_visible: true,
  parent_id: 7
},
// Director: Project (child of Directors)
{
  option_id: 8,
  is_visible: true,
  parent_id: null
},
// Document control
{
  option_id: 9,
  is_visible: true,
  parent_id: null
},
// Environmental
{
  option_id: 10,
  is_visible: true,
  parent_id: null
},
// Ethics
{
  option_id: 11,
  is_visible: true,
  parent_id: null
},
// Finance
{
  option_id: 12,
  is_visible: true,
  parent_id: null
},
// Governance
{
  option_id: 13,
  is_visible: true,
  parent_id: null
},
// Health
{
  option_id: 14,
  is_visible: true,
  parent_id: null
},
// Human Resources
{
  option_id: 15,
  is_visible: true,
  parent_id: null
},
// Information Technology
{
  option_id: 16,
  is_visible: true,
  parent_id: null
},
// Landscaping
{
  option_id: 17,
  is_visible: true,
  parent_id: null
},
// Local content
{
  option_id: 18,
  is_visible: true,
  parent_id: null
},
// Logistics
{
  option_id: 19,
  is_visible: true,
  parent_id: null
},
// Operations
{
  option_id: 20,
  is_visible: true,
  parent_id: null
},
// Other parties
{
  option_id: 21,
  is_visible: true,
  parent_id: null
},
// Procurement
{
  option_id: 22,
  is_visible: true,
  parent_id: null
},
// Project controls
{
  option_id: 23,
  is_visible: true,
  parent_id: null
},
// Public relations
{
  option_id: 24,
  is_visible: true,
  parent_id: null
},
// Quality Assurance
{
  option_id: 25,
  is_visible: true,
  parent_id: null
},
// Quality Control
{
  option_id: 26,
  is_visible: true,
  parent_id: null
},
// Safety
{
  option_id: 27,
  is_visible: true,
  parent_id: null
},
// Security
{
  option_id: 2075,
  is_visible: true,
  parent_id: null
} // 2075 Inspection
];

// Add error event listener to catch any unhandled errors
window.addEventListener("error", event => {
  console.error("🚨 Unhandled UI defaults error:", event.error);
});

/***/ }),

/***/ "./client/src/common/js/ui/0200-ui-display-mappings.js":
/*!*************************************************************!*\
  !*** ./client/src/common/js/ui/0200-ui-display-mappings.js ***!
  \*************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   sectionMappings: () => (/* binding */ sectionMappings)
/* harmony export */ });
/**
 * @fileoverview Section Mappings Configuration
 * Defines the structure and relationships between sections in the accordion menu.
 * Each section can have:
 * - A title
 * - An option ID (for settings)
 * - Links to related pages
 * - Optional subsections with their own configurations
 */

/**
 * @typedef {Object} SectionLink
 * @property {string} url - The URL of the linked page
 * @property {string} type - The type of link (workspace, document, chat)
 */

/**
 * @typedef {Object} Section
 * @property {string} title - The display title of the section
 * @property {number} optionId - Unique identifier for settings
 * @property {string[]} links - Array of page URLs
 * @property {Object.<string, Section>} [subsections] - Optional subsections
 */

/** @type {Object.<string, Section>} */
const sectionMappings = {
  // Home section
  "accordion-button-0100": {
    title: "Home",
    optionId: 1,
    links: ["0100-home.html"] // Corrected path
  },
  // Administration section
  "accordion-button-0102": {
    title: "Administration",
    optionId: 2,
    links: ["0102-administration.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
    subsections: {} // Add empty subsections object
  },
  // Commercial section
  "accordion-button-0200": {
    title: "Commercial",
    optionId: 3,
    links: ["0200-commercial.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
    subsections: {} // Add empty subsections object
  },
  // Construction Management section
  "accordion-button-0300": {
    title: "Construction mgmt",
    optionId: 4,
    links: ["0300-construction.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
    subsections: {} // Add empty subsections object
  },
  // Contracts section with subsections
  "accordion-button-0400": {
    title: "Contracts",
    optionId: 5,
    subsections: {
      "accordion-button-0425": {
        title: "Pre-award",
        optionId: 501,
        links: ["0425-contracts-pre-award.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
        subsections: {} // Add empty subsections object
      },
      "accordion-button-0435": {
        title: "Post-award",
        optionId: 502,
        links: ["0435-contracts-post-award.html",
        // Corrected path
        "/pages/0595-contracts-documents/0595-contracts-documents.html", "/pages/0597-contracts-team-chat/0597-contracts-team-chat.html"],
        subsections: {} // Add empty subsections object
      }
    }
  },
  // Design section with engineering subsections
  "accordion-button-0800": {
    title: "Design",
    optionId: 6,
    subsections: {
      "accordion-button-0825": {
        title: "Architectural",
        optionId: 601,
        links: ["0825-architectural.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
        subsections: {} // Add empty subsections object for consistency
      },
      "accordion-button-0835": {
        title: "Chemical engineering",
        optionId: 602,
        links: ["0835-chemical-engineering.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0850": {
        title: "Civil engineering",
        optionId: 603,
        links: ["0850-civil-engineering.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0860": {
        title: "Electrical engineering",
        optionId: 604,
        links: ["0860-electrical-engineering.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
        subsections: {} // Add empty subsections object
      },
      "accordion-button-0870": {
        title: "Mechanical engineering",
        optionId: 605,
        links: ["0870-mechanical-engineering.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0895": {
        title: "Director: Project",
        optionId: 710,
        links: ["0895-director-project.html", "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      }
    }
  },
  "accordion-button-0872": {
    title: "Developer",
    optionId: 872,
    // Remove direct links from the main section
    subsections: {
      "accordion-button-0872-developer": {
        // New subsection for Developer itself
        title: "Developer",
        optionId: 87200,
        // Assign a unique option ID
        links: ["0872-developer.html",
        // Link to the developer page
        "/pages/0200-all-documents/0200-all-documents.html",
        // Add documents link
        "/pages/0200-all-team-chat/0200-all-team-chat.html" // Add chat link
        ]
      },
      "accordion-button-0872-sales": {
        // Existing subsection for Sales
        title: "Sales",
        optionId: 87201,
        // Keep existing unique option ID
        links: ["0875-sales.html",
        // Link to the sales page
        "/pages/0200-all-documents/0200-all-documents.html",
        // Add documents link
        "/pages/0200-all-team-chat/0200-all-team-chat.html" // Add chat link
        ]
      }
    }
  },
  // Directors section with subsections
  "accordion-button-0875": {
    title: "Directors",
    optionId: 7,
    subsections: {
      "accordion-button-0880": {
        title: "Board of Directors",
        optionId: 701,
        links: ["0880-board-of-directors.html",
        // Corrected path to be relative to dist2 root
        "/pages/0200-all-documents/0200-all-documents.html",
        // Keep others as they might be handled differently or not yet fixed
        "/pages/0200-all-team-chat/0200-all-team-chat.html" // Keep others as they might be handled differently or not yet fixed
        ]
      },
      "accordion-button-0882": {
        title: "Director: Construction",
        optionId: 702,
        links: ["0882-director-construction.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0883": {
        title: "Director: Contracts",
        optionId: 703,
        links: ["0883-director-contracts.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0884": {
        title: "Director: Engineering",
        optionId: 704,
        links: ["0884-director-engineering.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0884-1": {
        title: "Director: Finance",
        optionId: 705,
        links: ["0884-1-director-finance.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0885": {
        title: "Director: HSE",
        optionId: 706,
        links: ["0885-director-hse.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0886": {
        title: "Director: Logistics",
        optionId: 707,
        links: ["0886-director-logistics.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0888": {
        title: "Director: Procurement",
        optionId: 708,
        links: ["0888-director-procurement.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0890": {
        title: "Director: Project",
        optionId: 709,
        links: ["0890-director-projects.html",
        // Corrected path
        "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      },
      "accordion-button-0895": {
        title: "Director: Project",
        optionId: 710,
        links: ["0895-director-project.html", "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
      }
    }
  },
  // Support sections
  "accordion-button-0900": {
    title: "Document control",
    optionId: 8,
    links: ["0900-document-control.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1000": {
    title: "Environmental",
    optionId: 9,
    links: ["1000-environmental.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1100": {
    title: "Ethics",
    optionId: 10,
    links: ["1100-ethics.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1200": {
    title: "Finance",
    optionId: 11,
    links: ["1200-finance.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1300": {
    title: "Governance",
    optionId: 12,
    links: ["1300-governance.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1400": {
    title: "Health",
    optionId: 13,
    links: ["1400-health.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1500": {
    title: "Human Resources",
    optionId: 14,
    links: ["1500-human-resources.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2050": {
    title: "Information Technology",
    optionId: 15,
    links: ["2050-information-technology.html",
    // Main page link
    "/pages/0200-all-documents/0200-all-documents.html",
    // Common documents link
    "/pages/0200-all-team-chat/0200-all-team-chat.html" // Common chat link
    ],
    subsections: {
      "accordion-button-2050-dev-settings": {
        // Updated key for clarity
        title: "Dev settings",
        // Renamed from Chatbots
        optionId: 1501,
        // Keep existing ID
        links: ["0165-ui-settings.html",
        // Link to UI Settings
        "0170-modal-management.html",
        // Link to Modal Management
        "2050-chatbots.html",
        // Link to Chatbots page (if still relevant under Dev)
        "2050-image-theme-settings.html" // Link to the new Image Theme Settings
        ]
      },
      "accordion-button-2050-user-settings": {
        // New subsection
        title: "User settings",
        optionId: 1502,
        // Assign a new unique ID
        links: ["0155-user-management.html" // Moved User Management link here
        ]
      }
    }
  },
  "accordion-button-2075": {
    title: "Inspection",
    optionId: 2075,
    // Ensure this ID is unique and correct
    links: ["2075-inspection.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
    subsections: {} // Add empty subsections object
  },
  "accordion-button-3000": {
    title: "Landscaping",
    optionId: 16,
    links: ["3000-landscaping.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1600": {
    title: "Local content",
    optionId: 17,
    links: ["1600-local-content.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1750": {
    title: "Legal",
    optionId: 400,
    links: ["1700-legal.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1700": {
    title: "Logistics",
    optionId: 18,
    links: ["1700-logistics.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1800": {
    title: "Operations",
    optionId: 19,
    links: ["1800-operations.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-1850": {
    title: "Other parties",
    optionId: 20,
    links: ["1850-other-parties.html",
    // Corrected path
    // Removed external document links as they weren't in the original list
    // "/pages/4000-external-documents/4000-other-party-documents.html",
    // "/pages/4000-external-documents/4100-other-party-team-chat.html",
    "/pages/0200-all-documents/0200-all-documents.html",
    // Assuming standard links apply
    "/pages/0200-all-team-chat/0200-all-team-chat.html" // Assuming standard links apply
    ]
  },
  "accordion-button-1900": {
    title: "Procurement",
    optionId: 21,
    links: ["1900-procurement.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2000": {
    title: "Project controls",
    optionId: 22,
    links: ["2025-quantity-surveying.html",
    // Corrected path
    "2035-scheduling.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2100": {
    title: "Public relations",
    optionId: 23,
    links: ["2100-public-relations.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2200": {
    title: "Quality Assurance",
    optionId: 24,
    links: ["2200-quality-assurance.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2250": {
    title: "Quality Control",
    optionId: 25,
    // Keep original optionId for settings compatibility
    links: ["2250-quality-control.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2400": {
    title: "Safety",
    optionId: 26,
    links: ["2400-safety.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"]
  },
  "accordion-button-2500": {
    // Keep button ID as 2500 for now, update title/links
    title: "Security",
    // Title remains Security
    optionId: 27,
    // Option ID remains 27
    links: ["2500-security.html",
    // Corrected path
    "/pages/0200-all-documents/0200-all-documents.html", "/pages/0200-all-team-chat/0200-all-team-chat.html"],
    subsections: {} // Add empty subsections object
  }
};

/***/ }),

/***/ "./client/src/common/js/ui/0200-ui-display-settings.js":
/*!*************************************************************!*\
  !*** ./client/src/common/js/ui/0200-ui-display-settings.js ***!
  \*************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _0200_ui_display_defaults_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./0200-ui-display-defaults.js */ "./client/src/common/js/ui/0200-ui-display-defaults.js");
/* harmony import */ var _0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./0200-ui-display-mappings.js */ "./client/src/common/js/ui/0200-ui-display-mappings.js");
/**
 * @fileoverview UI Display Settings Manager
 * Manages visibility and structure of the accordion menu system.
 */



const log = function () {
  return console.log(...arguments);
};
console.log("🚀 Loading UI Display Settings Manager...");
class UIDisplaySettingsManager {
  constructor() {
    console.log("🏗️ === Initializing UI Display Settings Manager ===");

    /** @type {Map<string, Object>} Settings cache for quick access */
    this.settings = new Map();

    /** @type {boolean} Loading state flag */
    this.isLoading = false;

    /** @type {boolean} Initialization state flag */
    this.initialized = false;

    /** @type {boolean} Settings applied flag */
    this.settingsApplied = false;

    /** @type {Object} Section to link mappings */
    this.sectionMappings = _0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_1__.sectionMappings;
    console.log("📦 Manager constructed with mappings:", this.sectionMappings ? Object.keys(this.sectionMappings).length : 0, "Mappings content:", this.sectionMappings);
  }

  /**
   * Process links for a section
   * @param {Array} links - Array of link URLs
   * @returns {Array} Processed links with titles
   * @private
   */
  processLinks(links) {
    if (!Array.isArray(links)) {
      // console.log("[Settings] No links to process"); // Keep logs minimal for debugging focus
      return [];
    }

    // console.log("[Settings] Processing links:", { count: links.length, links: links });

    const processed = links.map(url => {
      // Extract page name from URL for title
      const parts = url.split("/");
      const pageName = parts[parts.length - 1].replace(".html", "");
      let title = pageName // Use let to allow reassignment
      .split("-").slice(1).join(" ").replace(/([A-Z])/g, " $1").trim();

      // Specific override for '0165-ui-settings'
      if (pageName === '0165-ui-settings') {
        title = 'Pages';
      }
      const result = {
        url,
        title: title.charAt(0).toUpperCase() + title.slice(1),
        // Capitalize the final title
        type: url.includes("team-chat") ? "chat" : "document"
      };

      // console.log("[Settings] Processed link:", result);
      return result;
    });
    return processed;
  }

  /**
   * Get accordion sections based on settings and mappings
   * @returns {Array} Array of section configurations
   */
  getAccordionSections() {
    console.log("🔄 === [Settings DEBUG] Starting getAccordionSections ==="); // DEBUG LOG
    try {
      if (!this.sectionMappings) {
        console.error("❌ [Settings DEBUG] getAccordionSections: No section mappings available!");
        return [];
      }
      const sections = [];

      // Convert mappings to sections array
      for (const [buttonId, mapping] of Object.entries(this.sectionMappings)) {
        // console.log("[Settings] Processing section mapping:", { buttonId, title: mapping.title, optionId: mapping.optionId }); // Simplified log

        const setting = this.settings.get(mapping.optionId.toString());
        // console.log("[Settings] Found setting:", { optionId: mapping.optionId, setting: setting }); // Simplified log

        // Skip if setting indicates section should be hidden
        if (setting && !setting.is_visible) {
          // console.log(`⏭️ [Settings] Skipping hidden section ${mapping.title}`);
          continue;
        }

        // *** Log links BEFORE processing ***
        console.log(`[Settings DEBUG] Links for section ${buttonId} BEFORE processLinks:`, mapping.links);
        const processedLinks = this.processLinks(mapping.links);
        // *** Log links AFTER processing ***
        console.log(`[Settings DEBUG] Links for section ${buttonId} AFTER processLinks:`, processedLinks);
        // console.log("[Settings] Processed section links:", { sectionId: buttonId, linkCount: processedLinks.length }); // Simplified log

        const section = {
          id: buttonId,
          title: mapping.title,
          links: processedLinks,
          // Use processed links
          visible: setting ? setting.is_visible : true,
          optionId: mapping.optionId
        };

        // Add subsections if they exist
        if (mapping.subsections) {
          section.subsections = {};
          for (const [subId, subMapping] of Object.entries(mapping.subsections)) {
            // console.log("[Settings] Processing subsection:", { parentId: buttonId, subId, title: subMapping.title, optionId: subMapping.optionId }); // Simplified log

            const subSetting = this.settings.get(subMapping.optionId.toString());
            // console.log("[Settings] Found subsection setting:", { optionId: subMapping.optionId, setting: subSetting }); // Simplified log

            // Skip if subsection should be hidden
            if (subSetting && !subSetting.is_visible) {
              // console.log(`⏭️ [Settings] Skipping hidden subsection ${subMapping.title}`);
              continue;
            }

            // *** Log subsection links BEFORE processing ***
            console.log(`[Settings DEBUG] Links for subsection ${subId} BEFORE processLinks:`, subMapping.links);
            const processedSubLinks = this.processLinks(subMapping.links);
            // *** Log subsection links AFTER processing ***
            console.log(`[Settings DEBUG] Links for subsection ${subId} AFTER processLinks:`, processedSubLinks);
            // console.log("[Settings] Processed subsection links:", { subId, linkCount: processedSubLinks.length }); // Simplified log

            section.subsections[subId] = {
              id: subId,
              title: subMapping.title,
              links: processedSubLinks,
              // Use processed links
              optionId: subMapping.optionId,
              visible: subSetting ? subSetting.is_visible : true
            };
          }

          // console.log("[Settings] Added subsections to section:", { sectionId: buttonId, subsectionCount: Object.keys(section.subsections).length }); // Simplified log
        }
        sections.push(section);
        // console.log("[Settings] Added section:", { id: section.id, title: section.title }); // Simplified log
      }
      console.log(`✅ [Settings DEBUG] getAccordionSections: Generated ${sections.length} sections.` // DEBUG LOG
      );
      // *** Log the final structure being returned ***
      console.log("[Settings DEBUG] getAccordionSections: FINAL RETURNED sections structure:", JSON.stringify(sections, null, 2));
      return sections;
    } catch (error) {
      console.error("❌ [Settings DEBUG] Error in getAccordionSections:", error); // DEBUG LOG
      return [];
    }
  }

  /**
   * Initializes default settings
   * @private
   */
  initializeDefaultSettings() {
    console.log("🔄 === [Settings DEBUG] Initializing Default Settings ===");
    try {
      if (this.settings.size > 0) {
        console.log("⏭️ [Settings DEBUG] Default settings already initialized?");
        return;
      }
      console.log(`[Settings DEBUG] Loading ${_0200_ui_display_defaults_js__WEBPACK_IMPORTED_MODULE_0__.defaultMockSettings.length} default settings...`);
      for (const setting of _0200_ui_display_defaults_js__WEBPACK_IMPORTED_MODULE_0__.defaultMockSettings) {
        setting.is_visible = true; // Force all sections to be visible
        // console.log(`[Settings DEBUG] Setting ${setting.option_id} visibility: ${setting.is_visible}`);
        this.settings.set(setting.option_id.toString(), setting);
      }
      console.log("✅ [Settings DEBUG] Default settings loaded:", this.settings.size);
    } catch (error) {
      console.error("❌ [Settings DEBUG] Error initializing default settings:", error);
      throw error; // Re-throw error after logging
    }
  }

  /**
   * Initializes the settings manager
   * @returns {Promise<void>}
   */
  async initialize() {
    console.log("🚀 === [Settings DEBUG] Starting UI Settings Initialization ===");
    if (this.initialized) {
      console.log("⏭️ [Settings DEBUG] Already initialized");
      return;
    }
    try {
      console.log("🚀 === [Settings DEBUG] Inside initialize try block ===");
      // Verify section mappings
      if (!this.sectionMappings) {
        console.log("🔄 [Settings DEBUG] Section mappings not found, reloading");
        this.sectionMappings = _0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_1__.sectionMappings;
      }
      if (!this.sectionMappings) {
        console.error("❌ [Settings DEBUG] Failed to load section mappings");
        throw new Error("Failed to load section mappings");
      }
      console.log("✅ [Settings DEBUG] Section mappings verified:", Object.keys(this.sectionMappings).length
      // "Mappings:", this.sectionMappings // Avoid logging large object for clarity
      );

      // Load settings
      console.log("🔄 [Settings DEBUG] Calling loadSettings...");
      await this.loadSettings();
      console.log("🔄 [Settings DEBUG] Returned from loadSettings.");
      this.initialized = true;
      console.log("✨ [Settings DEBUG] Initialization complete, this.initialized set to true.");
    } catch (error) {
      console.error("❌ [Settings DEBUG] Error during initialization:", error);
      this.initializeDefaultSettings(); // Attempt to load defaults as fallback
      console.log("⚠️ [Settings DEBUG] Loaded default settings as fallback after error.");
      // Decide whether to re-throw or allow continuation with defaults
      // For now, let's allow continuation to see if defaults work
      // throw error;
    }
  }

  /**
   * Loads settings from storage
   * @returns {Promise<Map>} Map of settings
   */
  async loadSettings() {
    console.log("🔄 === [Settings DEBUG] Starting loadSettings ===");
    if (this.isLoading) {
      console.log("⏭️ [Settings DEBUG] Already loading settings");
      return this.settings;
    }
    try {
      console.log("🔄 === [Settings DEBUG] Inside loadSettings try block ===");
      this.isLoading = true;
      if (this.settings.size === 0) {
        console.log("🔄 === [Settings DEBUG] No settings cached, calling initializeDefaultSettings ===");
        this.initializeDefaultSettings();
        console.log("🔄 === [Settings DEBUG] Returned from initializeDefaultSettings ===");
      } else {
        console.log("⏭️ [Settings DEBUG] Settings already exist in cache, skipping default init.");
      }
      console.log("✅ [Settings DEBUG] Settings loaded/initialized:", this.settings.size, "items");
      return this.settings;
    } catch (error) {
      console.error("❌ [Settings DEBUG] Error loading settings:", error);
      console.log("🔄 === [Settings DEBUG] Attempting fallback default settings load in catch block ===");
      this.initializeDefaultSettings(); // Attempt fallback
      return this.settings;
    } finally {
      this.isLoading = false;
      console.log("🔄 === [Settings DEBUG] Exiting loadSettings (finally block) ===");
    }
  }

  /**
   * Updates a setting's visibility
   * @param {string} sectionId Section ID to update
   * @param {boolean} isVisible New visibility state
   * @returns {Promise<boolean>} Success state
   */
  async updateSetting(sectionId, isVisible) {
    console.log(`🔄 === Updating Setting: ${sectionId} ===`);
    if (this.isLoading) {
      console.log("⚠️ Cannot update while loading");
      return false;
    }
    try {
      this.isLoading = true;
      console.log(`Setting ${sectionId} visibility to ${isVisible}`);
      const setting = this.settings.get(sectionId.toString());
      if (setting) {
        setting.is_visible = isVisible;
        this.updateChildrenVisibility(sectionId, isVisible);
        // await this.applySettingToDOM(sectionId); // Keep DOM manipulation commented out
        console.log("✅ Setting updated successfully (DOM update skipped)");
      } else {
        console.warn("⚠️ Setting not found:", sectionId);
      }
      return true;
    } catch (error) {
      console.error("❌ Error updating setting:", error);
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Updates visibility of child sections
   * @param {string} parentId Parent section ID
   * @param {boolean} isVisible New visibility state
   * @private
   */
  updateChildrenVisibility(parentId, isVisible) {
    console.log(`🔄 Updating children visibility for ${parentId} to ${isVisible}`);
    for (const [id, setting] of this.settings) {
      if (setting.parent_id === parentId) {
        setting.is_visible = isVisible;
        this.updateChildrenVisibility(id, isVisible);
        // this.applySettingToDOM(id); // Keep DOM manipulation commented out
        console.log(`✅ Updated child ${id} visibility state (DOM update skipped)`);
      }
    }
  }

  /**
   * Deletes a setting
   * @param {string} optionId Option ID of the setting to delete
   * @returns {Promise<boolean>} Success state
   */
  async deleteSetting(optionId) {
    console.log(`🗑️ === Deleting Setting: ${optionId} ===`);
    if (this.isLoading) {
      console.log("⚠️ Cannot delete while loading");
      return false;
    }
    try {
      this.isLoading = true;
      const stringOptionId = optionId.toString(); // Ensure it's a string for map key consistency

      if (this.settings.has(stringOptionId)) {
        this.settings.delete(stringOptionId);
        console.log(`✅ Setting ${optionId} deleted from local cache.`);

        // TODO: Add backend deletion logic here
        // Example: await supabase.rpc('delete_ui_setting', { p_option_id: optionId });
        // Need to handle potential errors from the backend call.

        // Note: We might need to handle deletion of child settings if the structure implies hierarchy,
        // but the current implementation focuses on deleting the specific optionId.
        // Consider if deleting a parent should cascade delete children.

        return true;
      } else {
        console.warn(`⚠️ Setting with option ID ${optionId} not found for deletion.`);
        return false; // Indicate setting wasn't found
      }
    } catch (error) {
      console.error(`❌ Error deleting setting ${optionId}:`, error);
      return false;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Applies a setting to the DOM
   * @param {string} sectionId Section ID to update
   * @private
   */
  async applySettingToDOM(sectionId) {
    // Keep this function commented out or empty to prevent DOM manipulation
    // console.log(`[Settings DEBUG] applySettingToDOM called for ${sectionId}, but DOM manipulation is disabled.`);
    return;
    /*
    console.log(`🔄 === Applying Setting to DOM: ${sectionId} ===`);
    const setting = this.settings.get(sectionId.toString());
    if (!setting) {
      console.warn(`⚠️ No setting found for ${sectionId}`);
      return;
    }
     // Find all sections and subsections with this option ID
    const sections = document.querySelectorAll(`.accordion-section`);
    const subsections = document.querySelectorAll(`.accordion-subsection`);
     const matchingSections = Array.from(sections).filter((section) => {
      const buttonId = section.querySelector(".accordion-button")?.id;
      if (!buttonId) return false;
      const mapping = this.sectionMappings[buttonId];
      return mapping && mapping.optionId.toString() === sectionId;
    });
     const matchingSubsections = Array.from(subsections).filter((subsection) => {
      const buttonId = subsection.querySelector(".accordion-button")?.id;
      if (!buttonId) return false;
      for (const [, mapping] of Object.entries(this.sectionMappings)) {
        if (
          mapping.subsections &&
          mapping.subsections[buttonId]?.optionId.toString() === sectionId
        ) {
          return true;
        }
      }
      return false;
    });
     console.log(
      `Found ${matchingSections.length} sections and ${matchingSubsections.length} subsections for option ID ${sectionId}`
    );
     const elements = [...matchingSections, ...matchingSubsections];
    for (const element of elements) {
      const isParentVisible = this.isParentVisible(element);
      const shouldBeVisible = isParentVisible && setting.is_visible;
       if (shouldBeVisible) {
        element.classList.remove("d-none");
      } else {
        element.classList.add("d-none");
      }
       // Log the state change
      console.log(`Applied visibility to ${sectionId}:`, {
        isParentVisible,
        shouldBeVisible,
        classList: element.classList.toString(),
        computedDisplay: window.getComputedStyle(element).display,
      });
    }
    */
  }

  /**
   * Check if a section is visible
   * @param {string} optionId Option ID to check
   * @returns {boolean} True if section is visible
   */
  isVisible(optionId) {
    const setting = this.settings.get(optionId.toString());
    return setting ? setting.is_visible : true;
  }

  /**
   * Applies all settings to the UI
   * @returns {Promise<void>}
   */
  async applySettings() {
    console.log("🔄 === [Settings DEBUG] Applying All Settings (DOM manipulation disabled) ===");
    if (!this.initialized) {
      console.warn("⚠️ [Settings DEBUG] Cannot apply settings before initialization");
      return;
    }
    if (this.settingsApplied) {
      console.log("⏭️ [Settings DEBUG] Settings already applied conceptually");
      return;
    }

    // Apply visibility settings - LOGIC DISABLED
    console.log(`[Settings DEBUG] Applying ${this.settings.size} settings (DOM manipulation disabled)`);
    // Commenting out the loop that calls applySettingToDOM
    // for (const [sectionId] of this.settings) {
    //  await this.applySettingToDOM(sectionId);
    // }
    console.log("[Settings DEBUG] Skipped direct DOM application in applySettings.");

    // Force all sections to be closed initially - LOGIC DISABLED
    console.log("🔄 [Settings DEBUG] Skipping initial accordion section closing (handled by component)");
    // const buttons = document.querySelectorAll(".accordion-button");
    // ... loop commented out ...

    // Ensure menu container starts hidden - LOGIC DISABLED
    console.log("🔄 [Settings DEBUG] Skipping initial menu container hiding (handled by component state)");
    // const menuContainer = document.querySelector(".menu-container");
    // ... logic commented out ...

    this.settingsApplied = true; // Still mark as applied conceptually, even without DOM changes
    console.log("✨ [Settings DEBUG] All settings conceptually applied (DOM manipulation disabled)");
  }

  /**
   * Checks if a section's parent is visible
   * @param {HTMLElement} element Section element
   * @returns {boolean} True if parent is visible
   * @private
   */
  isParentVisible(element) {
    try {
      let parent = element.closest(".accordion-section");
      while (parent) {
        const sectionId = parent.getAttribute("data-section-id");
        if (sectionId) {
          const buttonId = parent.querySelector(".accordion-button")?.id;
          if (!buttonId) return true; // Assume visible if no button ID found? Or handle differently?

          const mapping = this.sectionMappings[buttonId];
          if (mapping && !this.settings.get(mapping.optionId.toString())?.is_visible) {
            return false;
          }

          // Check subsections (This logic might be flawed if buttonId refers to a subsection itself)
          // Need careful review if nested visibility is complex
          for (const [, mainMapping] of Object.entries(this.sectionMappings)) {
            if (mainMapping.subsections && mainMapping.subsections[buttonId]) {
              const subSetting = this.settings.get(mainMapping.subsections[buttonId].optionId.toString());
              if (subSetting && !subSetting.is_visible) {
                // This check seems incorrect if buttonId is already a subsection button
                // return false;
              }
            }
          }
        }
        parent = parent.parentElement.closest(".accordion-section");
      }
      return true;
    } catch (error) {
      console.error("❌ Error checking parent visibility:", error);
      return false; // Default to false on error?
    }
  }

  /**
   * Gets the current settings
   * @returns {Map<string, Object>} Map of settings
   */
  getSettings() {
    return this.settings;
  }
}

// Export a singleton instance
const instance = new UIDisplaySettingsManager();
console.log("✨ UI Display Settings Manager singleton created");
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (instance);

// Add error event listener to catch any unhandled errors
window.addEventListener("error", event => {
  console.error("🚨 Unhandled UI settings error:", event.error);
});

// Add unhandled rejection listener to catch any unhandled promises
window.addEventListener("unhandledrejection", event => {
  console.error("🚨 Unhandled UI settings promise rejection:", event.reason);
});

/***/ }),

/***/ "./client/src/common/js/utils/0200-logger.js":
/*!***************************************************!*\
  !*** ./client/src/common/js/utils/0200-logger.js ***!
  \***************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   debugLog: () => (/* binding */ debugLog),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/**
 * @fileoverview Enhanced Logger Utility
 * Provides consistent logging functionality with process tracking
 */

class Logger {
  constructor() {
    this.activeProcesses = new Map();
  }

  /**
   * Start tracking a process
   * @param {string} processId - Unique identifier for the process
   * @param {string} description - Description of the process
   * @returns {object} Process tracking object
   */
  startProcess(processId, description) {
    const processInfo = {
      id: processId,
      description,
      startTime: Date.now(),
      logs: []
    };
    this.activeProcesses.set(processId, processInfo);
    return processInfo;
  }

  /**
   * End tracking a process and log summary
   * @param {string} processId - Unique identifier for the process
   */
  endProcess(processId) {
    const processInfo = this.activeProcesses.get(processId);
    if (!processInfo) {
      this.warn(`Process ${processId} not found`);
      return;
    }
    const duration = Date.now() - processInfo.startTime;
    this.info(`Process ${processId} completed in ${duration}ms`, {
      description: processInfo.description,
      duration,
      logs: processInfo.logs
    });
    this.activeProcesses.delete(processId);
  }

  /**
   * Log an info message with optional data
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  info(message, data) {
    this._log('INFO', message, data);
  }

  /**
   * Log a debug message with optional data
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  debug(message, data) {
    this._log('DEBUG', message, data);
  }

  /**
   * Log an error message with optional data
   * @param {string} message - The error message to log
   * @param {*} [data] - Optional error data to log
   */
  error(message, data) {
    this._log('ERROR', message, data);
  }

  /**
   * Log a warning message with optional data
   * @param {string} message - The warning message to log
   * @param {*} [data] - Optional warning data to log
   */
  warn(message, data) {
    this._log('WARN', message, data);
  }

  /**
   * Internal logging method
   * @private
   * @param {string} level - Log level
   * @param {string} message - The message to log
   * @param {*} [data] - Optional data to log
   */
  _log(level, message, data) {
    const timestamp = new Date().toISOString();
    const stack = new Error().stack.split('\n')[2].trim();
    const logEntry = {
      timestamp,
      level,
      message,
      data,
      stack
    };

    // Add to active process logs if within a process
    for (const processInfo of this.activeProcesses.values()) {
      processInfo.logs.push(logEntry);
    }
    const formattedMessage = `[${timestamp}] [${level}] ${message}`;
    if (data !== undefined) {
      console[level.toLowerCase()](formattedMessage, data);
    } else {
      console[level.toLowerCase()](formattedMessage);
    }
  }
}

// Create and export a singleton instance
const logger = new Logger();

// Export debugLog as alias for debug method
const debugLog = logger.debug.bind(logger);
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (logger);

/***/ }),

/***/ "./client/src/modules/accordion/0200-accordion-component.js":
/*!******************************************************************!*\
  !*** ./client/src/modules/accordion/0200-accordion-component.js ***!
  \******************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccordionComponent: () => (/* binding */ AccordionComponent),
/* harmony export */   AccordionProvider: () => (/* reexport safe */ _context_0200_accordion_context_js__WEBPACK_IMPORTED_MODULE_3__.AccordionProvider)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _hooks_0200_accordion_cache_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./hooks/0200-accordion-cache.js */ "./client/src/modules/accordion/hooks/0200-accordion-cache.js");
/* harmony import */ var _0200_accordion_manager_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./0200-accordion-manager.js */ "./client/src/modules/accordion/0200-accordion-manager.js");
/* harmony import */ var _context_0200_accordion_context_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./context/0200-accordion-context.js */ "./client/src/modules/accordion/context/0200-accordion-context.js");
/* harmony import */ var _common_css_components_0200_all_accordion_css__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @common/css/components/0200-all-accordion.css */ "./client/src/common/css/components/0200-all-accordion.css");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
/**
 * Accordion Component
 * 
 * ==========================================================================
 * IMPORTANT: CORE COMPONENT - DO NOT EDIT DIRECTLY
 * ==========================================================================
 * This file contains the core implementation of the Accordion component.
 * Modifications should be made cautiously and ideally through configuration
 * or extension points provided by the AccordionManager or settings,
 * rather than direct edits to this file.
 * Consult the documentation (docs/0950_ACCORDION_MANAGEMENT.md) for usage guidelines.
 * ==========================================================================
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */






// Constants
const initialState = {
  activeSection: null,
  isLoading: false,
  componentsLoaded: {}
};

// Import CSS


const AccordionContent = _ref => {
  let {
    settingsManager
  } = _ref;
  console.log("[AccordionContent] Mounting with settingsManager:", settingsManager);
  const context = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_context_0200_accordion_context_js__WEBPACK_IMPORTED_MODULE_3__.AccordionContext);
  // Removed logs

  if (!context) {
    console.error("[AccordionContent] Context is undefined");
    return null;
  }
  const {
    state,
    dispatch
  } = context;
  // Removed logs

  const toggleSection = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(sectionId => {
    // Removed logs
    dispatch({
      type: "TOGGLE_SECTION",
      payload: sectionId
    });
  }, [dispatch]);
  const setComponentLoaded = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(componentName => {
    console.log("[AccordionContent] Setting component loaded:", componentName);
    dispatch({
      type: "SET_COMPONENT_LOADED",
      payload: componentName
    });
  }, [dispatch]);

  // Ensure state exists before destructuring
  const {
    activeSection = null,
    isLoading = false
  } = state || initialState;
  console.log("[AccordionContent] Final activeSection:", activeSection);
  console.log("[AccordionContent] Final isLoading:", isLoading);
  const {
    getCachedDescription,
    setCachedDescription,
    validateCache
  } = (0,_hooks_0200_accordion_cache_js__WEBPACK_IMPORTED_MODULE_1__.useAccordionCache)();

  // Ref for the accordion container DOM element
  const accordionContainerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);
  // Ref to hold the AccordionManager instance
  const managerRef = (0,react__WEBPACK_IMPORTED_MODULE_0__.useRef)(null);

  // Handle click outside
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const handleClickOutside = event => {
      if (accordionContainerRef.current && !accordionContainerRef.current.contains(event.target) && !event.target.closest('#toggle-accordion')) {
        // Check if menu is actually active before toggling
        if (state?.activeSection === 'menu') {
          toggleSection('menu');
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [state?.activeSection, toggleSection]); // Depend on state.activeSection

  // Simplified Initialization Effect
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    console.log("[Accordion DEBUG] Initialization useEffect triggered.");

    // Ensure settingsManager is ready
    if (!settingsManager?.initialized) {
      console.log("[Accordion DEBUG] Settings manager not ready yet.");
      // Optionally, dispatch a loading state here if needed
      // dispatch({ type: "SET_LOADING", payload: true }); 
      return; // Exit early, will re-run when settingsManager changes (if it's a prop/state)
      // Or rely on parent component re-rendering when settingsManager is ready.
    }

    // Get the container element
    const rootContainer = accordionContainerRef.current?.querySelector('#accordion-root');
    if (!rootContainer) {
      console.error("[Accordion DEBUG] #accordion-root container not found!");
      return; // Exit if container isn't there
    }
    console.log("[Accordion DEBUG] Settings ready, container found. Initializing AccordionManager.");

    // Create and initialize the manager
    managerRef.current = new _0200_accordion_manager_js__WEBPACK_IMPORTED_MODULE_2__.AccordionManager(settingsManager);
    managerRef.current.initialize(rootContainer).then(() => {
      console.log("[Accordion DEBUG] AccordionManager initialized successfully.");
      setComponentLoaded('accordion'); // Signal accordion is loaded
      validateCache(); // Validate cache after init
    }).catch(error => {
      console.error("[Accordion DEBUG] AccordionManager initialization failed:", error);
    });

    // Cleanup function: Destroy the manager instance
    return () => {
      console.log("[Accordion DEBUG] Cleanup useEffect running.");
      if (managerRef.current) {
        console.log("[Accordion DEBUG] Destroying AccordionManager instance.");
        managerRef.current.destroy();
        managerRef.current = null; // Clear the ref
      } else {
        console.log("[Accordion DEBUG] No AccordionManager instance to destroy.");
      }
    };
    // Dependency array: Re-run if settingsManager instance changes.
    // Note: If settingsManager is a stable singleton import, this might only run once.
    // Consider adding a state variable from parent if settingsManager readiness needs to trigger re-run.
  }, [settingsManager, setComponentLoaded, validateCache]);
  const handleToggleClick = () => {
    // Removed logs
    toggleSection('menu'); // Use the callback from context
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("button", {
      id: "toggle-accordion",
      type: "button",
      onClick: handleToggleClick,
      "aria-expanded": activeSection === 'menu' // Use state directly
      ,
      "aria-controls": "accordion-root",
      className: activeSection === 'menu' ? 'active' : '' // Add active class based on state
      ,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("svg", {
        className: "icon",
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: "2",
        "aria-hidden": "true",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("line", {
          x1: "3",
          y1: "12",
          x2: "21",
          y2: "12"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("line", {
          x1: "3",
          y1: "6",
          x2: "21",
          y2: "6"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("line", {
          x1: "3",
          y1: "18",
          x2: "21",
          y2: "18"
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
      ref: accordionContainerRef // Use the ref here
      ,
      className: `menu-container ${activeSection === 'menu' ? 'visible' : ''}` // Use state directly
      ,
      "aria-hidden": activeSection !== 'menu' // Use state directly
      ,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
        className: "accordion-wrapper",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
          id: "accordion-root",
          className: "accordion-container",
          role: "menu",
          "aria-label": "Navigation Menu"
        }), isLoading &&
        /*#__PURE__*/
        // Use state directly
        (0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsxs)("div", {
          className: "loading-indicator",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("div", {
            className: "spinner"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)("p", {
            children: "Loading accordion..."
          })]
        })]
      })
    })]
  });
};

// Ensure AccordionComponent receives settingsManager prop
const AccordionComponent = _ref2 => {
  let {
    settingsManager
  } = _ref2;
  console.log("[AccordionComponent] Rendering outer component with settingsManager:", settingsManager);
  // Provider should wrap the component where state is needed, 
  // typically at a higher level in the tree, not here.
  // If InspectionPage already uses AccordionProvider, remove this one.
  // Assuming InspectionPage handles the Provider based on previous edits.
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_5__.jsx)(AccordionContent, {
    settingsManager: settingsManager
  });
};

// Keep the Provider export if it's used at a higher level


/***/ }),

/***/ "./client/src/modules/accordion/0200-accordion-manager.js":
/*!****************************************************************!*\
  !*** ./client/src/modules/accordion/0200-accordion-manager.js ***!
  \****************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccordionManager: () => (/* binding */ AccordionManager)
/* harmony export */ });
/* harmony import */ var _common_js_auth_0175_auth_core_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @common/js/auth/0175-auth-core.js */ "./client/src/common/js/auth/0175-auth-core.js");
/* harmony import */ var _common_js_config_0100_environment_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/config/0100-environment.js */ "./client/src/common/js/config/0100-environment.js");
/**
 * Accordion Manager Module
 *
 * ==========================================================================
 * IMPORTANT: CORE COMPONENT - DO NOT EDIT DIRECTLY
 * ==========================================================================
 * This file contains the core implementation of the Accordion Manager.
 * Modifications should be made cautiously and ideally through configuration
 * or extension points provided by the settings, rather than direct edits
 * to this file.
 * Consult the documentation (docs/0950_ACCORDION_MANAGEMENT.md) for usage guidelines.
 * ==========================================================================
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

// Import necessary modules
 // Import authCore
 // Import environment config

const log = function () {
  return console.log(...arguments);
};
class AccordionManager {
  constructor(settingsManager) {
    this.builder = null;
    this.config = null;
    this.isInitialized = false;
    this.isDestroyed = false; // Flag to prevent async operations after destroy
    this.eventListeners = new Map(); // Restore map for original listener logic
    this.internalTimeouts = []; // To track timeouts set within the manager
    this.settingsManager = settingsManager;
    log("[Accordion Manager] Instance created with settings manager");
  }
  async initialize(container) {
    try {
      if (!container) {
        throw new Error("Container is required");
      }
      if (!this.settingsManager) {
        throw new Error("Settings manager is required");
      }

      // Store references
      this.accordionContainer = container;
      // Get the processed sections data
      const processedSections = this.settingsManager.getAccordionSections();
      this.config = {
        sections: processedSections
      }; // Store processed data

      // Clear any existing content
      while (this.accordionContainer.firstChild) {
        this.accordionContainer.removeChild(this.accordionContainer.firstChild);
      }

      // Create initial structure
      const menu = document.createElement("div");
      menu.className = "accordion-menu";
      this.accordionContainer.appendChild(menu);

      // Wait for initial DOM update
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (this.isDestroyed) return; // Check if destroyed

      console.log("[AccordionManager] Processing sections returned by getAccordionSections()...");
      // *** Iterate over the PROCESSED sections array ***
      for (const sectionData of processedSections) {
        const buttonId = sectionData.id; // Get buttonId from processed data
        const sectionElement = this.buildSection(buttonId, sectionData); // Pass processed data
        if (sectionElement) {
          menu.appendChild(sectionElement);
        } else {
          console.log(`[AccordionManager] buildSection returned null for ${buttonId}`);
        }
      }
      if (this.isDestroyed) return; // Check if destroyed

      // Set up event listeners
      this.setupEventListeners();
      await new Promise(resolve => setTimeout(resolve, 100)); // Short delay for DOM updates
      if (this.isDestroyed) return; // Final check

      this.isInitialized = true;
      log("[Accordion Manager] Initialization complete");

      // Apply settings after initialization
      if (this.accordionContainer) {
        // Correctly call applySettings on the settingsManager instance
        await this.settingsManager.applySettings();
        log("[Accordion Manager] Called settingsManager.applySettings in initialize.");
      } else {
        log("[Accordion Manager] Container was nullified before settingsManager.applySettings could run in initialize.");
      }
    } catch (error) {
      log("[Accordion Manager] Initialization error:", error);
      throw error;
    }
  }
  buildSection(buttonId, section) {
    // section is the processed section object
    try {
      if (!buttonId || !section || !section.title) {
        log("[Accordion Manager] Invalid section data:", section);
        return null;
      }
      const sectionElement = document.createElement("div");
      sectionElement.className = "accordion-section";
      sectionElement.setAttribute("data-section-id", buttonId);
      sectionElement.setAttribute("data-option-id", section.optionId);

      // Create button
      const button = document.createElement("button");
      button.className = "accordion-button";
      button.id = buttonId;
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", `accordion-content-${buttonId}`);
      const icon = document.createElement("span");
      icon.className = "icon";
      icon.textContent = "+";
      button.appendChild(icon);
      const title = document.createElement("span");
      title.className = "title";
      title.textContent = section.title;
      button.appendChild(title);
      sectionElement.appendChild(button);

      // Create content container
      const content = document.createElement("div");
      content.className = "accordion-content";
      content.id = `accordion-content-${buttonId}`;
      content.setAttribute("aria-hidden", "true");
      content.setAttribute("role", "region");
      content.setAttribute("aria-labelledby", buttonId);

      // Add subsections if present
      if (section.subsections && typeof section.subsections === 'object') {
        const subsectionsContainer = document.createElement("div");
        subsectionsContainer.className = "subsections-container";

        // Iterate over the subsections object within the processed sectionData
        for (const [subId, subsection] of Object.entries(section.subsections)) {
          if (!subsection) continue;
          const subsectionElement = document.createElement("div");
          subsectionElement.className = "accordion-subsection";
          subsectionElement.setAttribute("data-section-id", subId);
          subsectionElement.setAttribute("data-option-id", subsection.optionId);
          const subButton = document.createElement("button");
          subButton.className = "accordion-button subsection-button";
          subButton.id = subId;
          subButton.setAttribute("aria-expanded", "false");
          subButton.setAttribute("aria-controls", `accordion-content-${subId}`);
          const subIcon = document.createElement("span");
          subIcon.className = "icon";
          subIcon.textContent = "+";
          subButton.appendChild(subIcon);
          const subTitle = document.createElement("span");
          subTitle.className = "title";
          subTitle.textContent = subsection.title;
          subButton.appendChild(subTitle);
          subsectionElement.appendChild(subButton);
          const subContent = document.createElement("div");
          subContent.className = "accordion-content";
          subContent.id = `accordion-content-${subId}`;
          subContent.setAttribute("aria-hidden", "true");
          subContent.setAttribute("role", "region");
          subContent.setAttribute("aria-labelledby", subId);
          const subLinksContainer = document.createElement("div");
          subLinksContainer.className = "links-container";

          // Use standard for loop (subsection.links should be processed array now)
          if (subsection.links && subsection.links.length > 0) {
            for (let i = 0; i < subsection.links.length; i++) {
              const link = subsection.links[i]; // link is now { url, title, type }
              const linkElement = this.createLink(link, subId);
              if (linkElement) {
                subLinksContainer.appendChild(linkElement);
              }
            }
          }
          subContent.appendChild(subLinksContainer);
          subsectionElement.appendChild(subContent);
          subsectionsContainer.appendChild(subsectionElement);
        }
        content.appendChild(subsectionsContainer);
      }

      // Add main section links if present
      const linksContainer = document.createElement("div");
      linksContainer.className = "links-container";

      // Use standard for loop (section.links should be processed array now)
      if (section.links && section.links.length > 0) {
        for (let i = 0; i < section.links.length; i++) {
          const link = section.links[i]; // link is now { url, title, type }
          const linkElement = this.createLink(link, buttonId);
          if (linkElement) {
            linksContainer.appendChild(linkElement);
          }
        }
      }
      content.appendChild(linksContainer);
      sectionElement.appendChild(content);
      return sectionElement;
    } catch (error) {
      console.error(`❌ [AccordionManager DEBUG] CAUGHT ERROR in buildSection for ${buttonId}:`, error);
      log("[Accordion Manager] Error building section:", error);
      return null;
    }
  }
  createLink(link, sectionId) {
    // link is now expected to be an object { url, title, type }
    try {
      // console.log(`[Accordion Manager DEBUG] createLink function entered for sectionId: ${sectionId}, link:`, link);

      // Use link.url directly as it should be processed already
      const rawUrl = link?.url;
      if (!rawUrl) {
        log("[Accordion Manager] Invalid link data (missing url):", link);
        return null;
      }

      // Extract just the filename (e.g., "2700-safety.html") from the raw input
      const urlParts = rawUrl.split('/');
      const urlFilename = urlParts[urlParts.length - 1];

      // Basic validation if it looks like an HTML file
      if (!urlFilename || !urlFilename.endsWith('.html')) {
        log("[Accordion Manager] Could not extract valid HTML filename from rawUrl:", rawUrl);
        return null;
      }
      const linkContainer = document.createElement("div");
      linkContainer.className = "accordion-link-container";
      const linkElement = document.createElement("a");
      let serverRelativePath = '';
      const cleanedRawUrl = rawUrl.trim(); // Trim whitespace

      // Check if the raw input URL (from mappings) starts with '/pages/'
      if (cleanedRawUrl.startsWith('/pages/')) {
        // It's a nested page, use the path directly (it's already server-relative)
        serverRelativePath = cleanedRawUrl; // e.g., /pages/2700-safety/2700-safety.html
      } else {
        // Assume it's a root page filename (like 0100-home.html or index.html) // Updated comment
        // Prepend a slash to make it relative to the server root
        serverRelativePath = `/${urlFilename}`; // e.g., /0100-home.html
      }

      // Set href to just the filename for relative linking in the build output
      linkElement.href = urlFilename; // e.g., 0200-commercial.html
      linkElement.className = "accordion-link";
      linkElement.setAttribute("data-section", sectionId);

      // Capture the original server-relative path for use inside the listener (local dev, auth checks)
      const correctRelativePath = serverRelativePath;

      // Add click handler to check if path is public before navigation
      linkElement.addEventListener('click', async e => {
        // Don't prevent default immediately. Let the browser try to navigate first.
        console.log('🖱️ [Accordion Manager] Link clicked:', {
          event: e,
          targetHref: e.currentTarget.href,
          relativePath: correctRelativePath,
          timestamp: new Date().toISOString()
        });

        // --- Auth Check Logic ---
        // Only prevent navigation if auth fails AND we are NOT in a local dev environment
        try {
          // We need the intended path relative to the server root for auth checks.
          // correctRelativePath holds this (e.g., /0880-board-of-directors.html)
          const pathForAuthCheck = correctRelativePath;
          let isPublic = false;
          try {
            // Use the server-relative path for the check
            isPublic = _common_js_auth_0175_auth_core_js__WEBPACK_IMPORTED_MODULE_0__["default"].isPublicPath(pathForAuthCheck);
          } catch (authError) {
            console.error('❌ [Accordion Manager] Error checking if path is public:', {
              path: pathForAuthCheck,
              authError,
              timestamp: new Date().toISOString()
            });
            // Decide if we should prevent navigation even on error? Maybe not.
          }
          let session = null;
          try {
            session = _common_js_auth_0175_auth_core_js__WEBPACK_IMPORTED_MODULE_0__["default"].getSession();
          } catch (sessionError) {
            console.error('❌ [Accordion Manager] Error getting session:', {
              sessionError,
              timestamp: new Date().toISOString()
            });
            // If we can't get session, should we block private pages? Probably.
          }

          // *** Block navigation ONLY if: Not public AND no session AND NOT local dev ***
          if (!isPublic && !session && !_common_js_config_0100_environment_js__WEBPACK_IMPORTED_MODULE_1__.environment.isLocal) {
            console.log('🚫 [Accordion Manager] Preventing navigation and redirecting to login (not public, no session, not local).', {
              path: pathForAuthCheck,
              isLocal: _common_js_config_0100_environment_js__WEBPACK_IMPORTED_MODULE_1__.environment.isLocal,
              timestamp: new Date().toISOString()
            });
            e.preventDefault(); // *** PREVENT DEFAULT NAVIGATION HERE ***
            try {
              await _common_js_auth_0175_auth_core_js__WEBPACK_IMPORTED_MODULE_0__["default"].handleNoSession(); // Attempt redirect
            } catch (redirectError) {
              console.error('❌ [Accordion Manager] Error during handleNoSession:', {
                redirectError,
                timestamp: new Date().toISOString()
              });
            }
          } else {
            // Otherwise, allow the default browser navigation using the href
            console.log('✅ [Accordion Manager] Allowing default browser navigation.', {
              path: pathForAuthCheck,
              isPublic,
              hasSession: !!session,
              isLocal: _common_js_config_0100_environment_js__WEBPACK_IMPORTED_MODULE_1__.environment.isLocal,
              targetHref: e.currentTarget.href,
              timestamp: new Date().toISOString()
            });
            // No e.preventDefault() here
            // No manual window.location.href = ... here
          }
        } catch (error) {
          console.error('❌ [Accordion Manager] Uncaught error in click handler:', {
            error,
            message: error.message,
            stack: error.stack,
            timestamp: new Date().toISOString()
          });
          // Maybe prevent navigation in case of unexpected errors?
          // e.preventDefault();
        }
      });
      console.log('[Accordion Manager DEBUG] Click listener attached to:', linkElement.href); // This href is still just the filename, which is correct for relative linking.

      // Add link text (using the processed title)
      const text = document.createElement("span");
      text.className = "link-text";
      text.textContent = link.title; // Use the processed title directly

      linkElement.appendChild(text);
      linkContainer.appendChild(linkElement);
      return linkContainer;
    } catch (error) {
      log("[Accordion Manager] Error creating link:", error);
      return null;
    }
  }
  setupEventListeners() {
    try {
      const buttons = this.accordionContainer.querySelectorAll(".accordion-button");
      buttons.forEach(button => {
        const handler = e => this.handleButtonClick(e.currentTarget);
        this.eventListeners.set(button, handler);
        button.addEventListener("click", handler);
      });
      log("[Accordion Manager] Event listeners set up");
    } catch (error) {
      log("[Accordion Manager] Error setting up event listeners:", error);
    }
  }
  handleButtonClick(button) {
    try {
      const isExpanded = button.getAttribute("aria-expanded") === "true";
      const contentId = button.getAttribute("aria-controls");
      const content = this.accordionContainer.querySelector(`#${contentId}`);
      if (!content) {
        throw new Error("Content element not found");
      }
      if (button.classList.contains("subsection-button")) {
        const newExpandedState = !isExpanded;
        button.setAttribute("aria-expanded", newExpandedState);
        content.setAttribute("aria-hidden", !newExpandedState);
        const icon = button.querySelector(".icon");
        if (icon) {
          icon.textContent = newExpandedState ? "-" : "+";
        }
      } else {
        const allMainButtons = this.accordionContainer.querySelectorAll(".accordion-button:not(.subsection-button)");
        allMainButtons.forEach(mainButton => {
          if (mainButton !== button) {
            mainButton.setAttribute("aria-expanded", "false");
            const mainContent = this.accordionContainer.querySelector(`#${mainButton.getAttribute("aria-controls")}`);
            if (mainContent) {
              mainContent.setAttribute("aria-hidden", "true");
              const mainIcon = mainButton.querySelector(".icon");
              if (mainIcon) {
                mainIcon.textContent = "+";
              }
            }
          }
        });
        const newExpandedState = !isExpanded;
        button.setAttribute("aria-expanded", newExpandedState);
        content.setAttribute("aria-hidden", !newExpandedState);
        const icon = button.querySelector(".icon");
        if (icon) {
          icon.textContent = newExpandedState ? "-" : "+";
        }
        if (isExpanded) {
          const subsectionButtons = content.querySelectorAll(".subsection-button");
          subsectionButtons.forEach(subButton => {
            subButton.setAttribute("aria-expanded", "false");
            const subContent = this.accordionContainer.querySelector(`#${subButton.getAttribute("aria-controls")}`);
            if (subContent) {
              subContent.setAttribute("aria-hidden", "true");
              const subIcon = subButton.querySelector(".icon");
              if (subIcon) {
                subIcon.textContent = "+";
              }
            }
          });
        }
      }
    } catch (error) {
      log("[Accordion Manager] Error handling button click:", error);
    }
  }
  destroy() {
    log("[Accordion Manager] Starting destroy...");
    this.isDestroyed = true;
    this.internalTimeouts.forEach(clearTimeout);
    this.internalTimeouts = [];
    try {
      for (const [button, handler] of this.eventListeners) {
        if (button) {
          button.removeEventListener("click", handler);
        }
      }
      this.eventListeners.clear();
      if (this.accordionContainer) {
        while (this.accordionContainer.firstChild) {
          this.accordionContainer.removeChild(this.accordionContainer.firstChild);
        }
      }
      this.isInitialized = false;
      this.settingsManager = null;
      this.accordionContainer = null;
      this.config = null;
      log("[Accordion Manager] Instance destroyed/cleaned up successfully");
    } catch (error) {
      log("[Accordion Manager] Error during destruction:", error);
    }
  }
  calculateMaxWidth() {
    let maxWidth = 0;
    if (!this.accordionContainer) return 0;
    const titleElements = this.accordionContainer.querySelectorAll(".accordion-button .title");
    titleElements.forEach(title => {
      const originalDisplay = title.style.display;
      title.style.display = "inline-block";
      const width = title.getBoundingClientRect().width;
      maxWidth = Math.max(maxWidth, width);
      title.style.display = originalDisplay;
    });
    return maxWidth + 40;
  }
}

/***/ }),

/***/ "./client/src/modules/accordion/context/0200-accordion-context.js":
/*!************************************************************************!*\
  !*** ./client/src/modules/accordion/context/0200-accordion-context.js ***!
  \************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccordionContext: () => (/* binding */ AccordionContext),
/* harmony export */   AccordionProvider: () => (/* binding */ AccordionProvider)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
/**
 * Accordion Context Provider
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */



const initialState = {
  activeSection: null,
  // Start with no active section
  isLoading: false,
  // Start with loading false
  componentsLoaded: {
    background: true,
    // Set initial components as loaded
    i18n: true,
    settings: true,
    accordion: true
  }
};
const AccordionContext = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.createContext)(null);
function accordionReducer() {
  let state = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : initialState;
  let action = arguments.length > 1 ? arguments[1] : undefined;
  // Removed logs
  switch (action.type) {
    case 'TOGGLE_SECTION':
      // Removed logs
      return {
        ...state,
        activeSection: state.activeSection === action.payload ? null : action.payload
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload
      };
    case 'SET_COMPONENT_LOADED':
      const newComponentsLoaded = {
        ...state.componentsLoaded,
        [action.payload]: true
      };
      const allLoaded = Object.values(newComponentsLoaded).every(loaded => loaded);
      return {
        ...state,
        componentsLoaded: newComponentsLoaded,
        isLoading: !allLoaded
      };
    default:
      return state;
  }
}
const AccordionProvider = _ref => {
  let {
    children
  } = _ref;
  // Removed logs

  const [state, dispatch] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(accordionReducer, initialState);
  // Removed logs

  const value = react__WEBPACK_IMPORTED_MODULE_0__.useMemo(() => {
    const contextValue = {
      state,
      dispatch
    };
    // Removed logs
    return contextValue;
  }, [state]);

  // Removed logs

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(AccordionContext.Provider, {
    value: value,
    children: children
  });
};

/***/ }),

/***/ "./client/src/modules/accordion/hooks/0200-accordion-cache.js":
/*!********************************************************************!*\
  !*** ./client/src/modules/accordion/hooks/0200-accordion-cache.js ***!
  \********************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useAccordionCache: () => (/* binding */ useAccordionCache)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");

const useAccordionCache = () => {
  const cache = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => new Map(), []);
  const getCachedDescription = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(key => {
    const cached = cache.get(key);
    if (cached) {
      console.log("[Accordion Cache] Cache hit for:", key);
      // Check if cache is still valid (24 hours)
      const isValid = Date.now() - cached.timestamp < 24 * 60 * 60 * 1000;
      if (isValid) {
        return cached.description;
      } else {
        console.log("[Accordion Cache] Cache expired for:", key);
        cache.delete(key);
      }
    }
    return null;
  }, [cache]);
  const setCachedDescription = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)((key, description) => {
    console.log("[Accordion Cache] Caching description for:", key);
    cache.set(key, {
      description,
      timestamp: Date.now()
    });
  }, [cache]);
  const clearCache = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    console.log("[Accordion Cache] Clearing cache");
    cache.clear();
  }, [cache]);
  const getCacheSize = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    return cache.size;
  }, [cache]);
  const validateCache = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    console.log("[Accordion Cache] Validating cache");
    const now = Date.now();
    let invalidCount = 0;
    cache.forEach((value, key) => {
      if (now - value.timestamp >= 24 * 60 * 60 * 1000) {
        cache.delete(key);
        invalidCount++;
      }
    });
    if (invalidCount > 0) {
      console.log(`[Accordion Cache] Removed ${invalidCount} expired entries`);
    }
  }, [cache]);
  return {
    getCachedDescription,
    setCachedDescription,
    clearCache,
    getCacheSize,
    validateCache
  };
};

/***/ }),

/***/ "./client/src/pages/0100-home/js/0100-environment.js":
/*!***********************************************************!*\
  !*** ./client/src/pages/0100-home/js/0100-environment.js ***!
  \***********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   environment: () => (/* binding */ environment),
/* harmony export */   loginEnvironment: () => (/* binding */ loginEnvironment),
/* harmony export */   resolvePath: () => (/* binding */ resolvePath)
/* harmony export */ });
/**
 * Home Page Environment Configuration
 * Provides environment-specific settings for the home page
 */

// Load environment variables from window.__env if available
const __ENV = window.__env || {};
const environment = {
  isProduction: __ENV.NODE_ENV === "production",
  apiUrl: __ENV.API_URL || "http://localhost:3008",
  debug: __ENV.DEBUG === "true"
};

/**
 * Provides login environment configuration
 * @returns {Object} Login environment settings
 */
const loginEnvironment = () => ({
  hasGoogleConfig: __ENV.GOOGLE_CLIENT_ID !== undefined,
  hasSupabaseConfig: __ENV.SUPABASE_URL !== undefined,
  origin: window.location.origin
});

/**
 * Resolves a path relative to the environment
 * @param {string} path - The path to resolve
 * @returns {string} The resolved path
 */
const resolvePath = path => {
  const basePath = environment.isProduction ? "/dist" : "/src";
  return `${basePath}/${path}`;
};

// Log environment state on load
console.log("[Home Environment Debug] Configuration:", {
  environment: environment.isProduction ? "production" : "development",
  apiUrl: environment.apiUrl,
  debug: environment.debug
});

/***/ }),

/***/ "./client/src/pages/0165-ui-settings/0165-index.js":
/*!*********************************************************!*\
  !*** ./client/src/pages/0165-ui-settings/0165-index.js ***!
  \*********************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_dom_client__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom/client */ "./client/node_modules/react-dom/client.js");
/* harmony import */ var _components_0165_UISettingsPage_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/0165-UISettingsPage.js */ "./client/src/pages/0165-ui-settings/components/0165-UISettingsPage.js");
/* harmony import */ var bootstrap_dist_css_bootstrap_min_css__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! bootstrap/dist/css/bootstrap.min.css */ "./client/node_modules/bootstrap/dist/css/bootstrap.min.css");
/* harmony import */ var _common_css_components_0165_all_components_css__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../common/css/components/0165-all-components.css */ "./client/src/common/css/components/0165-all-components.css");
/* harmony import */ var _common_js_config_0200_i18n_config_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @common/js/config/0200-i18n-config.js */ "./client/src/common/js/config/0200-i18n-config.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
/**
 * UI Settings Page Entry Point
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */




// Import Core Bootstrap CSS FIRST

// Import Custom CSS AFTER Bootstrap


// Import i18n configuration


// Initialize i18next before rendering

const init = async () => {
  try {
    await (0,_common_js_config_0200_i18n_config_js__WEBPACK_IMPORTED_MODULE_5__.initializeI18n)({
      ns: ['0165-ui-settings'],
      defaultNS: '0165-ui-settings'
    });
  } catch (error) {
    console.error('Failed to initialize i18next:', error);
  }
};

// Initialize i18next
init();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('root');
  const root = (0,react_dom_client__WEBPACK_IMPORTED_MODULE_1__.createRoot)(container);
  root.render(/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.StrictMode, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_components_0165_UISettingsPage_js__WEBPACK_IMPORTED_MODULE_2__.UISettingsPage, {})
  }));
});

/***/ }),

/***/ "./client/src/pages/0165-ui-settings/components/0165-AccordionSettings.js":
/*!********************************************************************************!*\
  !*** ./client/src/pages/0165-ui-settings/components/0165-AccordionSettings.js ***!
  \********************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AccordionSettings: () => (/* binding */ AccordionSettings)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/utils/0200-logger.js */ "./client/src/common/js/utils/0200-logger.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Button.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
/**
 * Accordion Settings Component
 * Displays and manages accordion section visibility settings
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */



// Import Button component


// Added onActivateNewLinkClick and onDeleteClick props

const AccordionSettings = _ref => {
  let {
    sections,
    onVisibilityChange,
    onActivateNewPageClick,
    onActivateNewLinkClick,
    onDeleteClick
  } = _ref;
  const handleVisibilityChange = async (sectionId, isVisible) => {
    try {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info(`🔄 Updating visibility for section ${sectionId} to ${isVisible}`);
      await onVisibilityChange(sectionId, isVisible);
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info('✅ Visibility updated successfully'); // Use logger.info
    } catch (error) {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].error('❌ Error updating visibility:', error); // Use logger.error
      throw error; // Let parent component handle the error
    }
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
    className: "settings-section",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
      className: "d-flex justify-content-between align-items-center mb-3",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("h3", {
        children: "Page titles"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
          className: "btn-custom btn-custom-secondary me-2",
          onClick: onActivateNewLinkClick,
          children: [" ", "Activate New Link"]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
          className: "btn-custom btn-custom-primary",
          onClick: onActivateNewPageClick,
          children: "Activate New Page"
        })]
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("div", {
      className: "accordion-settings",
      children: sections.map(section => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("div", {
        className: "card mb-3",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
          className: "card-body",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
            className: "d-flex justify-content-between align-items-center",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("h5", {
              className: "card-title mb-0",
              children: [section.title, /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("span", {
                className: `ms-2 text-muted hidden-indicator ${section.visible ? 'd-none' : ''}`,
                children: "(Hidden in Navigation)"
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
              className: "form-check form-switch",
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("input", {
                className: "form-check-input",
                type: "checkbox",
                id: `visibility-${section.optionId}`,
                checked: section.visible,
                onChange: e => handleVisibilityChange(section.optionId, e.target.checked)
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
                className: "form-check-label",
                htmlFor: `visibility-${section.optionId}`,
                children: section.visible ? 'Visible' : 'Hidden'
              })]
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
              variant: "danger",
              size: "sm",
              className: "ms-2",
              onClick: () => onDeleteClick(section.optionId),
              "aria-label": `Delete ${section.title}`,
              children: "Delete"
            })]
          }), section.subsections && Object.entries(section.subsections).map(_ref2 => {
            let [subId, subsection] = _ref2;
            return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("div", {
              className: "mt-3 ms-4 border-start ps-3",
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
                className: "d-flex justify-content-between align-items-center",
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("h6", {
                  className: "mb-0",
                  children: [subsection.title, /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("span", {
                    className: `ms-2 text-muted hidden-indicator ${subsection.visible ? 'd-none' : ''}`,
                    children: "(Hidden in Navigation)"
                  })]
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("div", {
                  className: "form-check form-switch",
                  children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("input", {
                    className: "form-check-input",
                    type: "checkbox",
                    id: `visibility-${subsection.optionId}`,
                    checked: subsection.visible,
                    onChange: e => handleVisibilityChange(subsection.optionId, e.target.checked)
                  }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("label", {
                    className: "form-check-label",
                    htmlFor: `visibility-${subsection.optionId}`,
                    children: subsection.visible ? 'Visible' : 'Hidden'
                  })]
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
                  variant: "danger",
                  size: "sm",
                  className: "ms-2",
                  onClick: () => onDeleteClick(subsection.optionId),
                  "aria-label": `Delete ${subsection.title}`,
                  children: "Delete"
                })]
              })
            }, subId);
          })]
        })
      }, section.id))
    })]
  });
};

/***/ }),

/***/ "./client/src/pages/0165-ui-settings/components/0165-ActivateLinkModal.js":
/*!********************************************************************************!*\
  !*** ./client/src/pages/0165-ui-settings/components/0165-ActivateLinkModal.js ***!
  \********************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ActivateLinkModal: () => (/* binding */ ActivateLinkModal)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Modal.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Form.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/FloatingLabel.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Button.js");
/* harmony import */ var _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/utils/0200-logger.js */ "./client/src/common/js/utils/0200-logger.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

// Import components directly from react-bootstrap main entry



// Helper function to flatten sections and subsections for the dropdown

const flattenSections = sections => {
  const flatList = [];
  sections.forEach(section => {
    // Add the main section
    flatList.push({
      id: section.id,
      title: section.title
    });
    // Add subsections if they exist
    if (section.subsections) {
      Object.values(section.subsections).forEach(subsection => {
        flatList.push({
          id: subsection.id,
          title: `${section.title} > ${subsection.title}`
        }); // Indicate hierarchy
      });
    }
  });
  return flatList;
};
const ActivateLinkModal = _ref => {
  let {
    show,
    handleClose,
    sections
  } = _ref;
  const [targetItemId, setTargetItemId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [newLinkUrl, setNewLinkUrl] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [generatedPrompt, setGeneratedPrompt] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [menuItems, setMenuItems] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (sections && sections.length > 0) {
      const flattened = flattenSections(sections);
      setMenuItems(flattened);
      if (flattened.length > 0) {
        setTargetItemId(flattened[0].id); // Default to the first item
      }
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info("Menu items for link dropdown:", flattened);
    }
  }, [sections]);
  const generatePrompt = () => {
    if (!targetItemId || !newLinkUrl) {
      alert('Please select a Target Menu Item and enter the New Link URL.');
      return;
    }
    const targetItemTitle = menuItems.find(item => item.id === targetItemId)?.title || 'N/A';

    // Build the prompt string
    let promptLines = [];
    promptLines.push(`Add a new link to an existing menu item with the following details:`);
    promptLines.push(`- Target Menu Item: "${targetItemTitle}" (ID: ${targetItemId})`);
    promptLines.push(`- New Link URL: ${newLinkUrl}`);
    promptLines.push(``);
    promptLines.push(`Please execute the following steps:`);
    promptLines.push(``);
    promptLines.push(`1.  **Modify Accordion/Navigation Structure:**`);
    promptLines.push(`    - Open the file \`client/src/common/js/ui/0200-ui-display-mappings.js\`.`);
    promptLines.push(`    - Locate the entry for the target menu item with the ID "${targetItemId}".`);
    promptLines.push(`    - Find the \`links: []\` array within that entry.`);
    promptLines.push(`    - Add the new URL "${newLinkUrl}" as a string to the end of this array.`);
    promptLines.push(`    - Example (structure might vary slightly):`);
    promptLines.push('      ```javascript');
    promptLines.push(`      "${targetItemId}": {`);
    promptLines.push(`        title: "${targetItemTitle}",`);
    promptLines.push(`        // ... other properties`);
    promptLines.push(`        links: [`);
    promptLines.push(`          // ... existing links`);
    promptLines.push(`          "${newLinkUrl}" // Add this new link`);
    promptLines.push(`        ],`);
    promptLines.push(`        // ... maybe subsections`);
    promptLines.push(`      },`);
    promptLines.push('      ```');
    promptLines.push(`    - Save the changes to the file.`);
    promptLines.push(``);
    promptLines.push(`2.  **Verify:**`);
    promptLines.push(`    - Restart the development server if necessary (\`cd client && npm start\`).`);
    promptLines.push(`    - Check the accordion menu in the application.`);
    promptLines.push(`    - Verify that the new link appears under the "${targetItemTitle}" menu item and navigates correctly.`);
    setGeneratedPrompt(promptLines.join('\n'));
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
    show: show,
    onHide: handleClose,
    size: "lg",
    centered: true,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"].Header, {
      closeButton: true,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"].Title, {
        children: "Activate New Link in Menu"
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"].Body, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
          controlId: "targetMenuItem",
          label: "Select Target Menu Item",
          className: "mb-3",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Select, {
            "aria-label": "Select Target Menu Item",
            value: targetItemId,
            onChange: e => setTargetItemId(e.target.value),
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("option", {
              value: "",
              children: "-- Select Item --"
            }), menuItems.map(item => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)("option", {
              value: item.id,
              children: [item.title, " (", item.id, ")"]
            }, item.id))]
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
          controlId: "newLinkUrl",
          label: "New Link URL (e.g., my-page.html)",
          className: "mb-3",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Control, {
            type: "text",
            placeholder: "New Link URL",
            value: newLinkUrl,
            onChange: e => setNewLinkUrl(e.target.value)
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
          className: "btn-custom btn-custom-info mb-3",
          onClick: generatePrompt,
          children: "Generate Modification Prompt"
        }), generatedPrompt && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Label, {
            children: "Generated Prompt (Copy and paste this to Cline):"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Control, {
            as: "textarea",
            rows: 15,
            readOnly: true,
            value: generatedPrompt,
            style: {
              fontFamily: 'monospace',
              fontSize: '0.8rem'
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
            className: "btn-custom btn-custom-secondary btn-sm mt-2",
            onClick: () => navigator.clipboard.writeText(generatedPrompt),
            children: "Copy Prompt"
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"].Footer, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
        className: "btn-custom btn-custom-secondary",
        onClick: handleClose,
        children: "Close"
      })
    })]
  });
};

/***/ }),

/***/ "./client/src/pages/0165-ui-settings/components/0165-ActivatePageModal.js":
/*!********************************************************************************!*\
  !*** ./client/src/pages/0165-ui-settings/components/0165-ActivatePageModal.js ***!
  \********************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ActivatePageModal: () => (/* binding */ ActivatePageModal)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Modal.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Form.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Row.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Col.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/FloatingLabel.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Button.js");
/* harmony import */ var _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/utils/0200-logger.js */ "./client/src/common/js/utils/0200-logger.js");
/* harmony import */ var _common_js_ui_0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @common/js/ui/0200-ui-display-mappings.js */ "./client/src/common/js/ui/0200-ui-display-mappings.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

// Import components directly from react-bootstrap main entry


// Import mappings to calculate next available number/ID


// Helper function to create a URL-friendly slug

const slugify = text => {
  if (!text) return '';
  return text.toString().toLowerCase().replace(/\s+/g, '-') // Replace spaces with -
  .replace(/[^\w-]+/g, '') // Remove all non-word chars
  .replace(/--+/g, '-') // Replace multiple - with single -
  .replace(/^-+/, '') // Trim - from start of text
  .replace(/-+$/, ''); // Trim - from end of text
};

// Helper function to extract all numbers and option IDs
const extractIds = mappings => {
  let pageNumbers = [];
  let optionIds = [];
  const traverse = obj => {
    Object.keys(obj).forEach(key => {
      const match = key.match(/accordion-button-(\d{4})/);
      if (match && match[1] !== '9999') {
        // Extract 4-digit number, ignore 9999
        pageNumbers.push(parseInt(match[1], 10));
      }
      const section = obj[key];
      if (section.optionId) {
        optionIds.push(section.optionId);
      }
      if (section.subsections && Object.keys(section.subsections).length > 0) {
        traverse(section.subsections);
      }
    });
  };
  traverse(mappings);
  return {
    pageNumbers,
    optionIds
  };
};

// Helper function to calculate the next available IDs
const calculateNextIds = mappings => {
  const {
    pageNumbers,
    optionIds
  } = extractIds(mappings);
  const maxPageNumber = pageNumbers.length > 0 ? Math.max(...pageNumbers) : 100; // Start at 100 if empty
  const maxOptionId = optionIds.length > 0 ? Math.max(...optionIds) : 0; // Start at 0 if empty

  // Increment page number by 10, ensuring it's 4 digits
  const nextPageNumber = (Math.floor(maxPageNumber / 10) * 10 + 10).toString().padStart(4, '0');
  const nextOptionId = maxOptionId + 1;
  return {
    nextPageNumber,
    nextOptionId
  };
};
const ActivatePageModal = _ref => {
  let {
    show,
    handleClose,
    sections
  } = _ref;
  // Removed pageNumber state
  const [pageTitle, setPageTitle] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [placement, setPlacement] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('primary'); // 'primary' or 'submenu'
  const [parentPageId, setParentPageId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [includeBackground, setIncludeBackground] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
  const [includeChatbots, setIncludeChatbots] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [includeModals, setIncludeModals] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [includeI18n, setIncludeI18n] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
  const [generatedPrompt, setGeneratedPrompt] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [primaryPages, setPrimaryPages] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);

  // Calculate next available IDs using useMemo to avoid recalculation on every render
  const {
    nextPageNumber,
    nextOptionId
  } = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => calculateNextIds(_common_js_ui_0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_2__.sectionMappings), []);
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (sections && sections.length > 0) {
      // Reverted to simpler filter: only exclude IDs containing '_sub_'
      const topLevelPages = sections.filter(s => s.id && s.id.startsWith('accordion-button-') && !s.id.includes('_sub_'));
      setPrimaryPages(topLevelPages);
      if (topLevelPages.length > 0) {
        // Keep default selection logic
        setParentPageId(topLevelPages[0].id); // Default to the first primary page
      }
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info("Primary pages for dropdown:", topLevelPages);
    }
  }, [sections]);
  const generatePrompt = () => {
    // Use calculated nextPageNumber instead of state
    if (!nextPageNumber || !pageTitle) {
      alert('Please enter the Page Title. Page Number is automatically generated.');
      return;
    }
    if (placement === 'submenu' && !parentPageId) {
      alert('Please select a Parent Page for submenu placement.');
      return;
    }

    // Use calculated nextPageNumber and nextOptionId
    const pageNumber = nextPageNumber; // Assign calculated number
    const newOptionId = nextOptionId; // Assign calculated option ID

    const pageTitleSlug = slugify(pageTitle);
    const pageDir = `client/src/pages/${pageNumber}-${pageTitleSlug}`;
    const componentsDir = `${pageDir}/components`;
    const chatbotsDir = `${componentsDir}/chatbots`;
    const parentPageTitle = primaryPages.find(p => p.id === parentPageId)?.title || 'N/A';
    const pageNameCamelCase = `${pageNumber}${pageTitleSlug.replace(/-/g, '')}`; // Keep this convention

    // Build the prompt string step-by-step
    let promptLines = [];
    let currentStep = 1;

    // Initial Details
    promptLines.push(`Create a new page with the following details (Page Number and Option ID automatically determined):`);
    promptLines.push(`- Page Number: ${pageNumber}`);
    promptLines.push(`- Page Title: ${pageTitle}`);
    promptLines.push(`- Page Title Slug: ${pageTitleSlug}`);
    promptLines.push(`- Option ID: ${newOptionId}`); // Add Option ID
    promptLines.push(`- Placement: ${placement === 'primary' ? 'New Primary Page' : `Sub-menu of "${parentPageTitle}" (ID: ${parentPageId})`}`);
    promptLines.push(`- Include Background Component: ${includeBackground ? 'Yes' : 'No'}`);
    promptLines.push(`- Include Standard Chatbots: ${includeChatbots ? 'Yes' : 'No'}`);
    promptLines.push(`- Include Modals Directory: ${includeModals ? 'Yes' : 'No'}`);
    promptLines.push(`- Setup i18n: ${includeI18n ? 'Yes' : 'No'}`);
    promptLines.push(``);
    promptLines.push(`Please execute the following steps:`);
    promptLines.push(``);

    // Step 1: Create Directories
    promptLines.push(`${currentStep++}.  **Create Directories:**`);
    promptLines.push(`    - \`mkdir -p ${componentsDir}\``);
    if (includeChatbots) {
      promptLines.push(`    - \`mkdir -p ${chatbotsDir}\``);
    }
    if (includeModals) {
      promptLines.push(`    - \`mkdir -p ${componentsDir}/modals\``);
    }
    promptLines.push(``);

    // Step 2: Create Index File
    promptLines.push(`${currentStep++}.  **Create Index File (\`${pageDir}/${pageNumber}-index.js\`):**`);
    promptLines.push(`    Use the following content:`);
    promptLines.push('    ```javascript');
    promptLines.push(`    /**`);
    promptLines.push(`     * ${pageNumber} - ${pageTitle} Page Index`);
    promptLines.push(`     */`);
    promptLines.push(`    import React from 'react';`);
    promptLines.push(`    import ReactDOM from 'react-dom/client';`);
    promptLines.push(`    import { BrowserRouter } from 'react-router-dom';`);
    promptLines.push(`    import { ModalProvider } from '@components/modal/context/0170-ModalProvider.js';`);
    promptLines.push(`    import { ${pageNameCamelCase}Page } from './components/${pageNumber}-${pageTitleSlug}-page.js';`);
    if (includeBackground) {
      promptLines.push(`    import { ${pageNumber}Background } from './components/${pageNumber}-background.js';`);
    }
    if (includeI18n) {
      promptLines.push(`    import { initializeI18n } from '@common/js/config/0200-i18n-config.js';`);
    }
    if (includeModals) {
      promptLines.push(`    // Import modal components if created`);
      promptLines.push(`    // import './components/modals/xxxx-ModalComponent.js';`);
    }
    promptLines.push(``);
    promptLines.push(`    // --- Style Imports ---`);
    promptLines.push(`    import "@common/css/lib/0200-bootstrap.min.css";`);
    promptLines.push(`    import "@common/css/base/0200-all-base.css";`);
    promptLines.push(`    import "@common/css/components/0200-all-components.css";`);
    promptLines.push(`    import "@common/css/components/0200-all-button-styles.css";`);
    promptLines.push(`    import "@common/css/components/0200-all-modal-styles.css";`);
    promptLines.push(`    import "@common/css/themes/0200-ui-display-settings.css";`);
    promptLines.push(`    import "@common/css/components/0200-all-accordion.css";`);
    promptLines.push(`    import "@common/css/components/0200-all-style.css";`);
    promptLines.push(`    import "@common/css/pages/0200-all-pages-style.css";`);
    promptLines.push(`    import "@common/css/animations/0200-loading-animation.css";`);
    if (includeChatbots) {
      promptLines.push(`    import "@common/css/components/0200-chatbot.css";`);
    }
    promptLines.push(`    // Import page-specific styles (adjust path if needed, ensure file exists)`);
    promptLines.push(`    // import "../../common/css/pages/${pageNumber}-${pageTitleSlug}/${pageNumber}-pages-style.css";`);
    promptLines.push(`    // --- End Style Imports ---`);
    promptLines.push(``);
    promptLines.push(`    // Basic Error Boundary`);
    promptLines.push(`    class ErrorBoundary extends React.Component {`);
    promptLines.push(`      constructor(props) { super(props); this.state = { hasError: false }; }`);
    promptLines.push(`      static getDerivedStateFromError(error) { return { hasError: true }; }`);
    promptLines.push(`      componentDidCatch(error, errorInfo) { console.error("❌ [React Error Boundary] Caught error:", error, errorInfo); }`);
    promptLines.push(`      render() {`);
    promptLines.push(`        if (this.state.hasError) { return <h1>Something went wrong loading the ${pageTitle} page.</h1>; }`);
    promptLines.push(`        return this.props.children;`);
    promptLines.push(`      }`);
    promptLines.push(`    }`);
    promptLines.push(``);
    promptLines.push(`    const ${pageNameCamelCase}PageIndex = () => {`);
    if (includeI18n) {
      promptLines.push(`      initializeI18n({ ns: ['${pageNumber}-${pageTitleSlug}'], defaultNS: '${pageNumber}-${pageTitleSlug}' });`);
    }
    promptLines.push(`      return (`);
    promptLines.push(`        <>`);
    if (includeBackground) {
      promptLines.push(`          <${pageNumber}Background />`);
    }
    promptLines.push(`          <${pageNameCamelCase}Page />`);
    promptLines.push(`        </>`);
    promptLines.push(`      );`);
    promptLines.push(`    };`);
    promptLines.push(``);
    promptLines.push(`    const rootElement = document.getElementById('root');`);
    promptLines.push(`    if (rootElement) {`);
    promptLines.push(`      const root = ReactDOM.createRoot(rootElement);`);
    promptLines.push(`      root.render(`);
    promptLines.push(`        <React.StrictMode>`);
    promptLines.push(`          <BrowserRouter>`);
    promptLines.push(`            <ModalProvider>`);
    promptLines.push(`              <ErrorBoundary>`);
    promptLines.push(`                <${pageNameCamelCase}PageIndex />`);
    promptLines.push(`              </ErrorBoundary>`);
    promptLines.push(`            </ModalProvider>`);
    promptLines.push(`          </BrowserRouter>`);
    promptLines.push(`        </React.StrictMode>`);
    promptLines.push(`      );`);
    promptLines.push(`    } else {`);
    promptLines.push(`      console.error('Failed to find the root element for ${pageTitle}');`);
    promptLines.push(`    }`);
    promptLines.push('    ```');
    promptLines.push(``);

    // Step 3: Create Main Component File
    promptLines.push(`${currentStep++}.  **Create Main Component File (\`${componentsDir}/${pageNumber}-${pageTitleSlug}-page.js\`):**`);
    promptLines.push(`    Use the following structure (includes basic state management and chatbot rendering if selected):`);
    promptLines.push('    ```javascript');
    promptLines.push(`    /**`);
    promptLines.push(`     * ${pageNumber} - ${pageTitle} Page Component`);
    promptLines.push(`     */`);
    promptLines.push(`    import React${includeChatbots ? ', { useState, useEffect }' : ''} from 'react';`);
    if (includeBackground) {
      promptLines.push(`    // import { ${pageNumber}Background } from './${pageNumber}-background.js'; // Background rendered in index`);
    }
    promptLines.push(`    import { AccordionComponent } from "@modules/accordion/0200-accordion-component.js";`);
    promptLines.push(`    import { AccordionProvider } from "@modules/accordion/context/0200-accordion-context.js";`);
    promptLines.push(`    import settingsManager from "@common/js/ui/0200-ui-display-settings.js";`);
    if (includeModals) {
      promptLines.push(`    import { useModal } from '@components/modal/hooks/0170-useModal';`);
    }
    if (includeChatbots) {
      promptLines.push(`    // Import chatbot components`);
      promptLines.push(`    import WorkspaceChatbot${pageNumber} from './chatbots/${pageNumber}-01-workspace-chatbot.js';`);
      promptLines.push(`    import UpsertChatbot${pageNumber} from './chatbots/${pageNumber}-02-upsert-chatbot.js';`);
      promptLines.push(`    import AgentChatbot${pageNumber} from './chatbots/${pageNumber}-03-agent-chatbot.js';`);
    }
    if (includeModals) {
      promptLines.push(`    // Import modal components if created`);
      promptLines.push(`    // import './modals/xxxx-ModalComponent.js';`);
    }
    promptLines.push(``);
    promptLines.push(`    export const ${pageNameCamelCase}Page = () => {`);
    if (includeChatbots) {
      promptLines.push(`      const [currentState, setCurrentState] = useState(null); // Default state to null`);
      promptLines.push(`      const [isButtonContainerVisible, setIsButtonContainerVisible] = useState(false);`);
      promptLines.push(`      const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);`);
    } else {
      promptLines.push(`      // Add state variables if needed`);
    }
    if (includeModals) {
      promptLines.push(`      const { openModal } = useModal();`);
    }
    promptLines.push(``);
    if (includeChatbots) {
      promptLines.push(`      // Effect for initialization (example)`);
      promptLines.push(`      useEffect(() => {`);
      promptLines.push(`        const init = async () => {`);
      promptLines.push(`          try {`);
      promptLines.push(`            await settingsManager.initialize();`);
      promptLines.push(`            await settingsManager.applySettings(); // Ensure settings are applied`);
      promptLines.push(`            setIsSettingsInitialized(true);`);
      promptLines.push(`          } catch (error) {`);
      promptLines.push(`            console.error("[${pageNameCamelCase}Page DEBUG] Error during settings initialization:", error);`);
      promptLines.push(`          }`);
      promptLines.push(`        };`);
      promptLines.push(`        init();`);
      promptLines.push(`      }, []);`);
      promptLines.push(``);
      promptLines.push(`      // Effect for button visibility animation (example)`);
      promptLines.push(`      useEffect(() => {`);
      promptLines.push(`        setIsButtonContainerVisible(false);`);
      promptLines.push(`        const timer = setTimeout(() => setIsButtonContainerVisible(true), 100);`);
      promptLines.push(`        return () => clearTimeout(timer);`);
      promptLines.push(`      }, [currentState]);`);
      promptLines.push(``);
      promptLines.push(`      const handleStateChange = (newState) => {`);
      promptLines.push(`        setCurrentState(prevState => prevState === newState ? null : newState);`);
      promptLines.push(`      };`);
    }
    promptLines.push(``);
    promptLines.push(`      const handleLogout = () => {`);
    promptLines.push(`        if (window.handleLogout) window.handleLogout();`);
    promptLines.push(`        else console.error("Logout function not available.");`);
    promptLines.push(`      };`);
    promptLines.push(``);
    promptLines.push(`      return (`);
    promptLines.push(`        <div className="${pageNumber}-${pageTitleSlug}-page"> {/* Page specific class */}`);
    promptLines.push(`          {/* Background is rendered by index.js */}`);
    promptLines.push(`          <div className="content-wrapper">`);
    promptLines.push(`            <div className="main-content">`);
    promptLines.push(`              {/* Navigation Container */}`);
    promptLines.push(`              <div className="A-${pageNumber}-navigation-container">`);
    promptLines.push(`                <div className="A-${pageNumber}-nav-row">`);
    promptLines.push(`                  {/* State buttons */}`);
    if (includeChatbots) {
      promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "agents" ? "active" : ""}\`} onClick={() => handleStateChange("agents")}>Agents</button>`);
      promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "upsert" ? "active" : ""}\`} onClick={() => handleStateChange("upsert")}>Upsert</button>`);
      promptLines.push(`                  <button type="button" className={\`state-button \${currentState === "workspace" ? "active" : ""}\`} onClick={() => handleStateChange("workspace")}>Workspace</button>`);
    } else {
      promptLines.push(`                  <!-- Add state buttons if needed -->`);
    }
    promptLines.push(`                </div>`);
    promptLines.push(`                <button className="nav-button primary">${pageTitle}</button>`);
    promptLines.push(`              </div>`);
    promptLines.push(``);
    promptLines.push(`              {/* Button container */}`);
    promptLines.push(`              <div className={\`A-${pageNumber}-button-container \${isButtonContainerVisible ? "visible" : ""}\`}>`);
    promptLines.push(`                {/* Add Action buttons specific to each state */}`);
    if (includeChatbots) {
      promptLines.push(`                {currentState === "upsert" && (`);
      promptLines.push(`                  <button type="button" className="A-${pageNumber}-modal-trigger-button" /* onClick={() => openModal(...)} */ >Open Upsert Modal (Placeholder)</button>`);
      promptLines.push(`                )}`);
      promptLines.push(`                {currentState === "agents" && (`);
      promptLines.push(`                  <button type="button" className="A-${pageNumber}-modal-trigger-button" /* onClick={() => openModal(...)} */ >Open Agent Modal (Placeholder)</button>`);
      promptLines.push(`                )}`);
      promptLines.push(`                {currentState === "workspace" && (`);
      promptLines.push(`                  <button type="button" className="A-${pageNumber}-modal-trigger-button">Workspace Action (Placeholder)</button>`);
      promptLines.push(`                )}`);
    } else {
      promptLines.push(`                <!-- Add action buttons if needed -->`);
    }
    promptLines.push(`              </div>`);
    promptLines.push(`            </div> {/* Close main-content */}`);
    promptLines.push(`          </div> {/* Close content-wrapper */}`);
    promptLines.push(``);
    promptLines.push(`          {/* Accordion Component */}`);
    if (includeChatbots) {
      // Assuming Accordion is usually included when chatbots are
      promptLines.push(`          {isSettingsInitialized ? (`);
      promptLines.push(`            <AccordionProvider>`);
      promptLines.push(`              <AccordionComponent settingsManager={settingsManager} />`);
      promptLines.push(`            </AccordionProvider>`);
      promptLines.push(`          ) : (`);
      promptLines.push(`            <p>Loading Accordion...</p>`);
      promptLines.push(`          )}`);
    } else {
      promptLines.push(`          <!-- Add Accordion if needed -->`);
    }
    promptLines.push(``);
    promptLines.push(``);
    promptLines.push(`          {/* Logout Button */}`);
    promptLines.push(`          <button id="logout-button" onClick={handleLogout} className="A-${pageNumber}-logout-button">`);
    promptLines.push(`            <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">`);
    promptLines.push(`              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />`);
    promptLines.push(`            </svg>`);
    promptLines.push(`          </button>`);
    promptLines.push(``);
    promptLines.push(`          {/* Conditionally Render Chatbots */}`);
    if (includeChatbots) {
      promptLines.push(`          <div className="chatbot-container"> {/* Container class used for structure, NOT positioning */}`);
      promptLines.push(`            {currentState === "workspace" && <WorkspaceChatbot${pageNumber} />}`);
      promptLines.push(`            {currentState === "upsert" && <UpsertChatbot${pageNumber} />}`);
      promptLines.push(`            {currentState === "agents" && <AgentChatbot${pageNumber} />}`);
      promptLines.push(`          </div>`);
    }
    promptLines.push(``);
    promptLines.push(`        </div> // Close page div`);
    promptLines.push(`      );`);
    promptLines.push(`    };`);
    promptLines.push('    ```');
    promptLines.push(``);

    // Step 4: Create Background Component
    if (includeBackground) {
      promptLines.push(`${currentStep++}.  **Create Background Component (\`${componentsDir}/${pageNumber}-background.js\`):**`);
      promptLines.push(`    Use the following standard structure. **Note:** Ensure an image file named \`${pageNumber}.png\` exists in \`client/public/assets/mining/\` for this component to work correctly.`);
      promptLines.push('    ```javascript');
      promptLines.push(`    /**`);
      promptLines.push(`     * ${pageNumber} - ${pageTitle} Background Component`);
      promptLines.push(`     */`);
      promptLines.push(`    import React from 'react';`);
      promptLines.push(`    // Use direct path for webpack asset handling`);
      promptLines.push(`    import backgroundImageUrl from '../../../../public/assets/mining/${pageNumber}.png'; // Adjust if naming convention differs`);
      promptLines.push(``);
      promptLines.push(`    export const ${pageNumber}Background = () => {`);
      promptLines.push(`      const backgroundStyle = {`);
      promptLines.push(`        backgroundImage: \`url(\${backgroundImageUrl})\`,`);
      promptLines.push(`        backgroundSize: 'cover',`);
      promptLines.push(`        backgroundPosition: 'center',`);
      promptLines.push(`        backgroundRepeat: 'no-repeat',`);
      promptLines.push(`        position: 'fixed',`);
      promptLines.push(`        top: 0,`);
      promptLines.push(`        left: 0,`);
      promptLines.push(`        width: '100%',`);
      promptLines.push(`        height: '100%',`);
      promptLines.push(`        zIndex: -10, // Ensure it's behind everything`);
      promptLines.push(`        opacity: 0.15, // Standard opacity`);
      promptLines.push(`      };`);
      promptLines.push(`      return <div className="bg-container" style={backgroundStyle}></div>; // Added standard class`);
      promptLines.push(`    };`);
      promptLines.push(``);
      promptLines.push(`    export default ${pageNumber}Background; // Add default export`);
      promptLines.push('    ```');
      promptLines.push(``);
    }

    // Step 5: Create Chatbot Components
    if (includeChatbots) {
      promptLines.push(`${currentStep++}.  **Create Chatbot Components (\`${chatbotsDir}/\`):**`);
      promptLines.push(`    Create the following three files using the standard Flowise embed structure. **IMPORTANT:** Positioning is handled by the internal \`theme.button\` config, do NOT add external CSS for \`.chatbot-container\`.`);
      promptLines.push(``);
      promptLines.push(`    **a) \`${chatbotsDir}/${pageNumber}-01-workspace-chatbot.js\`:**`);
      promptLines.push('    ```javascript');
      promptLines.push(`    import React, { useEffect, useRef } from 'react';`);
      promptLines.push(`    import Chatbot from 'flowise-embed/dist/web.js';`);
      promptLines.push(`    import { getChatbotId } from '../../../../config/chatbot-ids.js';`);
      promptLines.push(``);
      promptLines.push(`    const WorkspaceChatbot${pageNumber} = () => {`);
      promptLines.push(`      const chatbotContainerRef = useRef(null);`);
      promptLines.push(`      const chatbotInstanceRef = useRef(null);`);
      promptLines.push(`      const resizeHandlerRef = useRef(null);`);
      promptLines.push(`      const getChatbotDimensions = () => { /* Standard dimension logic */`);
      promptLines.push(`        if (typeof window === 'undefined') return { width: 800, height: 600 };`);
      promptLines.push(`        return { width: Math.round(window.innerWidth * 0.9), height: Math.round(window.innerHeight * 0.8) };`);
      promptLines.push(`      };`);
      promptLines.push(`      const getConfig = () => {`);
      promptLines.push(`        const dimensions = getChatbotDimensions();`);
      promptLines.push(`        const chatflowid = getChatbotId("${pageNumber}", "workspace");`);
      promptLines.push(`        const apiHost = "https://flowise-l8hx.onrender.com"; // TODO: Centralize config`);
      promptLines.push(`        return { chatflowid, apiHost, theme: { button: { backgroundColor: "#FFA500", right: 10, bottom: 10, size: "small", iconColor: "white" }, chatWindow: { /* Standard theme */ welcomeMessage: "Hello! This is the ${pageTitle} Workspace chatbot.", height: dimensions.height, width: dimensions.width, /* ... other theme */ } } };`);
      promptLines.push(`      };`);
      promptLines.push(`      useEffect(() => { /* Standard init and cleanup logic */`);
      promptLines.push(`        let chatbotInstance = null;`);
      promptLines.push(`        const initChatbot = () => { if (chatbotContainerRef.current && !chatbotInstanceRef.current) { try { chatbotInstance = Chatbot.init(getConfig()); chatbotInstanceRef.current = chatbotInstance; } catch (e) { console.error(e); } } };`);
      promptLines.push(`        const timerId = setTimeout(initChatbot, 100);`);
      promptLines.push(`        const handleResize = () => { if (chatbotInstanceRef.current?.updateConfig) { const d = getChatbotDimensions(); chatbotInstanceRef.current.updateConfig({ theme: { chatWindow: { height: d.height, width: d.width } } }); } };`);
      promptLines.push(`        window.addEventListener('resize', handleResize); resizeHandlerRef.current = handleResize;`);
      promptLines.push(`        return () => { clearTimeout(timerId); if (resizeHandlerRef.current) window.removeEventListener('resize', resizeHandlerRef.current); if (chatbotInstanceRef.current?.destroy) chatbotInstanceRef.current.destroy(); chatbotInstanceRef.current = null; };`);
      promptLines.push(`      }, []);`);
      promptLines.push(`      return <div ref={chatbotContainerRef} id="flowise-${pageNumber}-workspace-chatbot-container"></div>;`);
      promptLines.push(`    };`);
      promptLines.push(`    export default WorkspaceChatbot${pageNumber};`);
      promptLines.push('    ```');
      promptLines.push(``);
      promptLines.push(`    **b) \`${chatbotsDir}/${pageNumber}-02-upsert-chatbot.js\`:**`);
      promptLines.push(`    *(Use the same structure as workspace, changing component name to \`UpsertChatbot${pageNumber}\`, \`getChatbotId\` state to "upsert", welcome message, and container ID)*`);
      promptLines.push(``);
      promptLines.push(`    **c) \`${chatbotsDir}/${pageNumber}-03-agent-chatbot.js\`:**`);
      promptLines.push(`    *(Use the same structure as workspace, changing component name to \`AgentChatbot${pageNumber}\`, \`getChatbotId\` state to "agents", welcome message, and container ID)*`);
      promptLines.push(``);
    }

    // Step 6 (or 5): Create Page-Specific CSS
    promptLines.push(`${currentStep++}.  **Create Page-Specific CSS (\`client/src/common/css/pages/${pageNumber}-${pageTitleSlug}/${pageNumber}-pages-style.css\`):**`);
    promptLines.push(`    Create this file. Add page-specific styles as needed (e.g., for \`.${pageNumber}-${pageTitleSlug}-page\`, \`.A-${pageNumber}-...\` classes).`);
    if (includeChatbots) {
      promptLines.push(`    **Do NOT add positioning rules for \`.chatbot-container\` here.**`);
    }
    promptLines.push(`    Example content:`);
    promptLines.push('    ```css');
    promptLines.push(`    /* ${pageNumber} - ${pageTitle} Page Styles */`);
    promptLines.push(`    .${pageNumber}-${pageTitleSlug}-page {`);
    promptLines.push(`      /* Add styles for the main page container if needed */`);
    promptLines.push(`    }`);
    promptLines.push(`    .A-${pageNumber}-navigation-container { /* Standard nav styles likely apply */ }`);
    promptLines.push(`    .A-${pageNumber}-nav-row { /* Standard nav styles likely apply */ }`);
    promptLines.push(`    .A-${pageNumber}-button-container { /* Standard button container styles likely apply */ }`);
    promptLines.push(`    .A-${pageNumber}-modal-trigger-button { /* Standard modal trigger styles likely apply */ }`);
    promptLines.push(`    .A-${pageNumber}-logout-button { /* Standard logout styles likely apply */ }`);
    promptLines.push('    ```');
    promptLines.push(`    **(Remember to uncomment the import for this file in \`${pageDir}/${pageNumber}-index.js\` if you create it)**`);
    promptLines.push(``);

    // Step 7 (or 6): Update Accordion/Navigation Structure
    promptLines.push(`${currentStep++}.  **Update Accordion/Navigation Structure:**`);
    promptLines.push(`    - Modify \`client/src/common/js/ui/0200-ui-display-mappings.js\` to add the new page entry.`);
    promptLines.push(`    - If placement is 'primary', add a new top-level entry.`);
    promptLines.push(`    - If placement is 'submenu', add it to the \`subsections\` of the parent page (ID: ${parentPageId}).`);
    promptLines.push(`    - Ensure the new entry includes \`id\` ("accordion-button-${pageNumber}"), \`title\`, \`path\` (e.g., '${pageNumber}-${pageTitleSlug}.html' - **ensure .html extension**), and the calculated \`optionId: ${newOptionId}\`. Add \`subsections: {}\` if it's a primary entry with no initial subsections.`);
    promptLines.push(`    - Run any necessary database update scripts if the UI structure is also stored/managed server-side (e.g., update Supabase table \`ui_display_settings\` with the new page number and option ID).`);
    promptLines.push(``);

    // Step 8 (or 7): Update Internationalization (i18n)
    if (includeI18n) {
      promptLines.push(`${currentStep++}.  **Update Internationalization (i18n):**`);
      promptLines.push(`    - Add necessary translation keys for "${pageTitle}" and any other static text to the relevant JSON files (e.g., \`client/public/locales/en/translation.json\`, \`client/public/locales/en/${pageNumber}-${pageTitleSlug}.json\`).`);
      promptLines.push(`    - Ensure the \`initializeI18n\` call in \`${pageDir}/${pageNumber}-index.js\` is uncommented and configured correctly if a dedicated namespace is used.`);
      promptLines.push(``);
    }

    // Step 9 (or 8): Update Webpack Configuration
    promptLines.push(`${currentStep++}.  **Update Webpack Configuration (\`client/config/webpack.config.js\`):**`);
    promptLines.push(`    - Add a new entry point: \`"${pageNumber}-${pageTitleSlug}": "./${pageDir}/${pageNumber}-index.js"\`.`);
    promptLines.push(`    - Add a new \`HtmlWebpackPlugin\` instance:`);
    promptLines.push('      ```javascript');
    promptLines.push(`      new HtmlWebpackPlugin({`);
    promptLines.push(`        template: "./client/public/pages/${pageNumber}-${pageTitleSlug}/${pageNumber}-${pageTitleSlug}.html", // Create this HTML file`);
    promptLines.push(`        filename: "${pageNumber}-${pageTitleSlug}.html", // Output filename`);
    promptLines.push(`        chunks: ["${pageNumber}-${pageTitleSlug}"], // Link the correct chunk`);
    promptLines.push(`      }),`);
    promptLines.push('      ```');
    promptLines.push(``);

    // Step 10 (or 9): Create HTML Template
    promptLines.push(`${currentStep++}.  **Create HTML Template (\`client/public/pages/${pageNumber}-${pageTitleSlug}/${pageNumber}-${pageTitleSlug}.html\`):**`);
    promptLines.push(`    Create this file with the minimal standard structure:`);
    promptLines.push('    ```html');
    promptLines.push(`    <!DOCTYPE html>`);
    promptLines.push(`    <html lang="en">`);
    promptLines.push(`    <head>`);
    promptLines.push(`        <meta charset="UTF-8">`);
    promptLines.push(`        <meta name="viewport" content="width=device-width, initial-scale=1.0">`);
    promptLines.push(`        <title>${pageTitle}</title>`);
    promptLines.push(`        <!-- Webpack will inject CSS/JS links here -->`);
    promptLines.push(`    </head>`);
    promptLines.push(`    <body>`);
    promptLines.push(`        <div id="root"></div>`);
    promptLines.push(`    </body>`);
    promptLines.push(`    </html>`);
    promptLines.push('    ```');
    promptLines.push(``);

    // Step 11 (or 10): Verify
    promptLines.push(`${currentStep++}.  **Verify:**`);
    promptLines.push(`    - Restart the development server (\`cd client && npm start\`).`);
    promptLines.push(`    - Check if the new page appears correctly in the navigation/accordion.`);
    promptLines.push(`    - Navigate to the new page (\`http://localhost:xxxx/${pageNumber}-${pageTitleSlug}.html\`) and verify its basic content renders.`);
    if (includeChatbots) {
      promptLines.push(`    - If chatbots were included, verify the chatbot button appears correctly in the bottom-right and functions.`);
    }
    setGeneratedPrompt(promptLines.join('\n'));
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
    show: show,
    onHide: handleClose,
    size: "lg",
    centered: true,
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Header, {
      closeButton: true,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Title, {
        children: "Activate New Page"
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Body, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
          className: "mb-3",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_7__["default"], {
            md: 12,
            children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_8__["default"], {
              controlId: "pageTitle",
              label: "Page Title (e.g., New Feature)",
              children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Control, {
                type: "text",
                placeholder: "Page Title",
                value: pageTitle,
                onChange: e => setPageTitle(e.target.value)
              })
            })]
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Group, {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Label, {
            children: "Placement"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "radio",
            label: "New Primary Page (Top-level Accordion)",
            name: "placementRadio",
            id: "placementPrimary",
            value: "primary",
            checked: placement === 'primary',
            onChange: e => setPlacement(e.target.value)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "radio",
            label: "Sub-menu of Existing Page",
            name: "placementRadio",
            id: "placementSubmenu",
            value: "submenu",
            checked: placement === 'submenu',
            onChange: e => setPlacement(e.target.value)
          })]
        }), placement === 'submenu' && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_8__["default"], {
          controlId: "parentPage",
          label: "Select Parent Page",
          className: "mb-3",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Select, {
            "aria-label": "Select Parent Page",
            value: parentPageId,
            onChange: e => setParentPageId(e.target.value),
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("option", {
              value: "",
              children: "-- Select Parent --"
            }), primaryPages.map(page => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("option", {
              value: page.id,
              children: [page.title, " (", page.id, ")"]
            }, page.id))]
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Group, {
          className: "mb-3",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Label, {
            children: "Optional Components"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "checkbox",
            label: "Include Standard Background Component",
            id: "includeBackground",
            checked: includeBackground,
            onChange: e => setIncludeBackground(e.target.checked)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "checkbox",
            label: "Include 'chatbots' Directory",
            id: "includeChatbots",
            checked: includeChatbots,
            onChange: e => setIncludeChatbots(e.target.checked)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "checkbox",
            label: "Include 'modals' Directory",
            id: "includeModals",
            checked: includeModals,
            onChange: e => setIncludeModals(e.target.checked)
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Check, {
            type: "checkbox",
            label: "Setup Basic Internationalization (i18n)",
            id: "includeI18n",
            checked: includeI18n,
            onChange: e => setIncludeI18n(e.target.checked)
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_9__["default"], {
          className: "btn-custom btn-custom-info mb-3",
          onClick: generatePrompt,
          children: "Generate Creation Prompt"
        }), generatedPrompt && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Group, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Label, {
            children: "Generated Prompt (Copy and paste this to Cline):"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"].Control, {
            as: "textarea",
            rows: 15,
            readOnly: true,
            value: generatedPrompt,
            style: {
              fontFamily: 'monospace',
              fontSize: '0.8rem'
            }
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_9__["default"], {
            className: "btn-custom btn-custom-secondary btn-sm mt-2",
            onClick: () => navigator.clipboard.writeText(generatedPrompt),
            children: "Copy Prompt"
          })]
        })]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"].Footer, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_9__["default"], {
        className: "btn-custom btn-custom-secondary",
        onClick: handleClose,
        children: "Close"
      })
    })]
  });
};

/***/ }),

/***/ "./client/src/pages/0165-ui-settings/components/0165-UISettingsPage.js":
/*!*****************************************************************************!*\
  !*** ./client/src/pages/0165-ui-settings/components/0165-UISettingsPage.js ***!
  \*****************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   UISettingsPage: () => (/* binding */ UISettingsPage)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/utils/0200-logger.js */ "./client/src/common/js/utils/0200-logger.js");
/* harmony import */ var _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @common/js/ui/0200-ui-display-settings.js */ "./client/src/common/js/ui/0200-ui-display-settings.js");
/* harmony import */ var _modules_accordion_0200_accordion_component_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @modules/accordion/0200-accordion-component.js */ "./client/src/modules/accordion/0200-accordion-component.js");
/* harmony import */ var _0165_AccordionSettings_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./0165-AccordionSettings.js */ "./client/src/pages/0165-ui-settings/components/0165-AccordionSettings.js");
/* harmony import */ var _0165_ActivatePageModal_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./0165-ActivatePageModal.js */ "./client/src/pages/0165-ui-settings/components/0165-ActivatePageModal.js");
/* harmony import */ var _0165_ActivateLinkModal_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./0165-ActivateLinkModal.js */ "./client/src/pages/0165-ui-settings/components/0165-ActivateLinkModal.js");
/* harmony import */ var _common_js_config_0200_i18n_config_js__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @common/js/config/0200-i18n-config.js */ "./client/src/common/js/config/0200-i18n-config.js");
/* harmony import */ var _common_js_ui_0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @common/js/ui/0200-ui-display-mappings.js */ "./client/src/common/js/ui/0200-ui-display-mappings.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
/**
 * UI Settings Page Main Component
 *
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */




// Import Modal and Button components directly from react-bootstrap main entry

// Import both the component and the provider



 // Import the new link modal
// import { DebugPanel } from "./0165-DebugPanel.js"; // Removed import for non-existent DebugPanel



const UISettingsPage = () => {
  const [loading, setLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
  const [sections, setSections] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [accordionKey, setAccordionKey] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(1);
  const [showActivatePageModal, setShowActivatePageModal] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false); // Renamed state
  const [showActivateLinkModal, setShowActivateLinkModal] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false); // State for new link modal

  const handleShowActivatePageModal = () => setShowActivatePageModal(true); // Renamed handler
  const handleCloseActivatePageModal = () => setShowActivatePageModal(false); // Renamed handler

  const handleShowActivateLinkModal = () => setShowActivateLinkModal(true); // Handler for new link modal
  const handleCloseActivateLinkModal = () => setShowActivateLinkModal(false); // Handler for new link modal

  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    initializeSettings();
  }, []);

  // Helper function to build the sections state from mappings and settings
  const buildSectionsState = () => {
    let settings = _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].getSettings(); // Use let as it might be reassigned
    if (!settings || settings.size === 0) {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].warn("Attempting to build sections state, but settings are not loaded. Initializing defaults.");
      _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].initializeDefaultSettings();
      settings = _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].getSettings(); // Re-fetch after default init
    }
    if (!settings || settings.size === 0) {
      throw new Error("Failed to load settings or defaults for building state.");
    }
    const transformedSections = Object.entries(_common_js_ui_0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_8__.sectionMappings).map(_ref => {
      let [buttonId, mapping] = _ref;
      const optionId = mapping.optionId || buttonId.replace("accordion-button-", "");
      const isVisible = settings.get(optionId.toString())?.is_visible ?? true;
      const transformedSubsections = mapping.subsections ? Object.entries(mapping.subsections).reduce((acc, _ref2) => {
        let [subKey, subMapping] = _ref2;
        const subOptionId = subMapping.optionId || subKey.replace("accordion-button-", "");
        const isSubVisible = settings.get(subOptionId.toString())?.is_visible ?? true;
        acc[subKey] = {
          ...subMapping,
          // Include original subsection mapping data
          id: subKey,
          // Ensure subsection has an id
          optionId: subOptionId,
          visible: isSubVisible,
          // Process links if they exist in subMapping
          links: _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].processLinks(subMapping.links || [])
        };
        return acc;
      }, {}) : undefined;
      return {
        ...mapping,
        // Include original mapping data (like title)
        id: buttonId,
        // Ensure section has an id
        optionId: optionId,
        visible: isVisible,
        subsections: transformedSubsections,
        // Process links if they exist in mapping
        links: _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].processLinks(mapping.links || [])
      };
    });
    return transformedSections;
  };
  const initializeSettings = async () => {
    try {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info("🚀 Initializing UI Settings page...");
      await (0,_common_js_config_0200_i18n_config_js__WEBPACK_IMPORTED_MODULE_7__.initializeI18n)({
        ns: ["0165-ui-settings", "0200-accordion"],
        defaultNS: "0165-ui-settings"
      });
      if (!_common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].isInitialized) {
        await _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].initialize();
      }

      // Build the initial sections state including all items
      const initialSections = buildSectionsState();
      setSections(initialSections);
      setLoading(false);
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info("✅ UI Settings initialized successfully");
    } catch (error) {
      console.error("Error initializing UI Settings:", {
        error,
        message: error.message,
        stack: error.stack,
        settings: _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].getSettings(),
        // Log current settings state on error
        mappings: _common_js_ui_0200_ui_display_mappings_js__WEBPACK_IMPORTED_MODULE_8__.sectionMappings
      });
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].error("❌ Error initializing UI Settings:", error.message);
      setError("Failed to initialize settings. Please refresh and try again.");
      setLoading(false);
    }
  };

  // Handler for deleting a page/link setting
  const handleDeleteClick = async optionId => {
    // Confirmation dialog
    if (!window.confirm(`Are you sure you want to delete the item with ID ${optionId}? This action cannot be undone.`)) {
      return; // Abort if user cancels
    }
    try {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info(`🗑️ Deleting setting for option ${optionId}`);
      // Call the deleteSetting method in the settings manager
      await _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].deleteSetting(optionId);

      // Optimistically remove the item from the local state
      setSections(prevSections => {
        const newSections = prevSections.map(section => {
          // Filter out the deleted subsection if it exists
          const updatedSubsections = section.subsections ? Object.entries(section.subsections).filter(_ref3 => {
            let [_, subsection] = _ref3;
            return subsection.optionId !== optionId;
          }).reduce((acc, _ref4) => {
            let [key, subsection] = _ref4;
            acc[key] = subsection;
            return acc;
          }, {}) : undefined;

          // Return the section with updated subsections, or null if the section itself is deleted
          if (section.optionId === optionId) {
            return null; // Mark section for removal
          } else {
            return {
              ...section,
              subsections: updatedSubsections
            };
          }
        }).filter(section => section !== null); // Remove sections marked as null

        return newSections;
      });
      setAccordionKey(prevKey => prevKey + 1); // Force re-render
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info(`✅ Setting for option ${optionId} marked for deletion (UI updated).`);
      // Add actual backend deletion logic in settingsManager
    } catch (error) {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].error(`❌ Error deleting setting for option ${optionId}:`, error);
      setError("Failed to delete the setting. Please try again.");
    }
  };
  const handleVisibilityChange = async (optionId, isVisible) => {
    // Changed param name to optionId for clarity
    try {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info(`🔄 Updating visibility for option ${optionId} to ${isVisible}`);
      await _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].updateSetting(optionId, isVisible); // Use optionId to update setting

      // Update the local sections state based on the new setting
      const updatedSettings = _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"].getSettings();
      setSections(prevSections => prevSections.map(section => {
        let sectionVisible = section.visible;
        if (section.optionId === optionId) {
          sectionVisible = isVisible;
        }
        const updatedSubsections = section.subsections ? Object.entries(section.subsections).reduce((acc, _ref5) => {
          let [key, subsection] = _ref5;
          acc[key] = {
            ...subsection,
            visible: subsection.optionId === optionId ? isVisible : subsection.visible
          };
          return acc;
        }, {}) : undefined;
        return {
          ...section,
          visible: sectionVisible,
          subsections: updatedSubsections
        };
      }));
      setAccordionKey(prevKey => prevKey + 1); // Increment key to force re-render

      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].info("✅ Visibility updated successfully");
    } catch (error) {
      _common_js_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_1__["default"].error("❌ Error updating visibility:", error);
      setError("Failed to update settings. Please try again.");
    }
  };
  if (loading) {
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
      className: "container mt-5",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        className: "text-center",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
          className: "spinner-border",
          role: "status",
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("span", {
            className: "visually-hidden",
            children: "Loading..."
          })
        })
      })
    });
  }
  if (error) {
    return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
      className: "container mt-5",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
        className: "alert alert-danger",
        role: "alert",
        children: error
      })
    });
  }

  // console.log("[UISettingsPage] Rendering with sections:", sections); // Keep console logs for debugging if needed
  // console.log("[UISettingsPage] Loading state:", loading);
  // console.log("[UISettingsPage] Error state:", error);

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_modules_accordion_0200_accordion_component_js__WEBPACK_IMPORTED_MODULE_3__.AccordionProvider, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
      className: "page-container",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_modules_accordion_0200_accordion_component_js__WEBPACK_IMPORTED_MODULE_3__.AccordionComponent, {
        settingsManager: _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_2__["default"]
      }, accordionKey), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        className: "container",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
          className: "d-flex justify-content-start align-items-center mb-3",
          children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("h2", {
            children: "Page settings"
          })]
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_0165_AccordionSettings_js__WEBPACK_IMPORTED_MODULE_4__.AccordionSettings, {
          sections: sections,
          onVisibilityChange: handleVisibilityChange,
          onActivateNewPageClick: handleShowActivatePageModal // Pass renamed handler
          ,
          onActivateNewLinkClick: handleShowActivateLinkModal // Pass new handler
          ,
          onDeleteClick: handleDeleteClick // Pass delete handler
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_0165_ActivatePageModal_js__WEBPACK_IMPORTED_MODULE_5__.ActivatePageModal, {
          show: showActivatePageModal,
          handleClose: handleCloseActivatePageModal,
          sections: sections
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_0165_ActivateLinkModal_js__WEBPACK_IMPORTED_MODULE_6__.ActivateLinkModal, {
          show: showActivateLinkModal,
          handleClose: handleCloseActivateLinkModal,
          sections: sections // Pass sections data to the link modal
        })]
      })]
    })
  });
};

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%272%27 fill=%27%23fff%27/%3e%3c/svg%3e":
/*!******************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%272%27 fill=%27%23fff%27/%3e%3c/svg%3e ***!
  \******************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%272%27 fill=%27%23fff%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%2386b7fe%27/%3e%3c/svg%3e":
/*!*********************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%2386b7fe%27/%3e%3c/svg%3e ***!
  \*********************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%2386b7fe%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%23fff%27/%3e%3c/svg%3e":
/*!******************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%23fff%27/%3e%3c/svg%3e ***!
  \******************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27%23fff%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%280, 0, 0, 0.25%29%27/%3e%3c/svg%3e":
/*!***********************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%280, 0, 0, 0.25%29%27/%3e%3c/svg%3e ***!
  \***********************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%280, 0, 0, 0.25%29%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%28255, 255, 255, 0.25%29%27/%3e%3c/svg%3e":
/*!*****************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%28255, 255, 255, 0.25%29%27/%3e%3c/svg%3e ***!
  \*****************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%27-4 -4 8 8%27%3e%3ccircle r=%273%27 fill=%27rgba%28255, 255, 255, 0.25%29%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27 width=%2712%27 height=%2712%27 fill=%27none%27 stroke=%27%23dc3545%27%3e%3ccircle cx=%276%27 cy=%276%27 r=%274.5%27/%3e%3cpath stroke-linejoin=%27round%27 d=%27M5.8 3.6h.4L6 6.5z%27/%3e%3ccircle cx=%276%27 cy=%278.2%27 r=%27.6%27 fill=%27%23dc3545%27 stroke=%27none%27/%3e%3c/svg%3e":
/*!*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27 width=%2712%27 height=%2712%27 fill=%27none%27 stroke=%27%23dc3545%27%3e%3ccircle cx=%276%27 cy=%276%27 r=%274.5%27/%3e%3cpath stroke-linejoin=%27round%27 d=%27M5.8 3.6h.4L6 6.5z%27/%3e%3ccircle cx=%276%27 cy=%278.2%27 r=%27.6%27 fill=%27%23dc3545%27 stroke=%27none%27/%3e%3c/svg%3e ***!
  \*******************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 12 12%27 width=%2712%27 height=%2712%27 fill=%27none%27 stroke=%27%23dc3545%27%3e%3ccircle cx=%276%27 cy=%276%27 r=%274.5%27/%3e%3cpath stroke-linejoin=%27round%27 d=%27M5.8 3.6h.4L6 6.5z%27/%3e%3ccircle cx=%276%27 cy=%278.2%27 r=%27.6%27 fill=%27%23dc3545%27 stroke=%27none%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23000%27%3e%3cpath d=%27M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414%27/%3e%3c/svg%3e":
/*!*************************************************************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23000%27%3e%3cpath d=%27M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414%27/%3e%3c/svg%3e ***!
  \*************************************************************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23000%27%3e%3cpath d=%27M.293.293a1 1 0 0 1 1.414 0L8 6.586 14.293.293a1 1 0 1 1 1.414 1.414L9.414 8l6.293 6.293a1 1 0 0 1-1.414 1.414L8 9.414l-6.293 6.293a1 1 0 0 1-1.414-1.414L6.586 8 .293 1.707a1 1 0 0 1 0-1.414%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%236ea8fe%27%3e%3cpath fill-rule=%27evenodd%27 d=%27M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e":
/*!***************************************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%236ea8fe%27%3e%3cpath fill-rule=%27evenodd%27 d=%27M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e ***!
  \***************************************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%236ea8fe%27%3e%3cpath fill-rule=%27evenodd%27 d=%27M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0%27/%3e%3c/svg%3e":
/*!***********************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0%27/%3e%3c/svg%3e ***!
  \***********************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e":
/*!************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e ***!
  \************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27%23fff%27%3e%3cpath d=%27M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23052c65%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e":
/*!*******************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23052c65%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e ***!
  \*******************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23052c65%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23212529%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e":
/*!*******************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23212529%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e ***!
  \*******************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27%23212529%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpath d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23343a40%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e":
/*!****************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23343a40%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e ***!
  \****************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23343a40%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23dee2e6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e":
/*!****************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23dee2e6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e ***!
  \****************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3e%3cpath fill=%27none%27 stroke=%27%23dee2e6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%272%27 d=%27m2 5 6 6 6-6%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27M6 10h8%27/%3e%3c/svg%3e":
/*!********************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27M6 10h8%27/%3e%3c/svg%3e ***!
  \********************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27M6 10h8%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27m6 10 3 3 6-6%27/%3e%3c/svg%3e":
/*!**************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27m6 10 3 3 6-6%27/%3e%3c/svg%3e ***!
  \**************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27%3e%3cpath fill=%27none%27 stroke=%27%23fff%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%273%27 d=%27m6 10 3 3 6-6%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%28255, 255, 255, 0.55%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e":
/*!******************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%28255, 255, 255, 0.55%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e ***!
  \******************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%28255, 255, 255, 0.55%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%2833, 37, 41, 0.75%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e":
/*!***************************************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%2833, 37, 41, 0.75%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e ***!
  \***************************************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 30 30%27%3e%3cpath stroke=%27rgba%2833, 37, 41, 0.75%29%27 stroke-linecap=%27round%27 stroke-miterlimit=%2710%27 stroke-width=%272%27 d=%27M4 7h22M4 15h22M4 23h22%27/%3e%3c/svg%3e";

/***/ }),

/***/ "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 8 8%27%3e%3cpath fill=%27%23198754%27 d=%27M2.3 6.73.6 4.53c-.4-1.04.46-1.4 1.1-.8l1.1 1.4 3.4-3.8c.6-.63 1.6-.27 1.2.7l-4 4.6c-.43.5-.8.4-1.1.1%27/%3e%3c/svg%3e":
/*!*********************************************************************************************************************************************************************************************************************************************************!*\
  !*** data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 8 8%27%3e%3cpath fill=%27%23198754%27 d=%27M2.3 6.73.6 4.53c-.4-1.04.46-1.4 1.1-.8l1.1 1.4 3.4-3.8c.6-.63 1.6-.27 1.2.7l-4 4.6c-.43.5-.8.4-1.1.1%27/%3e%3c/svg%3e ***!
  \*********************************************************************************************************************************************************************************************************************************************************/
/***/ ((module) => {

module.exports = "data:image/svg+xml,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 8 8%27%3e%3cpath fill=%27%23198754%27 d=%27M2.3 6.73.6 4.53c-.4-1.04.46-1.4 1.1-.8l1.1 1.4 3.4-3.8c.6-.63 1.6-.27 1.2.7l-4 4.6c-.43.5-.8.4-1.1.1%27/%3e%3c/svg%3e";

/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			id: moduleId,
/******/ 			loaded: false,
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Flag the module as loaded
/******/ 		module.loaded = true;
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/******/ 	// expose the modules object (__webpack_modules__)
/******/ 	__webpack_require__.m = __webpack_modules__;
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/chunk loaded */
/******/ 	(() => {
/******/ 		var deferred = [];
/******/ 		__webpack_require__.O = (result, chunkIds, fn, priority) => {
/******/ 			if(chunkIds) {
/******/ 				priority = priority || 0;
/******/ 				for(var i = deferred.length; i > 0 && deferred[i - 1][2] > priority; i--) deferred[i] = deferred[i - 1];
/******/ 				deferred[i] = [chunkIds, fn, priority];
/******/ 				return;
/******/ 			}
/******/ 			var notFulfilled = Infinity;
/******/ 			for (var i = 0; i < deferred.length; i++) {
/******/ 				var [chunkIds, fn, priority] = deferred[i];
/******/ 				var fulfilled = true;
/******/ 				for (var j = 0; j < chunkIds.length; j++) {
/******/ 					if ((priority & 1 === 0 || notFulfilled >= priority) && Object.keys(__webpack_require__.O).every((key) => (__webpack_require__.O[key](chunkIds[j])))) {
/******/ 						chunkIds.splice(j--, 1);
/******/ 					} else {
/******/ 						fulfilled = false;
/******/ 						if(priority < notFulfilled) notFulfilled = priority;
/******/ 					}
/******/ 				}
/******/ 				if(fulfilled) {
/******/ 					deferred.splice(i--, 1)
/******/ 					var r = fn();
/******/ 					if (r !== undefined) result = r;
/******/ 				}
/******/ 			}
/******/ 			return result;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/create fake namespace object */
/******/ 	(() => {
/******/ 		var getProto = Object.getPrototypeOf ? (obj) => (Object.getPrototypeOf(obj)) : (obj) => (obj.__proto__);
/******/ 		var leafPrototypes;
/******/ 		// create a fake namespace object
/******/ 		// mode & 1: value is a module id, require it
/******/ 		// mode & 2: merge all properties of value into the ns
/******/ 		// mode & 4: return value when already ns object
/******/ 		// mode & 16: return value when it's Promise-like
/******/ 		// mode & 8|1: behave like require
/******/ 		__webpack_require__.t = function(value, mode) {
/******/ 			if(mode & 1) value = this(value);
/******/ 			if(mode & 8) return value;
/******/ 			if(typeof value === 'object' && value) {
/******/ 				if((mode & 4) && value.__esModule) return value;
/******/ 				if((mode & 16) && typeof value.then === 'function') return value;
/******/ 			}
/******/ 			var ns = Object.create(null);
/******/ 			__webpack_require__.r(ns);
/******/ 			var def = {};
/******/ 			leafPrototypes = leafPrototypes || [null, getProto({}), getProto([]), getProto(getProto)];
/******/ 			for(var current = mode & 2 && value; typeof current == 'object' && !~leafPrototypes.indexOf(current); current = getProto(current)) {
/******/ 				Object.getOwnPropertyNames(current).forEach((key) => (def[key] = () => (value[key])));
/******/ 			}
/******/ 			def['default'] = () => (value);
/******/ 			__webpack_require__.d(ns, def);
/******/ 			return ns;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/ensure chunk */
/******/ 	(() => {
/******/ 		// The chunk loading function for additional chunks
/******/ 		// Since all referenced chunks are already included
/******/ 		// in this file, this function is empty here.
/******/ 		__webpack_require__.e = () => (Promise.resolve());
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/global */
/******/ 	(() => {
/******/ 		__webpack_require__.g = (function() {
/******/ 			if (typeof globalThis === 'object') return globalThis;
/******/ 			try {
/******/ 				return this || new Function('return this')();
/******/ 			} catch (e) {
/******/ 				if (typeof window === 'object') return window;
/******/ 			}
/******/ 		})();
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/node module decorator */
/******/ 	(() => {
/******/ 		__webpack_require__.nmd = (module) => {
/******/ 			module.paths = [];
/******/ 			if (!module.children) module.children = [];
/******/ 			return module;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/jsonp chunk loading */
/******/ 	(() => {
/******/ 		__webpack_require__.b = document.baseURI || self.location.href;
/******/ 		
/******/ 		// object to store loaded and loading chunks
/******/ 		// undefined = chunk not loaded, null = chunk preloaded/prefetched
/******/ 		// [resolve, reject, Promise] = chunk loading, 0 = chunk loaded
/******/ 		var installedChunks = {
/******/ 			"0165-ui-settings": 0
/******/ 		};
/******/ 		
/******/ 		// no chunk on demand loading
/******/ 		
/******/ 		// no prefetching
/******/ 		
/******/ 		// no preloaded
/******/ 		
/******/ 		// no HMR
/******/ 		
/******/ 		// no HMR manifest
/******/ 		
/******/ 		__webpack_require__.O.j = (chunkId) => (installedChunks[chunkId] === 0);
/******/ 		
/******/ 		// install a JSONP callback for chunk loading
/******/ 		var webpackJsonpCallback = (parentChunkLoadingFunction, data) => {
/******/ 			var [chunkIds, moreModules, runtime] = data;
/******/ 			// add "moreModules" to the modules object,
/******/ 			// then flag all "chunkIds" as loaded and fire callback
/******/ 			var moduleId, chunkId, i = 0;
/******/ 			if(chunkIds.some((id) => (installedChunks[id] !== 0))) {
/******/ 				for(moduleId in moreModules) {
/******/ 					if(__webpack_require__.o(moreModules, moduleId)) {
/******/ 						__webpack_require__.m[moduleId] = moreModules[moduleId];
/******/ 					}
/******/ 				}
/******/ 				if(runtime) var result = runtime(__webpack_require__);
/******/ 			}
/******/ 			if(parentChunkLoadingFunction) parentChunkLoadingFunction(data);
/******/ 			for(;i < chunkIds.length; i++) {
/******/ 				chunkId = chunkIds[i];
/******/ 				if(__webpack_require__.o(installedChunks, chunkId) && installedChunks[chunkId]) {
/******/ 					installedChunks[chunkId][0]();
/******/ 				}
/******/ 				installedChunks[chunkId] = 0;
/******/ 			}
/******/ 			return __webpack_require__.O(result);
/******/ 		}
/******/ 		
/******/ 		var chunkLoadingGlobal = self["webpackChunksimandou_ai_auth_tests"] = self["webpackChunksimandou_ai_auth_tests"] || [];
/******/ 		chunkLoadingGlobal.forEach(webpackJsonpCallback.bind(null, 0));
/******/ 		chunkLoadingGlobal.push = webpackJsonpCallback.bind(null, chunkLoadingGlobal.push.bind(chunkLoadingGlobal));
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/nonce */
/******/ 	(() => {
/******/ 		__webpack_require__.nc = undefined;
/******/ 	})();
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module depends on other loaded chunks and execution need to be delayed
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["vendors"], () => (__webpack_require__("./client/src/pages/0165-ui-settings/0165-index.js")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
//# sourceMappingURL=0165-ui-settings.41c24623394314466aa8.bundle.js.map