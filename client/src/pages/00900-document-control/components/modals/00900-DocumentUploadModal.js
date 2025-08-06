import React, { useState, useEffect } from "react";
import Modal from "@components/modal/components/00170-Modal";
import { useModal } from "@components/modal/hooks/00170-useModal";
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

// --- Style Definitions (Following MinutesCompileModal pattern) ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.8rem", // Reduced font size
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px",
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box",
  backgroundColor: "#ffffff", // White background
  color: "#000000", // Black text
  fontSize: "0.8rem", // Reduced font size
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { 
  ...inputBaseStyle,
  padding: "4px", // Reduced padding for file input
};

const checkboxStyle = {
  marginRight: "8px",
  transform: "scale(1.2)", // Slightly larger checkbox
};

const checkboxLabelStyle = {
  display: "flex",
  alignItems: "center",
  marginBottom: "15px",
  fontSize: "0.8rem",
  color: "#000000",
  cursor: "pointer",
};

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
};

const primaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#FFDAB9", // Light Orange (PeachPuff)
  color: "#000000", // Black text
};

const secondaryButtonStyle = {
  ...buttonBaseStyle,
  backgroundColor: "#cccccc", // Light gray
  color: "#000000", // Black text
  marginRight: "10px",
};

const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};

const dropZoneStyle = {
  border: "2px dashed #ccc",
  borderRadius: "4px",
  padding: "20px",
  textAlign: "center",
  marginBottom: "15px",
  backgroundColor: "#f9f9f9",
  cursor: "pointer",
  transition: "border-color 0.3s ease",
};

const dropZoneActiveStyle = {
  ...dropZoneStyle,
  borderColor: "#FFDAB9",
  backgroundColor: "#fff5ee",
};
// --- End Style Definitions ---

const DocumentUploadModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Document Control";

  // State for API interaction
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState({ message: '', type: '' });

  // State for form fields
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [storeId, setStoreId] = useState("");
  const [discipline, setDiscipline] = useState("document-control");
  const [makeSearchable, setMakeSearchable] = useState(true);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // State for dropdown options
  const [documentStoreOptions, setDocumentStoreOptions] = useState([]);

  // Drag and drop state
  const [isDragOver, setIsDragOver] = useState(false);

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[DocumentUploadModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[DocumentUploadModal] Supabase client obtained:", client ? 'Yes' : 'No', typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[DocumentUploadModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[DocumentUploadModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[DocumentUploadModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Fetch document stores for dropdown
  useEffect(() => {
    const fetchDocumentStores = async () => {
      try {
        console.log("Fetching document stores from API...");
        
        // Use the API_BASE_URL to fetch document stores
        const apiUrl = (typeof window !== 'undefined' && window.location)
            ? `${window.location.protocol}//${window.location.host}`
            : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
        const response = await fetch(`${apiUrl}/api/documents/stores`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch document stores: ${response.status} ${response.statusText}`);
        }
        
        const stores = await response.json();
        console.log("Fetched document stores:", stores);
        
        setDocumentStoreOptions(stores);
        
        // Set default store if available
        if (stores.length > 0) {
          const defaultStore = stores.find(store => 
            store.name === 'general' || store.name?.toLowerCase().includes('general')
          ) || stores[0];
          setStoreId(defaultStore.id);
        }
      } catch (error) {
        console.error("Error fetching document stores:", error.message);
        
        // Fallback to local Supabase stores only if API fails
        if (supabaseClient && typeof supabaseClient.from === 'function') {
          try {
            const { data, error } = await supabaseClient
              .from('document_stores')
              .select('id, name, description')
              .eq('is_active', true)
              .order('name');

            if (!error && data) {
              setDocumentStoreOptions(data);
              if (data.length > 0) {
                const defaultStore = data.find(store => store.name === 'general') || data[0];
                setStoreId(defaultStore.id);
              }
            }
          } catch (fallbackError) {
            console.error("Fallback fetch also failed:", fallbackError);
            setDocumentStoreOptions([]);
          }
        }
      }
    };

    fetchDocumentStores();
  }, [supabaseClient]);

  // File input handlers
  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Auto-populate title from filename if title is empty
      if (!title) {
        const nameWithoutExtension = selectedFile.name.replace(/\.[^/.]+$/, "");
        setTitle(nameWithoutExtension);
      }
    }
  };

  // Drag and drop handlers
  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    
    const droppedFiles = event.dataTransfer.files;
    if (droppedFiles.length > 0) {
      const droppedFile = droppedFiles[0];
      setFile(droppedFile);
      // Auto-populate title from filename if title is empty
      if (!title) {
        const nameWithoutExtension = droppedFile.name.replace(/\.[^/.]+$/, "");
        setTitle(nameWithoutExtension);
      }
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus({ message: '', type: '' });

    // Validate required fields
    if (!file) {
      setSubmitStatus({ message: 'Please select a file to upload.', type: 'error' });
      setIsSubmitting(false);
      return;
    }
    if (!title || !storeId) {
      setSubmitStatus({ message: 'Please fill in all required fields.', type: 'error' });
      setIsSubmitting(false);
      return;
    }

    // Determine API endpoint based on searchable checkbox
    const apiUrl = (typeof window !== 'undefined' && window.location)
        ? `${window.location.protocol}//${window.location.host}`
        : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
    const endpoint = makeSearchable
      ? `${apiUrl}/api/documents/upload-searchable` 
      : `${apiUrl}/api/documents/upload-to-bucket`;

    // Prepare FormData
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('store_id', storeId);
    formData.append('discipline', discipline);
    formData.append('metadata', JSON.stringify({
      triggerPage,
      upload_source: 'document_upload_modal'
    }));

    console.log(`Submitting document to ${endpoint}`);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (result.success) {
        const successMessage = makeSearchable 
          ? 'Document successfully uploaded and made searchable!'
          : 'Document successfully uploaded to storage!';
        
        setSubmitStatus({ 
          message: successMessage, 
          type: 'success' 
        });

        // Reset form after successful upload
        setTimeout(() => {
          setFile(null);
          setTitle("");
          setDescription("");
          setMakeSearchable(true);
          // Keep store_id as is for convenience
          setSubmitStatus({ message: '', type: '' });
        }, 2000);

      } else {
        throw new Error(result.message || 'Upload failed');
      }

    } catch (error) {
      console.error("Error uploading document:", error);
      setSubmitStatus({ 
        message: `Upload failed: ${error.message}`, 
        type: 'error' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Upload Document
      </h2>
      
      <form id="A-0900-01-01-documentUploadForm" onSubmit={handleSubmit} style={formStyle}>
        
        {/* File Upload Area */}
        <div>
          <label htmlFor="A-0900-01-01-file" style={labelStyle}>
            Document File *
          </label>
          
          {/* Drag and Drop Zone */}
          <div
            style={isDragOver ? dropZoneActiveStyle : dropZoneStyle}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('A-0900-01-01-file').click()}
          >
            {file ? (
              <div>
                <p style={{ margin: "0 0 10px 0", fontWeight: "bold" }}>Selected: {file.name}</p>
                <p style={{ margin: "0", fontSize: "0.7rem", color: "#666" }}>
                  Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            ) : (
              <div>
                <p style={{ margin: "0 0 10px 0" }}>Drag and drop a file here, or click to select</p>
                <p style={{ margin: "0", fontSize: "0.7rem", color: "#666" }}>
                  Supported: PDF, Word, Excel, Text files (Max 50MB)
                </p>
              </div>
            )}
          </div>
          
          <input
            type="file"
            id="A-0900-01-01-file"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx"
          />
        </div>

        {/* Title */}
        <div>
          <label htmlFor="A-0900-01-01-title" style={labelStyle}>
            Document Title *
          </label>
          <input
            type="text"
            id="A-0900-01-01-title"
            style={inputBaseStyle}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter document title..."
            required
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="A-0900-01-01-description" style={labelStyle}>
            Description
          </label>
          <textarea
            id="A-0900-01-01-description"
            style={textareaStyle}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter document description..."
            rows="3"
          />
        </div>

        {/* Document Store Dropdown */}
        <div>
          <label htmlFor="A-0900-01-01-store" style={labelStyle}>
            Document Store *
          </label>
          <select
            style={selectStyle}
            id="A-0900-01-01-store"
            value={storeId}
            onChange={(e) => setStoreId(e.target.value)}
            required
          >
            <option value="" disabled>Select Document Store...</option>
            {documentStoreOptions.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name} {store.description && `- ${store.description}`}
              </option>
            ))}
          </select>
        </div>

        {/* Discipline */}
        <div>
          <label htmlFor="A-0900-01-01-discipline" style={labelStyle}>
            Discipline
          </label>
          <select
            style={selectStyle}
            id="A-0900-01-01-discipline"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
          >
            <option value="document-control">Document Control</option>
            <option value="contracts">Contracts</option>
            <option value="engineering">Engineering</option>
            <option value="safety">Safety</option>
            <option value="construction">Construction</option>
            <option value="procurement">Procurement</option>
            <option value="finance">Finance</option>
            <option value="legal">Legal</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Make Searchable Checkbox */}
        <div>
          <label style={checkboxLabelStyle}>
            <input
              type="checkbox"
              id="A-0900-01-01-searchable"
              style={checkboxStyle}
              checked={makeSearchable}
              onChange={(e) => setMakeSearchable(e.target.checked)}
            />
            Make document searchable (upsert via Flowise)
          </label>
          <p style={{ fontSize: "0.7rem", color: "#666", marginTop: "-10px", marginBottom: "15px" }}>
            {makeSearchable 
              ? "Document will be processed for AI search and retrieval"
              : "Document will be stored for download only"
            }
          </p>
        </div>

        {/* Footer Buttons */}
        <div style={footerStyle}>
          <button
            type="button"
            style={secondaryButtonStyle}
            onClick={closeModal}
          >
            Close
          </button>
          <button 
            type="submit" 
            style={primaryButtonStyle}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>

        {/* Submission Status Message */}
        {submitStatus.message && (
          <div style={{
            marginTop: '15px',
            padding: '10px',
            borderRadius: '4px',
            backgroundColor: submitStatus.type === 'success' ? '#d4edda' : '#f8d7da',
            color: submitStatus.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${submitStatus.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`,
          }}>
            {submitStatus.message}
          </div>
        )}
      </form>
    </Modal>
  );
};

export default DocumentUploadModal;
