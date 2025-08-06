import { useContext, useCallback } from 'react'; // Added useCallback
import { ModalContext } from '@components/modal/context/00170-ModalContext'; // Updated path
import { fetchModalConfiguration } from '../../../services/modalConfigService.js'; // Import the fetch function

export const useModal = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }

  const { dispatch, modalState } = context;

  // Simplified function to dispatch the OPEN_MODAL action
  // The ModalProvider is responsible for finding and rendering the component
  const openModal = useCallback((modalKey, userProps = {}) => {
    if (!modalKey) {
      console.error('[useModal] openModal requires a modalKey string.');
      return;
    }
    console.log(`[useModal] Dispatching OPEN_MODAL for key: ${modalKey} with props:`, userProps);

    // Directly dispatch the action. ModalProvider will handle loading.
    // Pass the modalKey as modalType and userProps as modalProps.
    dispatch({
      type: 'OPEN_MODAL',
      payload: { modalType: modalKey, modalProps: userProps },
    });
  }, [dispatch]); // Dependency: dispatch function from context

  // Function to dispatch the CLOSE_MODAL action
  const closeModal = useCallback(() => {
    console.log('[useModal] Dispatching CLOSE_MODAL');
    dispatch({ type: 'CLOSE_MODAL' });
  }, [dispatch]); // Dependency: dispatch function from context

  // Return the functions for components to use
  return {
    openModal,
    closeModal,
    // Expose modalState if components need to react to which modal is open
    isModalOpen: !!modalState.modalType,
    currentModalKey: modalState.modalType,
    // modalState: modalState // Expose full state if needed
  };
};

// No default export needed if named export is used consistently
// export default useModal;
