import React, { useState, useEffect } from 'react';
// Import components directly from react-bootstrap main entry
import { Modal, Button, Form, FloatingLabel, Col, Row } from 'react-bootstrap';
import logger from '@common/js/utils/00200-logger.js';

// Helper function to flatten sections and subsections for the dropdown
const flattenSections = (sections) => {
  const flatList = [];
  sections.forEach(section => {
    // Add the main section
    flatList.push({ id: section.id, title: section.title });
    // Add subsections if they exist
    if (section.subsections) {
      Object.values(section.subsections).forEach(subsection => {
        flatList.push({ id: subsection.id, title: `${section.title} > ${subsection.title}` }); // Indicate hierarchy
      });
    }
  });
  return flatList;
};

export const ActivateLinkModal = ({ show, handleClose, sections }) => {
  const [targetItemId, setTargetItemId] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [menuItems, setMenuItems] = useState([]);

  useEffect(() => {
    if (sections && sections.length > 0) {
      const flattened = flattenSections(sections);
      setMenuItems(flattened);
      if (flattened.length > 0) {
        setTargetItemId(flattened[0].id); // Default to the first item
      }
      logger.info("Menu items for link dropdown:", flattened);
    }
  }, [sections]);

  const generatePrompt = () => {
    if (!targetItemId || !newLinkUrl) {
      alert('Please select a Target Menu Item and enter the New Link URL.');
      return;
    }

    const targetItemTitle = menuItems.find(item => item.id === targetItemId)?.title || 'N/A';

    // Build the prompt string
    let promptLines = [];
    promptLines.push(`Add a new link to an existing menu item with the following details:`);
    promptLines.push(`- Target Menu Item: "${targetItemTitle}" (ID: ${targetItemId})`);
    promptLines.push(`- New Link URL: ${newLinkUrl}`);
    promptLines.push(``);
    promptLines.push(`Please execute the following steps:`);
    promptLines.push(``);
    promptLines.push(`1.  **Modify Accordion/Navigation Structure:**`);
    promptLines.push(`    - Open the file \`client/src/common/js/ui/00200-ui-display-mappings.js\`.`);
    promptLines.push(`    - Locate the entry for the target menu item with the ID "${targetItemId}".`);
    promptLines.push(`    - Find the \`links: []\` array within that entry.`);
    promptLines.push(`    - Add the new URL "${newLinkUrl}" as a string to the end of this array.`);
    promptLines.push(`    - Example (structure might vary slightly):`);
    promptLines.push('      ```javascript');
    promptLines.push(`      "${targetItemId}": {`);
    promptLines.push(`        title: "${targetItemTitle}",`);
    promptLines.push(`        // ... other properties`);
    promptLines.push(`        links: [`);
    promptLines.push(`          // ... existing links`);
    promptLines.push(`          "${newLinkUrl}" // Add this new link`);
    promptLines.push(`        ],`);
    promptLines.push(`        // ... maybe subsections`);
    promptLines.push(`      },`);
    promptLines.push('      ```');
    promptLines.push(`    - Save the changes to the file.`);
    promptLines.push(``);
    promptLines.push(`2.  **Verify:**`);
    promptLines.push(`    - Restart the development server if necessary (\`cd client && npm start\`).`);
    promptLines.push(`    - Check the accordion menu in the application.`);
    promptLines.push(`    - Verify that the new link appears under the "${targetItemTitle}" menu item and navigates correctly.`);

    setGeneratedPrompt(promptLines.join('\n'));
  };

  return (
    <Modal show={show} onHide={handleClose} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>Activate New Link in Menu</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <FloatingLabel controlId="targetMenuItem" label="Select Target Menu Item" className="mb-3">
            <Form.Select
              aria-label="Select Target Menu Item"
              value={targetItemId}
              onChange={(e) => setTargetItemId(e.target.value)}
            >
              <option value="">-- Select Item --</option>
              {menuItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} ({item.id})
                </option>
              ))}
            </Form.Select>
          </FloatingLabel>

          <FloatingLabel controlId="newLinkUrl" label="New Link URL (e.g., my-page.html)" className="mb-3">
            <Form.Control
              type="text"
              placeholder="New Link URL"
              value={newLinkUrl}
              onChange={(e) => setNewLinkUrl(e.target.value)}
            />
          </FloatingLabel>

          {/* Use custom CSS class instead of variant */}
          <Button className="btn-custom btn-custom-info mb-3" onClick={generatePrompt}>
            Generate Modification Prompt
          </Button>

          {generatedPrompt && (
            <Form.Group>
              <Form.Label>Generated Prompt (Copy and paste this to Cline):</Form.Label>
              <Form.Control
                as="textarea"
                rows={15}
                readOnly
                value={generatedPrompt}
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
              />
              {/* Corrected Button structure */}
              <Button className="btn-custom btn-custom-secondary btn-sm mt-2" onClick={() => navigator.clipboard.writeText(generatedPrompt)}>
                Copy Prompt
              </Button>
            </Form.Group>
          )}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        {/* Use custom CSS class instead of variant */}
        <Button className="btn-custom btn-custom-secondary" onClick={handleClose}>
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
