import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client'; // Import createRoot
import LoginForm from './components/00100-LoginForm.js'; // Added .js extension
// Removed incorrect AuthService import as 0100-auth-core.js uses global window functions
import { getSupabase } from '@common/js/auth/00175-supabase-client.js'; // Import Supabase client getter
import './00100-user-login.css';


// This file is no longer a separate entry point in the single-page application structure.
// Its content and initialization logic have been moved or will be handled by the main App component and individual page components.

// Keep necessary imports if they are still used elsewhere or will be moved to components.
// Keep style imports if they are specific to this page.
// Keep utility imports if they are used in the component.

// The LoginPage component definition and rendering logic are removed as they will be handled by the main App component and routing.

// Any remaining code here should be reviewed to see if it's still necessary in the SPA context.
