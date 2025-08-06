import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  console.log('=== [patterns/preview.js] API Request START ===');
  console.log('[patterns/preview.js] Request method:', req.method);
  console.log('[patterns/preview.js] Request URL:', req.url);
  console.log('[patterns/preview.js] Request body:', req.body);

  if (req.method !== 'POST') {
    console.log('[patterns/preview.js] ERROR: Method not allowed:', req.method);
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Initialize Supabase client
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { documentTypeId, pattern, organization_id, company_id } = req.body;
    
    console.log('[patterns/preview.js] Preview request parameters:');
    console.log('  - documentTypeId:', documentTypeId);
    console.log('  - pattern:', pattern);
    console.log('  - organization_id:', organization_id);
    console.log('  - company_id:', company_id);

    // For now, return a mock preview since we don't have pattern processing logic yet
    // This will prevent the error and allow the page to load
    console.log('[patterns/preview.js] Generating mock preview (pattern processing not implemented yet)');
    
    // Generate a simple preview based on the pattern components
    let previewParts = [];
    
    if (pattern && Array.isArray(pattern)) {
      pattern.forEach((component, index) => {
        switch (component.type) {
          case 'discipline-code':
            previewParts.push('02050');
            break;
          case 'document-type-code':
            previewParts.push(documentTypeId || 'DOC');
            break;
          case 'auto-increment':
            const padding = component.config?.padding || 4;
            const startFrom = component.config?.startFrom || 1;
            const prefix = component.config?.prefix || '';
            const suffix = component.config?.suffix || '';
            const number = startFrom.toString().padStart(padding, '0');
            previewParts.push(`${prefix}${number}${suffix}`);
            break;
          case 'year':
            const yearFormat = component.config?.format || 'YYYY';
            const currentYear = new Date().getFullYear();
            previewParts.push(yearFormat === 'YY' ? currentYear.toString().slice(-2) : currentYear.toString());
            break;
          case 'month':
            const monthFormat = component.config?.format || 'MM';
            const currentMonth = new Date().getMonth() + 1;
            if (monthFormat === 'MM') {
              previewParts.push(currentMonth.toString().padStart(2, '0'));
            } else if (monthFormat === 'MMM') {
              const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              previewParts.push(monthNames[currentMonth - 1]);
            } else {
              const fullMonthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
              previewParts.push(fullMonthNames[currentMonth - 1]);
            }
            break;
          case 'separator':
            const sepType = component.config?.type || 'hyphen';
            const separators = {
              hyphen: '-',
              underscore: '_',
              slash: '/',
              dot: '.',
              space: ' ',
              custom: component.config?.customChar || '|'
            };
            previewParts.push(separators[sepType]);
            break;
          case 'organization-id':
            previewParts.push('ORG001');
            break;
          case 'project-number':
            previewParts.push('PROJ001');
            break;
          case 'revision-number':
            const revFormat = component.config?.format || 'numeric';
            const startFromRev = component.config?.startFrom || 1;
            if (revFormat === 'numeric') {
              previewParts.push(startFromRev.toString());
            } else if (revFormat === 'alphabetic') {
              previewParts.push(String.fromCharCode(64 + startFromRev)); // A, B, C...
            } else {
              previewParts.push('I'); // Roman numeral
            }
            break;
          case 'unique-document-id':
            const idFormat = component.config?.format || 'uuid';
            if (idFormat === 'uuid') {
              previewParts.push('abc123...');
            } else if (idFormat === 'timestamp') {
              previewParts.push(Date.now().toString());
            } else {
              previewParts.push('CUSTOM');
            }
            break;
          default:
            previewParts.push(`[${component.type}]`);
        }
      });
    }

    const previewNumber = previewParts.join('');
    
    const mockPreview = {
      preview: previewNumber,
      components: pattern || [],
      documentType: documentTypeId,
      explanation: `This is a preview of the document number that would be generated using the current pattern. The actual number may vary based on existing documents and auto-increment values.`,
      nextNumber: previewNumber,
      isValid: true
    };

    console.log('[patterns/preview.js] Generated preview:', mockPreview);
    console.log('=== [patterns/preview.js] API Request SUCCESS ===');

    return res.status(200).json({
      data: mockPreview
    });

  } catch (error) {
    console.error('[patterns/preview.js] ERROR: Exception caught:', error);
    console.error('[patterns/preview.js] Error message:', error.message);
    console.error('[patterns/preview.js] Error stack:', error.stack);
    console.log('=== [patterns/preview.js] API Request FAILED ===');
    
    return res.status(500).json({ 
      error: 'Failed to generate pattern preview',
      details: error.message 
    });
  }
}
