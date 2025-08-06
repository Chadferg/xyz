import React, {
  useState,
  useEffect,
  lazy,
  Suspense,
  useCallback,
  memo,
} from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useParams,
  useNavigate,
  Outlet,
  useLocation,
} from "react-router-dom";

// Import the working Layout replacement
const SimpleWorkingLayout = ({ children }) => {
  const navigate = useNavigate();
  
  return (
    <div style={{
      width: '100%',
      height: '100vh',
      position: 'relative',
      backgroundColor: 'transparent',
      zIndex: 1,
      overflow: 'auto'
    }}>
      {/* Simple hamburger menu button */}
      <button 
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 2147483647,
          background: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: '50px',
          height: '50px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
          fontSize: '20px'
        }}
        onClick={() => alert('Menu functionality will be restored soon!')}
      >
        ☰
      </button>
      
      {children}
      <Outlet />
    </div>
  );
};

// Import core page components
import HomePage from "./pages/00100-home/components/00100-HomePage.js";
import LoginForm from "@pages/00100-user-login/components/00100-LoginForm.js";
import UserManagementPage from "@pages/00155-user-management/components/00155-user-management-page.js";
import { UISettingsPage } from "@pages/00165-ui-settings/components/00165-UISettingsPage.js";
import { PageSettingsPage } from "@pages/00165-ui-settings/components/00165-PageSettingsPage.js";
import { LLMSettingsPage } from "@pages/00165-ui-settings/components/00165-LLMSettingsPage.js";
import ModalManagementPageWithProvider from "@pages/00170-modal-management/components/00170-ModalManagementPage.js";
import ChatbotManagementPage from "@pages/00170-chatbot-management/components/00170-ChatbotManagementPage.js";
import AuthCallbackPage from "@pages/00175-auth-callback/components/00175-AuthCallback.js";
import SectorManagementPage from "@pages/02050-information-technology/sector-management/components/02050-sector-management-page.js";
import OrganizationManagementPage from "@pages/02050-information-technology/organization-management/components/02050-organization-management-page.js";
import OrganizationAndSectorManagementPage from "@pages/02050-information-technology/organization-and-sector-management/02050-organization-and-sector-management-page.js";
import EmailManagementPageIndex from "./pages/03010-email-management/03010-index.js";
import { ModalProvider as AppModalProvider } from "./components/modal/context/00170-ModalProvider.js";
import ThemeSettings from "./pages/00165-ui-settings/components/00165-ThemeSettings.js";
import ContractsPostAwardPageComponent from "./pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js";
import InformationTechnologyPageComponent from "./pages/02050-information-technology/components/02050-information-technology-page.js";
import OCRSettingsConfig from "./pages/02050-information-technology/components/OCRSettingsConfig.js";
import DocumentNumberingPage from "./pages/00900-document-control/processes/document-numbering/components/00900-document-numbering-page.js";
import PathGenerationPage from "./pages/00900-document-control/processes/path-generation/components/00900-path-generation-page.js";
import EntitiesActivePage from "./pages/00900-document-control/components/00900-entities-active-page.js";

// Define lazy-loaded page components (simplified)
const pageComponents = {
  "00102-administration": lazy(() =>
    import("./pages/00102-administration/components/00102-administration-page.js")
  ),
  "30145-durban": lazy(() =>
    import("./pages/30145-durban/components/30145-durban-page.js")
  ),
  // Add more as needed...
};

// Simplified dynamic loader
const DynamicSectorPageLoader = ({ activeOrganizationId, pageName: propPageName }) => {
  const { pageName: urlPageName } = useParams();
  const basePageName = propPageName || urlPageName;

  if (!basePageName) {
    return <div>Page not specified.</div>;
  }

  const LazyComponent = pageComponents[basePageName];

  if (!LazyComponent) {
    return <div>Error: Page not found.</div>;
  }

  return (
    <Suspense fallback={<div>Loading page...</div>}>
      <LazyComponent
        key={basePageName}
        activeOrganizationId={activeOrganizationId}
        pageName={basePageName}
      />
    </Suspense>
  );
};

const MemoizedDynamicLoaderWithOrgId = memo(
  ({ activeOrganizationId, ...props }) => {
    return (
      <DynamicSectorPageLoader
        {...props}
        activeOrganizationId={activeOrganizationId}
      />
    );
  }
);

// Simplified login wrapper
const LoginWrapper = () => {
  const [error, setError] = useState(null);

  const handleSubmit = async (credentials) => {
    try {
      // Simplified login logic
      console.log("[LoginWrapper] Login attempt:", credentials);
      alert("Login functionality will be restored soon!");
    } catch (err) {
      console.error("[LoginWrapper] Login failed:", err);
      setError(err.message);
      throw err;
    }
  };

  const handleError = (errorMessage) => {
    setError(errorMessage);
  };

  return (
    <LoginForm onSubmit={handleSubmit} onError={handleError} error={error} />
  );
};

const FixedApp = () => {
  const [session, setSession] = useState(null);
  const [activeOrganizationId, setActiveOrganizationId] = useState(null);

  // Simplified initialization
  useEffect(() => {
    console.log("[FixedApp] App initialized with simplified logic");
    // Remove complex async initialization that was causing issues
  }, []);

  // Wrapper component to provide navigate to Layout
  const LayoutWrapper = () => {
    return (
      <SimpleWorkingLayout>
        <Outlet />
      </SimpleWorkingLayout>
    );
  };

  const ActualAppModalProvider = AppModalProvider;

  return (
    <Router
      basename="/"
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <ActualAppModalProvider>
        <Routes>
          <Route path="/" element={<LayoutWrapper />}>
            <Route index element={<HomePage />} />
            <Route path="home" element={<HomePage />} />
            <Route path="00100-home" element={<HomePage />} />
            <Route path="login" element={<LoginWrapper />} />
            <Route path="auth-callback" element={<AuthCallbackPage />} />
            <Route path="user-management" element={<UserManagementPage />} />
            <Route path="ui-settings" element={<UISettingsPage />} />
            <Route path="llm-settings" element={<LLMSettingsPage />} />
            <Route path="modal-management" element={<ModalManagementPageWithProvider />} />
            <Route path="chatbots" element={<ChatbotManagementPage />} />
            <Route path="information-technology" element={<InformationTechnologyPageComponent />} />
            <Route path="00435-contracts-post-award" element={<ContractsPostAwardPageComponent />} />
            <Route path="document-numbering" element={<DocumentNumberingPage />} />
            <Route path="path-generation" element={<PathGenerationPage />} />
            <Route path="entities-active" element={<EntitiesActivePage />} />
            <Route path="email-management" element={<EmailManagementPageIndex />} />
            
            {/* Dynamic routes */}
            <Route
              path="pages/:pageName/*"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
          </Route>
        </Routes>
      </ActualAppModalProvider>
    </Router>
  );
};

export default FixedApp;
