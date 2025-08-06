import React, { useState, useEffect } from 'react';
import { Form, FloatingLabel, Col, Row, Alert, Button } from 'react-bootstrap';
// We might need the modal list from the parent to check for key uniqueness
// import PropTypes from 'prop-types';

// --- Template Content (Defined using array join) ---
// Note: This still assumes the template content is relatively simple.
// If the actual template is very complex, reading it dynamically might be better.
const riskAssessmentTemplateContent = [
'// Basic structure based on RiskAssessmentModal',
'import React, { useState, useEffect } from "react";',
'import Modal from "@components/modal/components/00170-Modal"; // Assuming this is the base modal wrapper',
'import { useModal } from "@components/modal/hooks/00170-useModal";',
'// Add other necessary imports',
'',
'const {{NEW_MODAL_COMPONENT_NAME}} = ({ modalProps }) => {',
'  const { closeModal } = useModal();',
'  const config = modalProps?.config; // Access config passed from management page',
'  const [formData, setFormData] = useState({}); // Example state',
'',
'  useEffect(() => {',
'    // Fetch data or initialize based on config if needed',
'    console.log("Modal {{NEW_MODAL_COMPONENT_NAME}} loaded with config:", config);',
'  }, [config]);',
'',
'  const handleChange = (e) => {',
'    setFormData({ ...formData, [e.target.name]: e.target.value });',
'  };',
'',
'  const handleSubmit = (e) => {',
'    e.preventDefault();',
'    console.log("Submitting form data:", formData);',
'    // Add submission logic here',
'    // closeModal(); // Close after submission',
'  };',
'',
'  return (',
'    <Modal> {/* This might need adjustment based on how base Modal component works */}',
'      <h2>{{NEW_MODAL_DISPLAY_NAME}}</h2>',
'      <p>Target Page: {config?.target_page_prefix}, Target State: {config?.target_state}</p>',
'      <form onSubmit={handleSubmit}>',
'        {/* Add form fields based on modal requirements */}',
'        <label>Example Field:</label>',
'        <input type="text" name="exampleField" onChange={handleChange} />',
'',
'        <div style={{ marginTop: \'20px\', textAlign: \'right\' }}>',
'          <button type="button" onClick={closeModal} style={{ marginRight: \'10px\' }}>Close</button>',
'          <button type="submit">Submit</button>',
'        </div>',
'      </form>',
'    </Modal>',
'  );',
'};',
'',
'export default {{NEW_MODAL_COMPONENT_NAME}};'
].join('\\n');
// --- End Template Content ---

// --- Helper Functions ---
const suggestNames = (pagePrefix, displayName) => {
    const prefix = pagePrefix || 'XXXX';
    const namePart = displayName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '');
    const componentName = `${prefix}${namePart}Modal`;
    // Use relative path for generation prompt, adjust import path later if needed
    const componentPath = `client/src/pages/${prefix}-${displayName.toLowerCase().replace(/\s+/g, '-')}/components/modals/${componentName}.js`;
    return { componentName, componentPath };
};
// --- End Helper Functions ---

// Receive existingModals as a prop to check for key uniqueness
export const GenerateModalForm = ({ existingModals = [] }) => {
  const [targetPagePrefix, setTargetPagePrefix] = useState('');
  const [targetState, setTargetState] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [modalKey, setModalKey] = useState('');
  const [componentPath, setComponentPath] = useState('');
  const [chatbotId, setChatbotId] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [status, setStatus] = useState({ message: '', type: '' });

  useEffect(() => {
    if (displayName) {
      const { componentName, componentPath: suggestedPath } = suggestNames(targetPagePrefix, displayName);
      if (!componentPath || componentPath.includes('XXXX-') || componentPath.includes(displayName.toLowerCase().replace(/\s+/g, '-'))) {
         setComponentPath(suggestedPath);
      }
       if (!modalKey) {
         setModalKey(componentName);
       }
    }
  }, [displayName, targetPagePrefix]);

  const isModalKeyUnique = (key) => {
    if (!key) return true;
    return !existingModals.some(modal => modal.modal_key === key);
  };

  const handleGeneratePrompt = async () => {
    setStatus({ message: '', type: '' });
    setGeneratedPrompt('');

    if (!targetPagePrefix || !displayName || !modalKey || !componentPath) {
      alert('Please fill in all required fields: Target Page Prefix, Display Name, Modal Key, and Component Path.');
      return;
    }
    if (!isModalKeyUnique(modalKey)) {
        alert(`Modal Key "${modalKey}" is already in use. Please choose a unique key.`);
        return;
    }

    const newModalConfig = {
        target_page_prefix: targetPagePrefix,
        target_state: targetState || null,
        display_name: displayName,
        modal_key: modalKey,
        component_path: componentPath,
        chatbot_id: chatbotId || null,
        is_legacy: false,
        configuration: { size: "lg", backdrop: "static", keyboard: true }
    };
    const { componentName } = suggestNames(targetPagePrefix, displayName);
    let componentContent = riskAssessmentTemplateContent;
    componentContent = componentContent.replace(/\{\{NEW_MODAL_COMPONENT_NAME\}\}/g, componentName);
    componentContent = componentContent.replace(/\{\{NEW_MODAL_DISPLAY_NAME\}\}/g, displayName);

    let promptLines = [];
    // ... (prompt generation logic remains the same as before) ...
    promptLines.push(`Generate a new modal component based on the Risk Assessment template and add its configuration:`);
    promptLines.push(``);
    promptLines.push(`**New Modal Details:**`);
    promptLines.push(`- Target Page Prefix: ${targetPagePrefix}`);
    promptLines.push(`- Target State: ${targetState || 'N/A'}`);
    promptLines.push(`- Display Name: ${displayName}`);
    promptLines.push(`- Modal Key: ${modalKey}`);
    promptLines.push(`- Component Path: ${componentPath}`);
    promptLines.push(`- Chatbot ID: ${chatbotId || 'N/A'}`);
    promptLines.push(``);
    promptLines.push(`**Please execute the following steps:**`);
    promptLines.push(``);
    promptLines.push(`1.  **Create New Modal Component File:**`);
    promptLines.push(`    - Create the file at the specified path: \`${componentPath}\``);
    promptLines.push(`    - Use the following content (based on the Risk Assessment template, replace placeholders):`);
    promptLines.push('      ```javascript');
    promptLines.push(componentContent.trim());
    promptLines.push('      ```');
    promptLines.push(``);
    promptLines.push(`2.  **Add Modal Configuration to Database:**`);
    promptLines.push(`    - Execute the necessary database command (e.g., using a Supabase client or provided script) to insert a new record into the \`modal_configurations\` table with the following data:`);
    promptLines.push('      ```json');
    promptLines.push(JSON.stringify(newModalConfig, null, 2));
    promptLines.push('      ```');
    promptLines.push(`    - Ensure \`is_legacy\` is set to \`false\`.`);
    promptLines.push(``);
    promptLines.push(`3.  **Update Modal Registry (If Applicable):**`);
    promptLines.push(`    - If the project still uses a manual registry file (e.g., \`client/src/generated/modalRegistry.js\`), update it to include an entry for the new modal:`);
    promptLines.push('      ```javascript');
    const importPath = componentPath.startsWith('client/src/') ? componentPath.replace('client/src/', '@') : componentPath;
    promptLines.push(`      import ${componentName} from '${importPath}';`);
    promptLines.push(`      // ... other imports`);
    promptLines.push(`      export const modalRegistry = {`);
    promptLines.push(`        // ... other modals`);
    promptLines.push(`        ${modalKey}: ${componentName},`);
    promptLines.push(`      };`);
    promptLines.push('      ```');
    promptLines.push(`    - **Note:** If registration is purely database-driven, this step might be unnecessary.`);
    promptLines.push(``);
    promptLines.push(`4.  **Verify:**`);
    promptLines.push(`    - Restart the development server if necessary (\`cd client && npm start\`).`);
    promptLines.push(`    - Check the Modal Management page to ensure the new modal configuration appears in the list.`);
    promptLines.push(`    - Test opening the new modal from its intended trigger point (this might require further code changes in the target page component).`);


    setGeneratedPrompt(promptLines.join('\\n'));
  };

  return (
    <div className="generate-modal-section" style={{ margin: '40px 0', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#f8f9fa' }}>
      <h2>Generate Modal from Template</h2>
      <p>Create a new modal component file and configuration based on the Risk Assessment template.</p>
      <Form>
        <Row>
          <Col md={6}>
            <FloatingLabel controlId="genTargetPagePrefix" label="Target Page Prefix (e.g., 2400)" className="mb-3">
              <Form.Control type="text" placeholder="Target Page Prefix" value={targetPagePrefix} onChange={(e) => setTargetPagePrefix(e.target.value.replace(/[^0-9]/g, ''))} maxLength="4" required />
            </FloatingLabel>
          </Col>
          <Col md={6}>
            <FloatingLabel controlId="genTargetState" label="Target State (Optional)" className="mb-3">
              <Form.Control type="text" placeholder="Target State (e.g., details)" value={targetState} onChange={(e) => setTargetState(e.target.value)} />
            </FloatingLabel>
          </Col>
        </Row>
        <Row>
          <Col md={6}>
             <FloatingLabel controlId="genDisplayName" label="Display Name" className="mb-3">
              <Form.Control type="text" placeholder="Display Name (e.g., Safety Check)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
            </FloatingLabel>
          </Col>
           <Col md={6}>
             <FloatingLabel controlId="genModalKey" label="Modal Key (Unique Identifier)" className="mb-3">
              <Form.Control type="text" placeholder="Modal Key (e.g., SafetyCheckModal)" value={modalKey} onChange={(e) => setModalKey(e.target.value.replace(/[^a-zA-Z0-9_]/g, ''))} required isInvalid={modalKey && !isModalKeyUnique(modalKey)} />
               <Form.Control.Feedback type="invalid">Modal Key must be unique.</Form.Control.Feedback>
            </FloatingLabel>
          </Col>
        </Row>
         <FloatingLabel controlId="genComponentPath" label="Component Path" className="mb-3">
          <Form.Control type="text" placeholder="Component Path (e.g., client/src/pages/.../XxxxModal.js)" value={componentPath} onChange={(e) => setComponentPath(e.target.value)} required />
        </FloatingLabel>
         <FloatingLabel controlId="genChatbotId" label="Associated Chatbot ID (Optional)" className="mb-3">
          <Form.Control type="text" placeholder="Chatbot ID (if applicable)" value={chatbotId} onChange={(e) => setChatbotId(e.target.value)} />
        </FloatingLabel>
        <Form.Group className="mb-3">
           <Form.Label>Template</Form.Label>
           <Form.Control type="text" value="Risk Assessment Modal (2400)" disabled readOnly />
        </Form.Group>
        <Button variant="info" className="mb-3" onClick={handleGeneratePrompt}>
          Generate Creation Prompt
        </Button>
        {status.message && (
          <Alert variant={status.type === 'error' ? 'danger' : status.type}>
            {status.message}
          </Alert>
        )}
        {generatedPrompt && (
          <Form.Group>
            <Form.Label>Generated Prompt (Copy and paste this to Cline):</Form.Label>
            <Form.Control as="textarea" rows={15} readOnly value={generatedPrompt} style={{ fontFamily: 'monospace', fontSize: '0.8rem' }} />
            <Button variant="secondary" size="sm" className="mt-2" onClick={() => navigator.clipboard.writeText(generatedPrompt)}>
              Copy Prompt
            </Button>
          </Form.Group>
        )}
      </Form>
    </div>
  );
};

// Define prop types if using PropTypes
// GenerateModalForm.propTypes = {
//   existingModals: PropTypes.array,
// };

export default GenerateModalForm; // Export as default or named
