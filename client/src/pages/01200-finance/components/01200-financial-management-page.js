import React, { useState, useEffect } from "react";
import {
  // ✅ HYBRID BOOTSTRAP ARCHITECTURE - Safe Bootstrap Components
  Container,
  Row,
  Col,
  Card,
  Accordion,
  Table,
  Alert,
  Spinner,
  Toast,
  ToastContainer,
  Tabs,
  Tab,
  // ✅ KEEP: Form components (customizable, can enhance later)
  Form,
  InputGroup,
  // ✅ SAFE: Badge component (low interference)
  Badge,
  // ❌ CONVERTED: Buttons, Modals, Dropdowns → Pure CSS/HTML
} from "react-bootstrap";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

const FinancialManagementPage = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        console.log("[FinancialManagementPage DEBUG] BEFORE settingsManager.initialize()");
        await settingsManager.initialize();
        console.log("[FinancialManagementPage DEBUG] AFTER settingsManager.initialize()");
        setIsSettingsInitialized(true);
      } catch (error) {
        console.error("[FinancialManagementPage] Settings initialization failed:", error);
      }
    };
    init();
  }, []);

  if (!isSettingsInitialized) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </Container>
    );
  }

  return (
    <AccordionProvider>
      <AccordionComponent settingsManager={settingsManager} />
    </AccordionProvider>
  );
};

export default FinancialManagementPage;
