// client/src/pages/0170-modal-management/components/00170-GenerateSectorCodeModal.js
import React, { useState } from 'react';
import Modal from '@components/modal/components/Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

const GenerateSectorCodeModal = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [sectorName, setSectorName] = useState('');
  const [prefixStart, setPrefixStart] = useState('');
  const [prefixEnd, setPrefixEnd] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');

  const handleGenerateCode = () => {
    // Basic validation
    if (!sectorName || !prefixStart || !prefixEnd) {
      alert('Please fill in all fields.');
      return;
    }

    const startNum = parseInt(prefixStart, 10);
    const endNum = parseInt(prefixEnd, 10);

    if (isNaN(startNum) || isNaN(endNum) || startNum >= endNum) {
      alert('Prefix start and end must be valid numbers, and start must be less than end.');
      return;
    }

    // Generate SQL for sectors table
    const sectorSql = `
INSERT INTO public.sectors (sector_name, page_number_prefix_start, page_number_prefix_end)
VALUES ('${sectorName}', ${startNum}, ${endNum})
ON CONFLICT (sector_name) DO UPDATE SET
  page_number_prefix_start = EXCLUDED.page_number_prefix_start,
  page_number_prefix_end = EXCLUDED.page_number_prefix_end,
  updated_at = now();
`;

    // Generate update for client/src/common/js/config/00200-sector-config.js
    const sectorConfigUpdate = `
// Add to this.sectors array in client/src/common/js/config/0200-sector-config.js
{
    sector_id: '${sectorName.toLowerCase().replace(/\s/g, '')}-sector-uuid', // Generate a simple ID
    sector_name: '${sectorName}',
    is_active: true,
    page_number_prefix_start: ${startNum},
    page_number_prefix_end: ${endNum},
},
`;

    // Generate update for client/src/common/js/ui/00200-ui-display-mappings.js
    const displayMappingsUpdate = `
// Add to sectionMappings.sectors in client/src/common/js/ui/0200-ui-display-mappings.js
${sectorName.toLowerCase().replace(/\s/g, '')}: { id: '${sectorName.toLowerCase().replace(/\s/g, '')}', title: '${sectorName}', rangeStart: ${startNum}, rangeEnd: ${endNum} },
`;

    // Instructions for updating existing pages' sector property
    const pageSectorUpdateInstruction = `
// For existing pages that should belong to this new sector, update their 'sector' property in client/src/common/js/ui/00200-ui-display-mappings.js:
// Example:
// "accordion-button-XXXXX": {
//   ...
//   sector: "${sectorName.toLowerCase().replace(/\s/g, '')}", // Change this
// },
`;

    const fullCode = `
/* --- SQL for Database Migration (Run in Supabase SQL Editor or via psql) --- */
${sectorSql}

/* --- Frontend Configuration Updates --- */

// 1. Update client/src/common/js/config/00200-sector-config.js
//    Add the following object to the 'this.sectors' array in the 'initialize' method:
${sectorConfigUpdate}

// 2. Update client/src/common/js/ui/00200-ui-display-mappings.js
//    Add the following line to the 'sectionMappings.sectors' object:
${displayMappingsUpdate}

// 3. Update existing page mappings in client/src/common/js/ui/00200-ui-display-mappings.js
//    For any pages (accordion buttons) that should belong to this new sector,
//    manually change their 'sector' property based on their numerical prefix.
//    Example:
${pageSectorUpdateInstruction}

/* --- Important Next Steps --- */
- After applying database changes and updating frontend files, remember to rebuild your client application:
  cd client && npm run build
- If you add new pages for this sector, ensure their 'sector' property is set correctly in 'ui-display-mappings.js'.
- Consider creating a dedicated page for managing organizations within this sector.
`;

    setGeneratedCode(fullCode);
  };

  return (
    <Modal>
      <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginBottom: '20px', color: '#333' }}>Generate New Sector Code</h2>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="sectorName" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Sector Name (e.g., Legal, Banking):</label>
          <input
            type="text"
            id="sectorName"
            value={sectorName}
            onChange={(e) => setSectorName(e.target.value)}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="prefixStart" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Page Prefix Range Start (e.g., 10000):</label>
          <input
            type="number"
            id="prefixStart"
            value={prefixStart}
            onChange={(e) => setPrefixStart(e.target.value)}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label htmlFor="prefixEnd" style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Page Prefix Range End (e.g., 19999):</label>
          <input
            type="number"
            id="prefixEnd"
            value={prefixEnd}
            onChange={(e) => setPrefixEnd(e.target.value)}
            style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
          />
        </div>

        <button
          onClick={handleGenerateCode}
          style={{
            backgroundColor: '#007bff',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px',
            marginRight: '10px'
          }}
        >
          Generate Code
        </button>
        <button
          onClick={closeModal}
          style={{
            backgroundColor: '#6c757d',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Close
        </button>

        {generatedCode && (
          <div style={{ marginTop: '30px', backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '8px', border: '1px solid #e9ecef' }}>
            <h3 style={{ color: '#333', marginBottom: '10px' }}>Generated Code:</h3>
            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', backgroundColor: '#e9ecef', padding: '10px', borderRadius: '4px', overflowX: 'auto' }}>
              <code>{generatedCode}</code>
            </pre>
            <button
              onClick={() => navigator.clipboard.writeText(generatedCode)}
              style={{
                backgroundColor: '#28a745',
                color: 'white',
                padding: '8px 15px',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '14px',
                marginTop: '10px'
              }}
            >
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default GenerateSectorCodeModal;
