import React, { useState, useEffect } from 'react';
import Modal from '@components/modal/components/00170-Modal'; // Base modal structure
import { useModal } from '@components/modal/hooks/00170-useModal';
import { addModalConfiguration } from '../../../services/modalConfigService.js'; // Use relative path instead of alias
// Assuming a utility exists to fetch Supabase data - replace with actual import if needed for validation
// import { getSupabaseData } from '@utils/supabaseClient';

// Define styles as JS objects (or import from a shared style file if preferred)
const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
};

const labelStyle = {
    fontWeight: 'bold',
    marginBottom: '5px',
    display: 'block', // Ensure labels take full width
};

const inputStyle = {
    padding: '8px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: 'calc(100% - 18px)', // Adjust width considering padding and border
    marginBottom: '10px', // Add some space below inputs
};

const selectStyle = {
    padding: '8px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    width: '100%',
    marginBottom: '10px',
};

const buttonContainerStyle = {
    display: 'flex',
    justifyContent: 'space-between', // Space out buttons
    marginTop: '20px',
};

const buttonStyle = {
    padding: '10px 15px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
};

const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#007bff',
    color: 'white',
};

const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: 'white',
};

const confirmationStyle = {
    marginTop: '20px',
    padding: '15px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    backgroundColor: '#f8f9fa',
};

const codeBlockStyle = {
    backgroundColor: '#e9ecef',
    padding: '10px',
    borderRadius: '4px',
    fontFamily: 'monospace',
    whiteSpace: 'pre-wrap', // Allow wrapping
    wordBreak: 'break-all', // Break long words/strings
    marginTop: '10px',
};

const AddNewModal = ({ onSuccess }) => { // Receive onSuccess callback (refreshModals)
    const { closeModal } = useModal();
    const [step, setStep] = useState(1); // 1: Form, 2: Confirmation

    // Form State
    const [modalName, setModalName] = useState('');
    const [pagePrefix, setPagePrefix] = useState('');
    const [targetState, setTargetState] = useState('');
    const [sequence, setSequence] = useState(10); // Default sequence
    const [modalType, setModalType] = useState('React'); // Default to React
    const [interactionStyle, setInteractionStyle] = useState('Input Form'); // Default
    const [flowOrAgentId, setFlowOrAgentId] = useState('');
    const [componentPath, setComponentPath] = useState(''); // Needed for React type

    // Derived state for confirmation/generation
    const [generatedModalKey, setGeneratedModalKey] = useState('');
    const [generatedDisplayName, setGeneratedDisplayName] = useState('');
    const [clinePrompt, setClinePrompt] = useState(''); // State to hold the generated prompt for Cline
    const [isSubmitting, setIsSubmitting] = useState(false); // State for loading indicator
    const [errorMessage, setErrorMessage] = useState(''); // State for error messages

    // Generate modal key and display name when moving to confirmation
    useEffect(() => {
        if (step === 2) {
            // Example Key Generation (adjust logic as needed)
            // Format: A-<PagePrefix>-<SequencePadded>-<TargetStateSimplified>-modal-<NameSimplified>
            const sequencePadded = String(sequence).padStart(2, '0');
            const targetStateSimplified = targetState.toLowerCase().replace(/[^a-z0-9]/g, '') || 'default';
            const nameSimplified = modalName.toLowerCase().replace(/[^a-z0-9]/g, '-');
            const key = `A-${pagePrefix}-${sequencePadded}-${targetStateSimplified}-modal-${nameSimplified}`;
            setGeneratedModalKey(key);
            setGeneratedDisplayName(modalName); // Use the entered name directly for display
        }
    }, [step, pagePrefix, sequence, targetState, modalName]);

    const handleNext = (e) => {
        e.preventDefault(); // Prevent default form submission
        // TODO: Add validation logic here
        if (!modalName || !pagePrefix || !targetState) {
            alert("Please fill in Modal Name, Page Prefix, and Target State.");
            return;
        }
        if (modalType === 'React' && !componentPath) {
            alert("Please provide the Component Path for React modals.");
            return;
        }
        if ((interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && !flowOrAgentId) {
             alert("Please provide the Flowise/n8n ID for integration modals.");
             return;
        }

        setStep(2); // Move to confirmation step
    };

    const handleBack = () => {
        setStep(1); // Go back to form
    };

    // Helper function to derive PascalCase component name from path
    const getComponentNameFromPath = (path) => {
        if (!path) return 'NewModalComponent';
        // Extract filename after the last '/'
        const filenameWithPrefix = path.substring(path.lastIndexOf('/') + 1).replace('.js', '');
        // Remove potential numerical prefix like 'XXXX-' if present before converting
        const filename = filenameWithPrefix.replace(/^\d+-/, '');
        // Convert kebab-case or snake_case to PascalCase (simplified)
        return filename.split(/[-_]/).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join('');
    };

    // Helper function to guess the page component path (adjust if needed)
    const getTargetPageComponentPath = (prefix) => {
        // This is a placeholder - needs a reliable way to map prefix to page component path
        // For now, returning a generic placeholder path
        console.warn("Target page component path determination needs implementation.");
        return `client/src/pages/${prefix}-<page-name>/components/${prefix}-<page-name>-page.js`; // Placeholder
    };
    // This function is called when the user confirms in the UI.
    // It saves the config to DB and then prepares the prompt for Cline.
    const handleConfirmAndNotify = async () => {
        setIsSubmitting(true);
        setErrorMessage(''); // Clear previous errors

        const newConfigData = {
            modal_key: generatedModalKey,
            display_name: generatedDisplayName,
            target_page_prefix: pagePrefix,
            target_state: targetState,
            sequence: sequence,
            component_path: modalType === 'React' ? componentPath : null,
            chatbot_id: flowOrAgentId || null,
            is_legacy: modalType === 'Legacy',
            interaction_style: interactionStyle,
            // Determine integration_type based on interaction_style
        };

        try {
            const addedConfig = await addModalConfiguration(newConfigData);
            console.log('Modal configuration added successfully:', addedConfig);

            // --- Generate Prompt for Cline ---
            const componentName = getComponentNameFromPath(componentPath);
            const targetPageComponentPath = getTargetPageComponentPath(pagePrefix); // Use helper

            const prompt = `Okay Cline, the modal configuration for '${generatedModalKey}' has been added to the database. Please perform the following steps:

1.  **Create Component File:**
    *   Path: \`${componentPath ? `client/src/${componentPath.replace(/^@\/?/, '')}` : 'N/A (Not a React Component)'}\`
    *   Content (if React component):
        \`\`\`javascript
        import React from 'react';
        import Modal from '@components/modal/components/00170-Modal';
        import { useModal } from '@components/modal/hooks/00170-useModal';

        const ${componentName} = ({ modalProps }) => {
          const { closeModal } = useModal();
          // Destructure expected props passed via openModal's second argument
          const { chatbot_id, /* add other expected props here */ } = modalProps || {};

          console.log("Modal Props Received in ${componentName}:", modalProps);

          // TODO: Implement modal content and logic here
          // Example: Use chatbot_id if provided: {chatbot_id || 'N/A'}

          return (
            <Modal>
              <h2>${generatedDisplayName}</h2>
              <p>Modal Key: ${generatedModalKey}</p>
              <p>Component Path: ${componentPath || 'N/A'}</p>
              {/* --- Add modal body content below --- */}
              {/* --- Add modal body content above --- */}
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Close</button>
              {/* Add other buttons like Submit if needed */}
            </Modal>
          );
        };

        export default ${componentName};
        \`\`\`

2.  **Add Trigger Button:**
    *   Target Page Component: \`${targetPageComponentPath}\` (Verify this path is correct for page prefix ${pagePrefix})
    *   Add the following import to the top of the target page component:
        \`import { useModal } from '@components/modal/hooks/00170-useModal';\`
    *   Add the following hook call inside the component function:
        \`const { openModal } = useModal();\`
    *   Add the following button code where the trigger should be placed (e.g., near the element related to target state "${targetState}"):
        \`\`\`jsx
        <button
          type="button"
          className="btn btn-primary" // Or other appropriate classes
          onClick={() => openModal('${generatedModalKey}', { /* Pass any required props here */ ${flowOrAgentId ? `chatbot_id: '${flowOrAgentId}'` : ''} })}
        >
          ${generatedDisplayName} {/* Or a more concise button text */}
        </button>
        \`\`\`

3.  **Rebuild:** After completing the above steps, remind the user that a rebuild is needed: \`cd client && npm run build\`

Please confirm once these steps are complete.`;

            setClinePrompt(prompt); // Store the generated prompt
            setStep(3); // Move to final step showing the prompt

        } catch (error) {
            console.error("Error adding modal configuration:", error);
            setErrorMessage(`Failed to add configuration: ${error.message || 'Unknown error'}`);
            // Stay on step 2 (confirmation) to show the error
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderForm = () => (
        <form onSubmit={handleNext}>
            <label style={labelStyle} htmlFor="modal-name">Modal Name (Display Name):</label>
            <input
                id="modal-name"
                type="text"
                style={inputStyle}
                value={modalName}
                onChange={(e) => setModalName(e.target.value)}
                placeholder="e.g., Submit Safety Report"
                required
            />

            <label style={labelStyle} htmlFor="page-prefix">Target Page Prefix:</label>
            <input
                id="page-prefix"
                type="text"
                style={inputStyle}
                value={pagePrefix}
                onChange={(e) => setPagePrefix(e.target.value)}
                placeholder="e.g., 2400"
                required
            />

            <label style={labelStyle} htmlFor="target-state">Target State:</label>
            <input
                id="target-state"
                type="text"
                style={inputStyle}
                value={targetState}
                onChange={(e) => setTargetState(e.target.value)}
                placeholder="e.g., SubmitReportButton"
                required
            />

            <label style={labelStyle} htmlFor="sequence">Sequence:</label>
            <input
                id="sequence"
                type="number"
                style={inputStyle}
                value={sequence}
                onChange={(e) => setSequence(parseInt(e.target.value, 10))}
                min="0"
                required
            />

            <label style={labelStyle} htmlFor="modal-type">Modal Type:</label>
            <select
                id="modal-type"
                style={selectStyle}
                value={modalType}
                onChange={(e) => setModalType(e.target.value)}
            >
                <option value="React">React Component</option>
                <option value="Legacy">Legacy JS</option>
            </select>

            {modalType === 'React' && (
                 <>
                    <label style={labelStyle} htmlFor="component-path">Component Path:</label>
                    <input
                        id="component-path"
                        type="text"
                        style={inputStyle}
                        value={componentPath}
                        onChange={(e) => setComponentPath(e.target.value)}
                        placeholder="e.g., @components/modal/specific-modals/00170-NewModal.js"
                        required={modalType === 'React'}
                    />
                     <label style={labelStyle} htmlFor="interaction-style">Interaction Style:</label>
                     <select
                         id="interaction-style"
                         style={selectStyle}
                         value={interactionStyle}
                         onChange={(e) => setInteractionStyle(e.target.value)}
                     >
                         <option value="Standard">Standard React Modal</option>
                         <option value="Input Form">Integration - Input Form</option>
                         <option value="No Input Form">Integration - No Input Form</option>
                     </select>
                 </>
            )}

           {(interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && (
                 <>
                    <label style={labelStyle} htmlFor="flow-agent-id">Flowise/n8n ID:</label>
                    <input
                        id="flow-agent-id"
                        type="text"
                        style={inputStyle}
                        value={flowOrAgentId}
                        onChange={(e) => setFlowOrAgentId(e.target.value)}
                        placeholder="Enter the Flowise Chatflow ID or n8n Webhook Path ID"
                        required={interactionStyle !== 'Standard'}
                    />
                 </>
            )}
            <div style={buttonContainerStyle}>
                <button type="button" style={secondaryButtonStyle} onClick={closeModal}>Cancel</button>
                <button type="submit" style={primaryButtonStyle}>Next: Review</button>
            </div>
        </form>
    );

    const renderConfirmation = () => (
        <div style={confirmationStyle}>
            <h3>Review New Modal Configuration</h3>
            <p>Please review the details below. A unique Modal Key will be generated.</p>
            <ul>
                <li><strong>Display Name:</strong> {generatedDisplayName}</li>
                <li><strong>Target Page Prefix:</strong> {pagePrefix}</li>
                <li><strong>Target State:</strong> {targetState}</li>
                <li><strong>Sequence:</strong> {sequence}</li>
                <li><strong>Modal Type:</strong> {modalType}</li>
                {modalType === 'React' && <li><strong>Component Path:</strong> {componentPath}</li>}
                {modalType === 'React' && <li><strong>Interaction Style:</strong> {interactionStyle}</li>}
                {(interactionStyle === 'Input Form' || interactionStyle === 'No Input Form') && <li><strong>Flowise/n8n ID:</strong> {flowOrAgentId}</li>}
                <li><strong>Generated Modal Key:</strong> <code>{generatedModalKey}</code></li>
            </ul>
            <p>If correct, click "Confirm and Notify Cline".</p>
            <div style={buttonContainerStyle}>
                <button type="button" style={secondaryButtonStyle} onClick={handleBack}>Back</button>
                <button type="button" style={primaryButtonStyle} onClick={handleConfirmAndNotify}>Confirm and Notify Cline</button>
            </div>
        </div>
    );

     const renderNotifyStep = () => {
        return (
            <div>
                <h3>Modal Configuration Saved!</h3>
                <p>The configuration has been saved to the database. Please copy the following instructions and send them to Cline in the chat to create the necessary code:</p>
                <div style={codeBlockStyle}>
                    {clinePrompt}
                </div>
                <div style={buttonContainerStyle}>
                     <button type="button" style={primaryButtonStyle} onClick={() => {
                         closeModal();
                         if (onSuccess) onSuccess(); // Call the refresh callback if provided
                     }}>Close</button>
                </div>
            </div>
        );
     };
    return (
        // Using showCloseButton={false} as we have explicit Cancel/Close buttons
        <Modal showCloseButton={false}>
            <h2>Add New Modal Configuration</h2>
            <div style={formStyle}>
                {step === 1 && renderForm()}
                {step === 2 && renderConfirmation()}
                {step === 3 && renderNotifyStep()}
            </div>
        </Modal>
    );
};

export default AddNewModal;
