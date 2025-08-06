/**
 * Accordion Context Provider
 * 
 * Note: This project uses webpack aliases for imports.
 * Common aliases:
 * @modules - Points to src/modules
 * @common - Points to src/common
 * @components - Points to src/components
 * @pages - Points to src/pages
 */

import React, { createContext, useReducer } from 'react';

const initialState = {
  activeSections: new Set(),  // Tracks which individual sections are open (using a Set for multiple open sections)
  isMenuOpen: false,     // Tracks if the main menu is open
  isLoading: false,
  componentsLoaded: {
    background: true,
    i18n: true,
    settings: true,
    accordion: true
  }
};

export const AccordionContext = createContext(null);

function accordionReducer(state = initialState, action) {
  console.log("[AccordionContext DEBUG] ========== REDUCER START ==========");
  console.log("[AccordionContext DEBUG] Current state:", state);
  console.log("[AccordionContext DEBUG] Action:", action);
  
  let newState;
  
  switch (action.type) {
    case 'TOGGLE_MENU':
      console.log("[AccordionContext DEBUG] TOGGLE_MENU action");
      newState = {
        ...state,
        isMenuOpen: !state.isMenuOpen,
        activeSections: new Set() // Close all open sections when menu is toggled
      };
      break;

    case 'CLOSE_MENU':
      console.log("[AccordionContext DEBUG] CLOSE_MENU action");
      newState = {
        ...state,
        isMenuOpen: false,
        activeSections: new Set() // Close all open sections when menu is closed
      };
      break;

    case 'TOGGLE_SECTION':
      console.log("[AccordionContext DEBUG] TOGGLE_SECTION action");
      console.log("[AccordionContext DEBUG] Current activeSections:", state.activeSections);
      console.log("[AccordionContext DEBUG] Payload (section ID):", action.payload);
      
      const sectionId = action.payload;
      const newActiveSections = new Set(state.activeSections); // Create a new Set to ensure immutability
      
      if (newActiveSections.has(sectionId)) {
        newActiveSections.delete(sectionId); // Close section if already open
        console.log("[AccordionContext DEBUG] Closing section:", sectionId);
      } else {
        newActiveSections.add(sectionId); // Open section if closed
        console.log("[AccordionContext DEBUG] Opening section:", sectionId);
      }
      
      newState = {
        ...state,
        activeSections: newActiveSections
      };
      break;
      
    case 'SET_LOADING':
      console.log("[AccordionContext DEBUG] SET_LOADING action");
      newState = {
        ...state,
        isLoading: action.payload
      };
      break;
      
    case 'SET_COMPONENT_LOADED':
      console.log("[AccordionContext DEBUG] SET_COMPONENT_LOADED action");
      const newComponentsLoaded = {
        ...state.componentsLoaded,
        [action.payload]: true
      };
      const allLoaded = Object.values(newComponentsLoaded).every(loaded => loaded);
      newState = {
        ...state,
        componentsLoaded: newComponentsLoaded,
        isLoading: !allLoaded
      };
      break;
      
    default:
      console.log("[AccordionContext DEBUG] Unknown action type:", action.type);
      newState = state;
  }
  
  console.log("[AccordionContext DEBUG] New state:", newState);
  console.log("[AccordionContext DEBUG] ========== REDUCER END ==========");
  
  return newState;
}

export const AccordionProvider = ({ children }) => {
  // Removed logs
  
  const [state, dispatch] = useReducer(accordionReducer, initialState);
  // Removed logs

  const value = React.useMemo(() => {
    const contextValue = {
      state,
      dispatch
    };
    // Removed logs
    return contextValue;
  }, [state]);

  // Removed logs

  return (
    <AccordionContext.Provider value={value}>
      {/* Removed log */}
      {children}
    </AccordionContext.Provider>
  );
};
