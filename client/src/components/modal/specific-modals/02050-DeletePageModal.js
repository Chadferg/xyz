import React, { useState, useEffect } from "react";
import { createPortal } from 'react-dom';
import { Modal, Button, Form, Alert, Spinner } from "react-bootstrap";

const DeletePageModal = ({ show, handleClose, handleDelete, loading, error }) => {
  const [pagePrefix, setPagePrefix] = useState("");

  useEffect(() => {
    if (!show) {
      setPagePrefix(""); // Clear input when modal closes
    }
  }, [show]);

  const handleSubmit = () => {
    console.log("[DeletePageModal] handleSubmit called");
    console.log("[DeletePageModal] pagePrefix:", pagePrefix);
    console.log("[DeletePageModal] pagePrefix length:", pagePrefix.length);
    console.log("[DeletePageModal] pagePrefix type:", typeof pagePrefix);
    
    if (!pagePrefix) {
      console.log("[DeletePageModal] Validation failed - no page prefix entered");
      alert("Please enter a page prefix to delete.");
      return;
    }
    
    if (pagePrefix.length !== 5) {
      console.log("[DeletePageModal] Validation failed - page prefix length is not 5");
      alert("Page prefix must be exactly 5 digits.");
      return;
    }
    
    const payload = { pagePrefix };
    console.log("[DeletePageModal] Final payload:", JSON.stringify(payload, null, 2));
    console.log("[DeletePageModal] Calling handleDelete with payload");
    
    handleDelete(payload);
  };

  // Don't render anything if modal should not be shown
  if (!show) return null;

  return createPortal(
    <>
      <style>
        {`
          .custom-positioned-modal {
            position: fixed;
            top: 10vh;
            left: 50%;
            transform: translateX(-50%);
            width: 90vw;
            max-width: 1200px;
            max-height: 85vh;
            margin: 0;
            z-index: 1055;
          }
          
          .custom-positioned-modal .modal-content {
            height: 100%;
            display: flex;
            flex-direction: column;
          }
          
          .custom-positioned-modal .modal-body {
            flex: 1;
            overflow-y: auto;
            max-height: calc(85vh - 120px);
            padding: 1.5rem;
          }
          
          .custom-positioned-modal .modal-header,
          .custom-positioned-modal .modal-footer {
            flex-shrink: 0;
          }
          
          @media (max-width: 768px) {
            .custom-positioned-modal {
              top: 5vh;
              width: 95vw;
              max-height: 90vh;
            }
            
            .custom-positioned-modal .modal-body {
              max-height: calc(90vh - 120px);
              padding: 1rem;
            }
          }
        `}
      </style>
      <Modal 
        show={show} 
        onHide={handleClose} 
        size="xl" 
        backdrop="static" 
        keyboard={false}
        dialogClassName="custom-positioned-modal"
      >
        <Modal.Header closeButton style={{ backgroundColor: 'white', color: 'black', borderBottom: '1px solid #FF8C00' }}>
          <Modal.Title>
            <i className="bi bi-trash me-2"></i>
            Delete Page
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ backgroundColor: 'white' }}>
          {error && <Alert style={{ backgroundColor: '#FFE4B5', color: 'black', border: '1px solid #FF8C00' }}>{error}</Alert>}
          <p>
            Enter the 5-digit numeric prefix of the page you wish to delete (e.g.,{" "}
            <code>00100</code> for <code>00100-HomePage.js</code>).
          </p>
          <p className="text-danger">
            <strong>Warning:</strong> This action is irreversible and will
            permanently delete the page files and remove its references from the
            system.
          </p>
          <Form.Group className="mb-3">
            <Form.Label>Page Prefix (5-digits)</Form.Label>
            <Form.Control
              type="text"
              placeholder="e.g., 00100"
              value={pagePrefix}
              onChange={(e) => setPagePrefix(e.target.value)}
              maxLength={5}
              isInvalid={pagePrefix.length > 0 && pagePrefix.length !== 5}
            />
            <Form.Control.Feedback type="invalid">
              Page prefix must be exactly 5 digits.
            </Form.Control.Feedback>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer className="d-flex justify-content-between">
          <div>
            {/* No Reset button for Delete Modal */}
          </div>
          <div>
            <Button onClick={handleClose} disabled={loading} className="me-2" style={{
              backgroundColor: '#FFE4B5',
              color: 'black',
              border: '1px solid #FF8C00'
            }}>
              <i className="bi bi-x-circle me-2"></i>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              disabled={loading || !pagePrefix || pagePrefix.length !== 5}
              style={{
                backgroundColor: '#FFE4B5',
                color: 'black',
                border: '1px solid #FF8C00'
              }}
            >
              {loading ? (
                <>
                  <Spinner
                    as="span"
                    animation="border"
                    size="sm"
                    role="status"
                    aria-hidden="true"
                  />{" "}
                  Deleting...
                </>
              ) : (
                <>
                  <i className="bi bi-trash me-2"></i>
                  Delete Page
                </>
              )}
            </Button>
          </div>
        </Modal.Footer>
      </Modal>
    </>,
    document.body
  );
};

export default DeletePageModal;
