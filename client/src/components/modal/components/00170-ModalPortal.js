import React from 'react';
import { createPortal } from 'react-dom';

const ModalPortal = ({ children, target = document.body }) => {
  return createPortal(children, target);
};

export default ModalPortal;
export { ModalPortal };
