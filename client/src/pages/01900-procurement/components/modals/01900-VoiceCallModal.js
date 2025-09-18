import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Container, Row, Col, Alert, Spinner, Table, Badge, Card } from 'react-bootstrap';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";
import voiceCallService from "@common/js/services/voiceCallService.js";
import './01900-VoiceCallModal.css';

const VoiceCallModal = ({ show, onHide, supplier, currentUser }) => {
  const [callData, setCallData] = useState({
    supplier_id: '',
    supplier_name: '',
    contact_person: '',
    phone: '',
    call_purpose: '',
    call_notes: '',
    documents: [],
    call_status: 'pending'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [availableDocuments, setAvailableDocuments] = useState([]);
  const [selectedDocuments, setSelectedDocuments] = useState([]);

  useEffect(() => {
    if (show && supplier) {
      setCallData({
        supplier_id: supplier.id || '',
        supplier_name: supplier.name || '',
        contact_person: supplier.contact_person || '',
        phone: supplier.phone || '',
        call_purpose: '',
        call_notes: '',
        documents: [],
        call_status: 'pending'
      });
      loadAvailableDocuments();
    }
  }, [show, supplier]);

  const loadAvailableDocuments = async () => {
    try {
      const supabaseClient = await supabaseClientModule.getSupabase();
      if (!supabaseClient) return;

      // Load documents related to this supplier or procurement
      const { data, error } = await supabaseClient
        .from('a_00900_doccontrol_documents')
        .select('*')
        .or(`supplier_id.eq.${supplier.id},discipline_code.eq.01900`)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setAvailableDocuments(data);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
    }
  };

  const handleDocumentSelect = (docId) => {
    setSelectedDocuments(prev => {
      if (prev.includes(docId)) {
        return prev.filter(id => id !== docId);
      } else {
        return [...prev, docId];
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const supabaseClient = await supabaseClientModule.getSupabase();
      if (!supabaseClient) {
        throw new Error('Supabase client not available');
      }

      const callRecord = {
        ...callData,
        user_id: currentUser?.id,
        documents: selectedDocuments,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      // Save call record to database
      const { data, error } = await supabaseClient
        .from('procurement_voice_calls')
        .insert([callRecord]);

      if (error) {
        throw new Error(error.message);
      }

      setSuccess('Call record created successfully. Initiating voice call...');
      
      // Initialize voice call service
      await voiceCallService.initialize();
      
      // Make actual voice call using Twilio service
      const callResult = await voiceCallService.makeCall(
        callData.phone,
        voiceCallService.phoneNumber || '+1987654321', // Fallback Twilio number
        callData.supplier_name,
        {
          purpose: callData.call_purpose,
          notes: callData.call_notes,
          userId: currentUser?.id,
          supplierId: callData.supplier_id
        }
      );

      if (callResult.success) {
        setSuccess('Voice call initiated successfully!');
        
        // Update call record with Twilio call SID
        if (callResult.callSid) {
          await supabaseClient
            .from('procurement_voice_calls')
            .update({ 
              call_sid: callResult.callSid,
              call_status: 'initiated',
              updated_at: new Date().toISOString()
            })
            .eq('id', data[0]?.id);
        }
        
        setIsLoading(false);
        
        // Close modal after successful call initiation
        setTimeout(() => {
          onHide();
        }, 2000);
      } else {
        throw new Error('Failed to initiate voice call');
      }

    } catch (error) {
      console.error('Error initiating voice call:', error);
      setError('Failed to initiate voice call: ' + error.message);
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCallData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <Modal 
      show={show} 
      onHide={onHide} 
      size="xl" 
      centered 
      backdrop="static" 
      keyboard={false}
      className="procurement-voice-call-modal"
    >
      <Modal.Header closeButton className="bg-primary text-white">
        <Modal.Title className="d-flex align-items-center">
          <i className="bi bi-telephone-forward me-2"></i>
          Voice Call with {supplier?.name || 'Supplier'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Container>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header className="bg-light">
                    <h6 className="mb-0">
                      <i className="bi bi-building me-2"></i>
                      Supplier Information
                    </h6>
                  </Card.Header>
                  <Card.Body>
                    <div className="mb-3">
                      <strong>Supplier Name:</strong>
                      <p className="mb-2">{supplier?.name || 'N/A'}</p>
                      
                      <strong>Contact Person:</strong>
                      <p className="mb-2">{supplier?.contact_person || 'N/A'}</p>
                      
                      <strong>Phone Number:</strong>
                      <p className="mb-2">
                        <a href={`tel:${supplier?.phone}`} className="text-decoration-none">
                          {supplier?.phone || 'N/A'}
                        </a>
                      </p>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
              
              <Col md={6}>
                <Card className="mb-4">
                  <Card.Header className="bg-light">
                    <h6 className="mb-0">
                      <i className="bi bi-telephone me-2"></i>
                      Call Details
                    </h6>
                  </Card.Header>
                  <Card.Body>
                    <Form.Group className="mb-3">
                      <Form.Label>Call Purpose *</Form.Label>
                      <Form.Select
                        name="call_purpose"
                        value={callData.call_purpose}
                        onChange={handleInputChange}
                        required
                      >
                        <option value="">Select purpose...</option>
                        <option value="price_negotiation">Price Negotiation</option>
                        <option value="contract_discussion">Contract Discussion</option>
                        <option value="delivery_schedule">Delivery Schedule</option>
                        <option value="quality_issues">Quality Issues</option>
                        <option value="payment_terms">Payment Terms</option>
                        <option value="compliance_check">Compliance Check</option>
                        <option value="follow_up">Follow-up</option>
                        <option value="other">Other</option>
                      </Form.Select>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Call Notes</Form.Label>
                      <Form.Control
                        as="textarea"
                        name="call_notes"
                        value={callData.call_notes}
                        onChange={handleInputChange}
                        rows={4}
                        placeholder="Enter notes about the call purpose, key points to discuss, etc."
                      />
                    </Form.Group>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Card className="mb-4">
              <Card.Header className="bg-light">
                <h6 className="mb-0">
                  <i className="bi bi-file-earmark-text me-2"></i>
                  Documents for Reference
                </h6>
              </Card.Header>
              <Card.Body>
                {availableDocuments.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-file-earmark-text fs-1 text-muted mb-3 d-block"></i>
                    <p className="text-muted mb-0">No documents found for this supplier.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <Table hover size="sm">
                      <thead>
                        <tr>
                          <th style={{ width: '50px' }}></th>
                          <th>Document Name</th>
                          <th>Document Type</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableDocuments.map((doc) => (
                          <tr key={doc.id}>
                            <td>
                              <Form.Check
                                type="checkbox"
                                checked={selectedDocuments.includes(doc.id)}
                                onChange={() => handleDocumentSelect(doc.id)}
                              />
                            </td>
                            <td>
                              <strong>{doc.document_name || doc.title}</strong>
                              <br />
                              <small className="text-muted">{doc.description || 'No description'}</small>
                            </td>
                            <td>
                              <Badge bg="info">
                                {doc.document_type || doc.category || 'Document'}
                              </Badge>
                            </td>
                            <td>
                              <small className="text-muted">
                                {doc.created_at ? new Date(doc.created_at).toLocaleDateString() : 'N/A'}
                              </small>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                )}
              </Card.Body>
            </Card>

            <div className="d-flex gap-2 justify-content-end">
              <Button variant="secondary" onClick={onHide} disabled={isLoading}>
                <i className="bi bi-x-circle me-2"></i>
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="primary" 
                disabled={isLoading || !callData.call_purpose}
              >
                {isLoading ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Initiating Call...
                  </>
                ) : (
                  <>
                    <i className="bi bi-telephone me-2"></i>
                    Make Voice Call
                  </>
                )}
              </Button>
            </div>
          </Form>
        </Container>
      </Modal.Body>
    </Modal>
  );
};

export default VoiceCallModal;
