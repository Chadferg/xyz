import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AccordionProvider } from '@modules/accordion/context/00200-accordion-context.js';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';
import { ModalProvider } from '@components/modal/context/00170-ModalProvider.js';
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { AppModal } from '@components/modal/components/00170-Modal.js'; // Assuming this is the generic modal component

const PAGE_COMPONENT_NAME = ({ activeOrganizationId }) => {
  const { openModal, closeModal, modalContent, modalProps } = useModal();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const initPage = async () => {
      console.log("[PAGE_COMPONENT_NAME] Component mounting - setting title and resetting state");
      document.title = "PAGE_TITLE";

      // Initialize settings manager and apply settings
      await settingsManager.initialize();
      await settingsManager.applySettings();
      setIsInitialized(true);
    };

    initPage();

    return () => {
      console.log("[PAGE_COMPONENT_NAME] Component unmounting");
      // Clean up any page-specific state or effects here if necessary
    };
  }, [activeOrganizationId]); // Re-run if activeOrganizationId changes

  if (!isInitialized) {
    return <div>Loading PAGE_TITLE...</div>;
  }

  return (
    <div className="page-container PAGE_PREFIX-PAGE_NAME-page">
      <div className="page-background"></div>
      <div className="content-container">
        <h1>PAGE_TITLE</h1>
        <p>This is the PAGE_TITLE page content.</p>
        {/* Add your page-specific UI elements here */}
      </div>
      {modalContent && (
        <AppModal show={true} onHide={closeModal} {...modalProps}>
          {modalContent}
        </AppModal>
      )}
    </div>
  );
};

// Render the React component
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <ModalProvider>
        <AccordionProvider>
          <PAGE_COMPONENT_NAME />
        </AccordionProvider>
      </ModalProvider>
    </React.StrictMode>
  );
}

export default PAGE_COMPONENT_NAME;
