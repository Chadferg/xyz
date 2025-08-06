import { useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';

// Portal component to render modals outside the main app hierarchy
export const ModalPortal = ({ children }) => {
  // Use a ref to hold the portal DOM element
  const elRef = useRef(null);
  if (!elRef.current) {
    // Create a div element if it doesn't exist
    elRef.current = document.createElement('div');
    // Add a class or ID for potential styling or identification
    elRef.current.setAttribute('id', 'modal-portal-container');
  }

  useEffect(() => {
    // Get the portal element from the ref
    const modalRoot = elRef.current;
    // Append the portal element to the body when the component mounts
    document.body.appendChild(modalRoot);

    // Cleanup function: remove the portal element from the body when the component unmounts
    return () => {
      document.body.removeChild(modalRoot);
    };
  }, []); // Empty dependency array ensures this effect runs only once on mount/unmount

  // Use ReactDOM.createPortal to render children into the portal element
  return ReactDOM.createPortal(children, elRef.current);
};

export default ModalPortal;
