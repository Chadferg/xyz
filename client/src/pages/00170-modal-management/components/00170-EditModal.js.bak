import React, { useState, useEffect, useCallback } from 'react';
import Modal from '@components/modal/components/00170-Modal'; // Assuming base Modal component
import { useModal } from '@components/modal/hooks/00170-useModal';
import { updateModalConfiguration } from '../../../services/modalConfigService.js'; // Import the update function

// Basic styling (reuse or adapt from AddNewModal)
const styles = {
  formGroup: { marginBottom: '15px' },
  label: { display: 'block', marginBottom: '5px', fontWeight: 'bold' },
  input: { width: '100%', padding: '8px', boxSizing: 'border-box' },
  inputDisabled: { width: '100%', padding: '8px', boxSizing: 'border-box', backgroundColor: '#eee', cursor: 'not-allowed' },
  select: { width: '100%', padding: '8px', boxSizing: 'border-box' },
  buttonGroup: { marginTop: '20px', textAlign: 'right' },
  button: { marginLeft: '10px', padding: '8px 15px' },
  error: { color: 'red', fontSize: '0.9em', marginTop: '5px' },
  commandTextArea: { width: '100%', minHeight: '80px', fontFamily: 'monospace', fontSize: '0.9em', padding: '5px', boxSizing: 'border-box', marginBottom: '10px', wordBreak: 'break-all', backgroundColor: '#f0f0f0' }
};

const EditModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const { onSuccess, initialData } = modalProps; // Get callback and initial data

  // Form state
  const [modalKey, setModalKey] = useState(''); // Will be set from initialData and disabled
  const [displayName, setDisplayName] = useState('');
  const [componentPath, setComponentPath] = useState('');
  const [description, setDescription] = useState('');
  const [targetPagePrefix, setTargetPagePrefix] = useState('');
  const [targetState, setTargetState] = useState('');
  const [chatbotId, setChatbotId] = useState('');
  const [integrationType, setIntegrationType] = useState('None');
  const [interactionStyle, setInteractionStyle] = useState('None');
  const [isLegacy, setIsLegacy] = useState(false); // Keep track of legacy status if needed
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ message: '', type: 'idle' }); // idle, loading, success, error

  // Pre-populate form when initialData is available
  useEffect(() => {
    if (initialData) {
      setModalKey(initialData.modal_key || '');
      setDisplayName(initialData.display_name || '');
      setComponentPath(initialData.component_path || '');
      setDescription(initialData.description || '');
      setTargetPagePrefix(initialData.target_page_prefix || '');
      setTargetState(initialData.target_state || '');
      setChatbotId(initialData.chatbot_id || '');
      setIntegrationType(initialData.integration_type || 'None');
      setInteractionStyle(initialData.interaction_style || 'None');
      setIsLegacy(initialData.is_legacy || false);
    }
  }, [initialData]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    // Don't validate modalKey as it's disabled
    if (!displayName.trim()) newErrors.displayName = 'Display Name is required.';
    if (!componentPath.trim()) {
        newErrors.componentPath = 'Component Path is required (e.g., @pages/...).';
    } else if (!componentPath.startsWith('@')) {
        newErrors.componentPath = 'Path should likely start with an alias (e.g., @pages/, @components/).';
    }
    if (targetPagePrefix.trim() && !/^\d{4}$/.test(targetPagePrefix.trim())) {
      newErrors.targetPagePrefix = 'If provided, Prefix must be 4 digits.';
    }
    if (integrationType !== 'None' && !chatbotId.trim()) {
        newErrors.chatbotId = 'Chatbot ID is required for selected Integration Type.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [displayName, componentPath, targetPagePrefix, integrationType, chatbotId]);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    setStatus({ message: '', type: 'idle' });
    if (!validateForm()) {
      return;
    }

    if (!initialData?.modal_key) {
        setStatus({ message: 'Error: Original Modal Key not found.', type: 'error' });
        return;
    }

    setStatus({ message: 'Updating configuration...', type: 'loading' });

    // Construct only the fields that can be updated
    const updatedData = {
      display_name: displayName.trim(),
      component_path: componentPath.trim(),
      description: description.trim() || null,
      target_page_prefix: targetPagePrefix.trim() || null,
      target_state: targetState.trim() || null,
      chatbot_id: chatbotId.trim() || null,
      integration_type: integrationType,
      interaction_style: interactionStyle,
      // is_legacy is likely not editable, but include if needed
      // is_legacy: isLegacy
    };

    try {
      // Pass the original modalKey to identify the record to update
      await updateModalConfiguration(initialData.modal_key, updatedData);
      setStatus({ message: 'Configuration updated successfully!', type: 'success' });
      setTimeout(() => {
        closeModal();
        if (onSuccess) {
          onSuccess(); // Refresh the list
        }
      }, 1500);
    } catch (error) {
      console.error("Error updating modal configuration:", error);
      setStatus({ message: `Error: ${error.message}`, type: 'error' });
    }
  }, [
      validateForm, initialData, displayName, componentPath, description,
      targetPagePrefix, targetState, chatbotId, integrationType, interactionStyle,
      closeModal, onSuccess
  ]);


  return (
    <Modal>
      <h2>Edit Modal Configuration</h2>
      <form onSubmit={handleSubmit}>
        {/* --- Form Groups --- */}
         <div style={styles.formGroup}>
          <label htmlFor="modalKey" style={styles.label}>Modal Key (Identifier - Cannot Edit):</label>
          <input
            type="text"
            id="modalKey"
            value={modalKey}
            style={styles.inputDisabled} // Use disabled style
            readOnly // Make it read-only
            disabled // Disable interaction
          />
          {/* No error display needed for disabled field */}
        </div>

         <div style={styles.formGroup}>
          <label htmlFor="displayName" style={styles.label}>Display Name:</label>
          <input
            type="text"
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            style={styles.input}
            placeholder="e.g., Risk Assessment"
            aria-describedby="displayNameError"
          />
          {errors.displayName && <span id="displayNameError" style={styles.error}>{errors.displayName}</span>}
        </div>

         <div style={styles.formGroup}>
          <label htmlFor="componentPath" style={styles.label}>Component Path (using alias):</label>
          <input
            type="text"
            id="componentPath"
            value={componentPath}
            onChange={(e) => setComponentPath(e.target.value)}
            style={styles.input}
            placeholder="e.g., @pages/2400-safety/components/modals/02400-RiskAssessmentModal.js"
            aria-describedby="componentPathError"
          />
          {errors.componentPath && <span id="componentPathError" style={styles.error}>{errors.componentPath}</span>}
        </div>

         <div style={styles.formGroup}>
          <label htmlFor="description" style={styles.label}>Description (Optional):</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{...styles.input, height: '60px'}}
            placeholder="Briefly describe the modal's purpose"
          />
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="targetPagePrefix" style={styles.label}>Target Page Prefix (Optional, e.g., 2400):</label>
          <input
            type="text"
            id="targetPagePrefix"
            value={targetPagePrefix}
            onChange={(e) => setTargetPagePrefix(e.target.value)}
            maxLength="4"
            style={styles.input}
            aria-describedby="targetPagePrefixError"
          />
          {errors.targetPagePrefix && <span id="targetPagePrefixError" style={styles.error}>{errors.targetPagePrefix}</span>}
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="targetState" style={styles.label}>Target State (Optional, e.g., Workspace):</label>
          <input
            type="text"
            id="targetState"
            value={targetState}
            onChange={(e) => setTargetState(e.target.value)}
            style={styles.input}
            placeholder="Workspace, Upsert, Agents, etc."
          />
        </div>

        <div style={styles.formGroup}>
          <label htmlFor="integrationType" style={styles.label}>Integration Type:</label>
          <select
            id="integrationType"
            value={integrationType}
            onChange={(e) => setIntegrationType(e.target.value)}
            style={styles.select}
          >
            <option value="None">None</option>
            <option value="Flowise">Flowise</option>
            <option value="n8n">n8n</option>
          </select>
        </div>

        {integrationType !== 'None' && (
          <div style={styles.formGroup}>
            <label htmlFor="interactionStyle" style={styles.label}>Interaction Style:</label>
            <select
              id="interactionStyle"
              value={interactionStyle}
              onChange={(e) => setInteractionStyle(e.target.value)}
              style={styles.select}
            >
              <option value="Input Form">Input Form</option>
              <option value="No Input Form">No Input Form</option>
              <option value="None">None</option>
            </select>
          </div>
        )}

        {integrationType !== 'None' && (
          <div style={styles.formGroup}>
            <label htmlFor="chatbotId" style={styles.label}>
              {integrationType === 'n8n' ? 'n8n Flow ID:' : 'Flowise Agent/Flow ID:'} (Required if Integrated)
            </label>
            <input
              type="text"
              id="chatbotId"
              value={chatbotId}
              onChange={(e) => setChatbotId(e.target.value)}
              style={styles.input}
              aria-describedby="chatbotIdError"
            />
            {errors.chatbotId && <span id="chatbotIdError" style={styles.error}>{errors.chatbotId}</span>}
          </div>
        )}
        {/* --- End Form Groups --- */}

        {/* Status Message */}
        {status.message && (
           <div style={{ ...styles.formGroup, color: status.type === 'error' ? 'red' : 'green' }}>
             {status.message}
           </div>
         )}

        <div style={styles.buttonGroup}>
          <button type="button" onClick={closeModal} style={styles.button} disabled={status.type === 'loading'}>Cancel</button>
          <button type="submit" style={{...styles.button, fontWeight: 'bold'}} disabled={status.type === 'loading'}>
            {status.type === 'loading' ? 'Updating...' : 'Update Configuration'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditModal;
