/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0100-user-login/0100-user-login.css":
/*!***********************************************************************************************************!*\
  !*** ./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0100-user-login/0100-user-login.css ***!
  \***********************************************************************************************************/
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
___CSS_LOADER_EXPORT___.push([module.id, `/* Reset and Base Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
    Arial, sans-serif;
  line-height: 1.6;
  color: #333;
  background: transparent;
}

#root {
  min-height: 100vh;
  background: transparent;
}

/* Background Container */
.A-0100-bg-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: #f5f5f5;
  z-index: -1;
  overflow: hidden;
}

/* Login Container */
.A-0100-login-container {
  position: relative;
  z-index: 1; /* Main content layer */
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.85);
}

/* Login Form Styles */
.login-form {
  max-width: 400px;
  margin: 2rem auto;
  padding: 2rem;
  background: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.login-header {
  text-align: center;
  margin-bottom: 2rem;
}

.login-header h1 {
  margin: 0;
  color: #333;
  font-size: 2rem;
}

.login-header p {
  margin: 0.5rem 0 0;
  color: #666;
}

/* Error Message */
.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 1rem;
  border-radius: 4px;
  margin: 1rem 0;
  border: 1px solid #ffcdd2;
  display: flex;
  align-items: center;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.error-message.fade {
  opacity: 0;
}

.error-icon {
  margin-right: 0.5rem;
}

.error-text {
  flex: 1;
}

/* Form Controls */
.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #333;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-group input:focus {
  border-color: #2196f3;
  outline: none;
  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);
}

/* Buttons */
.login-button,
.A-0100-google-login-button {
  width: 100%;
  padding: 0.75rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.login-button {
  background: #2196f3;
  color: white;
  margin-top: 1rem;
}

.login-button:hover:not(:disabled) {
  background: #1976d2;
}

.A-0100-google-login-button {
  background: white;
  color: #333;
  border: 1px solid #ddd;
  margin-bottom: 1rem;
}

.A-0100-google-login-button:hover:not(:disabled) {
  background: #f5f5f5;
}

.A-0100-google-login-button img {
  width: 18px;
  height: 18px;
}

/* Loading States */
.loading-spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
  margin-right: 0.5rem;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.login-button.loading,
.A-0100-google-login-button.loading {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Divider */
.divider {
  text-align: center;
  margin: 1.5rem 0;
  position: relative;
}

.divider::before,
.divider::after {
  content: "";
  position: absolute;
  top: 50%;
  width: calc(50% - 1rem);
  height: 1px;
  background: #ddd;
}

.divider::before {
  left: 0;
}

.divider::after {
  right: 0;
}

.divider span {
  background: white;
  padding: 0 0.5rem;
  color: #666;
  font-size: 0.875rem;
}

/* Footer Links */
.form-footer {
  margin-top: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
}

.form-footer a {
  color: #2196f3;
  text-decoration: none;
  transition: color 0.3s ease;
}

.form-footer a:hover {
  color: #1976d2;
}

.forgot-password {
  display: block;
  margin-bottom: 0.5rem;
}

/* Responsive Adjustments */
@media (max-width: 480px) {
  .login-form {
    margin: 1rem;
    padding: 1.5rem;
  }
}
`, "",{"version":3,"sources":["webpack://./client/src/pages/0100-user-login/0100-user-login.css"],"names":[],"mappings":"AAAA,0BAA0B;AAC1B;EACE,SAAS;EACT,UAAU;EACV,sBAAsB;AACxB;;AAEA;EACE;qBACmB;EACnB,gBAAgB;EAChB,WAAW;EACX,uBAAuB;AACzB;;AAEA;EACE,iBAAiB;EACjB,uBAAuB;AACzB;;AAEA,yBAAyB;AACzB;EACE,eAAe;EACf,MAAM;EACN,OAAO;EACP,YAAY;EACZ,aAAa;EACb,mBAAmB;EACnB,WAAW;EACX,gBAAgB;AAClB;;AAEA,oBAAoB;AACpB;EACE,kBAAkB;EAClB,UAAU,EAAE,uBAAuB;EACnC,iBAAiB;EACjB,aAAa;EACb,uBAAuB;EACvB,mBAAmB;EACnB,aAAa;EACb,qCAAqC;AACvC;;AAEA,sBAAsB;AACtB;EACE,gBAAgB;EAChB,iBAAiB;EACjB,aAAa;EACb,mBAAmB;EACnB,kBAAkB;EAClB,wCAAwC;AAC1C;;AAEA;EACE,kBAAkB;EAClB,mBAAmB;AACrB;;AAEA;EACE,SAAS;EACT,WAAW;EACX,eAAe;AACjB;;AAEA;EACE,kBAAkB;EAClB,WAAW;AACb;;AAEA,kBAAkB;AAClB;EACE,mBAAmB;EACnB,cAAc;EACd,aAAa;EACb,kBAAkB;EAClB,cAAc;EACd,yBAAyB;EACzB,aAAa;EACb,mBAAmB;EACnB,UAAU;EACV,6BAA6B;AAC/B;;AAEA;EACE,UAAU;AACZ;;AAEA;EACE,oBAAoB;AACtB;;AAEA;EACE,OAAO;AACT;;AAEA,kBAAkB;AAClB;EACE,qBAAqB;AACvB;;AAEA;EACE,cAAc;EACd,qBAAqB;EACrB,WAAW;AACb;;AAEA;EACE,WAAW;EACX,gBAAgB;EAChB,sBAAsB;EACtB,kBAAkB;EAClB,eAAe;EACf,kCAAkC;AACpC;;AAEA;EACE,qBAAqB;EACrB,aAAa;EACb,6CAA6C;AAC/C;;AAEA,YAAY;AACZ;;EAEE,WAAW;EACX,gBAAgB;EAChB,YAAY;EACZ,kBAAkB;EAClB,eAAe;EACf,eAAe;EACf,yBAAyB;EACzB,kBAAkB;EAClB,aAAa;EACb,mBAAmB;EACnB,uBAAuB;EACvB,WAAW;AACb;;AAEA;EACE,mBAAmB;EACnB,YAAY;EACZ,gBAAgB;AAClB;;AAEA;EACE,mBAAmB;AACrB;;AAEA;EACE,iBAAiB;EACjB,WAAW;EACX,sBAAsB;EACtB,mBAAmB;AACrB;;AAEA;EACE,mBAAmB;AACrB;;AAEA;EACE,WAAW;EACX,YAAY;AACd;;AAEA,mBAAmB;AACnB;EACE,qBAAqB;EACrB,WAAW;EACX,YAAY;EACZ,8BAA8B;EAC9B,+BAA+B;EAC/B,kBAAkB;EAClB,qCAAqC;EACrC,oBAAoB;AACtB;;AAEA;EACE;IACE,uBAAuB;EACzB;EACA;IACE,yBAAyB;EAC3B;AACF;;AAEA;;EAEE,YAAY;EACZ,mBAAmB;AACrB;;AAEA,YAAY;AACZ;EACE,kBAAkB;EAClB,gBAAgB;EAChB,kBAAkB;AACpB;;AAEA;;EAEE,WAAW;EACX,kBAAkB;EAClB,QAAQ;EACR,uBAAuB;EACvB,WAAW;EACX,gBAAgB;AAClB;;AAEA;EACE,OAAO;AACT;;AAEA;EACE,QAAQ;AACV;;AAEA;EACE,iBAAiB;EACjB,iBAAiB;EACjB,WAAW;EACX,mBAAmB;AACrB;;AAEA,iBAAiB;AACjB;EACE,kBAAkB;EAClB,kBAAkB;EAClB,mBAAmB;AACrB;;AAEA;EACE,cAAc;EACd,qBAAqB;EACrB,2BAA2B;AAC7B;;AAEA;EACE,cAAc;AAChB;;AAEA;EACE,cAAc;EACd,qBAAqB;AACvB;;AAEA,2BAA2B;AAC3B;EACE;IACE,YAAY;IACZ,eAAe;EACjB;AACF","sourcesContent":["/* Reset and Base Styles */\n* {\n  margin: 0;\n  padding: 0;\n  box-sizing: border-box;\n}\n\nbody {\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica,\n    Arial, sans-serif;\n  line-height: 1.6;\n  color: #333;\n  background: transparent;\n}\n\n#root {\n  min-height: 100vh;\n  background: transparent;\n}\n\n/* Background Container */\n.A-0100-bg-container {\n  position: fixed;\n  top: 0;\n  left: 0;\n  width: 100vw;\n  height: 100vh;\n  background: #f5f5f5;\n  z-index: -1;\n  overflow: hidden;\n}\n\n/* Login Container */\n.A-0100-login-container {\n  position: relative;\n  z-index: 1; /* Main content layer */\n  min-height: 100vh;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  padding: 2rem;\n  background: rgba(255, 255, 255, 0.85);\n}\n\n/* Login Form Styles */\n.login-form {\n  max-width: 400px;\n  margin: 2rem auto;\n  padding: 2rem;\n  background: #ffffff;\n  border-radius: 8px;\n  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);\n}\n\n.login-header {\n  text-align: center;\n  margin-bottom: 2rem;\n}\n\n.login-header h1 {\n  margin: 0;\n  color: #333;\n  font-size: 2rem;\n}\n\n.login-header p {\n  margin: 0.5rem 0 0;\n  color: #666;\n}\n\n/* Error Message */\n.error-message {\n  background: #ffebee;\n  color: #c62828;\n  padding: 1rem;\n  border-radius: 4px;\n  margin: 1rem 0;\n  border: 1px solid #ffcdd2;\n  display: flex;\n  align-items: center;\n  opacity: 1;\n  transition: opacity 0.3s ease;\n}\n\n.error-message.fade {\n  opacity: 0;\n}\n\n.error-icon {\n  margin-right: 0.5rem;\n}\n\n.error-text {\n  flex: 1;\n}\n\n/* Form Controls */\n.form-group {\n  margin-bottom: 1.5rem;\n}\n\n.form-group label {\n  display: block;\n  margin-bottom: 0.5rem;\n  color: #333;\n}\n\n.form-group input {\n  width: 100%;\n  padding: 0.75rem;\n  border: 1px solid #ddd;\n  border-radius: 4px;\n  font-size: 1rem;\n  transition: border-color 0.3s ease;\n}\n\n.form-group input:focus {\n  border-color: #2196f3;\n  outline: none;\n  box-shadow: 0 0 0 2px rgba(33, 150, 243, 0.1);\n}\n\n/* Buttons */\n.login-button,\n.A-0100-google-login-button {\n  width: 100%;\n  padding: 0.75rem;\n  border: none;\n  border-radius: 4px;\n  font-size: 1rem;\n  cursor: pointer;\n  transition: all 0.3s ease;\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.5rem;\n}\n\n.login-button {\n  background: #2196f3;\n  color: white;\n  margin-top: 1rem;\n}\n\n.login-button:hover:not(:disabled) {\n  background: #1976d2;\n}\n\n.A-0100-google-login-button {\n  background: white;\n  color: #333;\n  border: 1px solid #ddd;\n  margin-bottom: 1rem;\n}\n\n.A-0100-google-login-button:hover:not(:disabled) {\n  background: #f5f5f5;\n}\n\n.A-0100-google-login-button img {\n  width: 18px;\n  height: 18px;\n}\n\n/* Loading States */\n.loading-spinner {\n  display: inline-block;\n  width: 16px;\n  height: 16px;\n  border: 2px solid currentColor;\n  border-right-color: transparent;\n  border-radius: 50%;\n  animation: spin 0.75s linear infinite;\n  margin-right: 0.5rem;\n}\n\n@keyframes spin {\n  from {\n    transform: rotate(0deg);\n  }\n  to {\n    transform: rotate(360deg);\n  }\n}\n\n.login-button.loading,\n.A-0100-google-login-button.loading {\n  opacity: 0.7;\n  cursor: not-allowed;\n}\n\n/* Divider */\n.divider {\n  text-align: center;\n  margin: 1.5rem 0;\n  position: relative;\n}\n\n.divider::before,\n.divider::after {\n  content: \"\";\n  position: absolute;\n  top: 50%;\n  width: calc(50% - 1rem);\n  height: 1px;\n  background: #ddd;\n}\n\n.divider::before {\n  left: 0;\n}\n\n.divider::after {\n  right: 0;\n}\n\n.divider span {\n  background: white;\n  padding: 0 0.5rem;\n  color: #666;\n  font-size: 0.875rem;\n}\n\n/* Footer Links */\n.form-footer {\n  margin-top: 1.5rem;\n  text-align: center;\n  font-size: 0.875rem;\n}\n\n.form-footer a {\n  color: #2196f3;\n  text-decoration: none;\n  transition: color 0.3s ease;\n}\n\n.form-footer a:hover {\n  color: #1976d2;\n}\n\n.forgot-password {\n  display: block;\n  margin-bottom: 0.5rem;\n}\n\n/* Responsive Adjustments */\n@media (max-width: 480px) {\n  .login-form {\n    margin: 1rem;\n    padding: 1.5rem;\n  }\n}\n"],"sourceRoot":""}]);
// Exports
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (___CSS_LOADER_EXPORT___);


/***/ }),

/***/ "./client/src/common/js/auth/0100-auth-core.js":
/*!*****************************************************!*\
  !*** ./client/src/common/js/auth/0100-auth-core.js ***!
  \*****************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   initializeAuth: () => (/* binding */ initializeAuth),
/* harmony export */   signInWithGoogle: () => (/* binding */ signInWithGoogle),
/* harmony export */   signOut: () => (/* binding */ signOut)
/* harmony export */ });
/* harmony import */ var _0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
/* harmony import */ var _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./0175-auth-config.js */ "./client/src/common/js/auth/0175-auth-config.js");
/* harmony import */ var _utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../utils/0200-logger.js */ "./client/src/common/js/utils/0200-logger.js");
/**
 * @fileoverview Authentication Core Module
 * Handles core authentication functionality including initialization and providers.
 */
 // Import Supabase client
 // Import authConfig
 // Use logger alias if available, otherwise adjust path

_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__["default"].info('🔄 [Auth Core] Module loading...'); // Use logger

/**
 * Initialize authentication system
 * @returns {Promise<void>}
 */
async function initializeAuth() {
  // Export function
  console.log(">>> [Auth Core] initializeAuth started."); // Enhanced Log
  try {
    console.log(">>> [Auth Core] Initializing authentication..."); // Enhanced Log

    const supabase = await window.getSupabase();
    console.log(">>> [Auth Core] Supabase instance obtained in initializeAuth."); // Enhanced Log

    // Check if already authenticated
    const {
      data: {
        session
      },
      error
    } = await supabase.auth.getSession();
    if (error) {
      throw error;
    }
    if (session) {
      console.log(">>> [Auth Core] initializeAuth - Session exists. Calling handleAuthenticatedState."); // Enhanced Log
      handleAuthenticatedState();
    } else {
      console.log(">>> [Auth Core] initializeAuth - No session. Calling handleUnauthenticatedState."); // Enhanced Log
      handleUnauthenticatedState();
    }

    // REMOVED duplicate onAuthStateChange listener. The one in 0175-supabase-client.js handles this.

    log('✅ [Auth] Authentication initialized');
  } catch (error) {
    log('❌ [Auth] Initialization error:', 'error', error);
    throw error;
  }
}

/**
 * Sign in with Google
 * @returns {Promise<void>}
 */
async function signInWithGoogle() {
  // Export function
  console.log(">>> [Auth Core] signInWithGoogle started."); // Enhanced Log
  try {
    console.log(">>> [Auth Core] Starting Google sign in..."); // Enhanced Log

    const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Use imported function
    console.log(">>> [Auth Core] Supabase instance obtained in signInWithGoogle."); // Enhanced Log
    // Explicitly provide the CORRECT callback URL to ensure Google redirects there.
    const callbackUrl = _0175_auth_config_js__WEBPACK_IMPORTED_MODULE_1__["default"].getRedirectUrl();
    console.log(">>> [Auth Core] Using explicit callback URL for signInWithOAuth:", callbackUrl); // Enhanced Log
    const {
      error
    } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: callbackUrl,
        // Explicitly pass site_url in queryParams as a potential override
        queryParams: {
          site_url: window.location.origin
        }
      }
    });
    if (error) {
      throw error;
    }
    _utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__["default"].info('✅ [Auth] Google sign in initiated'); // Use logger
  } catch (error) {
    _utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__["default"].error('❌ [Auth] Google sign in error:', error); // Use logger
    throw error;
  }
}

/**
 * Sign out the current user
 * @returns {Promise<void>}
 */
async function signOut() {
  // Export function
  try {
    _utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__["default"].info('🔄 [Auth] Signing out...'); // Use logger

    const supabase = await (0,_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_0__.getSupabase)(); // Use imported function
    const {
      error
    } = await supabase.auth.signOut();
    if (error) {
      throw error;
    }
    log('✅ [Auth] Sign out successful');
  } catch (error) {
    log('❌ [Auth] Sign out error:', 'error', error);
    throw error;
  }
}

/**
 * Handle authenticated state
 * @private
 */
// Keep internal functions as they are, not exported
function handleAuthenticatedState() {
  console.log(">>> [Auth Core] handleAuthenticatedState called."); // Enhanced Log
  const currentPath = window.location.pathname;
  console.log(">>> [Auth Core] handleAuthenticatedState - Current Path:", currentPath); // Enhanced Log

  // Redirect to home if on login page
  if (currentPath.includes('0100-user-login/0100-user-login.html')) {
    console.log(">>> [Auth Core] handleAuthenticatedState - On login page, redirecting to home."); // Enhanced Log
    window.location.href = '/0100-home.html'; // Use relative path consistent with build output
  } else {
    console.log(">>> [Auth Core] handleAuthenticatedState - Not on login page, no redirect needed by this handler."); // Enhanced Log
  }
}

/**
 * Handle unauthenticated state
 * @private
 */
// Keep internal functions as they are, not exported
function handleUnauthenticatedState() {
  console.log(">>> [Auth Core] handleUnauthenticatedState called."); // Enhanced Log
  const currentPath = window.location.pathname;
  console.log(">>> [Auth Core] handleUnauthenticatedState - Current Path:", currentPath); // Enhanced Log

  // Redirect to login if not already there
  if (!currentPath.includes('0100-user-login/0100-user-login.html')) {
    console.log(">>> [Auth Core] handleUnauthenticatedState - Not on login page, redirecting to login."); // Enhanced Log
    window.location.href = '/0100-login.html'; // Use relative path consistent with build output
  } else {
    console.log(">>> [Auth Core] handleUnauthenticatedState - Already on login page, no redirect needed by this handler."); // Enhanced Log
  }
}

// Add error event listener - This might be better placed in the main app entry point
// window.addEventListener('error', (event) => {
//     logger.error('🚨 [Auth] Unhandled error:', event.error); // Use logger.error
// });

_utils_0200_logger_js__WEBPACK_IMPORTED_MODULE_2__["default"].info('✅ [Auth Core] Module loaded'); // Use logger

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

/***/ "./client/src/common/js/sundry/0200-bouncing-balls.js":
/*!************************************************************!*\
  !*** ./client/src/common/js/sundry/0200-bouncing-balls.js ***!
  \************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Ball: () => (/* binding */ Ball),
/* harmony export */   startBouncingBalls: () => (/* binding */ startBouncingBalls),
/* harmony export */   stopBouncingBalls: () => (/* binding */ stopBouncingBalls)
/* harmony export */ });
// Bouncing Balls Animation
class Ball {
  constructor(canvas, ctx, x) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.reset(x);
  }
  reset(x) {
    this.x = x;
    this.y = this.canvas.height * 0.75;
    this.size = 6;
    this.speedX = (Math.random() - 0.5) * 4;
    this.speedY = (Math.random() - 0.5) * 2;
    this.opacity = 0.8;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.x < 0 || this.x > this.canvas.width) this.speedX *= -1;
    if (Math.abs(this.y - this.canvas.height * 0.75) > 30) {
      this.speedY *= -1;
    }
  }
  draw() {
    this.ctx.beginPath();
    this.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    this.ctx.fillStyle = `rgba(255, 140, 0, ${this.opacity})`; // Darker orange for better visibility
    this.ctx.fill();
  }
}
function stopBouncingBalls() {
  if (window.earlyAnimationFrame) {
    cancelAnimationFrame(window.earlyAnimationFrame);
    window.earlyAnimationFrame = null;
  }
  if (window.earlyCanvas) {
    window.earlyCanvas.remove();
    window.earlyCanvas = null;
  }
}
function startBouncingBalls() {
  // Setup canvas immediately
  const canvas = document.createElement("canvas");
  // Try to find container in order of preference
  const container = document.querySelector(".A-0100-bg-container");
  if (container) {
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.zIndex = "0"; // Between background (-1) and main content (1)
    canvas.style.background = "transparent";
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    container.insertBefore(canvas, container.firstChild);
    const ctx = canvas.getContext("2d", {
      alpha: true
    });
    ctx.globalCompositeOperation = 'source-over';
    const numBalls = 15; // Fewer balls for cleaner look
    const spacing = canvas.width / numBalls;
    const balls = Array(numBalls).fill().map((_, i) => new Ball(canvas, ctx, i * spacing));
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'transparent';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const ball of balls) {
        ball.update();
        ball.draw();
      }
      window.earlyAnimationFrame = requestAnimationFrame(animate);
    }

    // Start animation
    animate();

    // Handle window resize
    window.addEventListener("resize", () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const spacing = canvas.width / balls.length;
      for (let i = 0; i < balls.length; i++) {
        balls[i].reset(i * spacing);
      }
    });

    // Store canvas reference for later cleanup
    window.earlyCanvas = canvas;
  }
}

// All exports are already handled by individual export statements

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

/***/ "./client/src/pages/0100-user-login/0100-user-login.css":
/*!**************************************************************!*\
  !*** ./client/src/pages/0100-user-login/0100-user-login.css ***!
  \**************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js */ "./client/node_modules/style-loader/dist/runtime/injectStylesIntoStyleTag.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/styleDomAPI.js */ "./client/node_modules/style-loader/dist/runtime/styleDomAPI.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/insertBySelector.js */ "./client/node_modules/style-loader/dist/runtime/insertBySelector.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/setAttributesWithoutAttributes.js */ "./client/node_modules/style-loader/dist/runtime/setAttributesWithoutAttributes.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/insertStyleElement.js */ "./client/node_modules/style-loader/dist/runtime/insertStyleElement.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! !../../../node_modules/style-loader/dist/runtime/styleTagTransform.js */ "./client/node_modules/style-loader/dist/runtime/styleTagTransform.js");
/* harmony import */ var _node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _node_modules_css_loader_dist_cjs_js_0100_user_login_css__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! !!../../../node_modules/css-loader/dist/cjs.js!./0100-user-login.css */ "./client/node_modules/css-loader/dist/cjs.js!./client/src/pages/0100-user-login/0100-user-login.css");

      
      
      
      
      
      
      
      
      

var options = {};

options.styleTagTransform = (_node_modules_style_loader_dist_runtime_styleTagTransform_js__WEBPACK_IMPORTED_MODULE_5___default());
options.setAttributes = (_node_modules_style_loader_dist_runtime_setAttributesWithoutAttributes_js__WEBPACK_IMPORTED_MODULE_3___default());
options.insert = _node_modules_style_loader_dist_runtime_insertBySelector_js__WEBPACK_IMPORTED_MODULE_2___default().bind(null, "head");
options.domAPI = (_node_modules_style_loader_dist_runtime_styleDomAPI_js__WEBPACK_IMPORTED_MODULE_1___default());
options.insertStyleElement = (_node_modules_style_loader_dist_runtime_insertStyleElement_js__WEBPACK_IMPORTED_MODULE_4___default());

var update = _node_modules_style_loader_dist_runtime_injectStylesIntoStyleTag_js__WEBPACK_IMPORTED_MODULE_0___default()(_node_modules_css_loader_dist_cjs_js_0100_user_login_css__WEBPACK_IMPORTED_MODULE_6__["default"], options);




       /* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (_node_modules_css_loader_dist_cjs_js_0100_user_login_css__WEBPACK_IMPORTED_MODULE_6__["default"] && _node_modules_css_loader_dist_cjs_js_0100_user_login_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals ? _node_modules_css_loader_dist_cjs_js_0100_user_login_css__WEBPACK_IMPORTED_MODULE_6__["default"].locals : undefined);


/***/ }),

/***/ "./client/src/pages/0100-user-login/components/0100-LoginForm.js":
/*!***********************************************************************!*\
  !*** ./client/src/pages/0100-user-login/components/0100-LoginForm.js ***!
  \***********************************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (__WEBPACK_DEFAULT_EXPORT__)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var _common_js_auth_0100_auth_core_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @common/js/auth/0100-auth-core.js */ "./client/src/common/js/auth/0100-auth-core.js");
/* harmony import */ var _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @common/js/config/0200-environment.js */ "./client/src/common/js/config/0200-environment.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");
console.log('[LOGIN-PAGE] 2. Loading 0100-LoginForm.js');

 // Import the specific function
 // Import environment config

const TIMEOUT_MS = 30000; // 30 second timeout

const LoginForm = _ref => {
  let {
    onSubmit,
    onError
  } = _ref;
  const [isLoading, setIsLoading] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(false);
  const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)(null);

  // Cleanup effect
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    return () => {
      setError(null);
      setIsLoading(false);
    };
  }, []);

  // Simplified error handling
  const handleError = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(error => {
    const message = error?.message || 'An unexpected error occurred.';
    setError(message);
    setIsLoading(false);
    // Pass the raw error or just the message up if needed
    onError?.(message);
  }, [onError]);
  const handleGoogleLogin = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async e => {
    e.preventDefault();
    if (isLoading) return;

    // Use imported environment object instead of process.env
    console.log('[AUTH DEBUG] Google auth configuration:', {
      clientId: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_2__.environment.google.clientId,
      hasClientSecret: !!_common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_2__.environment.google.clientSecret,
      // Check if secret exists in config
      redirectUri: _common_js_config_0200_environment_js__WEBPACK_IMPORTED_MODULE_2__.environment.google.redirectUri,
      timestamp: new Date().toISOString()
    });
    const timeoutId = setTimeout(() => {
      handleError(new Error('Login timeout. Please try again.'));
    }, TIMEOUT_MS);
    setIsLoading(true);
    setError(null);
    try {
      // Call the imported function
      await (0,_common_js_auth_0100_auth_core_js__WEBPACK_IMPORTED_MODULE_1__.signInWithGoogle)();
      // Supabase handles redirection via onAuthStateChange
    } catch (err) {
      handleError(err);
    } finally {
      clearTimeout(timeoutId);
    }
  }, [isLoading, handleError]);
  const [credentials, setCredentials] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)({
    email: '',
    password: ''
  });
  const handleChange = e => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };
  const handleSubmit = (0,react__WEBPACK_IMPORTED_MODULE_0__.useCallback)(async e => {
    e.preventDefault();
    if (isLoading) return;
    const timeoutId = setTimeout(() => {
      handleError(new Error('Login timeout. Please try again.'));
    }, TIMEOUT_MS);
    setIsLoading(true);
    setError(null);
    try {
      // Call the onSubmit prop passed from the parent index.js
      await onSubmit(credentials);
      // Parent component handles Supabase call and error state
    } catch (error) {
      // Error should be handled by the parent's catch block via onSubmit
      // setError is handled by the parent via the error prop
      console.error("Error during form submission:", error);
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false); // Still manage local loading state
    }
  }, [credentials, isLoading, onSubmit]); // Depend on onSubmit prop

  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("form", {
    onSubmit: handleSubmit,
    className: "login-form",
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "login-header",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("h1", {
        children: "Construct.AI"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("p", {
        children: "Sign in to continue"
      })]
    }), error && /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "error-message",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        className: "error-icon",
        children: "\u26A0\uFE0F"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        className: "error-text",
        children: error
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("button", {
      type: "button",
      className: `A-0100-google-login-button ${isLoading ? 'loading' : ''}`,
      onClick: handleGoogleLogin,
      disabled: isLoading,
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("img", {
        src: "/assets/icons/google.svg",
        alt: "Google"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        className: "button-text",
        children: isLoading ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
            className: "loading-spinner"
          }), "Signing in..."]
        }) : 'Sign in with Google'
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("div", {
      className: "divider",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        children: "or"
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "form-group",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
        htmlFor: "email",
        children: "Email"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
        type: "email",
        id: "email",
        name: "email",
        value: credentials.email,
        onChange: handleChange,
        required: true,
        autoComplete: "username"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "form-group",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("label", {
        htmlFor: "password",
        children: "Password"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("input", {
        type: "password",
        id: "password",
        name: "password",
        value: credentials.password,
        onChange: handleChange,
        required: true,
        autoComplete: "current-password"
      })]
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("button", {
      type: "submit",
      className: `login-button ${isLoading ? 'loading' : ''}`,
      disabled: isLoading,
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
        className: "button-text",
        children: isLoading ? /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.Fragment, {
          children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("span", {
            className: "loading-spinner"
          }), "Logging in..."]
        }) : 'Login'
      })
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsxs)("div", {
      className: "form-footer",
      children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("a", {
        href: "#forgot-password",
        className: "forgot-password",
        children: "Forgot Password?"
      }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_3__.jsx)("a", {
        href: "#signup",
        className: "signup-link",
        children: "Don't have an account? Sign up"
      })]
    })]
  });
};
/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (LoginForm);

/***/ }),

/***/ "./client/src/pages/0100-user-login/index.js":
/*!***************************************************!*\
  !*** ./client/src/pages/0100-user-login/index.js ***!
  \***************************************************/
/***/ ((__unused_webpack___webpack_module__, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "./client/node_modules/react/index.js");
/* harmony import */ var react_dom_client__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! react-dom/client */ "./client/node_modules/react-dom/client.js");
/* harmony import */ var react_router_dom__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! react-router-dom */ "./client/node_modules/react-router/dist/development/chunk-BAXFHI7N.mjs");
/* harmony import */ var _components_0100_LoginForm_js__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/0100-LoginForm.js */ "./client/src/pages/0100-user-login/components/0100-LoginForm.js");
/* harmony import */ var _common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @common/js/auth/0175-supabase-client.js */ "./client/src/common/js/auth/0175-supabase-client.js");
/* harmony import */ var _0100_user_login_css__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./0100-user-login.css */ "./client/src/pages/0100-user-login/0100-user-login.css");
/* harmony import */ var _common_js_sundry_0200_bouncing_balls_js__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @common/js/sundry/0200-bouncing-balls.js */ "./client/src/common/js/sundry/0200-bouncing-balls.js");
/* harmony import */ var react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! react/jsx-runtime */ "./client/node_modules/react/jsx-runtime.js");

 // Import createRoot
 // Import BrowserRouter
 // Added .js extension
// Removed incorrect AuthService import as 0100-auth-core.js uses global window functions
 // Import Supabase client getter

 // Added .js extension and used alias

const LoginPage = () => {
  (0,react__WEBPACK_IMPORTED_MODULE_0__.useEffect)(() => {
    (0,_common_js_sundry_0200_bouncing_balls_js__WEBPACK_IMPORTED_MODULE_5__.startBouncingBalls)();
    return () => (0,_common_js_sundry_0200_bouncing_balls_js__WEBPACK_IMPORTED_MODULE_5__.stopBouncingBalls)();
  }, []);
  const [error, setError] = (0,react__WEBPACK_IMPORTED_MODULE_0__.useState)('');
  const navigate = (0,react_router_dom__WEBPACK_IMPORTED_MODULE_7__.useNavigate)();
  const handleLogin = async credentials => {
    setError(''); // Clear previous errors
    try {
      const supabase = await (0,_common_js_auth_0175_supabase_client_js__WEBPACK_IMPORTED_MODULE_3__.getSupabase)();
      const {
        error
      } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });
      if (error) throw error;
      // Navigation should be handled by the onAuthStateChange listener in 0175-supabase-client.js
      // navigate('/home'); // Remove direct navigation
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || 'Failed to log in. Please check your credentials.');
    }
  };
  const handleGoogleError = errorMessage => {
    setError(errorMessage);
  };
  return /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.Fragment, {
    children: [/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
      className: "A-0100-bg-container"
    }), /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)("div", {
      className: "A-0100-login-container",
      children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(_components_0100_LoginForm_js__WEBPACK_IMPORTED_MODULE_2__["default"], {
        onSubmit: handleLogin,
        error: error,
        onGoogleError: handleGoogleError
      })
    })]
  });
};

// Find the root element and render the app
const container = document.getElementById('root');
if (container) {
  const root = (0,react_dom_client__WEBPACK_IMPORTED_MODULE_1__.createRoot)(container);
  root.render(/*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(react__WEBPACK_IMPORTED_MODULE_0__.StrictMode, {
    children: /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsxs)(react_router_dom__WEBPACK_IMPORTED_MODULE_7__.BrowserRouter, {
      children: [" ", /*#__PURE__*/(0,react_jsx_runtime__WEBPACK_IMPORTED_MODULE_6__.jsx)(LoginPage, {})]
    })
  }));
} else {
  console.error('Failed to find the root element for React application.');
}

// export default LoginPage; // No longer needed as we render directly here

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
/******/ 			"0100-login": 0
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
/******/ 	var __webpack_exports__ = __webpack_require__.O(undefined, ["vendors"], () => (__webpack_require__("./client/src/pages/0100-user-login/index.js")))
/******/ 	__webpack_exports__ = __webpack_require__.O(__webpack_exports__);
/******/ 	
/******/ })()
;
//# sourceMappingURL=0100-login.6e291d6f04cf7dd477d7.bundle.js.map