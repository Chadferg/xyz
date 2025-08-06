import React, { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';

const LLMFormModal = ({ show, onHide, onSubmit, model }) => {
  const [formData, setFormData] = useState({
    name: '',
    model_name: '',
    description: '',
    api_config: {
      api_key: '',
      endpoint: '',
      version: ''
    },
    is_active: true
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (model) {
      setFormData({
        name: model.name || '',
        model_name: model.model_name || '',
        description: model.description || '',
        api_config: model.api_config || {
          api_key: '',
          endpoint: '',
          version: ''
        },
        is_active: model.is_active !== undefined ? model.is_active : true
      });
    } else {
      setFormData({
        name: '',
        model_name: '',
        description: '',
        api_config: {
          api_key: '',
          endpoint: '',
          version: ''
        },
        is_active: true
      });
    }
  }, [model]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleApiConfigChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      api_config: {
        ...prev.api_config,
        [name]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.model_name) {
      setError('Name and Model Name are required');
      return;
    }
    onSubmit(formData);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton style={{ backgroundColor: '#FFF5E6' }}>
        <Modal.Title style={{ color: '#FF8C00' }}>
          {model ? 'Edit Model' : 'Add New Model'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ backgroundColor: '#FFF5E6' }}>
        {error && <Alert variant="danger">{error}</Alert>}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Model display name"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Model Name</Form.Label>
            <Form.Control
              type="text"
              name="model_name"
              value={formData.model_name}
              onChange={handleChange}
              placeholder="Actual model identifier"
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Model description"
              rows={3}
            />
          </Form.Group>

          <h5 style={{ color: '#FF8C00', marginTop: '20px' }}>API Configuration</h5>
          
          <Form.Group className="mb-3">
            <Form.Label>API Key</Form.Label>
            <Form.Control
              type="password"
              name="api_key"
              value={formData.api_config.api_key}
              onChange={handleApiConfigChange}
              placeholder="Enter API key"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Endpoint</Form.Label>
            <Form.Control
              type="text"
              name="endpoint"
              value={formData.api_config.endpoint}
              onChange={handleApiConfigChange}
              placeholder="API endpoint URL"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Version</Form.Label>
            <Form.Control
              type="text"
              name="version"
              value={formData.api_config.version}
              onChange={handleApiConfigChange}
              placeholder="API version"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Check
              type="checkbox"
              label="Active"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
            />
          </Form.Group>

          <div className="d-flex justify-content-end">
            <Button 
              variant="secondary" 
              onClick={onHide}
              style={{ marginRight: '10px' }}
            >
              Cancel
            </Button>
            <Button 
              variant="warning" 
              type="submit"
              style={{ backgroundColor: '#FFA500', borderColor: '#FFA500' }}
            >
              {model ? 'Update' : 'Save'}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default LLMFormModal;
