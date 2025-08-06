/**
 * Application Entry Point
 * This file is the main entry point for the React application.
 * It sets up the root of the application, and renders the main App component.
 */
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";

// Import CSS files
import "./common/css/components/00200-all-accordion.css";

const container = document.getElementById("root");
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
