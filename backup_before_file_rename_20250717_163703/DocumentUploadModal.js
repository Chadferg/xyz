import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  LinearProgress,
  Alert
} from '@mui/material';
import { uploadDocument } from '@common/js/utils/document-upload-service.js';
// Using text symbols instead of @mui/icons-material
const UploadIcon = () => <span>☁️</span>;
const DocumentIcon = () => <span>📄</span>;

const DocumentUploadModal = ({ onClose, inline = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category_id: '',
    status: 'draft',
    version: '1.0',
    file: null
  });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');

  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const stores = await getDocumentStores();
        setCategories(stores);
      } catch (error) {
        console.error('Failed to fetch document categories:', error);
      }
    };
    fetchCategories();
  }, []);

  const documentStatuses = [
    { value: 'draft', label: 'Draft' },
    { value: 'review', label: 'Under Review' },
    { value: 'approved', label: 'Approved' },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setFormData(prev => ({
        ...prev,
        file: file,
        title: prev.title || file.name.split('.')[0] // Auto-fill title if empty
      }));
      setError('');
    }
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.title.trim()) {
      setError('Document title is required');
      return;
    }
    if (!formData.category_id) {
      setError('Category selection is required');
      return;
    }
    if (!formData.file) {
      setError('Please select a file to upload');
      return;
    }

    setUploading(true);
    setError('');

    try {
      // Use the new upload service
      const result = await uploadDocument(formData.file, {
        title: formData.title,
        description: formData.description,
        category_id: formData.category_id,
        additionalMetadata: {
          status: formData.status,
          version: formData.version
        }
      });
      
      console.log('Document uploaded successfully:', result);
      alert('Document uploaded successfully!');
      onClose();
    } catch (err) {
      console.error('Document upload failed:', err);
      setError(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
      setUploadProgress(0); // Reset progress
    }
  };

  const content = (
    <Box sx={{ p: inline ? 0 : 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Document Information
        </Typography>
        
        <TextField
          fullWidth
          label="Document Title"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          margin="normal"
          required
        />
        
        <TextField
          fullWidth
          label="Description"
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          margin="normal"
          multiline
          rows={3}
        />
        
        <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Category *</InputLabel>
            <Select
              value={formData.category_id}
              label="Category *"
              onChange={(e) => handleInputChange('category_id', e.target.value)}
            >
              {categories.map((category) => (
                <MenuItem key={category.id} value={category.id}>
                  {category.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.status}
              label="Status"
              onChange={(e) => handleInputChange('status', e.target.value)}
            >
              {documentStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            label="Version"
            value={formData.version}
            onChange={(e) => handleInputChange('version', e.target.value)}
            sx={{ minWidth: 120 }}
          />
        </Box>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          File Upload
        </Typography>
        
        <Paper
          sx={{
            p: 3,
            border: '2px dashed #ccc',
            textAlign: 'center',
            cursor: 'pointer',
            '&:hover': {
              borderColor: 'primary.main',
              backgroundColor: 'action.hover'
            }
          }}
          onClick={() => document.getElementById('file-input').click()}
        >
          <input
            id="file-input"
            type="file"
            hidden
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
          />
          
          {formData.file ? (
            <Box>
              <DocumentIcon sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                {formData.file.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {(formData.file.size / 1024 / 1024).toFixed(2)} MB
              </Typography>
              <Typography variant="body2" color="primary" sx={{ mt: 1 }}>
                Click to change file
              </Typography>
            </Box>
          ) : (
            <Box>
              <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography variant="h6" gutterBottom>
                Click to select a file
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Supported formats: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT
              </Typography>
            </Box>
          )}
        </Paper>
      </Box>

      {uploading && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" gutterBottom>
            Uploading... {uploadProgress}%
          </Typography>
          <LinearProgress variant="determinate" value={uploadProgress} />
        </Box>
      )}
    </Box>
  );

  if (inline) {
    return (
      <Box>
        {content}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
          <Button onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Upload Document'}
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Dialog
      open={true}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' }
      }}
    >
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <UploadIcon color="primary" />
          <Typography variant="h6" component="span">
            Upload New Document
          </Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {content}
      </DialogContent>
      
      <DialogActions>
        <Button onClick={onClose} disabled={uploading}>
          Cancel
        </Button>
        <Button 
          variant="contained" 
          onClick={handleSubmit}
          disabled={uploading}
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DocumentUploadModal;
