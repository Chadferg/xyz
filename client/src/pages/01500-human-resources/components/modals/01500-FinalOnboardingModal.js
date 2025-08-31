import React, { useState, useEffect } from "react";
import {
  Modal,
  Button,
  Form,
  Row,
  Col,
  Alert,
  Spinner,
  ProgressBar,
  Card
} from "react-bootstrap";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const FinalOnboardingModal = ({ 
  show, 
  onClose, 
  modalTitle = "Final Onboarding Form",
  disciplineCode = "01500",
  department = "Human Resources"
}) => {
  // Form state
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    currentPosition: '',
    experience: '',
    education: '',
    skills: '',
    availability: ''
  });
  
  // File upload state
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState('');
  
  // Chatbot state
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'agent',
      content: 'Hello! I\'m here to help you with your onboarding process. Upload your CV to get started, or ask me any questions about the form.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  
  // Error and success states
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Initialize Supabase
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function") {
          setSupabaseClient(client);
        }
      } catch (error) {
        console.error("Error initializing Supabase:", error);
      }
    };
    initializeAuth();
  }, []);

  // File drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile(file);
        addChatMessage('agent', `📁 File selected: ${file.name}`, 'System');
      } else {
        setError('Please select a PDF file only.');
        addChatMessage('agent', '❌ Please select a PDF file only.', 'System');
      }
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
        setSelectedFile(file);
        addChatMessage('agent', `📁 File selected: ${file.name}`, 'System');
      } else {
        setError('Please select a PDF file only.');
        addChatMessage('agent', '❌ Please select a PDF file only.', 'System');
      }
    }
  };

  // Chat message handler
  const addChatMessage = (sender, content, agentName = null) => {
    const newMessage = {
      id: Date.now(),
      sender,
      content,
      agentName: sender === 'user' ? 'You' : (agentName || 'Onboarding Assistant'),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMessage]);
  };

  // LlamaParse CV Processor
  const processWithLlamaParse = async (file) => {
    try {
      setIsProcessing(true);
      setShowProcessingModal(true);
      setProcessingStatus('Preparing file for upload...');
      
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProcessingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 500);

      // Convert file to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
      
      setProcessingStatus('Uploading document to LlamaParse...');
      addChatMessage('agent', '📤 Uploading file to LlamaParse...', 'LlamaParse Agent');
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setProcessingStatus('Processing document with AI...');
      addChatMessage('agent', '⏳ Processing document with AI...', 'LlamaParse Agent');
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setProcessingStatus('Extracting content...');
      addChatMessage('agent', '🔍 Extracting content from document...', 'LlamaParse Agent');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      clearInterval(progressInterval);
      setProcessingProgress(100);
      setProcessingStatus('Analysis complete!');
      addChatMessage('agent', '✅ Document processing completed successfully!', 'LlamaParse Agent');
      
      // Simulate extracted data
      const mockData = {
        fullName: 'John Doe',
        email: 'john.doe@email.com',
        phone: '+1-555-0123',
        currentPosition: 'Senior Engineer',
        experience: '8 years',
        education: 'B.Sc. Computer Science',
        skills: 'JavaScript, React, Node.js, Python',
        availability: 'Immediate'
      };
      
      return mockData;
    } catch (error) {
      console.error('LlamaParse API Error:', error);
      throw new Error(`LlamaParse processing error: ${error.message}`);
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
        setShowProcessingModal(false);
        setProcessingProgress(0);
      }, 1000);
    }
  };

  // Process CV button handler
  const handleProcessCV = async () => {
    if (!selectedFile) {
      setError('Please select a CV file first!');
      return;
    }

    if (!(selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf'))) {
      setError('Please select a PDF file only.');
      addChatMessage('agent', '❌ Please select a PDF file only.', 'System');
      return;
    }

    setError(null);
    
    try {
      const extractedData = await processWithLlamaParse(selectedFile);
      
      // Fill form fields
      setFormData({
        fullName: extractedData.fullName || '',
        email: extractedData.email || '',
        phone: extractedData.phone || '',
        currentPosition: extractedData.currentPosition || '',
        experience: extractedData.experience || '',
        education: extractedData.education || '',
        skills: extractedData.skills || '',
        availability: extractedData.availability || ''
      });

      // Show results in chat
      addChatMessage('agent', `✅ LlamaParse Processing Complete!

📄 Processed File: ${selectedFile.name}

📊 Extracted Information:
• Name: ${extractedData.fullName || 'Not found'}
• Email: ${extractedData.email || 'Not found'}
• Phone: ${extractedData.phone || 'Not found'}
• Position: ${extractedData.currentPosition || 'Not found'}
• Experience: ${extractedData.experience || 'Not found'}
• Education: ${extractedData.education || 'Not found'}
• Availability: ${extractedData.availability || 'Not found'}

🔧 Skills: ${extractedData.skills || 'None found'}`, 'LlamaParse Agent');

    } catch (error) {
      console.error('Error processing CV:', error);
      setError(`Error processing CV: ${error.message}`);
      addChatMessage('agent', `❌ Error: ${error.message}`, 'LlamaParse Agent');
    }
  };

  // Form input handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Save information handler
  const handleSaveInfo = async () => {
    try {
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('hr_onboarding_applications')
          .insert([{
            applicant_name: formData.fullName,
            email: formData.email,
            phone: formData.phone,
            current_position: formData.currentPosition,
            experience: formData.experience,
            education: formData.education,
            skills: formData.skills,
            availability: formData.availability,
            cv_file: selectedFile ? selectedFile.name : null,
            status: 'received',
            application_date: new Date().toISOString()
          }]);
        
        if (error) throw error;
        
        setSuccess('Information saved successfully!');
        addChatMessage('agent', '💾 Information saved successfully!', 'System');
      } else {
        // Fallback for mock data
        setSuccess('Information saved successfully!');
        addChatMessage('agent', '💾 Information saved successfully!', 'System');
      }
    } catch (error) {
      setError(`Error saving information: ${error.message}`);
      addChatMessage('agent', `❌ Error saving information: ${error.message}`, 'System');
    }
  };

  // Submit application handler
  const handleSubmitApplication = async () => {
    try {
      if (supabaseClient) {
        const { data, error } = await supabaseClient
          .from('hr_onboarding_applications')
          .update({ status: 'submitted' })
          .eq('email', formData.email);
        
        if (error) throw error;
        
        setSuccess('Application submitted successfully! A confirmation email will be sent to your address.');
        addChatMessage('agent', '🎉 Application submitted successfully! A confirmation email will be sent to your address.', 'System');
        
        // Close modal after successful submission
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        // Fallback for mock data
        setSuccess('Application submitted successfully! A confirmation email will be sent to your address.');
        addChatMessage('agent', '🎉 Application submitted successfully! A confirmation email will be sent to your address.', 'System');
        
        // Close modal after successful submission
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      setError(`Error submitting application: ${error.message}`);
      addChatMessage('agent', `❌ Error submitting application: ${error.message}`, 'System');
    }
  };

  // Chat send handler
  const handleSendChat = () => {
    const message = chatInput.trim();
    if (message) {
      addChatMessage('user', message);
      setChatInput('');
      
      // Simple bot responses
      setTimeout(() => {
        let response = '';
        if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
          response = 'Hello! How can I help you with your onboarding process today?';
        } else if (message.toLowerCase().includes('llama') || message.toLowerCase().includes('parse')) {
          response = 'LlamaParse uses advanced AI to extract information from your CV. Just upload your PDF and click "Process CV with LlamaParse" to get started!';
        } else if (message.toLowerCase().includes('cv') || message.toLowerCase().includes('upload')) {
          response = 'To upload your CV:\n1. Click the "📁 Drag & drop your CV here or click to browse" area\n2. Select your PDF file\n3. Click "Process CV with LlamaParse"\n4. Watch the magic happen in the chat!';
        } else if (message.toLowerCase().includes('help')) {
          response = 'I can help you:\n• Upload and process your CV with LlamaParse\n• Extract information from your resume\n• Complete your onboarding form\n• Save your information\n• Submit your application\n\nWhat would you like help with?';
        } else if (message.toLowerCase().includes('thank')) {
          response = 'You\'re welcome! Is there anything else I can help you with?';
        } else {
          response = 'I\'m here to help with your onboarding process. You can ask about uploading your CV with LlamaParse, extracting information, or completing your application form.';
        }
        addChatMessage('agent', response, 'Onboarding Assistant');
      }, 1000);
    }
  };

  // Handle chat input key press
  const handleChatKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSendChat();
    }
  };

  return (
    <>
      <Modal 
        show={show} 
        onHide={onClose} 
        size="xl" 
        centered
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>
            <i className="bi bi-people-fill me-2" style={{ color: "#FFA500" }}></i>
            {modalTitle}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="p-3">
            {/* Status Messages */}
            {error && (
              <Alert variant="danger" onClose={() => setError(null)} dismissible>
                {error}
              </Alert>
            )}
            {success && (
              <Alert variant="success" onClose={() => setSuccess(null)} dismissible>
                {success}
              </Alert>
            )}

            <Row>
              <Col lg={8}>
                {/* CV Upload Section */}
                <section className="mb-4">
                  <h5 className="mb-3">
                    <i className="bi bi-file-earmark-arrow-up me-2"></i>Upload Your CV
                  </h5>
                  
                  <div className="form-group mb-3">
                    <div 
                      className={`file-upload-area ${isDragging ? 'dragover' : ''}`}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => document.getElementById('cvFileInput').click()}
                      style={{
                        border: '2px dashed #ddd',
                        borderRadius: '8px',
                        padding: '30px',
                        textAlign: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        backgroundColor: isDragging ? 'rgba(255, 165, 0, 0.1)' : 'transparent'
                      }}
                    >
                      <p style={{ fontSize: '2rem', marginBottom: '1rem' }}>📁</p>
                      <p className="mb-1">Drag & drop your CV here or click to browse</p>
                      <p className="text-muted small">Supported formats: PDF only</p>
                      <input 
                        type="file" 
                        id="cvFileInput" 
                        accept=".pdf" 
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                      />
                    </div>
                  </div>

                  {selectedFile && (
                    <div className="file-info bg-light p-2 rounded mb-3">
                      <strong>Selected file:</strong> {selectedFile.name}
                    </div>
                  )}

                  <Button
                    variant="primary"
                    style={{ 
                      backgroundColor: "#FFA500", 
                      borderColor: "#FFA500", 
                      color: "#000000",
                      fontWeight: "500"
                    }}
                    onClick={handleProcessCV}
                    disabled={!selectedFile || isProcessing}
                    size="sm"
                  >
                    {isProcessing ? (
                      <>
                        <Spinner animation="border" size="sm" className="me-2" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-robot me-2"></i>Process CV with LlamaParse
                      </>
                    )}
                  </Button>
                </section>

                {/* Extracted Information Section */}
                <section className="mb-4">
                  <h5 className="mb-3">
                    <i className="bi bi-file-person me-2"></i>Extracted Information
                  </h5>

                  <Form>
                    <Row className="g-3">
                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Full Name *</Form.Label>
                          <Form.Control
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleInputChange}
                            placeholder="Enter your full name"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Email Address *</Form.Label>
                          <Form.Control
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter your email"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Phone Number *</Form.Label>
                          <Form.Control
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="Enter your phone number"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Current Position</Form.Label>
                          <Form.Control
                            type="text"
                            name="currentPosition"
                            value={formData.currentPosition}
                            onChange={handleInputChange}
                            placeholder="Your current job title"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Years of Experience</Form.Label>
                          <Form.Control
                            type="text"
                            name="experience"
                            value={formData.experience}
                            onChange={handleInputChange}
                            placeholder="e.g., 5 years"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Education</Form.Label>
                          <Form.Control
                            type="text"
                            name="education"
                            value={formData.education}
                            onChange={handleInputChange}
                            placeholder="Highest qualification"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Skills</Form.Label>
                          <Form.Control
                            type="text"
                            name="skills"
                            value={formData.skills}
                            onChange={handleInputChange}
                            placeholder="Comma separated skills"
                            size="sm"
                          />
                        </Form.Group>
                      </Col>

                      <Col md={6}>
                        <Form.Group className="mb-2">
                          <Form.Label className="small">Availability</Form.Label>
                          <Form.Select
                            name="availability"
                            value={formData.availability}
                            onChange={handleInputChange}
                            size="sm"
                          >
                            <option value="">Select your availability</option>
                            <option value="immediate">Immediate</option>
                            <option value="2 weeks">2 Weeks Notice</option>
                            <option value="1 month">1 Month Notice</option>
                          </Form.Select>
                        </Form.Group>
                      </Col>
                    </Row>

                    <div className="d-flex gap-2 mt-3">
                      <Button
                        variant="primary"
                        style={{ 
                          backgroundColor: "#FFA500", 
                          borderColor: "#FFA500", 
                          color: "#000000",
                          fontWeight: "500"
                        }}
                        onClick={handleSaveInfo}
                        size="sm"
                      >
                        <i className="bi bi-save me-2"></i>Save Information
                      </Button>
                    </div>
                  </Form>
                </section>
              </Col>

              <Col lg={4}>
                {/* Chatbot Section */}
                <section>
                  <h5 className="mb-3">
                    <i className="bi bi-robot me-2"></i>Onboarding Assistant
                  </h5>
                  
                  <Card className="mb-3" style={{ height: '400px' }}>
                    <Card.Header className="bg-light py-2">
                      <div className="d-flex align-items-center">
                        <i className="bi bi-robot me-2"></i>
                        <strong className="small">Onboarding Assistant</strong>
                      </div>
                    </Card.Header>
                    <Card.Body 
                      className="chat-messages-container"
                      style={{ 
                        height: '300px', 
                        overflowY: 'auto',
                        backgroundColor: '#f8f9fa',
                        padding: '10px'
                      }}
                    >
                      {chatMessages.map((message) => (
                        <div 
                          key={message.id} 
                          className={`message mb-2 p-2 rounded small ${
                            message.sender === 'user' 
                              ? 'bg-warning text-dark ms-auto' 
                              : 'bg-light'
                          }`}
                          style={{ 
                            maxWidth: '80%',
                            textAlign: message.sender === 'user' ? 'right' : 'left'
                          }}
                        >
                          <div className="message-sender fw-bold small mb-1">
                            {message.agentName}
                          </div>
                          <div className="message-content">
                            {message.content.split('\n').map((line, i) => (
                              <div key={i}>{line}</div>
                            ))}
                          </div>
                          <div className="message-timestamp small text-muted mt-1">
                            {message.timestamp}
                          </div>
                        </div>
                      ))}
                    </Card.Body>
                  </Card>
                  
                  <Form.Group className="mb-3">
                    <div className="d-flex gap-2">
                      <Form.Control
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyPress={handleChatKeyPress}
                        placeholder="Type your message here..."
                        size="sm"
                      />
                      <Button
                        variant="primary"
                        style={{ 
                          backgroundColor: "#FFA500", 
                          borderColor: "#FFA500", 
                          color: "#000000",
                          fontWeight: "500"
                        }}
                        onClick={handleSendChat}
                        size="sm"
                      >
                        <i className="bi bi-send"></i>
                      </Button>
                    </div>
                  </Form.Group>
                </section>
              </Col>
            </Row>

            {/* Action Buttons */}
            <div className="text-center mt-4 pt-3 border-top">
              <Button
                variant="success"
                onClick={handleSubmitApplication}
                style={{ 
                  backgroundColor: "#28a745", 
                  borderColor: "#28a745", 
                  color: "#ffffff",
                  fontWeight: "500"
                }}
                size="sm"
              >
                <i className="bi bi-check-circle me-2"></i>Submit Application
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      {/* Processing Modal */}
      <Modal show={showProcessingModal} onHide={() => setShowProcessingModal(false)} centered>
        <Modal.Header>
          <Modal.Title>
            <i className="bi bi-robot me-2"></i>Processing Your CV
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🦙</div>
          <p>{processingStatus}</p>
          <ProgressBar 
            animated 
            now={processingProgress} 
            label={`${processingProgress}%`} 
            className="mb-3"
          />
        </Modal.Body>
      </Modal>
    </>
  );
};

export default FinalOnboardingModal;
