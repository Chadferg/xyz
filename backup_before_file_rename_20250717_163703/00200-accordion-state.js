/**
 * Accordion State Hook
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import { useContext, useCallback } from "react";
import { AccordionContext } from "../context/00200-accordion-context.js";

export const useAccordionState = () => {
  console.log("[AccordionState] Hook called");
  
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error("[AccordionState] Hook must be used within an AccordionProvider");
  }
  
  console.log("[AccordionState] Context value:", context);
  console.log("[AccordionState] Context state:", context.state);
  console.log("[AccordionState] Context dispatch type:", typeof context.dispatch);

  const toggleSection = useCallback(
    (sectionId) => {
      console.log("[Accordion] Toggling section:", sectionId);
      context?.dispatch({ type: "TOGGLE_SECTION", payload: sectionId });
    },
    [context]
  );

  const setComponentLoaded = useCallback(
    (componentName) => {
      console.log("[Accordion] Component loaded:", componentName);
      context?.dispatch({ type: "SET_COMPONENT_LOADED", payload: componentName });
    },
    [context]
  );

  const setLoading = useCallback(
    (isLoading) => {
      console.log("[Accordion] Setting loading state:", isLoading);
      context?.dispatch({ type: "SET_LOADING", payload: isLoading });
    },
    [context]
  );

  return {
    state: context?.state || {
      activeSection: null,
      isLoading: false,
      componentsLoaded: {}
    },
    toggleSection,
    setComponentLoaded,
    setLoading,
  };
};
