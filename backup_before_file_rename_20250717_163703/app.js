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
  useLocation, // Re-added useLocation for LayoutWrapper
} from "react-router-dom";
import Layout from "./components/Layout/Layout.js";
import { getSupabase } from "@common/js/auth/00175-supabase-client.js";
import { createLegacyCompatibleNavigate } from "@common/js/utils/00200-url-utils.js";
import "@common/js/utils/00200-url-utils.js"; // Import URL utilities for global availability (side effects)
import settingsManager from "./common/js/ui/00200-ui-display-settings.js"; // Import settings manager for ImageThemeSettings
import organizationConfig from "./common/js/config/00200-organization-config.js"; // Now used for activeOrganizationId
import organisationConfig from "./common/js/config/00200-organisation-config.js"; // New organisations config for page allocation
import sectorConfig from "./common/js/config/00200-sector-config.js"; // Import sector configuration for global initialization
import langchainSettingsService from "./services/langchainSettingsService.js"; // Import LangChain settings service

// Initialize SectorConfig once at the application's entry point
// Import core page components
import HomePage from "./pages/00100-home/components/00100-HomePage.js";
import LoginForm from "@pages/00100-user-login/components/00100-LoginForm.js";
import UserManagementPage from "@pages/00155-user-management/components/00155-user-management-page.js";
import { UISettingsPage } from "@pages/00165-ui-settings/components/00165-UISettingsPage.js";
import { PageSettingsPage } from "@pages/00165-ui-settings/components/00165-PageSettingsPage.js";
import { LLMSettingsPage } from "@pages/00165-ui-settings/components/00165-LLMSettingsPage.js";
import { LangChainSettingsPage } from "@pages/00165-ui-settings/components/00165-LangChainSettingsPage.js";
import ModalManagementPageWithProvider from "@pages/00170-modal-management/components/00170-ModalManagementPage.js";
import ChatbotsPage from "@pages/02050-information-technology/components/02050-ChatbotsPage.js";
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

// Define lazy-loaded page components outside the render function
const pageComponents = {
  "00102-administration": lazy(() =>
    import("./pages/00102-administration/components/00102-administration-page.js")
  ),
  "30145-durban": lazy(() =>
    import("./pages/30145-durban/components/30145-durban-page.js")
  ),
  "00150-user-signup": lazy(
    () => import("./pages/00150-user-signup/components/00150-UserSignup.js")
  ),
  "00155-user-management": lazy(
    () =>
      import(
        "./pages/00155-user-management/components/00155-user-management-page.js"
      )
  ),
  "00165-ui-settings": lazy(() =>
    import("./pages/00165-ui-settings/components/00165-UISettingsPage.js")
  ),
  "00170-modal-management": lazy(
    () =>
      import(
        "./pages/00170-modal-management/components/00170-ModalManagementPage.js"
      )
  ),
  // "00175-password-reset": lazy(() => import("./pages/00175-password-reset/components/00175-password-reset-page.js")), // Commented out as file is missing
  "00200-commercial": lazy(
    () => import("./pages/00200-commercial/components/00200-commercial-page.js")
  ),
  "00300-construction": lazy(
    () =>
      import("./pages/00300-construction/components/00300-construction-page.js")
  ),
  "00425-contracts-pre-award": lazy(
    () =>
      import(
        "./pages/00425-contracts-pre-award/components/00425-contracts-pre-award-page.js"
      )
  ),
  "00435-contracts-post-award": lazy(
    () =>
      import(
        "./pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js"
      )
  ),
  "00825-architectural": lazy(
    () =>
      import(
        "./pages/00825-architectural/components/00825-architectural-page.js"
      )
  ),
  "00835-chemical-engineering": lazy(
    () =>
      import(
        "./pages/00835-chemical-engineering/components/00835-chemical-engineering-page.js"
      )
  ),
  "00850-civil-engineering": lazy(
    () =>
      import(
        "./pages/00850-civil-engineering/components/00850-civil-engineering-page.js"
      )
  ),
  "00860-electrical-engineering": lazy(
    () =>
      import(
        "./pages/00860-electrical-engineering/components/00860-electrical-engineering-page.js"
      )
  ),
  "00870-mechanical-engineering": lazy(
    () =>
      import(
        "./pages/00870-mechanical-engineering/components/00870-mechanical-engineering-page.js"
      )
  ),
  "00872-developer": lazy(
    () => import("./pages/00872-developer/components/00872-developer-page.js")
  ),
  "00875-sales": lazy(
    () => import("./pages/00875-sales/components/00875-sales-page.js")
  ),
  "00877-sundry": lazy(
    () => import("./pages/00877-sundry/components/00877-sundry-page.js")
  ),
  "00880-board-of-directors": lazy(
    () =>
      import(
        "./pages/00880-board-of-directors/components/00880-board-of-directors-page.js"
      )
  ),
  "00882-director-construction": lazy(
    () =>
      import(
        "./pages/00882-director-construction/components/00882-director-construction-page.js"
      )
  ),
  "00883-director-contracts": lazy(
    () =>
      import(
        "./pages/00883-director-contracts/components/00883-director-contracts-page.js"
      )
  ),
  "00884-director-engineering": lazy(
    () =>
      import(
        "./pages/00884-director-engineering/components/00884-director-engineering-page.js"
      )
  ),
  "00889-director-finance": lazy(
    () =>
      import(
        "./pages/00889-director-finance/components/00889-director-finance-page.js"
      )
  ),
  "00885-director-hse": lazy(
    () =>
      import("./pages/00885-director-hse/components/00885-director-hse-page.js")
  ),
  "00886-director-logistics": lazy(
    () =>
      import(
        "./pages/00886-director-logistics/components/00886-director-logistics-page.js"
      )
  ),
  "00888-director-procurement": lazy(
    () =>
      import(
        "./pages/00888-director-procurement/components/00888-director-procurement-page.js"
      )
  ),
  "00890-director-projects": lazy(
    () =>
      import(
        "./pages/00890-director-projects/components/00890-director-projects-page.js"
      )
  ),
  "00895-director-project": lazy(
    () =>
      import(
        "./pages/00895-director-project/components/00895-director-project-page.js"
      )
  ),
  "00900-document-control": lazy(
    () =>
      import(
        "./pages/00900-document-control/components/00900-document-control-page.js"
      )
  ),
  "0200-all-documents": lazy(
    () => import("./pages/0200-all-documents/components/0200-modern-all-documents-page.js")
  ),
  "01000-environmental": lazy(
    () =>
      import(
        "./pages/01000-environmental/components/01000-environmental-page.js"
      )
  ),
  "01100-ethics": lazy(
    () => import("./pages/01100-ethics/components/01100-ethics-page.js")
  ),
  "01200-finance": lazy(
    () => import("./pages/01200-finance/components/01200-finance-page.js")
  ),
  "01300-governance": lazy(
    () => import("./pages/01300-governance/components/01300-governance-page.js")
  ),
  "01400-health": lazy(
    () => import("./pages/01400-health/components/01400-health-page.js")
  ),
  "01500-human-resources": lazy(
    () =>
      import(
        "./pages/01500-human-resources/components/01500-human-resources-page.js"
      )
  ),
  "01600-local-content": lazy(
    () =>
      import(
        "./pages/01600-local-content/components/01600-local-content-page.js"
      )
  ),
  "01750-legal": lazy(
    () => import("./pages/01750-legal/components/01750-legal-page.js")
  ),
  "01700-logistics": lazy(
    () => import("./pages/01700-logistics/components/01700-logistics-page.js")
  ),
  "01800-operations": lazy(
    () => import("./pages/01800-operations/components/01800-operations-page.js")
  ),
  "01850-other-parties": lazy(
    () =>
      import(
        "./pages/01850-other-parties/components/01850-other-parties-page.js"
      )
  ),
  "01900-procurement": lazy(
    () =>
      import("./pages/01900-procurement/components/01900-procurement-page.js")
  ),
  "02025-quantity-surveying": lazy(
    () =>
      import(
        "./pages/02025-quantity-surveying/components/02025-quantity-surveying-page.js"
      )
  ),
  "02035-scheduling": lazy(
    () => import("./pages/02035-scheduling/components/02035-scheduling-page.js")
  ),
  "02050-information-technology": lazy(
    () =>
      import(
        "./pages/02050-information-technology/components/02050-information-technology-page.js"
      )
  ),
  "02075-inspection": lazy(
    () => import("./pages/02075-inspection/components/02075-inspection-page.js")
  ),
  "02100-public-relations": lazy(
    () =>
      import(
        "./pages/02100-public-relations/components/02100-public-relations-page.js"
      )
  ),
  "02200-quality-assurance": lazy(
    () =>
      import(
        "./pages/02200-quality-assurance/components/02200-quality-assurance-page.js"
      )
  ),
  "02250-quality-control": lazy(
    () =>
      import(
        "./pages/02250-quality-control/components/02250-quality-control-page.js"
      )
  ),
  "02400-safety": lazy(
    () => import("./pages/02400-safety/components/02400-safety-page.js")
  ),
  "02500-security": lazy(
    () => import("./pages/02500-security/components/02500-security-page.js")
  ),
  "03000-landscaping": lazy(
    () =>
      import("./pages/03000-landscaping/components/03000-landscaping-page.js")
  ),
  "20095-project-controls": lazy(
    () =>
      import("./pages/20095-project-controls/components/20095-project-controls-page.js")
  ),
  "30145-durban": lazy(
    () =>
      import("./pages/30145-durban/components/30145-durban-page.js")
  ),
};

// Dynamic loader for sector-specific pages
const DynamicSectorPageLoader = ({
  activeOrganizationId,
  pageName: propPageName,
}) => {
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

// New: Memoized wrapper for DynamicSectorPageLoader, defined outside App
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

// Login wrapper component
const LoginWrapper = () => {
  const [error, setError] = useState(null); // Keep local error for immediate feedback if needed

  const handleSubmit = async (credentials) => {
    try {
      const supabase = await getSupabase();
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        });

      if (signInError) throw signInError;

      console.log("[LoginWrapper] Login successful:", data);
      // Navigation is handled by onAuthStateChange in App
    } catch (err) {
      console.error("[LoginWrapper] Login failed:", err);
      setError(err.message); // Set local error state
      throw err; // Re-throw for LoginForm to handle if it has its own error display
    }
  };

  const handleError = (errorMessage) => {
    // This prop might be redundant if LoginForm handles its own errors based on submit failure
    setError(errorMessage);
  };

  // If LoginForm displays its own errors based on the re-thrown error from onSubmit, `error` state here might just be for logging or a generic banner
  return (
    <LoginForm onSubmit={handleSubmit} onError={handleError} error={error} />
  ); // Optionally pass error back to LoginForm if it can display it
};

const App = () => {
  const [session, setSession] = useState(null);
  const [activeOrganizationId, setActiveOrganizationId] = useState(() => {
    // Initialize with a default organization ID from config, if available
    return organizationConfig?.defaultOrganizationId || null;
  });

  // Effect for initializing sector and organization configurations on app startup
  useEffect(() => {
    (async () => {
      try {
        // Initialize sector configuration from API (will use saved settings or default to all sectors)
        await sectorConfig.initialize();

        // Initialize organization configuration from API (will use saved settings or default to all organizations)
        await organizationConfig.initialize();
        
        // Initialize new organisation configuration from API (will use saved settings or default to all organisations)
        await organisationConfig.initialize();
        
        // Initialize LangChain settings service
        await langchainSettingsService.initialize();
        
      } catch (error) {
        console.error("Error initializing configurations:", error);
      }
    })();
  }, []); // Run once on app startup

  // Effect for Supabase auth state
  useEffect(() => {
    const fetchSession = async () => {
      const supabase = await getSupabase();
      const { data: { session: currentSession } = {} } =
        await supabase.auth.getSession();
      setSession(currentSession);
    };

    fetchSession();

    const setupAuthListener = async () => {
      const supabase = await getSupabase();
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, newSession) => {
        // Compare relevant parts of the session to prevent unnecessary re-renders
        const currentUserId = session?.user?.id;
        const newUserId = newSession?.user?.id;
        const currentAccessToken = session?.access_token;
        const newAccessToken = newSession?.access_token;

        if (
          currentUserId !== newUserId ||
          currentAccessToken !== newAccessToken
        ) {
          setSession(newSession);
        }
      });
      return () => subscription?.unsubscribe();
    };

    const authListenerCleanupPromise = setupAuthListener();

    return () => {
      authListenerCleanupPromise.then((cleanup) => cleanup && cleanup());
    };
  }, []);

  // Effect to update activeOrganizationId based on session
  useEffect(() => {
    if (session) {
      // Example logic: get org ID from user metadata or fallback to default
      const userOrgId = session.user?.app_metadata?.organization_id;
      setActiveOrganizationId(
        userOrgId || organizationConfig.defaultOrganizationId || null
      );
    } else {
      // No session, use a public/default organization ID or null
      setActiveOrganizationId(
        organizationConfig.publicOrganizationId ||
          organizationConfig.defaultOrganizationId ||
          null
      );
    }
  }, [session]); // Re-run when session changes

  // Wrapper component to provide navigate to Layout
  // AppModalProvider is removed from here; it wraps <Routes> now.
  const LayoutWrapper = () => {
    const navigate = useNavigate();
    const legacyCompatibleNavigate = useCallback(
      (path, options) =>
        createLegacyCompatibleNavigate(navigate)(path, options),
      [navigate]
    );
    return (
      <Layout navigate={legacyCompatibleNavigate}>
        <Outlet /> {/* Outlet renders the nested routes */}
      </Layout>
    );
  };

  const ActualAppModalProvider = AppModalProvider;

  return (
    <Router
      basename="/"
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      {/* AppModalProvider should wrap all routes if modals can appear anywhere */}
      <ActualAppModalProvider>
        <Routes>
          {/* Layout wraps all main application routes */}
          <Route path="/" element={<LayoutWrapper />}>
            <Route index element={<HomePage />} />
            <Route path="home" element={<HomePage />} />
            <Route path="00100-home" element={<HomePage />} />
            <Route path="home/0100-home" element={<HomePage />} />
            <Route path="home/00100-home" element={<HomePage />} />
            <Route
              path="home/image-theme-settings"
              element={<ThemeSettings settingsManager={settingsManager} />}
            />
            <Route
              path="home/information-technology/00100-home"
              element={<HomePage />}
            />
            <Route
              path="home/information-technology/:pageName"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route path="login" element={<LoginWrapper />} />
            <Route path="auth-callback" element={<AuthCallbackPage />} />
            <Route path="user-management" element={<UserManagementPage />} />
            <Route path="ui-settings" element={<UISettingsPage />} />
            <Route path="0165-ui-settings" element={<UISettingsPage />} />
            <Route path="0165-user-settings" element={<UISettingsPage />} />
            <Route path="page-settings" element={<PageSettingsPage />} />
            <Route path="00165-page-settings" element={<PageSettingsPage />} />
            <Route path="llm-settings" element={<LLMSettingsPage />} />
            <Route path="00165-llm-settings" element={<LLMSettingsPage />} />
            <Route path="langchain-settings" element={<LangChainSettingsPage />} />
            <Route path="00165-langchain-settings" element={<LangChainSettingsPage />} />
            <Route path="information-technology/02050-llm-settings" element={<LLMSettingsPage />} />
            <Route
              path="information-technology/02050-ocr-settings"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <OCRSettingsConfig />
                </Suspense>
              }
            />
            <Route
              path="modal-management"
              element={<ModalManagementPageWithProvider />}
            />
            <Route path="0170-modal-management" element={<ModalManagementPageWithProvider />} />
            <Route path="chatbots" element={<ChatbotsPage />} />
            <Route path="2050-chatbots" element={<ChatbotsPage />} />
            <Route path="2050-image-theme-settings" element={<ThemeSettings settingsManager={settingsManager} />} />
            <Route
              path="information-technology/sector-management"
              element={<SectorManagementPage />}
            />
            <Route
              path="information-technology/sector-management/02050-sector-management"
              element={<SectorManagementPage />}
            />
            <Route
              path="information-technology/organization-management"
              element={<OrganizationManagementPage />}
            />
            <Route
              path="information-technology/organization-and-sector-management" 
              element={<OrganizationAndSectorManagementPage />}
            />
            <Route
              path="sector-management"
              element={<SectorManagementPage />}
            />
            <Route
              path="image-theme-settings"
              element={<ThemeSettings settingsManager={settingsManager} />}
            />
            <Route
              path="30145-durban"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="30145-durban"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="durban"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="30145-durban"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            {/* Dynamic route for sector-specific pages, now passes activeOrganizationId */}
            <Route
              path="pages/:pageName/*"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />

            {/* Fallback/convenience routes, now pass activeOrganizationId */}
            <Route
              path="administration"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00102-administration"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="commercial"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00200-commercial"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="construction"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00300-construction"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="contracts-pre-award"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00425-contracts-pre-award"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="contracts-post-award"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00435-contracts-post-award"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="00435-contracts-post-award"
              element={<ContractsPostAwardPageComponent />}
            />
            <Route
              path="architectural"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00825-architectural"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="chemical-engineering"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00835-chemical-engineering"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="civil-engineering"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00850-civil-engineering"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="electrical-engineering"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00860-electrical-engineering"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="mechanical-engineering"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00870-mechanical-engineering"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="developer"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00872-developer"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="sales"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00875-sales"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="sundry"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00877-sundry"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="board-of-directors"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00880-board-of-directors"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-construction"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00882-director-construction"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-contracts"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00883-director-contracts"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-engineering"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00884-director-engineering"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-finance"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00889-director-finance"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-hse"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00885-director-hse"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-logistics"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00886-director-logistics"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-procurement"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00888-director-procurement"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-projects"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00890-director-projects"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="director-project"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00895-director-project"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="document-control"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="00900-document-control"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="0200-all-documents"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="0200-all-documents"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="all-documents"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="0200-all-documents"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="environmental"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01000-environmental"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="ethics"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01100-ethics"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="finance"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01200-finance"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="governance"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01300-governance"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="health"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01400-health"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="human-resources"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01500-human-resources"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="local-content"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01600-local-content"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="legal"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01750-legal"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="logistics"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01700-logistics"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="operations"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01800-operations"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="other-parties"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01850-other-parties"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="procurement"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="01900-procurement"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="quantity-surveying"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02025-quantity-surveying"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="scheduling"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02035-scheduling"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="information-technology"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <InformationTechnologyPageComponent />
                </Suspense>
              }
            />
            <Route
              path="ocr-settings"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <OCRSettingsConfig />
                </Suspense>
              }
            />
            <Route
              path="document-numbering"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <DocumentNumberingPage />
                </Suspense>
              }
            />
            <Route
              path="02050-document-numbering"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <DocumentNumberingPage />
                </Suspense>
              }
            />
            <Route
              path="path-generation"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <PathGenerationPage />
                </Suspense>
              }
            />
            <Route
              path="00900-path-generation"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <PathGenerationPage />
                </Suspense>
              }
            />
            <Route
              path="00900-document-control/processes/path-generation"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <PathGenerationPage />
                </Suspense>
              }
            />
            <Route
              path="00900-document-control/processes/document-numbering"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <DocumentNumberingPage />
                </Suspense>
              }
            />
            <Route
              path="entities-active"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <EntitiesActivePage />
                </Suspense>
              }
            />
            <Route
              path="00900-entities-active"
              element={
                <Suspense fallback={<div>Loading...</div>}>
                  <EntitiesActivePage />
                </Suspense>
              }
            />
            <Route
              path="inspection"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02075-inspection"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="public-relations"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02100-public-relations"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="quality-assurance"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02200-quality-assurance"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="quality-control"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02250-quality-control"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="safety"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02400-safety"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="security"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="02500-security"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="landscaping"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="03000-landscaping"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="project-controls"
              element={
                <MemoizedDynamicLoaderWithOrgId
                  pageName="20095-project-controls"
                  activeOrganizationId={activeOrganizationId}
                />
              }
            />
            <Route
              path="email-management"
              element={<EmailManagementPageIndex />}
            />
          </Route>
        </Routes>
      </ActualAppModalProvider>
    </Router>
  );
};

export default App;
