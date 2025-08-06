/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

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

/***/ "./client/src/components/modal/context/0170-ModalContext.js":
/*!******************************************************************!*\
  !*** ./client/src/components/modal/context/0170-ModalContext.js ***!
  \******************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ModalContext: () => (/* binding */ ModalContext),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");


// Create the context for modal state
// The actual value shape will be defined in ModalProvider
const ModalContext = /*#__PURE__*/react__WEBPACK_IMPORTED_MODULE_0__.createContext(null);
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ModalContext);

/***/ }),

/***/ "./client/src/components/modal/context/0170-ModalProvider.js":
/*!*******************************************************************!*\
  !*** ./client/src/components/modal/context/0170-ModalProvider.js ***!
  \*******************************************************************/
/***/ ((__webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ModalProvider: () => (/* binding */ ModalProvider)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_context_0170_ModalContext__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/context/0170-ModalContext */ "./client/src/components/modal/context/0170-ModalContext.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
 // Added useMemo


// --- Static Imports for Management Modals ---
// These modals are part of the management UI, not configured in the DB
// Adjust paths relative to this file (client/src/components/modal/context/0170-ModalProvider.js)

const AddNewModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | AddNewModal */ "AddNewModal").then(__webpack_require__.bind(__webpack_require__, /*! ../../../pages/0170-modal-management/components/0170-AddNewModal.js */ "./client/src/pages/0170-modal-management/components/0170-AddNewModal.js")));
const EditModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | EditModal */ "EditModal").then(__webpack_require__.bind(__webpack_require__, /*! ../../../pages/0170-modal-management/components/0170-EditModal.js */ "./client/src/pages/0170-modal-management/components/0170-EditModal.js")));
const DuplicateModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | DuplicateModal */ "DuplicateModal").then(__webpack_require__.bind(__webpack_require__, /*! ../../../pages/0170-modal-management/components/0170-DuplicateModal.js */ "./client/src/pages/0170-modal-management/components/0170-DuplicateModal.js"))); // Import DuplicateModal
const ViewModalDetails = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => Promise.all(/*! import() | ViewModalDetails */[__webpack_require__.e("vendors"), __webpack_require__.e("ViewModalDetails")]).then(__webpack_require__.bind(__webpack_require__, /*! ../../../pages/0170-modal-management/components/0170-ViewModalDetails.js */ "./client/src/pages/0170-modal-management/components/0170-ViewModalDetails.js"))); // Import ViewModalDetails

// Registry for statically known management modals
const managementModals = {
  AddNewModal: AddNewModal,
  EditModal: EditModal,
  DuplicateModal: DuplicateModal,
  // Add DuplicateModal to registry
  ViewModalDetails: ViewModalDetails // Add ViewModalDetails to registry
  // Add other internal/static modals here if needed
};
// --- End Static Imports ---

// Initial state for the modal context
const initialState = {
  modalType: null,
  // String identifier for the modal type
  modalProps: {} // Props to pass to the modal component
};

// Reducer function to handle modal state changes
const modalReducer = (state, action) => {
  switch (action.type) {
    case 'OPEN_MODAL':
      return {
        ...state,
        modalType: action.payload.modalType,
        modalProps: action.payload.modalProps || {}
      };
    case 'CLOSE_MODAL':
      return {
        ...state,
        modalType: null,
        modalProps: {}
      };
    default:
      return state;
  }
};

// --- Modal Registry ---
// Import the registry generated by the build script
// --- Generated Modal Registry ---
// Import the registry generated by the build script
// Use a try-catch block for graceful fallback if the file doesn't exist
// --- Generated Modal Registry ---
// Import the registry generated by the build script
// Use a try-catch block for graceful fallback if the file doesn't exist
let generatedModalRegistry = {};
try {
  // Path relative to THIS file
  const registryModule = await __webpack_require__.e(/*! import() */ "client_src_generated_modalRegistry_js").then(__webpack_require__.bind(__webpack_require__, /*! ../../../generated/modalRegistry.js */ "./client/src/generated/modalRegistry.js"));
  // Correctly access the exported 'generatedModalRegistry' object
  generatedModalRegistry = registryModule.generatedModalRegistry || {};
  console.log('[ModalProvider] Successfully loaded generated modal registry.');
} catch (err) {
  console.warn('[ModalProvider] Could not load generated modal registry. Using empty registry. Error:', err.message);
}
// --- End Generated Modal Registry ---

const ModalProvider = _ref => {
  let {
    children
  } = _ref;
  const [modalState, dispatch] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useReducer)(modalReducer, initialState);

  // --- Combined Modal Rendering Logic ---
  const ModalToRender = (0,react__WEBPACK_IMPORTED_MODULE_0__.useMemo)(() => {
    const {
      modalType
    } = modalState;
    if (!modalType) {
      return null;
    }

    // 1. Check static management modals first
    if (managementModals[modalType]) {
      console.log(`[ModalProvider] Rendering static management modal: ${modalType}`);
      return managementModals[modalType]; // Already a lazy component
    }

    // 2. Check generated registry from database config
    // 2. Check generated registry from database config
    if (generatedModalRegistry[modalType]) {
      console.log(`[ModalProvider] Rendering database-configured modal: ${modalType}`);
      // The registry already contains lazy components, return it directly
      return generatedModalRegistry[modalType];
    }

    // 3. Modal key not found in either registry
    console.error(`[ModalProvider] Modal type "${modalType}" not found in management or generated registry.`);
    return null;
  }, [modalState.modalType]); // Recalculate only when modalType changes
  // --- End Combined Modal Rendering Logic ---

  // The value provided to consuming components
  const contextValue = {
    modalState,
    dispatch // Provide dispatch for useModal hook
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsxs)(_components_modal_context_0170_ModalContext__WEBPACK_IMPORTED_MODULE_1__.ModalContext.Provider, {
    value: contextValue,
    children: [children, ModalToRender && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.Suspense, {
      fallback: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)("div", {
        children: "Loading Modal..."
      }),
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_2__.jsx)(ModalToRender, {
        modalProps: modalState.modalProps
      })
    })]
  });
};

// Note: No need to export ModalProvider separately if it's the default export
// export default ModalProvider; // Keep if needed elsewhere, otherwise remove if AppModalProvider is the main export point
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } }, 1);

/***/ }),

/***/ "./client/src/components/modal/hooks/0170-useModal.js":
/*!************************************************************!*\
  !*** ./client/src/components/modal/hooks/0170-useModal.js ***!
  \************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   useModal: () => (/* binding */ useModal)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _components_modal_context_0170_ModalContext__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @components/modal/context/0170-ModalContext */ "./client/src/components/modal/context/0170-ModalContext.js");
/* harmony import */ var _services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../services/modalConfigService.js */ "./client/src/services/modalConfigService.js");
 // Added useCallback
 // Updated path
 // Import the fetch function

const useModal = () => {
  const context = (0,react__WEBPACK_IMPORTED_MODULE_0__.useContext)(_components_modal_context_0170_ModalContext__WEBPACK_IMPORTED_MODULE_1__.ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  const {
    dispatch,
    modalState
  } = context;

  // Simplified function to dispatch the OPEN_MODAL action
  // The ModalProvider is responsible for finding and rendering the component
  const openModal = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(function (modalKey) {
    let userProps = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
    if (!modalKey) {
      console.error('[useModal] openModal requires a modalKey string.');
      return;
    }
    console.log(`[useModal] Dispatching OPEN_MODAL for key: ${modalKey} with props:`, userProps);

    // Directly dispatch the action. ModalProvider will handle loading.
    // Pass the modalKey as modalType and userProps as modalProps.
    dispatch({
      type: 'OPEN_MODAL',
      payload: {
        modalType: modalKey,
        modalProps: userProps
      }
    });
  }, [dispatch]); // Dependency: dispatch function from context

  // Function to dispatch the CLOSE_MODAL action
  const closeModal = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    console.log('[useModal] Dispatching CLOSE_MODAL');
    dispatch({
      type: 'CLOSE_MODAL'
    });
  }, [dispatch]); // Dependency: dispatch function from context

  // Return the functions for components to use
  return {
    openModal,
    closeModal,
    // Expose modalState if components need to react to which modal is open
    isModalOpen: !!modalState.modalType,
    currentModalKey: modalState.modalType
    // modalState: modalState // Expose full state if needed
  };
};

// No default export needed if named export is used consistently
// export default useModal;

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

/***/ "./client/src/pages/0170-modal-management/0170-index.js":
/*!**************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/0170-index.js ***!
  \**************************************************************/
/***/ ((__webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_dom_client__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom/client */ "./client/node_modules/react-dom/client.js");
/* harmony import */ var _components_0170_ModalManagementPage_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/0170-ModalManagementPage.js */ "./client/src/pages/0170-modal-management/components/0170-ModalManagementPage.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_components_0170_ModalManagementPage_js__WEBPACK_IMPORTED_MODULE_2__]);
_components_0170_ModalManagementPage_js__WEBPACK_IMPORTED_MODULE_2__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__)[0];


// Import the default export which includes the provider

// import '../../common/css/0200-base.css'; // Assuming a base CSS file exists
// import './css/0170-modal-management.module.css'; // If page-specific CSS is needed

console.log('[0170 Modal Management] Initializing page...');
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = react_dom_client__WEBPACK_IMPORTED_MODULE_1__.createRoot(rootElement);
  root.render(/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.StrictMode, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)(_components_0170_ModalManagementPage_js__WEBPACK_IMPORTED_MODULE_2__["default"], {})
  }));
  console.log('[0170 Modal Management] React component rendered.');
} else {
  console.error('[0170 Modal Management] Root element not found. Page cannot be rendered.');
  // Optionally display an error message to the user
  const errorDiv = document.createElement('div');
  errorDiv.textContent = 'Error: Application failed to load. Root element missing.';
  errorDiv.style.color = 'red';
  errorDiv.style.padding = '20px';
  document.body.prepend(errorDiv);
}
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

/***/ }),

/***/ "./client/src/pages/0170-modal-management/components/0170-GenerateModalForm.js":
/*!*************************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-GenerateModalForm.js ***!
  \*************************************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GenerateModalForm: () => (/* binding */ GenerateModalForm),
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Form.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Row.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Col.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/FloatingLabel.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Button.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Alert.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");


// We might need the modal list from the parent to check for key uniqueness
// import PropTypes from 'prop-types';

// --- Template Content (Defined using array join) ---
// Note: This still assumes the template content is relatively simple.
// If the actual template is very complex, reading it dynamically might be better.

const riskAssessmentTemplateContent = ['// Basic structure based on RiskAssessmentModal', 'import React, { useState, useEffect } from "react";', 'import Modal from "@components/modal/components/0170-Modal"; // Assuming this is the base modal wrapper', 'import { useModal } from "@components/modal/hooks/0170-useModal";', '// Add other necessary imports', '', 'const {{NEW_MODAL_COMPONENT_NAME}} = ({ modalProps }) => {', '  const { closeModal } = useModal();', '  const config = modalProps?.config; // Access config passed from management page', '  const [formData, setFormData] = useState({}); // Example state', '', '  useEffect(() => {', '    // Fetch data or initialize based on config if needed', '    console.log("Modal {{NEW_MODAL_COMPONENT_NAME}} loaded with config:", config);', '  }, [config]);', '', '  const handleChange = (e) => {', '    setFormData({ ...formData, [e.target.name]: e.target.value });', '  };', '', '  const handleSubmit = (e) => {', '    e.preventDefault();', '    console.log("Submitting form data:", formData);', '    // Add submission logic here', '    // closeModal(); // Close after submission', '  };', '', '  return (', '    <Modal> {/* This might need adjustment based on how base Modal component works */}', '      <h2>{{NEW_MODAL_DISPLAY_NAME}}</h2>', '      <p>Target Page: {config?.target_page_prefix}, Target State: {config?.target_state}</p>', '      <form onSubmit={handleSubmit}>', '        {/* Add form fields based on modal requirements */}', '        <label>Example Field:</label>', '        <input type="text" name="exampleField" onChange={handleChange} />', '', '        <div style={{ marginTop: \'20px\', textAlign: \'right\' }}>', '          <button type="button" onClick={closeModal} style={{ marginRight: \'10px\' }}>Close</button>', '          <button type="submit">Submit</button>', '        </div>', '      </form>', '    </Modal>', '  );', '};', '', 'export default {{NEW_MODAL_COMPONENT_NAME}};'].join('\\n');
// --- End Template Content ---

// --- Helper Functions ---
const suggestNames = (pagePrefix, displayName) => {
  const prefix = pagePrefix || 'XXXX';
  const namePart = displayName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '');
  const componentName = `${prefix}${namePart}Modal`;
  // Use relative path for generation prompt, adjust import path later if needed
  const componentPath = `client/src/pages/${prefix}-${displayName.toLowerCase().replace(/\s+/g, '-')}/components/modals/${componentName}.js`;
  return {
    componentName,
    componentPath
  };
};
// --- End Helper Functions ---

// Receive existingModals as a prop to check for key uniqueness
const GenerateModalForm = _ref => {
  let {
    existingModals = []
  } = _ref;
  const [targetPagePrefix, setTargetPagePrefix] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [targetState, setTargetState] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [displayName, setDisplayName] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [modalKey, setModalKey] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [componentPath, setComponentPath] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [chatbotId, setChatbotId] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [generatedPrompt, setGeneratedPrompt] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const [status, setStatus] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
    message: '',
    type: ''
  });
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (displayName) {
      const {
        componentName,
        componentPath: suggestedPath
      } = suggestNames(targetPagePrefix, displayName);
      if (!componentPath || componentPath.includes('XXXX-') || componentPath.includes(displayName.toLowerCase().replace(/\s+/g, '-'))) {
        setComponentPath(suggestedPath);
      }
      if (!modalKey) {
        setModalKey(componentName);
      }
    }
  }, [displayName, targetPagePrefix]);
  const isModalKeyUnique = key => {
    if (!key) return true;
    return !existingModals.some(modal => modal.modal_key === key);
  };
  const handleGeneratePrompt = async () => {
    setStatus({
      message: '',
      type: ''
    });
    setGeneratedPrompt('');
    if (!targetPagePrefix || !displayName || !modalKey || !componentPath) {
      alert('Please fill in all required fields: Target Page Prefix, Display Name, Modal Key, and Component Path.');
      return;
    }
    if (!isModalKeyUnique(modalKey)) {
      alert(`Modal Key "${modalKey}" is already in use. Please choose a unique key.`);
      return;
    }
    const newModalConfig = {
      target_page_prefix: targetPagePrefix,
      target_state: targetState || null,
      display_name: displayName,
      modal_key: modalKey,
      component_path: componentPath,
      chatbot_id: chatbotId || null,
      is_legacy: false,
      configuration: {
        size: "lg",
        backdrop: "static",
        keyboard: true
      }
    };
    const {
      componentName
    } = suggestNames(targetPagePrefix, displayName);
    let componentContent = riskAssessmentTemplateContent;
    componentContent = componentContent.replace(/\{\{NEW_MODAL_COMPONENT_NAME\}\}/g, componentName);
    componentContent = componentContent.replace(/\{\{NEW_MODAL_DISPLAY_NAME\}\}/g, displayName);
    let promptLines = [];
    // ... (prompt generation logic remains the same as before) ...
    promptLines.push(`Generate a new modal component based on the Risk Assessment template and add its configuration:`);
    promptLines.push(``);
    promptLines.push(`**New Modal Details:**`);
    promptLines.push(`- Target Page Prefix: ${targetPagePrefix}`);
    promptLines.push(`- Target State: ${targetState || 'N/A'}`);
    promptLines.push(`- Display Name: ${displayName}`);
    promptLines.push(`- Modal Key: ${modalKey}`);
    promptLines.push(`- Component Path: ${componentPath}`);
    promptLines.push(`- Chatbot ID: ${chatbotId || 'N/A'}`);
    promptLines.push(``);
    promptLines.push(`**Please execute the following steps:**`);
    promptLines.push(``);
    promptLines.push(`1.  **Create New Modal Component File:**`);
    promptLines.push(`    - Create the file at the specified path: \`${componentPath}\``);
    promptLines.push(`    - Use the following content (based on the Risk Assessment template, replace placeholders):`);
    promptLines.push('      ```javascript');
    promptLines.push(componentContent.trim());
    promptLines.push('      ```');
    promptLines.push(``);
    promptLines.push(`2.  **Add Modal Configuration to Database:**`);
    promptLines.push(`    - Execute the necessary database command (e.g., using a Supabase client or provided script) to insert a new record into the \`modal_configurations\` table with the following data:`);
    promptLines.push('      ```json');
    promptLines.push(JSON.stringify(newModalConfig, null, 2));
    promptLines.push('      ```');
    promptLines.push(`    - Ensure \`is_legacy\` is set to \`false\`.`);
    promptLines.push(``);
    promptLines.push(`3.  **Update Modal Registry (If Applicable):**`);
    promptLines.push(`    - If the project still uses a manual registry file (e.g., \`client/src/generated/modalRegistry.js\`), update it to include an entry for the new modal:`);
    promptLines.push('      ```javascript');
    const importPath = componentPath.startsWith('client/src/') ? componentPath.replace('client/src/', '@') : componentPath;
    promptLines.push(`      import ${componentName} from '${importPath}';`);
    promptLines.push(`      // ... other imports`);
    promptLines.push(`      export const modalRegistry = {`);
    promptLines.push(`        // ... other modals`);
    promptLines.push(`        ${modalKey}: ${componentName},`);
    promptLines.push(`      };`);
    promptLines.push('      ```');
    promptLines.push(`    - **Note:** If registration is purely database-driven, this step might be unnecessary.`);
    promptLines.push(``);
    promptLines.push(`4.  **Verify:**`);
    promptLines.push(`    - Restart the development server if necessary (\`cd client && npm start\`).`);
    promptLines.push(`    - Check the Modal Management page to ensure the new modal configuration appears in the list.`);
    promptLines.push(`    - Test opening the new modal from its intended trigger point (this might require further code changes in the target page component).`);
    setGeneratedPrompt(promptLines.join('\\n'));
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)("div", {
    className: "generate-modal-section",
    style: {
      margin: '40px 0',
      padding: '20px',
      border: '1px solid #ccc',
      borderRadius: '8px',
      backgroundColor: '#f8f9fa'
    },
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("h2", {
      children: "Generate Modal from Template"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)("p", {
      children: "Create a new modal component file and configuration based on the Risk Assessment template."
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"], {
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
          md: 6,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
            controlId: "genTargetPagePrefix",
            label: "Target Page Prefix (e.g., 2400)",
            className: "mb-3",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
              type: "text",
              placeholder: "Target Page Prefix",
              value: targetPagePrefix,
              onChange: e => setTargetPagePrefix(e.target.value.replace(/[^0-9]/g, '')),
              maxLength: "4",
              required: true
            })
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
          md: 6,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
            controlId: "genTargetState",
            label: "Target State (Optional)",
            className: "mb-3",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
              type: "text",
              placeholder: "Target State (e.g., details)",
              value: targetState,
              onChange: e => setTargetState(e.target.value)
            })
          })
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_3__["default"], {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
          md: 6,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
            controlId: "genDisplayName",
            label: "Display Name",
            className: "mb-3",
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
              type: "text",
              placeholder: "Display Name (e.g., Safety Check)",
              value: displayName,
              onChange: e => setDisplayName(e.target.value),
              required: true
            })
          })
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_4__["default"], {
          md: 6,
          children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
            controlId: "genModalKey",
            label: "Modal Key (Unique Identifier)",
            className: "mb-3",
            children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
              type: "text",
              placeholder: "Modal Key (e.g., SafetyCheckModal)",
              value: modalKey,
              onChange: e => setModalKey(e.target.value.replace(/[^a-zA-Z0-9_]/g, '')),
              required: true,
              isInvalid: modalKey && !isModalKeyUnique(modalKey)
            }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control.Feedback, {
              type: "invalid",
              children: "Modal Key must be unique."
            })]
          })
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
        controlId: "genComponentPath",
        label: "Component Path",
        className: "mb-3",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
          type: "text",
          placeholder: "Component Path (e.g., client/src/pages/.../XxxxModal.js)",
          value: componentPath,
          onChange: e => setComponentPath(e.target.value),
          required: true
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_5__["default"], {
        controlId: "genChatbotId",
        label: "Associated Chatbot ID (Optional)",
        className: "mb-3",
        children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
          type: "text",
          placeholder: "Chatbot ID (if applicable)",
          value: chatbotId,
          onChange: e => setChatbotId(e.target.value)
        })
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Group, {
        className: "mb-3",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Label, {
          children: "Template"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
          type: "text",
          value: "Risk Assessment Modal (2400)",
          disabled: true,
          readOnly: true
        })]
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
        variant: "info",
        className: "mb-3",
        onClick: handleGeneratePrompt,
        children: "Generate Creation Prompt"
      }), status.message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_7__["default"], {
        variant: status.type === 'error' ? 'danger' : status.type,
        children: status.message
      }), generatedPrompt && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsxs)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Group, {
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Label, {
          children: "Generated Prompt (Copy and paste this to Cline):"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_2__["default"].Control, {
          as: "textarea",
          rows: 15,
          readOnly: true,
          value: generatedPrompt,
          style: {
            fontFamily: 'monospace',
            fontSize: '0.8rem'
          }
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_1__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_6__["default"], {
          variant: "secondary",
          size: "sm",
          className: "mt-2",
          onClick: () => navigator.clipboard.writeText(generatedPrompt),
          children: "Copy Prompt"
        })]
      })]
    })]
  });
};

// Define prop types if using PropTypes
// GenerateModalForm.propTypes = {
//   existingModals: PropTypes.array,
// };

/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (GenerateModalForm); // Export as default or named

/***/ }),

/***/ "./client/src/pages/0170-modal-management/components/0170-ModalManagementPage.js":
/*!***************************************************************************************!*\
  !*** ./client/src/pages/0170-modal-management/components/0170-ModalManagementPage.js ***!
  \***************************************************************************************/
/***/ ((__webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.a(__webpack_module__, async (__webpack_handle_async_dependencies__, __webpack_async_result__) => { try {
__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _modules_accordion_0200_accordion_component_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @modules/accordion/0200-accordion-component.js */ "./client/src/modules/accordion/0200-accordion-component.js");
/* harmony import */ var _modules_accordion_context_0200_accordion_context_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @modules/accordion/context/0200-accordion-context.js */ "./client/src/modules/accordion/context/0200-accordion-context.js");
/* harmony import */ var _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @common/js/ui/0200-ui-display-settings.js */ "./client/src/common/js/ui/0200-ui-display-settings.js");
/* harmony import */ var _components_modal_context_0170_ModalProvider_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @components/modal/context/0170-ModalProvider.js */ "./client/src/components/modal/context/0170-ModalProvider.js");
/* harmony import */ var _components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @components/modal/hooks/0170-useModal.js */ "./client/src/components/modal/hooks/0170-useModal.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Button.js");
/* harmony import */ var react_bootstrap__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! react-bootstrap */ "./client/node_modules/react-bootstrap/esm/Alert.js");
/* harmony import */ var _services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../../services/modalConfigService.js */ "./client/src/services/modalConfigService.js");
/* harmony import */ var _css_0170_modal_management_css__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ../css/0170-modal-management.css */ "./client/src/pages/0170-modal-management/css/0170-modal-management.css");
/* harmony import */ var _0170_GenerateModalForm_js__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./0170-GenerateModalForm.js */ "./client/src/pages/0170-modal-management/components/0170-GenerateModalForm.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
var __webpack_async_dependencies__ = __webpack_handle_async_dependencies__([_components_modal_context_0170_ModalProvider_js__WEBPACK_IMPORTED_MODULE_4__]);
_components_modal_context_0170_ModalProvider_js__WEBPACK_IMPORTED_MODULE_4__ = (__webpack_async_dependencies__.then ? (await __webpack_async_dependencies__)() : __webpack_async_dependencies__)[0];






// Import Button for table actions



// Import the new form component


// Lazy load modal components (for popups)

const AddNewModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | AddNewModal */ "AddNewModal").then(__webpack_require__.bind(__webpack_require__, /*! ./0170-AddNewModal.js */ "./client/src/pages/0170-modal-management/components/0170-AddNewModal.js")));
const EditModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | EditModal */ "EditModal").then(__webpack_require__.bind(__webpack_require__, /*! ./0170-EditModal.js */ "./client/src/pages/0170-modal-management/components/0170-EditModal.js")));
const DuplicateModal = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => __webpack_require__.e(/*! import() | DuplicateModal */ "DuplicateModal").then(__webpack_require__.bind(__webpack_require__, /*! ./0170-DuplicateModal.js */ "./client/src/pages/0170-modal-management/components/0170-DuplicateModal.js")));
const ViewModalDetails = /*#__PURE__*/(0,react__WEBPACK_IMPORTED_MODULE_0__.lazy)(() => Promise.all(/*! import() | ViewModalDetails */[__webpack_require__.e("vendors"), __webpack_require__.e("ViewModalDetails")]).then(__webpack_require__.bind(__webpack_require__, /*! ./0170-ViewModalDetails.js */ "./client/src/pages/0170-modal-management/components/0170-ViewModalDetails.js")));

// --- Page Prefix to Name Mapping ---
const pageNameMapping = {
  '0100': 'Home/Login',
  '0102': 'Administration',
  '0150': 'User Signup',
  '0155': 'User Management',
  '0165': 'Settings/Debug',
  '0170': 'Modal Management',
  '0175': 'Auth',
  '0200': 'Commercial',
  '0300': 'Construction',
  '0425': 'Contracts Pre-Award',
  '0435': 'Contracts Post-Award',
  '0825': 'Architectural',
  '0835': 'Chemical Engineering',
  '0850': 'Civil Engineering',
  '0860': 'Electrical Engineering',
  '0870': 'Mechanical Engineering',
  '0872': 'Developer',
  '0875': 'Sales',
  '0877': 'Sundry',
  '0880': 'Board of Directors',
  '0882': 'Director Construction',
  '0883': 'Director Contracts',
  '0884': 'Director Engineering',
  '0885': 'Director HSE',
  '0886': 'Director Logistics',
  '0888': 'Director Procurement',
  '0890': 'Director Projects',
  '0900': 'Document Control',
  '1000': 'Environmental',
  '1100': 'Ethics',
  '1200': 'Finance',
  '1300': 'Governance',
  '1400': 'Health',
  '1500': 'Human Resources',
  '1600': 'Local Content',
  '1700': 'Logistics',
  '1800': 'Operations',
  '1850': 'Other Parties',
  '1900': 'Procurement',
  '2025': 'Quantity Surveying',
  '2035': 'Scheduling',
  '2050': 'Information Technology',
  '2075': 'Inspection',
  '2100': 'Public Relations',
  '2200': 'Quality Assurance',
  '2250': 'Quality Control',
  '2400': 'Safety',
  '2500': 'Security',
  '3000': 'Landscaping'
};
const getPageName = prefix => pageNameMapping[prefix] || prefix || 'N/A';
// --- End Mapping ---

const ModalManagementPage = () => {
  const [modals, setModals] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)([]);
  const [isLoading, setIsLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(true);
  const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);
  const [isSettingsInitialized, setIsSettingsInitialized] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [statusMessage, setStatusMessage] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
    message: "",
    type: "info"
  });
  const {
    openModal
  } = (0,_components_modal_hooks_0170_useModal_js__WEBPACK_IMPORTED_MODULE_5__.useModal)();

  // Callback to refresh modal list
  const refreshModals = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async () => {
    console.log("[ModalManagementPage] Refreshing modal data...");
    setIsLoading(true);
    setError(null);
    setStatusMessage({
      message: "",
      type: "info"
    });
    try {
      // Auth check logging removed for brevity, assume service handles it
      const fetchedModals = await (0,_services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_6__.fetchModalConfigurations)();
      setModals(fetchedModals);
      console.log("[ModalManagementPage] Modals refreshed:", fetchedModals);
    } catch (err) {
      console.error("[ModalManagementPage] Error fetching modals:", err);
      setError(new Error("Failed to load modal data."));
      setModals([]);
      setStatusMessage({
        message: `Error loading modals: ${err.message}`,
        type: "error"
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize settings manager
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    const initSettings = async () => {
      try {
        await _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_3__["default"].initialize();
        await _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_3__["default"].applySettings();
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[ModalManagementPage] Error initializing settings:", err);
        setError(new Error("Failed to initialize UI settings."));
      }
    };
    initSettings();
  }, []);

  // Fetch initial modal data
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    if (isSettingsInitialized) {
      refreshModals();
    }
  }, [isSettingsInitialized, refreshModals]);

  // Handlers for existing modals
  const handleAddNewModalClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(() => {
    openModal("AddNewModal", {
      onSuccess: refreshModals
    });
  }, [openModal, refreshModals]);
  const handleDuplicateClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(modalConfig => {
    if (modalConfig.is_legacy) {
      alert("Duplicating is only supported for non-legacy (React) modals.");
      return;
    }
    openModal("DuplicateModal", {
      initialData: modalConfig,
      existingModals: modals,
      onSuccess: refreshModals
    });
  }, [openModal, refreshModals, modals]);
  const handleEditClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(modalConfig => {
    if (modalConfig.is_legacy) {
      alert("Editing is only supported for non-legacy (React) modals.");
      return;
    }
    openModal("EditModal", {
      initialData: modalConfig,
      onSuccess: refreshModals
    });
  }, [openModal, refreshModals]);
  const handleRemoveClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async (modalKey, displayName) => {
    if (!window.confirm(`Are you sure you want to remove the configuration for modal "${displayName}" (${modalKey})?`)) return;
    setStatusMessage({
      message: `Removing modal ${modalKey}...`,
      type: "info"
    });
    try {
      await (0,_services_modalConfigService_js__WEBPACK_IMPORTED_MODULE_6__.deleteModalConfiguration)(modalKey);
      setStatusMessage({
        message: `Successfully removed modal configuration for ${modalKey}.`,
        type: "success"
      });
      refreshModals();
    } catch (err) {
      console.error(`[ModalManagementPage] Error removing modal ${modalKey}:`, err);
      setStatusMessage({
        message: `Error removing modal ${modalKey}: ${err.message}`,
        type: "error"
      });
    }
  }, [refreshModals]);
  const handleViewClick = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(modalConfig => {
    openModal("ViewModalDetails", {
      modalData: modalConfig
    });
  }, [openModal]);
  if (!isSettingsInitialized || isLoading) return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
    children: "Loading Modal Management..."
  });
  if (error) return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
    children: ["Error: ", error.message]
  });
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
    className: "modal-management-page",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
      className: "content-wrapper",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
        className: "main-content",
        children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("h1", {
          children: "Modal Management"
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          children: "Manage application modals (Add, Remove, Duplicate, Import/Export)."
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("div", {
          className: "action-buttons",
          style: {
            marginBottom: "20px"
          },
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
            onClick: handleAddNewModalClick,
            children: "New Modal"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
            disabled: true,
            children: "Import Modals"
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
            disabled: true,
            children: "Export Modals"
          })]
        }), statusMessage.message && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_11__["default"], {
          variant: statusMessage.type === 'error' ? 'danger' : statusMessage.type,
          children: statusMessage.message
        }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("h2", {
          children: ["Modal Configurations (", modals.length, ")"]
        }), modals.length === 0 && !isLoading && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("p", {
          children: "No modal configurations found."
        }), modals.length > 0 && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("table", {
          className: "modalTable",
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("thead", {
            children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("tr", {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Page Prefix"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Page Name"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Target State"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Display Name"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Modal Key"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Component Path"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Chatbot ID"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Type"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("th", {
                children: "Actions"
              })]
            })
          }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("tbody", {
            children: [...modals].sort((a, b) => (a.target_page_prefix || '').localeCompare(b.target_page_prefix || '')).map(modal => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("tr", {
              children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.target_page_prefix || "N/A"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: getPageName(modal.target_page_prefix)
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.target_state || "N/A"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.display_name
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.modal_key
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.component_path
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.chatbot_id || "N/A"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("td", {
                children: modal.is_legacy ? "Legacy" : "React"
              }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsxs)("td", {
                children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
                  size: "sm",
                  variant: "secondary",
                  onClick: () => handleViewClick(modal),
                  className: "me-1",
                  children: "View"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
                  size: "sm",
                  variant: "primary",
                  disabled: modal.is_legacy,
                  onClick: () => handleEditClick(modal),
                  className: "me-1",
                  children: "Edit"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
                  size: "sm",
                  variant: "warning",
                  disabled: modal.is_legacy,
                  onClick: () => handleDuplicateClick(modal),
                  className: "me-1",
                  children: "Duplicate/Move"
                }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react_bootstrap__WEBPACK_IMPORTED_MODULE_10__["default"], {
                  size: "sm",
                  variant: "danger",
                  disabled: modal.is_legacy,
                  onClick: () => handleRemoveClick(modal.modal_key, modal.display_name),
                  children: "Remove"
                })]
              })]
            }, modal.id))
          })]
        })]
      })
    }), isSettingsInitialized && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_modules_accordion_context_0200_accordion_context_js__WEBPACK_IMPORTED_MODULE_2__.AccordionProvider, {
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_modules_accordion_0200_accordion_component_js__WEBPACK_IMPORTED_MODULE_1__.AccordionComponent, {
        settingsManager: _common_js_ui_0200_ui_display_settings_js__WEBPACK_IMPORTED_MODULE_3__["default"]
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_0170_GenerateModalForm_js__WEBPACK_IMPORTED_MODULE_8__["default"], {
      existingModals: modals
    })]
  });
};

// Wrap the main component in the provider and suspense for lazy loading modals
const ModalManagementPageWithProvider = () => /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(_components_modal_context_0170_ModalProvider_js__WEBPACK_IMPORTED_MODULE_4__.ModalProvider, {
  children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.Suspense, {
    fallback: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)("div", {
      children: "Loading Modal Component..."
    }),
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_9__.jsx)(ModalManagementPage, {})
  })
});
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (ModalManagementPageWithProvider);
__webpack_async_result__();
} catch(e) { __webpack_async_result__(e); } });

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


/***/ }),

/***/ "./client/src/services/modalConfigService.js":
/*!***************************************************!*\
  !*** ./client/src/services/modalConfigService.js ***!
  \***************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   addModalConfiguration: () => (/* binding */ addModalConfiguration),
/* harmony export */   deleteModalConfiguration: () => (/* binding */ deleteModalConfiguration),
/* harmony export */   fetchModalConfiguration: () => (/* binding */ fetchModalConfiguration),
/* harmony export */   fetchModalConfigurations: () => (/* binding */ fetchModalConfigurations),
/* harmony export */   updateModalConfiguration: () => (/* binding */ updateModalConfiguration)
/* harmony export */ });
/* harmony import */ var _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @common/js/auth/0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
 // Import the function to get the client

const TABLE_NAME = 'modal_configurations';

/**
 * Fetches all modal configurations from the database.
 * @returns {Promise<Array>} A promise that resolves to an array of modal configuration objects.
 * @throws {Error} Throws an error if the fetch fails.
 */
const fetchModalConfigurations = async () => {
  console.log(`[modalConfigService] Fetching all modal configurations...`);
  const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");
  const {
    data,
    error
  } = await supabase.from(TABLE_NAME).select('*').order('display_name', {
    ascending: true
  }); // Optional: order by name

  if (error) {
    console.error('[modalConfigService] Error fetching modal configurations:', error);
    throw new Error(`Failed to fetch modal configurations: ${error.message}`);
  }

  // --- Detailed Debug Logging ---
  console.log(`[modalConfigService] Raw fetch result:`, {
    data,
    error
  });
  if (data) {
    console.log(`[modalConfigService] Number of rows fetched: ${data.length}`);
    if (data.length > 0) {
      console.log(`[modalConfigService] First fetched row sample:`, data[0]);
    }
  } else {
    console.log(`[modalConfigService] Data object is null or undefined.`);
  }
  // --- End Debug Logging ---

  console.log(`[modalConfigService] Returning ${data?.length || 0} configurations.`);
  return data || [];
};

/**
 * Fetches a single modal configuration by its unique key.
 * @param {string} modalKey - The unique key of the modal (e.g., "RiskAssessmentModal").
 * @returns {Promise<Object|null>} A promise that resolves to the modal configuration object or null if not found.
 * @throws {Error} Throws an error if the fetch fails.
 */
const fetchModalConfiguration = async modalKey => {
  console.log(`[modalConfigService] Fetching modal configuration for key: ${modalKey}`);
  if (!modalKey) {
    console.error('[modalConfigService] fetchModalConfiguration requires a modalKey.');
    throw new Error('modalKey is required to fetch a configuration.');
  }
  const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");
  const {
    data,
    error
  } = await supabase.from(TABLE_NAME).select('*').eq('modal_key', modalKey).maybeSingle(); // Returns single object or null

  if (error) {
    console.error(`[modalConfigService] Error fetching modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to fetch modal configuration ${modalKey}: ${error.message}`);
  }
  console.log(`[modalConfigService] Fetched configuration for ${modalKey}:`, data);
  return data;
};

/**
 * Adds a new modal configuration to the database.
 * @param {Object} configData - The modal configuration data to insert. Must include required fields like modal_key, display_name, component_path.
 * @returns {Promise<Object>} A promise that resolves to the newly created modal configuration object.
 * @throws {Error} Throws an error if the insert fails.
 */
const addModalConfiguration = async configData => {
  console.log('[modalConfigService] Adding new modal configuration:', configData);
  if (!configData || !configData.modal_key || !configData.display_name || !configData.component_path) {
    console.error('[modalConfigService] Missing required fields for adding modal configuration:', configData);
    throw new Error('Missing required fields (modal_key, display_name, component_path) to add configuration.');
  }
  const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Ensure updated_at is set (Supabase might handle created_at automatically)
  const dataToInsert = {
    ...configData,
    updated_at: new Date().toISOString()
  };
  const {
    data,
    error
  } = await supabase.from(TABLE_NAME).insert([dataToInsert]).select().single(); // Return the newly inserted row

  if (error) {
    console.error('[modalConfigService] Error adding modal configuration:', error);
    throw new Error(`Failed to add modal configuration: ${error.message}`);
  }
  console.log('[modalConfigService] Successfully added modal configuration:', data);
  return data;
};

/**
 * Updates an existing modal configuration in the database.
 * @param {string} modalKey - The unique key of the modal to update.
 * @param {Object} updateData - An object containing the fields to update.
 * @returns {Promise<Object>} A promise that resolves to the updated modal configuration object.
 * @throws {Error} Throws an error if the update fails or the modal is not found.
 */
const updateModalConfiguration = async (modalKey, updateData) => {
  console.log(`[modalConfigService] Updating modal configuration for key ${modalKey}:`, updateData);
  if (!modalKey || !updateData || Object.keys(updateData).length === 0) {
    console.error('[modalConfigService] Missing modalKey or updateData for updating configuration.');
    throw new Error('modalKey and updateData are required to update configuration.');
  }
  const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Ensure updated_at is set
  const dataToUpdate = {
    ...updateData,
    updated_at: new Date().toISOString()
  };
  const {
    data,
    error
  } = await supabase.from(TABLE_NAME).update(dataToUpdate).eq('modal_key', modalKey).select().single(); // Return the updated row

  if (error) {
    console.error(`[modalConfigService] Error updating modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to update modal configuration ${modalKey}: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Modal configuration with key ${modalKey} not found for update.`);
  }
  console.log(`[modalConfigService] Successfully updated modal configuration ${modalKey}:`, data);
  return data;
};

/**
 * Deletes a modal configuration from the database.
 * @param {string} modalKey - The unique key of the modal to delete.
 * @returns {Promise<Object>} A promise that resolves to the deleted modal configuration object (or potentially just confirms deletion).
 * @throws {Error} Throws an error if the delete fails.
 */
const deleteModalConfiguration = async modalKey => {
  console.log(`[modalConfigService] Deleting modal configuration for key: ${modalKey}`);
  if (!modalKey) {
    console.error('[modalConfigService] deleteModalConfiguration requires a modalKey.');
    throw new Error('modalKey is required to delete a configuration.');
  }
  const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Get client instance
  if (!supabase) throw new Error("Supabase client not available.");

  // Supabase delete doesn't typically return the deleted row by default in V2
  // We might select it first if needed, or just perform the delete.
  const {
    error,
    count
  } = await supabase.from(TABLE_NAME).delete().eq('modal_key', modalKey);
  if (error) {
    console.error(`[modalConfigService] Error deleting modal configuration ${modalKey}:`, error);
    throw new Error(`Failed to delete modal configuration ${modalKey}: ${error.message}`);
  }
  if (count === 0) {
    console.warn(`[modalConfigService] No modal configuration found with key ${modalKey} to delete.`);
    // Depending on requirements, you might throw an error here or just return null/undefined
  }
  console.log(`[modalConfigService] Successfully deleted modal configuration (or no match found) for key: ${modalKey}`);
  // Return confirmation or potentially the count
  return {
    success: true,
    deletedCount: count
  };
};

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
/******/ 	/* webpack/runtime/async module */
/******/ 	(() => {
/******/ 		var webpackQueues = typeof Symbol === "function" ? Symbol("webpack queues") : "__webpack_queues__";
/******/ 		var webpackExports = typeof Symbol === "function" ? Symbol("webpack exports") : "__webpack_exports__";
/******/ 		var webpackError = typeof Symbol === "function" ? Symbol("webpack error") : "__webpack_error__";
/******/ 		var resolveQueue = (queue) => {
/******/ 			if(queue && queue.d < 1) {
/******/ 				queue.d = 1;
/******/ 				queue.forEach((fn) => (fn.r--));
/******/ 				queue.forEach((fn) => (fn.r-- ? fn.r++ : fn()));
/******/ 			}
/******/ 		}
/******/ 		var wrapDeps = (deps) => (deps.map((dep) => {
/******/ 			if(dep !== null && typeof dep === "object") {
/******/ 				if(dep[webpackQueues]) return dep;
/******/ 				if(dep.then) {
/******/ 					var queue = [];
/******/ 					queue.d = 0;
/******/ 					dep.then((r) => {
/******/ 						obj[webpackExports] = r;
/******/ 						resolveQueue(queue);
/******/ 					}, (e) => {
/******/ 						obj[webpackError] = e;
/******/ 						resolveQueue(queue);
/******/ 					});
/******/ 					var obj = {};
/******/ 					obj[webpackQueues] = (fn) => (fn(queue));
/******/ 					return obj;
/******/ 				}
/******/ 			}
/******/ 			var ret = {};
/******/ 			ret[webpackQueues] = x => {};
/******/ 			ret[webpackExports] = dep;
/******/ 			return ret;
/******/ 		}));
/******/ 		__webpack_require__.a = (module, body, hasAwait) => {
/******/ 			var queue;
/******/ 			hasAwait && ((queue = []).d = -1);
/******/ 			var depQueues = new Set();
/******/ 			var exports = module.exports;
/******/ 			var currentDeps;
/******/ 			var outerResolve;
/******/ 			var reject;
/******/ 			var promise = new Promise((resolve, rej) => {
/******/ 				reject = rej;
/******/ 				outerResolve = resolve;
/******/ 			});
/******/ 			promise[webpackExports] = exports;
/******/ 			promise[webpackQueues] = (fn) => (queue && fn(queue), depQueues.forEach(fn), promise["catch"](x => {}));
/******/ 			module.exports = promise;
/******/ 			body((deps) => {
/******/ 				currentDeps = wrapDeps(deps);
/******/ 				var fn;
/******/ 				var getResult = () => (currentDeps.map((d) => {
/******/ 					if(d[webpackError]) throw d[webpackError];
/******/ 					return d[webpackExports];
/******/ 				}))
/******/ 				var promise = new Promise((resolve) => {
/******/ 					fn = () => (resolve(getResult));
/******/ 					fn.r = 0;
/******/ 					var fnQueue = (q) => (q !== queue && !depQueues.has(q) && (depQueues.add(q), q && !q.d && (fn.r++, q.push(fn))));
/******/ 					currentDeps.map((dep) => (dep[webpackQueues](fnQueue)));
/******/ 				});
/******/ 				return fn.r ? promise : getResult();
/******/ 			}, (err) => ((err ? reject(promise[webpackError] = err) : outerResolve(exports)), resolveQueue(queue)));
/******/ 			queue && queue.d < 0 && (queue.d = 0);
/******/ 		};
/******/ 	})();
/******/ 	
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
/******/ 		__webpack_require__.f = {};
/******/ 		// This file contains only the entry chunk.
/******/ 		// The chunk loading function for additional chunks
/******/ 		__webpack_require__.e = (chunkId) => {
/******/ 			return Promise.all(Object.keys(__webpack_require__.f).reduce((promises, key) => {
/******/ 				__webpack_require__.f[key](chunkId, promises);
/******/ 				return promises;
/******/ 			}, []));
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/get javascript chunk filename */
/******/ 	(() => {
/******/ 		// This function allow to reference async chunks
/******/ 		__webpack_require__.u = (chunkId) => {
/******/ 			// return url for filenames based on template
/******/ 			return "" + chunkId + "." + chunkId + "." + {"AddNewModal":"91444f622fa2adf7be90","EditModal":"7efef1c3f7b4803453b6","DuplicateModal":"6ac237c1a8e12731df21","ViewModalDetails":"1cf2f4920349644ec0c2","client_src_generated_modalRegistry_js":"799d48d95dd07b66b59f","CorrespondenceReplyModal":"96ae40ae89bb87f93d14","MinutesCompileModal":"04e2fd123e5e85c45d3b","UpsertDocxModal":"8ca5652a84a35ba96901","UpsertPdfImageModal":"1b44a5664141ae6dc643","UpsertPdfModal":"e55db47095d27b11c0f1","UpsertTextModal":"9e013a8fad591ccac97d","WorkingContractorDetailsModal":"527690262183bc34ea0d","RiskAssessmentModal":"30fdb28d4aa005b24c38","SafetyMinutesCompileModal":"9539611d2fd5e0f9f5c6","SafetyRiskAssessmentModal":"9ba5b6049ad7dc252514","SafetyUpsertPdfModal":"76d91584b492cf16ba0e","SafetyUpsertUrlModal":"0510d25cde608d2a6374","ConstructionRiskAssessmentModal":"f621e6e91f32718af4d8","ContractSetupModal":"6ecae433cec425b03718"}[chunkId] + ".chunk.js";
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/get mini-css chunk filename */
/******/ 	(() => {
/******/ 		// This function allow to reference async chunks
/******/ 		__webpack_require__.miniCssF = (chunkId) => {
/******/ 			// return url for filenames based on template
/******/ 			return undefined;
/******/ 		};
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
/******/ 	/* webpack/runtime/load script */
/******/ 	(() => {
/******/ 		var inProgress = {};
/******/ 		var dataWebpackPrefix = "simandou-ai-auth-tests:";
/******/ 		// loadScript function to load a script via script tag
/******/ 		__webpack_require__.l = (url, done, key, chunkId) => {
/******/ 			if(inProgress[url]) { inProgress[url].push(done); return; }
/******/ 			var script, needAttach;
/******/ 			if(key !== undefined) {
/******/ 				var scripts = document.getElementsByTagName("script");
/******/ 				for(var i = 0; i < scripts.length; i++) {
/******/ 					var s = scripts[i];
/******/ 					if(s.getAttribute("src") == url || s.getAttribute("data-webpack") == dataWebpackPrefix + key) { script = s; break; }
/******/ 				}
/******/ 			}
/******/ 			if(!script) {
/******/ 				needAttach = true;
/******/ 				script = document.createElement('script');
/******/ 		
/******/ 				script.charset = 'utf-8';
/******/ 				script.timeout = 120;
/******/ 				if (__webpack_require__.nc) {
/******/ 					script.setAttribute("nonce", __webpack_require__.nc);
/******/ 				}
/******/ 				script.setAttribute("data-webpack", dataWebpackPrefix + key);
/******/ 		
/******/ 				script.src = url;
/******/ 			}
/******/ 			inProgress[url] = [done];
/******/ 			var onScriptComplete = (prev, event) => {
/******/ 				// avoid mem leaks in IE.
/******/ 				script.onerror = script.onload = null;
/******/ 				clearTimeout(timeout);
/******/ 				var doneFns = inProgress[url];
/******/ 				delete inProgress[url];
/******/ 				script.parentNode && script.parentNode.removeChild(script);
/******/ 				doneFns && doneFns.forEach((fn) => (fn(event)));
/******/ 				if(prev) return prev(event);
/******/ 			}
/******/ 			var timeout = setTimeout(onScriptComplete.bind(null, undefined, { type: 'timeout', target: script }), 120000);
/******/ 			script.onerror = onScriptComplete.bind(null, script.onerror);
/******/ 			script.onload = onScriptComplete.bind(null, script.onload);
/******/ 			needAttach && document.head.appendChild(script);
/******/ 		};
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
/******/ 	/* webpack/runtime/publicPath */
/******/ 	(() => {
/******/ 		__webpack_require__.p = "/";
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
/******/ 			"0170-modal-management": 0
/******/ 		};
/******/ 		
/******/ 		__webpack_require__.f.j = (chunkId, promises) => {
/******/ 				// JSONP chunk loading for javascript
/******/ 				var installedChunkData = __webpack_require__.o(installedChunks, chunkId) ? installedChunks[chunkId] : undefined;
/******/ 				if(installedChunkData !== 0) { // 0 means "already installed".
/******/ 		
/******/ 					// a Promise means "currently loading".
/******/ 					if(installedChunkData) {
/******/ 						promises.push(installedChunkData[2]);
/******/ 					} else {
/******/ 						if(true) { // all chunks have JS
/******/ 							// setup Promise in chunk cache
/******/ 							var promise = new Promise((resolve, reject) => (installedChunkData = installedChunks[chunkId] = [resolve, reject]));
/******/ 							promises.push(installedChunkData[2] = promise);
/******/ 		
/******/ 							// start chunk loading
/******/ 							var url = __webpack_require__.p + __webpack_require__.u(chunkId);
/******/ 							// create error before stack unwound to get useful stacktrace later
/******/ 							var error = new Error();
/******/ 							var loadingEnded = (event) => {
/******/ 								if(__webpack_require__.o(installedChunks, chunkId)) {
/******/ 									installedChunkData = installedChunks[chunkId];
/******/ 									if(installedChunkData !== 0) installedChunks[chunkId] = undefined;
/******/ 									if(installedChunkData) {
/******/ 										var errorType = event && (event.type === 'load' ? 'missing' : event.type);
/******/ 										var realSrc = event && event.target && event.target.src;
/******/ 										error.message = 'Loading chunk ' + chunkId + ' failed.\n(' + errorType + ': ' + realSrc + ')';
/******/ 										error.name = 'ChunkLoadError';
/******/ 										error.type = errorType;
/******/ 										error.request = realSrc;
/******/ 										installedChunkData[1](error);
/******/ 									}
/******/ 								}
/******/ 							};
/******/ 							__webpack_require__.l(url, loadingEnded, "chunk-" + chunkId, chunkId);
/******/ 						}
/******/ 					}
/******/ 				}
/******/ 		};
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
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["vendors"], () => (__webpack_require__("./client/src/pages/0170-modal-management/0170-index.js")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
//# sourceMappingURL=0170-modal-management.0ae1c687e6d604b60375.bundle.js.map