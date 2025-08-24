import React from 'react';
import ReactDOM from 'react-dom/client';
import FinancialDashboardPage from './components/financial-dashboards/01210-financial-dashboard-page.js';
import '../../common/css/pages/01200-finance/01200-pages-style.css';

// Create the root element if it doesn't exist
let rootElement = document.getElementById('root');
if (!rootElement) {
  rootElement = document.createElement('div');
  rootElement.id = 'root';
  document.body.appendChild(rootElement);
}

// Create the React root and render the app
const root = ReactDOM.createRoot(rootElement);
root.render(<FinancialDashboardPage />);

// Export for potential reuse
export { FinancialDashboardPage };

// Global function to handle logout (if needed by other components)
window.handleLogout = function() {
  // TODO: Implement actual logout logic
  console.log('Logout functionality would go here');
  // Example: clear local storage, redirect to login page, etc.
};
