import React from "react";
import { Modal } from "react-bootstrap";
import SupplierDirectoryPage from "../01900-supplier-directory.js";

const SupplierDirectoryModal = ({ show, onHide, modalTitle }) => {
  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      className="supplier-directory-modal"
      backdrop="static"
      keyboard={false}
    >
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-people me-2"></i>
          {modalTitle || "Supplier Directory"}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0" style={{ maxHeight: "85vh", overflowY: "auto" }}>
        <SupplierDirectoryPage />
      </Modal.Body>
      <style jsx>{`
        .supplier-directory-modal .modal-dialog {
          max-width: 95vw;
          width: 95vw;
          margin: 1rem auto;
        }
        
        .supplier-directory-modal .modal-content {
          border: none;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        }
        
        .supplier-directory-modal .modal-header {
          background: linear-gradient(135deg, #FFA500 0%, #FF8C00 100%) !important;
          border-radius: 12px 12px 0 0;
          border-bottom: none;
          padding: 1rem 1.5rem;
        }
        
        .supplier-directory-modal .modal-title {
          color: #000000 !important;
          font-weight: 600;
          font-size: 1.25rem;
        }
        
        .supplier-directory-modal .btn-close {
          filter: invert(1);
          opacity: 0.8;
        }
        
        .supplier-directory-modal .btn-close:hover {
          opacity: 1;
        }
        
        .supplier-directory-modal .modal-body {
          padding: 0 !important;
          background: #f9fafb;
        }
        
        /* Ensure proper scrolling */
        .supplier-directory-modal .modal-body::-webkit-scrollbar {
          width: 8px;
        }
        
        .supplier-directory-modal .modal-body::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .supplier-directory-modal .modal-body::-webkit-scrollbar-thumb {
          background: #FFA500;
          border-radius: 4px;
        }
        
        .supplier-directory-modal .modal-body::-webkit-scrollbar-thumb:hover {
          background: #FF8C00;
        }
        
        /* Responsive adjustments */
        @media (max-width: 768px) {
          .supplier-directory-modal .modal-dialog {
            max-width: 100vw;
            width: 100vw;
            margin: 0;
            height: 100vh;
          }
          
          .supplier-directory-modal .modal-content {
            height: 100vh;
            border-radius: 0;
          }
          
          .supplier-directory-modal .modal-header {
            border-radius: 0;
          }
          
          .supplier-directory-modal .modal-body {
            max-height: calc(100vh - 70px);
          }
        }
      `}</style>
    </Modal>
  );
};

export default SupplierDirectoryModal;
