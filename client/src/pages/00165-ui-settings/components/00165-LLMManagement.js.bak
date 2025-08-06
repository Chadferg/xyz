import React, { useState, useEffect } from 'react';
import { Table, Button, Tabs, Tab, Alert, Badge } from 'react-bootstrap';
import { 
  getLLMFunctions,
  createLLMFunction,
  updateLLMFunction,
  deleteLLMFunction 
} from '../../../services/llmFunctionsService';
import LLMFormModal from './00165-LLMFormModal';

const LLMManagement = () => {
  const [activeTab, setActiveTab] = useState('text');
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentModel, setCurrentModel] = useState(null);

  const functionTypes = [
    { id: 'text', name: 'Text Processing' },
    { id: 'image', name: 'Image Generation' },
    { id: 'voice', name: 'Voice Synthesis' },
    { id: 'coding', name: 'Code Generation' }
  ];

  const fetchModels = async () => {
    setLoading(true);
    try {
      const data = await getLLMFunctions(activeTab);
      setModels(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, [activeTab]);

  const handleSave = async (modelData) => {
    try {
      if (currentModel) {
        await updateLLMFunction(currentModel.id, modelData);
      } else {
        await createLLMFunction({ ...modelData, function_type: activeTab });
      }
      fetchModels();
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this model?')) {
      try {
        await deleteLLMFunction(id);
        fetchModels();
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div style={{ backgroundColor: '#FFF5E6', padding: '20px', borderRadius: '8px' }}>
      <h3 style={{ color: '#FF8C00', marginBottom: '20px' }}>LLM Management</h3>
      
      {error && <Alert variant="danger">{error}</Alert>}

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        style={{ marginBottom: '20px' }}
      >
        {functionTypes.map((type) => (
          <Tab 
            key={type.id}
            eventKey={type.id}
            title={
              <span style={{ color: '#FF8C00' }}>
                {type.name}
              </span>
            }
          />
        ))}
      </Tabs>

      <Button 
        variant="warning" 
        onClick={() => {
          setCurrentModel(null);
          setShowModal(true);
        }}
        style={{ marginBottom: '20px', backgroundColor: '#FFA500', borderColor: '#FFA500' }}
      >
        Add New Model
      </Button>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <Table striped bordered hover style={{ backgroundColor: 'white' }}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Model</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {models.map((model) => (
              <tr key={model.id}>
                <td>{model.name}</td>
                <td>{model.model_name}</td>
                <td>
                  <Badge bg={model.is_active ? 'success' : 'secondary'}>
                    {model.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td>
                  <Button 
                    variant="outline-warning" 
                    size="sm" 
                    onClick={() => {
                      setCurrentModel(model);
                      setShowModal(true);
                    }}
                    style={{ marginRight: '5px', color: '#FF8C00', borderColor: '#FF8C00' }}
                  >
                    Edit
                  </Button>
                  <Button 
                    variant="outline-danger" 
                    size="sm" 
                    onClick={() => handleDelete(model.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}

      <LLMFormModal
        show={showModal}
        onHide={() => setShowModal(false)}
        onSubmit={handleSave}
        model={currentModel}
      />
    </div>
  );
};

export default LLMManagement;
