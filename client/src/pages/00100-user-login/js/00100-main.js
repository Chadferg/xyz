// Log script execution immediately
console.log("[Login] Script loaded at:", new Date().toISOString());

/**
 * LoginPage class
 * Manages all login-related functionality including:
 * - Form validation and submission
 * - Google authentication
 * - Password requirements
 * - Error handling
 * - UI interactions
 */
class LoginPage {
  // Class constants
  static MAX_ATTEMPTS = 3;
  static LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
  static SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
  
  // Required element IDs
  static REQUIRED_ELEMENTS = {
    form: "A-0100-login-form",
    email: "A-0100-email",
    password: "A-0100-password",
    googleButton: "A-0100-google-login",
    errorContainer: "A-0100-error-message"
  };

  constructor() {
    // Authentication state
    this.auth = null;
    this.loginAttempts = 0;
    this.lockoutTime = 0;
  }

  initializeElements() {
    // Verify and store all required elements
    Object.entries(LoginPage.REQUIRED_ELEMENTS).forEach(([key, id]) => {
      const element = document.getElementById(id);
      if (!element) {
        throw new Error(`Required element not found: ${id}`);
      }
      this[key] = element;
    });
  }

  async initialize() {
    console.log(">>> [Login Page] initialize started."); // Enhanced Log
    try {
      console.log(">>> [Login Page] Initializing login page..."); // Enhanced Log

      // Wait for environment to be fully ready
      await window.__ENV_LOADER_READY;
      await window.__ENV_CORE_READY;
      window.log.info("Environment ready");

      // Initialize elements with verification
      this.initializeElements();

      // Load auth module
      window.log.info("Loading auth module");
      await window.__ENV_CORE_READY;
      await window.__PATHS_READY;
      
      // Ensure path utilities are available
      if (!window.__PATH_UTILS) {
        throw new Error("Path utilities not initialized");
      }
      
      const authPath = await window.__PATH_UTILS.resolvePath('@common/js/auth/00175-auth-core.js');
      
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = authPath;
        script.onload = () => {
          window.log.info("Auth module loaded successfully");
          resolve();
        };
        script.onerror = (error) => {
          window.log.error("Failed to load auth module:", error);
          reject(new Error(`Failed to load auth module: ${error}`));
        };
        document.head.appendChild(script);
      });
      
      // Initialize auth
      console.log(">>> [Login Page] Calling window.createAuth..."); // Enhanced Log
      this.auth = await window.createAuth();
      console.log(">>> [Login Page] Auth object created:", this.auth ? 'Success' : 'Failed'); // Enhanced Log
      window.log.info("Auth module initialized");

      // Set up event listeners
      this.setupFormHandlers();
      this.setupGoogleAuth();
      this.setupPasswordValidation();

      console.log("[Login] Initialization complete");
    } catch (error) {
      console.error("[Login] Initialization failed:", error);
      this.showError("Failed to initialize login. Please refresh the page.");
      throw error; // Re-throw to prevent usage of uninitialized instance
    }
  }

  setupFormHandlers() {
    // Handle submit button click
    const submitButton = document.getElementById("A-0100-submit");
    if (!submitButton) {
      throw new Error("Submit button not found");
    }

    submitButton.addEventListener("click", async () => {
      console.log("[Login] Submit button clicked");
      try {
        // Check form validity before submitting
        if (this.form.checkValidity()) {
          console.log("[Login] Form is valid, proceeding with submission");
          await this.handleFormSubmit();
        } else {
          console.log("[Login] Form validation failed");
          this.form.reportValidity();
        }
      } catch (error) {
        console.error("[Login] Error during form submission:", error);
        this.showError("An error occurred during login. Please try again.");
      }
    });

    // Handle form submission via Enter key
    this.form.addEventListener("submit", async (e) => {
      e.preventDefault();
      console.log("[Login] Form submitted via Enter key");
      try {
        if (this.form.checkValidity()) {
          console.log("[Login] Form is valid, proceeding with submission");
          await this.handleFormSubmit();
        } else {
          console.log("[Login] Form validation failed");
          this.form.reportValidity();
        }
      } catch (error) {
        console.error("[Login] Error during form submission:", error);
        this.showError("An error occurred during login. Please try again.");
      }
    });
  }

  setupGoogleAuth() {
    this.googleButton.addEventListener("click", async (e) => {
      e.preventDefault();
      await this.handleGoogleSignIn();
    });
  }

  setupPasswordValidation() {
    try {
      const passwordReqs = document.getElementById("A-0100-password-requirements");
      if (!passwordReqs) {
        throw new Error("Password requirements container not found");
      }

      // Initialize password reset functionality
      const resetLink = document.getElementById('A-0100-forgot-password-link');
      const resetModal = document.getElementById('A-0100-reset-modal-overlay');
      const resetClose = document.getElementById('A-0100-reset-modal-close');
      const resetForm = document.getElementById('A-0100-reset-form');
      const resetMessage = document.getElementById('A-0100-reset-message');

      if (resetLink && resetModal && resetClose && resetForm) {
        // Show reset modal
        resetLink.addEventListener('click', (e) => {
          e.preventDefault();
          resetModal.classList.add('visible');
        });

        // Close reset modal
        resetClose.addEventListener('click', () => {
          resetModal.classList.remove('visible');
        });

        // Handle reset form submission
        resetForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          const email = document.getElementById('A-0100-reset-email').value.trim();
          
          if (!email) {
            resetMessage.textContent = 'Please enter a valid email address';
            resetMessage.classList.add('error');
            return;
          }

          try {
            resetMessage.textContent = 'Sending reset link...';
            resetMessage.classList.remove('error');
            
            await this.auth.sendPasswordResetEmail(email);
            
            resetMessage.textContent = 'Reset link sent! Please check your email.';
            resetMessage.classList.add('success');
            
            // Clear form and close modal after 3 seconds
            setTimeout(() => {
              resetForm.reset();
              resetModal.classList.remove('visible');
              resetMessage.textContent = '';
              resetMessage.classList.remove('success');
            }, 3000);
          } catch (error) {
            console.error('Password reset failed:', error);
            resetMessage.textContent = 'Failed to send reset link. Please try again.';
            resetMessage.classList.add('error');
          }
        });
      }

      // Show requirements on focus
      this.password.addEventListener("focus", () => {
        passwordReqs.classList.add("show");
        console.log("[Login] Password requirements shown");
      });

      // Hide requirements when clicking outside
      document.addEventListener("click", (e) => {
        if (!this.password.contains(e.target) && !passwordReqs.contains(e.target)) {
          passwordReqs.classList.remove("show");
          console.log("[Login] Password requirements hidden");
        }
      });

      // Real-time validation
      this.password.addEventListener("input", () => {
        const password = this.password.value;
        const requirements = {
          length: password.length >= 8,
          uppercase: /[A-Z]/.test(password),
          lowercase: /[a-z]/.test(password),
          number: /\d/.test(password),
          special: /[@$!%*?&]/.test(password),
        };

        // Log validation state
        console.log("[Login] Password validation:", {
          requirementsMet: Object.values(requirements).filter(Boolean).length,
          totalRequirements: Object.keys(requirements).length,
        });

        // Update requirement indicators
        Object.entries(requirements).forEach(([req, valid]) => {
          const li = passwordReqs.querySelector(`[data-requirement="${req}"]`);
          if (li) {
            li.classList.remove("valid", "invalid");
            li.classList.add(valid ? "valid" : "invalid");
          }
        });

        // Update input validity
        const isValid = Object.values(requirements).every(Boolean);
        this.password.setCustomValidity(
          isValid ? "" : "Please meet all password requirements"
        );
      });

      console.log("[Login] Password validation setup complete");
    } catch (error) {
      console.error("[Login] Failed to setup password validation:", error);
      throw error; // Re-throw as password validation is critical
    }
  }

  async handleFormSubmit() {
    if (this.isLockedOut()) {
      return;
    }

    try {
      const email = this.email.value.trim();
      console.log("[Login] Attempting login with email:", email);
      
      const data = await this.auth.signInWithEmail(
        email,
        this.password.value
      );

      console.log("[Login] Login successful:", data);
      await this.onLoginSuccess();
    } catch (error) {
      console.error("[Login] Login attempt failed:", error);
      this.onLoginError(error);
    }
  }

  async handleGoogleSignIn() {
    console.log(">>> [Login Page] handleGoogleSignIn started."); // Enhanced Log
    try {
      console.log(">>> [Login Page] Initiating Google OAuth flow..."); // Enhanced Log
      
      // Start Google OAuth
      console.log(">>> [Login Page] Calling this.auth.signInWithGoogle..."); // Enhanced Log
      const authResponse = await this.auth.signInWithGoogle();
      console.log("[Login] Google OAuth response:", authResponse);
      
      // Handle successful authentication
      // NOTE: The actual redirect should be handled by the onAuthStateChange listener in supabase-client.js
      // This onLoginSuccess call might be redundant or conflicting for OAuth flow.
      console.log(">>> [Login Page] Google authentication initiated via signInWithGoogle. Waiting for callback/redirect..."); // Enhanced Log
      // await this.onLoginSuccess(); // Commenting out potentially conflicting redirect call for OAuth
      
    } catch (error) {
      console.error("[Login] Google sign-in failed:", {
        error: error,
        message: error.message,
        stack: error.stack
      });
      this.showError("Google sign-in failed. Please try again.");
    }
  }

  isLockedOut() {
    if (this.lockoutTime > Date.now()) {
      const remainingMinutes = Math.ceil(
        (this.lockoutTime - Date.now()) / 60000
      );
      this.showError(
        `Too many login attempts. Please try again in ${remainingMinutes} minutes.`
      );
      return true;
    }
    return false;
  }

  async onLoginSuccess() {
    // This function is likely intended for EMAIL login success, not OAuth success.
    console.log(">>> [Login Page] onLoginSuccess started (likely for email login)."); // Enhanced Log
    try {
      console.log(">>> [Login Page] Login successful, setting up session..."); // Enhanced Log

      this.loginAttempts = 0;

      // Set session timeout
      const timeoutId = setTimeout(() => {
        console.log("[Login] Session timeout reached, signing out...");
        if (this.auth) {
          this.auth.signOut().catch((error) => {
            console.error("[Login] Error during session timeout signout:", error);
          });
        }
        window.location.reload();
      }, LoginPage.SESSION_TIMEOUT);

      // Store timeout ID in case we need to clear it
      this.sessionTimeoutId = timeoutId;

      console.log("[Login] Resolving home page URL...");
      // Ensure path utilities are still available
      if (!window.__PATH_UTILS) {
        throw new Error("Path utilities not available");
      }
      // Resolve home URL using path resolver
      console.log(">>> [Login Page] onLoginSuccess - Resolving home page URL..."); // Enhanced Log
      const homeUrl = '/home'; // Use clean URL without .html extension
      console.log(">>> [Login Page] onLoginSuccess - Resolved home URL:", homeUrl); // Enhanced Log

      console.log(">>> [Login Page] onLoginSuccess - Attempting redirect to home page..."); // Enhanced Log
      // Redirect to home page
      window.location.replace(homeUrl);
      console.log(">>> [Login Page] onLoginSuccess - Redirect initiated successfully."); // Enhanced Log
    } catch (error) {
      window.log.error("Failed to handle login success:", error);
      this.showError("Failed to complete login process. Please try again.");
    }
  }

  onLoginError(error) {
    this.loginAttempts++;
    console.error("[Login] Login failed:", error);

    if (this.loginAttempts >= LoginPage.MAX_ATTEMPTS) {
      this.lockoutTime = Date.now() + LoginPage.LOCKOUT_DURATION;
      this.showError(
        `Too many failed attempts. Account locked for ${LoginPage.LOCKOUT_DURATION / 60000} minutes.`
      );
    } else {
      this.showError(
        `Login failed. ${LoginPage.MAX_ATTEMPTS - this.loginAttempts} attempts remaining.`
      );
    }
  }

  showError(message) {
    this.errorContainer.textContent = message;
    this.errorContainer.style.display = "block";
    console.error("[Login] Error:", message);
  }
}

// Helper function to show error UI
function showErrorUI(error) {
  console.error("[Login] Error:", error);
  const errorDiv = document.createElement("div");
  errorDiv.style.color = "red";
  errorDiv.style.padding = "20px";
  errorDiv.textContent = "Failed to initialize login. Please refresh the page.";
  document.body.prepend(errorDiv);
}

// Export the LoginPage class for initialization
window.LoginPage = LoginPage;
