import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js"; // Added import
// Removed import: DynamicDropdown
// TODO: Need a component for the dynamic accordion/radio structure or implement custom logic

// --- Style Definitions (from CorrespondenceReplyModal) ---
const formStyle = {
  // Basic form styling if needed
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontWeight: "bold",
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const inputBaseStyle = {
  width: "100%",
  padding: "8px",
  marginBottom: "15px", // Replaces mb-3
  border: "1px solid #ccc",
  borderRadius: "4px",
  boxSizing: "border-box", // Important for width calculation
  backgroundColor: "#ffffff", // White background
  color: "#000000", // Black text
  fontSize: "0.8rem", // Further reduced font size
};

const selectStyle = { ...inputBaseStyle };
const textareaStyle = { ...inputBaseStyle, resize: "vertical" };
const fileInputStyle = { ...inputBaseStyle }; // Can be further customized
const readOnlyInputStyle = { ...inputBaseStyle, backgroundColor: "#e9ecef", cursor: "not-allowed" }; // Style for read-only
const checkboxRadioContainerStyle = { marginBottom: '15px' }; // Container for checkboxes/radios
const checkRadioLabelStyle = { marginRight: '10px', fontSize: '0.8rem', color: '#000000', fontWeight: 'normal' }; // Style for individual labels
const checkRadioInputStyle = { marginRight: '5px' }; // Style for the input itself

const buttonBaseStyle = {
  padding: "10px 15px",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "0.8rem", // Match input font size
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

const smallButtonStyle = { // For Add/Edit/Delete
    ...buttonBaseStyle,
    padding: '5px 10px',
    fontSize: '0.7rem',
    marginRight: '5px',
    backgroundColor: '#f0f0f0', // Lighter gray
    color: '#333',
    border: '1px solid #ccc',
};

const smallDangerButtonStyle = {
    ...smallButtonStyle,
    backgroundColor: '#f8d7da', // Light red
    color: '#721c24',
    borderColor: '#f5c6cb',
};


const footerStyle = {
  marginTop: "20px",
  textAlign: "right",
};

const dropdownEditContainerStyle = {
    marginTop: '5px',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
};

const smallInputStyle = { // For Add/Edit text input
    ...inputBaseStyle,
    fontSize: '0.7rem',
    padding: '5px 8px',
    width: 'auto', // Adjust width as needed or make it flexible
    flexGrow: 1, // Allow input to take available space
    marginBottom: 0, // Remove bottom margin within the container
};
// --- End Style Definitions ---


const DrawingComparisonModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const triggerPage = modalProps?.triggerPage || "Unknown Page"; // Added triggerPage
  const [supabaseClient, setSupabaseClient] = useState(null); // State for the client instance

  // State for drawing comparison fields (Placeholders)
  const [drawingFile1, setDrawingFile1] = useState(null);
  const [drawingFile2, setDrawingFile2] = useState(null);
  const [comparisonNotes, setComparisonNotes] = useState('');

  console.log("DrawingComparisonModal Props:", modalProps);

  // --- Handlers for Drawing Comparison ---
  const handleFile1Change = (event) => {
    if (event.target.files && event.target.files[0]) {
      setDrawingFile1(event.target.files[0]);
      console.log("Drawing 1 selected:", event.target.files[0].name);
    }
  };

  const handleFile2Change = (event) => {
    if (event.target.files && event.target.files[0]) {
      setDrawingFile2(event.target.files[0]);
      console.log("Drawing 2 selected:", event.target.files[0].name);
    }
  };

  // --- Initialize Supabase Client (Keep if needed for other operations, otherwise remove) ---
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[DrawingComparisonModal] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        console.log("[DrawingComparisonModal] Supabase client obtained:", client ? "Yes" : "No", typeof client);
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[DrawingComparisonModal] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[DrawingComparisonModal] Failed to get valid Supabase client instance or component unmounted.");
        }
      } catch (error) {
        console.error("[DrawingComparisonModal] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // --- Removed Fetch Dropdown Options ---

  const handleSubmit = useCallback(() => {
    // TODO: Implement actual drawing comparison submission logic
    console.log("Submitting Drawing Comparison Modal...");
    console.log("Drawing 1:", drawingFile1 ? drawingFile1.name : 'None');
    console.log("Drawing 2:", drawingFile2 ? drawingFile2.name : 'None');
    console.log("Comparison Notes:", comparisonNotes);
    // Example: Call an API or function to process the comparison
    // await compareDrawings(drawingFile1, drawingFile2, comparisonNotes);
    alert("Placeholder: Drawing comparison submission logic not implemented.");
    closeModal();
  }, [
      closeModal,
      drawingFile1,
      drawingFile2,
      comparisonNotes,
  ]); // Update dependencies


  return (
    <Modal>
      {/* Updated Title */}
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        Drawing Comparison
      </h2>
      <form id="drawingComparisonForm" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} style={formStyle}>

           {/* --- Drawing Comparison Fields --- */}
           <div>
               <label htmlFor="dc-drawingFile1" style={labelStyle}>Drawing File 1</label>
               <input
                   type="file"
                   id="dc-drawingFile1"
                   style={fileInputStyle}
                   onChange={handleFile1Change}
                   // Add accept attribute if needed, e.g., accept=".pdf,.dwg"
                   required
               />
               {drawingFile1 && <p style={{fontSize: '0.7rem', marginTop: '5px'}}>Selected: {drawingFile1.name}</p>}
           </div>

           <div>
               <label htmlFor="dc-drawingFile2" style={labelStyle}>Drawing File 2</label>
               <input
                   type="file"
                   id="dc-drawingFile2"
                   style={fileInputStyle}
                   onChange={handleFile2Change}
                   // Add accept attribute if needed
                   required
               />
               {drawingFile2 && <p style={{fontSize: '0.7rem', marginTop: '5px'}}>Selected: {drawingFile2.name}</p>}
           </div>

           <div>
               <label htmlFor="dc-comparisonNotes" style={labelStyle}>Comparison Notes</label>
               <textarea
                   id="dc-comparisonNotes"
                   style={textareaStyle}
                   rows="4"
                   value={comparisonNotes}
                   onChange={(e) => setComparisonNotes(e.target.value)}
                   placeholder="Enter any notes about the comparison..."
               ></textarea>
           </div>
           {/* --- End Drawing Comparison Fields --- */}


        {/* Footer Buttons - Styled */}
        <div style={footerStyle}>
          <button type="button" style={secondaryButtonStyle} onClick={closeModal}>Close</button>
          <button type="submit" style={primaryButtonStyle}>Compare Drawings</button>
          {/* Removed Update Server button */}
        </div>
      </form>
    </Modal>
  );
};

export default DrawingComparisonModal;
