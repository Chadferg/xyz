console.log('[LOGIN-PAGE] 1. Loading 0100-login.js');
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { environment as loginEnvironment, getEnvironmentConfig } from "@common/js/config/00100-environment.js";
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import LoginForm from "../components/00100-LoginForm.js";
import "../00100-user-login.css";

// Login wrapper component to provide required props
const LoginWrapper = () => {
  const [error, setError] = useState(null);

  const handleSubmit = async (credentials) => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) throw error;

      console.log('[LoginWrapper] Login successful:', data);
      // Navigation will be handled by the auth state change listener
    } catch (error) {
      console.error('[LoginWrapper] Login failed:', error);
      setError(error.message);
      throw error; // Re-throw so LoginForm can handle it
    }
  };

  const handleError = (errorMessage) => {
    setError(errorMessage);
  };

  return <LoginForm onSubmit={handleSubmit} onError={handleError} />;
};

// Initialize the login page
console.log("📦 Login module imported successfully");
console.log('[Login Environment]', getEnvironmentConfig());

document.addEventListener("DOMContentLoaded", () => {
  console.log("🚀 Initializing login page");

  try {
    // Mount React component
    const container = document.getElementById("root");
    if (container) {
      const root = createRoot(container);
      root.render(
        <React.StrictMode>
          <div className="A-0100-bg-container">
            <img id="bg-image" alt="" aria-hidden="true" />
          </div>
          <div className="A-0100-login-container">
            <LoginWrapper />
          </div>
        </React.StrictMode>
      );
      console.log("✅ Login page initialized successfully");
    }
  } catch (error) {
    console.error("❌ Login page initialization failed:", error);
    throw error;
  }
});
