import React from "react";
import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout/Layout.js";
import HomePage from "./pages/00100-home/components/00100-HomePage.js";
import { ModalProvider as AppModalProvider } from "./components/modal/context/00170-ModalProvider.js";

// Import existing page components
import ConstructionPage from "./pages/00300-construction/components/00300-construction-page.js";
import DocumentVersionManagementPage from "./pages/00900-document-control/00900-document-version-management-page.js";
import DocumentControlPage from "./pages/00900-document-control/components/00900-document-control-page.js";
import PublicRelationsPageComponent from "./pages/02100-public-relations/components/02100-public-relations-page.js";
import SafetyPage from "./pages/02400-safety/components/02400-safety-page.js";
import EthicsPage from "./pages/01100-ethics/components/01100-ethics-page.js";
import FinancePage from "./pages/01200-finance/components/01200-finance-page.js";
import ProcurementPage from "./pages/01900-procurement/components/01900-procurement-page.js";
import SupplierDirectoryPage from "./pages/01900-procurement/components/01900-supplier-directory-page.js";
import ScopeOfWorkPage from "./pages/01900-procurement/components/01900-scope-of-work-page.js";


// Import more existing page components
import EnvironmentalPage from "./pages/01000-environmental/components/01000-environmental-page.js";
import GovernancePage from "./pages/01300-governance/components/01300-governance-page.js";
import DocumentApprovalPage from "./pages/01300-governance/01300-document-approval-page.js";
import ApprovalMatrixPage from "./pages/01300-governance/01300-approval-matrix-page.js";
import ApprovalWorkflowBuilderPage from "./pages/01300-governance/processes/approval-workflow-builder/01300-approval-workflow-builder-page.js";
import FormCreationPage from "./pages/01300-governance/01300-form-creation-index.js";
import FormManagementPage from "./pages/01300-governance/01300-form-management-page.js";
import HealthPage from "./pages/01400-health/components/01400-health-page.js";
import InspectionsPage from "./pages/02400-safety/02400-inspections/index.js";
import ContractorVettingPage from "./pages/02400-safety/02400-contractor-vetting/index.js";
import FormCompletionPage from "./pages/02400-safety/02400-form-completion/index.js";
import HumanResourcesPage from "./pages/01500-human-resources/components/01500-human-resources-page.js";
import CVProcessingPage from "./pages/01500-human-resources/components/01500-cv-processing-page.js";
import LocalContentPage from "./pages/01600-local-content/components/01600-local-content-page.js";
import LogisticsPage from "./pages/01700-logistics/components/01700-logistics-page.js";
import LogisticsTrackingPage from "./pages/01700-logistics/components/01700-logistics-tracking-page.js";
import OperationsPage from "./pages/01800-operations/components/01800-operations-page.js";
import StockManagementPage from "./pages/01800-operations/components/01800-stock-management-page.js";
import MaintenanceManagementPage from "./pages/01800-operations/01800-maintenance-management-index.js";
import FuelLubricantsManagementPage from "./pages/01800-operations/01800-fuel-lubricants-index.js";
import OtherPartiesPage from "./pages/01850-other-parties/components/01850-other-parties-page.js";
import InformationTechnologyPage from "./pages/02050-information-technology/components/02050-information-technology-page.js";
import SafetyInspectionsPage from "./pages/02075-inspection/02075-index.js";
import QualityAssurancePage from "./pages/02200-quality-assurance/components/02200-quality-assurance-page.js";
import QualityControlPage from "./pages/02250-quality-control/components/02250-quality-control-page.js";
import SecurityPage from "./pages/02500-security/components/02500-security-page.js";
import LandscapingPage from "./pages/03000-landscaping/components/03000-landscaping-page.js";
import DrawingMeasurementPage from "./pages/02025-quantity-surveying/02025-index.js";
import SchedulingPage from "./pages/02035-scheduling/components/02035-scheduling-page.js";

// Import engineering discipline pages
import MechanicalEngineeringPage from "./pages/00870-mechanical-engineering/components/00870-mechanical-engineering-page.js";
import ElectricalEngineeringPage from "./pages/00860-electrical-engineering/components/00860-electrical-engineering-page.js";
import CivilEngineeringPage from "./pages/00850-civil-engineering/components/00850-civil-engineering-page.js";
import ChemicalEngineeringPage from "./pages/00835-chemical-engineering/components/00835-chemical-engineering-page.js";
import ArchitecturalPage from "./pages/00825-architectural/components/00825-architectural-page.js";

// Import director pages
import BoardOfDirectorsPage from "./pages/00880-board-of-directors/components/00880-board-of-directors-page.js";
import DirectorConstructionPage from "./pages/00882-director-construction/components/00882-director-construction-page.js";
import DirectorContractsPage from "./pages/00883-director-contracts/components/00883-director-contracts-page.js";
import DirectorEngineeringPage from "./pages/00884-director-engineering/components/00884-director-engineering-page.js";
import DirectorHSEPage from "./pages/00885-director-hse/components/00885-director-hse-page.js";
import DirectorLogisticsPage from "./pages/00886-director-logistics/components/00886-director-logistics-page.js";
import DirectorProcurementPage from "./pages/00888-director-procurement/components/00888-director-procurement-page.js";
import DirectorFinancePage from "./pages/00889-director-finance/components/00889-director-finance-page.js";
import DirectorProjectsPage from "./pages/00890-director-projects/components/00890-director-projects-page.js";

// Import other pages
import DeveloperPage from "./pages/00872-developer/components/00872-developer-page.js";
import { SalesPage } from "./pages/00875-sales/components/00875-sales-page.js";
import TenderManagementPage from "./pages/00875-sales/components/tender-management/00875-tender-management-page.js";
import TenderMonitorManagementPage from "./pages/00875-sales/components/tender-management/00875-tender-monitor-management-page.js";
import { SalesDashboardModal } from "./pages/00875-sales/components/modals/00875-SalesDashboardModal.js";
import SundryPage from "./pages/00877-sundry/components/00877-sundry-page.js";
import { ProcessEngineeringPage } from "./pages/00871-process-engineering/00871-index.js";

// Import All Documents and Email Management pages
import { ModernAllDocumentsPage } from "./pages/00200-all-documents/00200-index.js";
import EmailManagementPage from "./pages/03010-email-management/03010-index.js";

// Import Contracts pages
import { ContractsPreAwardPage } from "./pages/00425-contracts-pre-award/00425-index.js";
import { ContractsPostAwardPage } from "./pages/00435-contracts-post-award/00435-index.js";

// Import Project Controls page
import ProjectControlsPage from "./pages/02000-project-controls/02000-index.js";
import ContractsPage from "./pages/00400-contracts/00400-index.js";
import DesignPage from "./pages/00800-design/00800-index.js";
import DirectorsPage from "./pages/00880-board-of-directors/components/00880-board-of-directors-page.js";

// Import Director Project page
import DirectorProjectPage from "./pages/00895-director-project/components/00895-director-project-page.js";

// Import Administration page
import AdministrationPage from "./pages/00102-administration/components/00102-administration-page.js";

// Import Timesheet and Travel Arrangements pages
import TimesheetPage from "./pages/00106-timesheet/00106-index.js";
import TravelArrangementsPage from "./pages/00105-travel-arrangements/00105-index.js";

// Import Financial Dashboard page
import FinancialDashboardPage from "./pages/01200-finance/components/financial-dashboards/01210-financial-dashboard-page.js";
// Import Financial Management page
import FinancialManagementPage from "./pages/01200-finance/components/01200-financial-management-page.js";
// Import Petty Cash page
import PettyCashPage from "./pages/01200-finance/components/petty-cash/01200-petty-cash-page.js";

// Import Legal page
import { LegalPage } from "./pages/01750-legal/01750-index.js";

// Import User Signup and User Management pages
import { UserSignup } from "./pages/00150-user-signup/components/00150-UserSignup.js";
import ModernUserManagementPage from "./pages/00155-user-management/components/00155-modern-user-management-page.js";

// Import UI Settings, Modal Management, and Contributor Hub pages
import { UISettingsPage } from "./pages/00165-ui-settings/components/00165-UISettingsPage.js";
import ModalManagementPage from "./pages/00170-modal-management/components/00170-ModalManagementPage.js";
import EnhancedContributorHubPage from "./pages/00180-contributor-hub/00180-enhanced-contributor-hub-page.js";

// Import Accordion Management page
import AccordionManagementPage from "./pages/02050-information-technology/components/02050-accordion-management-page.js";

// Import Page Management page
import PageManagement from "./pages/02050-information-technology/components/02050-page-management.js";

// Import Prompts Management component
import PromptsManagementComponent from "./pages/02050-information-technology/components/DevSettings/PromptsManagement.jsx";

// Import External API Settings component
import ExternalApiSettings from "./pages/02050-information-technology/components/DevSettings/ExternalApiSettings.jsx";

// Import Voice Call Management component
import VoiceCallManagement from "./pages/02050-information-technology/components/DevSettings/VoiceCallManagement.jsx";

// Fallback component for pages that don't exist yet
const PlaceholderPage = ({ pageName }) => (
  <div
    style={{
      padding: "2rem",
      textAlign: "center",
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
    }}
  >
    <h1>{pageName}</h1>
    <p>This page is under development.</p>
    <p>
      The navigation is working correctly, but the page component needs to be
      created.
    </p>
    <button
      onClick={() => window.history.back()}
      style={{
        padding: "10px 20px",
        marginTop: "20px",
        backgroundColor: "#007bff",
        color: "white",
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
      }}
    >
      Go Back
    </button>
  </div>
);

function App() {
  // Add comprehensive logging for debugging
  console.log("[App] App component rendering");
  console.log("[App] Current URL:", window.location.href);
  console.log("[App] Current pathname:", window.location.pathname);
  console.log("[App] Current hash:", window.location.hash);
  console.log("[App] Router type: HashRouter");

  // Track navigation events
  React.useEffect(() => {
    console.log("[App] App component mounted");

    const handleLocationChange = () => {
      console.log("[App] Location changed:", {
        href: window.location.href,
        pathname: window.location.pathname,
        hash: window.location.hash,
        timestamp: new Date().toISOString(),
      });
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);

    return () => {
      console.log("[App] App component unmounting");
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  return (
    <AppModalProvider>
        <Router
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <Layout>
            <Routes>
              {/* Main routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/home" element={<HomePage />} />

              {/* Main section routes */}
              <Route path="/administration" element={<AdministrationPage />} />
              <Route path="/construction" element={<ConstructionPage />} />
              <Route path="/contracts" element={<ContractsPage />} />
              <Route path="/design" element={<DesignPage />} />
              <Route path="/developer" element={<DeveloperPage />} />
              <Route path="/directors" element={<DirectorsPage />} />
              <Route
                path="/document-control"
                element={<DocumentControlPage />}
              />
              <Route
                path="/document-version-management"
                element={<DocumentVersionManagementPage />}
              />
              <Route path="/environmental" element={<EnvironmentalPage />} />
              <Route path="/ethics" element={<EthicsPage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/governance" element={<GovernancePage />} />
              <Route path="/form-creation" element={<FormCreationPage />} />
              <Route path="/01300-form-creation" element={<FormCreationPage />} />
              <Route path="/form-management" element={<FormManagementPage />} />
              <Route path="/01300-form-management" element={<FormManagementPage />} />
              <Route path="/01300-document-approval" element={<DocumentApprovalPage />} />
              <Route path="/01300-approval-matrix" element={<ApprovalMatrixPage />} />
              <Route path="/01300-approval-workflow-builder" element={<ApprovalWorkflowBuilderPage />} />
              <Route path="/health" element={<HealthPage />} />
              <Route path="/inspections" element={<InspectionsPage />} />
              <Route path="/human-resources" element={<HumanResourcesPage />} />
              <Route path="/01500-human-resources" element={<HumanResourcesPage />} />
              <Route path="/cv-processing" element={<CVProcessingPage />} />
              <Route path="/local-content" element={<LocalContentPage />} />
              <Route path="/logistics" element={<LogisticsPage />} />
              <Route path="/logistics-tracking" element={<LogisticsTrackingPage />} />
              <Route path="/legal" element={<LegalPage />} />
              <Route path="/operations" element={<OperationsPage />} />
              <Route path="/stock-management" element={<StockManagementPage />} />
              <Route path="/maintenance-management" element={<MaintenanceManagementPage />} />
              <Route path="/01800-maintenance-management" element={<MaintenanceManagementPage />} />
              <Route path="/fuel-lubricants-management" element={<FuelLubricantsManagementPage />} />
              <Route path="/other-parties" element={<OtherPartiesPage />} />
              <Route path="/procurement" element={<ProcurementPage />} />
              <Route
                path="/project-controls"
                element={<ProjectControlsPage />}
              />
              <Route
                path="/information-technology"
                element={<InformationTechnologyPage />}
              />
              <Route path="/inspection" element={<SafetyInspectionsPage />} />
              <Route path="/safety-inspections" element={<SafetyInspectionsPage />} />
              <Route
                path="/public-relations"
                element={<PublicRelationsPageComponent />}
              />
              <Route
                path="/quality-assurance"
                element={<QualityAssurancePage />}
              />
              <Route path="/quality-control" element={<QualityControlPage />} />
              <Route path="/safety" element={<SafetyPage />} />
              <Route path="/form-completion" element={<FormCompletionPage />} />
              <Route path="/contractor-vetting" element={<ContractorVettingPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/landscaping" element={<LandscapingPage />} />

              {/* Sub-section routes */}
              <Route
                path="/contracts-pre-award"
                element={<ContractsPreAwardPage />}
              />
              <Route
                path="/contracts-post-award"
                element={<ContractsPostAwardPage />}
              />
              <Route
                path="/00435-contracts-post-award"
                element={<ContractsPostAwardPage />}
              />
              <Route path="/architectural" element={<ArchitecturalPage />} />
              <Route
                path="/chemical-engineering"
                element={<ChemicalEngineeringPage />}
              />
              <Route
                path="/civil-engineering"
                element={<CivilEngineeringPage />}
              />
              <Route
                path="/electrical-engineering"
                element={<ElectricalEngineeringPage />}
              />
              <Route
                path="/mechanical-engineering"
                element={<MechanicalEngineeringPage />}
              />
              <Route
                path="/process-engineering"
                element={<ProcessEngineeringPage />}
              />
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/sales/tender-management" element={<TenderManagementPage />} />
              <Route path="/sales/tender-monitoring" element={<TenderMonitorManagementPage />} />
              <Route path="/sundry" element={<SundryPage />} />
              <Route
                path="/board-of-directors"
                element={<BoardOfDirectorsPage />}
              />
              <Route
                path="/director-construction"
                element={<DirectorConstructionPage />}
              />
              <Route
                path="/director-contracts"
                element={<DirectorContractsPage />}
              />
              <Route
                path="/director-engineering"
                element={<DirectorEngineeringPage />}
              />
              <Route path="/director-hse" element={<DirectorHSEPage />} />
              <Route
                path="/director-logistics"
                element={<DirectorLogisticsPage />}
              />
              <Route
                path="/director-procurement"
                element={<DirectorProcurementPage />}
              />
              <Route
                path="/director-finance"
                element={<DirectorFinancePage />}
              />
              <Route
                path="/director-projects"
                element={<DirectorProjectsPage />}
              />
              <Route
                path="/director-project"
                element={<DirectorProjectPage />}
              />
              <Route
                path="/quantity-surveying"
                element={<DrawingMeasurementPage />}
              />
              <Route
                path="/drawing-measurements"
                element={<DrawingMeasurementPage />}
              />
              <Route
                path="/02025-quantity-surveying/components/02025-quantity-surveying-drawing-measurement-page"
                element={<DrawingMeasurementPage />}
              />
              <Route path="/scheduling" element={<SchedulingPage />} />

              {/* Utility routes */}
              <Route path="/user-signup" element={<UserSignup />} />
              <Route
                path="/user-management"
                element={<ModernUserManagementPage />}
              />
              <Route path="/ui-settings" element={<UISettingsPage />} />
              <Route
                path="/modal-management"
                element={<ModalManagementPage />}
              />
              <Route
                path="/auth-callback"
                element={<PlaceholderPage pageName="Auth Callback" />}
              />
              <Route
                path="/contributor-hub"
                element={<EnhancedContributorHubPage />}
              />
              <Route
                path="/all-documents"
                element={<ModernAllDocumentsPage />}
              />
              <Route
                path="/email-management"
                element={<EmailManagementPage />}
              />
              <Route
                path="/accordion-management"
                element={<AccordionManagementPage />}
              />
              <Route path="/timesheet" element={<TimesheetPage />} />
              <Route
                path="/travel-arrangements"
                element={<TravelArrangementsPage />}
              />
              <Route
                path="/financial-dashboard"
                element={<FinancialDashboardPage />}
              />
              <Route
                path="/01210-financial-dashboard"
                element={<FinancialDashboardPage />}
              />
              <Route
                path="/financial-management"
                element={<FinancialManagementPage />}
              />
              <Route
                path="/01200-financial-management"
                element={<FinancialManagementPage />}
              />
              <Route
                path="/petty-cash"
                element={<PettyCashPage />}
              />
              <Route
                path="/01200-petty-cash"
                element={<PettyCashPage />}
              />
              <Route
                path="/pages/02050-page-management"
                element={<PageManagement />}
              />
              <Route
                path="/information-technology/prompts-management"
                element={<PromptsManagementComponent />}
              />
              <Route
                path="/information-technology/external-api-settings"
                element={<ExternalApiSettings />}
              />
              <Route
                path="/information-technology/voice-call-management"
                element={<VoiceCallManagement />}
              />
              <Route
                path="/supplier-directory"
                element={<SupplierDirectoryPage />}
              />
              <Route
                path="/scope-of-work"
                element={<ScopeOfWorkPage />}
              />
              <Route
                path="/01900-scope-of-work"
                element={<ScopeOfWorkPage />}
              />

              <Route
                path="*"
                element={<PlaceholderPage pageName="Page Not Found" />}
              />
            </Routes>
          </Layout>
        </Router>
      </AppModalProvider>
  );
}

export default App;
