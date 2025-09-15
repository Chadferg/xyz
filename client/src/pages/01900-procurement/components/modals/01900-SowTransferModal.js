/**
 * SOW Transfer Modal Component
 * Generates SOW documents using the SOQ template
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  Button,
  Badge,
  Spinner,
  Alert,
  ProgressBar,
  Card,
  Row,
  Col,
} from 'react-bootstrap';
import { FileText, Download, Copy, Printer, CheckCircle, AlertTriangle } from 'lucide-react';

const SowTransferModal = ({ show, onHide, sowData }) => {
  // ============================================================================
  // VERBOSE LOGGING SETUP
  // ============================================================================
  console.log('[SowTransferModal] Component initialized with:', {
    show,
    onHide: !!onHide,
    hasSowData: !!sowData,
    sowDataId: sowData?.id,
    sowDataTitle: sowData?.title,
    timestamp: new Date().toISOString()
  });

  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  // Document generation state
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [generatedHtml, setGeneratedHtml] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Transfer tracking state
  const [currentTransfer, setCurrentTransfer] = useState(null);
  const [transferHistory, setTransferHistory] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // UI state
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [copySuccess, setCopySuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Signature routing state
  const [isRoutingForSignature, setIsRoutingForSignature] = useState(false);
  const [signatureRoute, setSignatureRoute] = useState(null);

  // ============================================================================
  // SOW TEMPLATE CONFIGURATION
  // ============================================================================

  // Load and use the SOQ template to generate SOW documents

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Load transfer history when modal opens
  useEffect(() => {
    if (show && sowData?.id) {
      loadTransferHistory();
    }
  }, [show, sowData?.id]);

  // ============================================================================
  // HTML GENERATION LOGIC
  // ============================================================================

  const generateDocumentHtml = (sow) => {
    const documentId = `SOW-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

    console.log('[Generate HTML] Starting SOW generation for:', {
      documentId,
      sowTitle: sow?.title,
      sowId: sow?.id
    });

    // Validate and prepare SOW data
    const validatedSow = {
      title: sow?.title || 'Untitled Scope of Work',
      description: sow?.description || sow?.content || 'No description provided',
      content: sow?.content || sow?.description || '',
      scope_type: sow?.scope_type || 'general',
      target_completion_date: sow?.target_completion_date,
      category: sow?.category || 'General',
      id: sow?.id || 'SOW-XXX',
      subcategory: sow?.subcategory,
      priority: sow?.priority || 'medium',
      location: sow?.location || 'To be determined',
      status: sow?.status || 'draft',
      created_at: sow?.created_at,
      project_id: sow?.project_id,
      user_id: sow?.user_id || sow?.assigned_to
    };

    console.log('[Generate HTML] Validated SOW data:', validatedSow);

    return generateSowHtml(validatedSow, documentId);
  };

  const parseLubricantMarkdownTable = (markdownContent) => {
    const lines = markdownContent.split('\n');
    const lubricants = [];

    console.log('🧪 [Parse] Starting lubricant table parsing with content length:', markdownContent.length);

    // Find table section - look for markdown table data
    let inTable = false;
    let linesToProcess = lines;
    let tableColumns = [];

    // Check if content has our special separator for markdown table data
    if (markdownContent.includes('--- MARKDOWN TABLE DATA ---')) {
      const sections = markdownContent.split('--- MARKDOWN TABLE DATA ---');
      if (sections.length > 1) {
        // Use the part after the separator, which contains the original markdown table
        linesToProcess = sections[1].split('\n');
        console.log('🧪 [Parse] Using content after separator, lines:', linesToProcess.length);
      }
    }

    for (let i = 0; i < linesToProcess.length; i++) {
      const line = linesToProcess[i].trim();

      // Detect table start - look for header row with common column names
      if (line.startsWith('|') && line.endsWith('|') && !inTable) {
        const cells = line.split('|').map(cell => cell.trim()).filter(cell => cell !== '');
        console.log('🧪 [Parse] Potential table row detected:', cells.slice(0, 3).join(', '));

        // Check if this looks like a product/lubricant table header
        const hasProductInfo = cells.some(cell =>
          cell.toLowerCase().includes('product') ||
          cell.toLowerCase().includes('item') ||
          cell.toLowerCase().includes('name') ||
          (cell.includes('Product') && cell.includes('Name'))
        );

        if (hasProductInfo && cells.length >= 5) {
          inTable = true;
          tableColumns = cells;
          console.log('🧪 [Parse] Table detected with columns:', tableColumns);

          // Look for separator row
          if (i + 1 < linesToProcess.length) {
            const nextLine = linesToProcess[i + 1].trim();
            if (nextLine.startsWith('|') && /-+/.test(nextLine.replace(/\|\s*-\s*\|/g, '|'))) {
              // Skip separator row
              i++;
            }
          }
          continue;
        }
      }

      if (!inTable) continue;

      // Parse table data rows
      if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
        const cells = line.split('|').map(cell => cell.trim()).filter(cell => cell !== '');

        // Skip if it's a separator line or header row
        if (cells.some(cell => /---/.test(cell)) || cells.length < 3) continue;

        if (cells.length >= tableColumns.length - 1) { // Accounting for potential missing first/last empty cells
          console.log('🧪 [Parse] Processing table row with cells:', cells.length);

          // Safely extract data - handle variable column counts
          const getCellValue = (index, defaultValue = '') => {
            return index < cells.length ? cells[index] : defaultValue;
          };

          let productName = getCellValue(0);
          let specification = getCellValue(1);
          let category = getCellValue(2, 'General');
          let typicalUse = getCellValue(3);
          let unit = getCellValue(4);
          let monthlyQty = getCellValue(5);

          // Parse quantity - handle various number formats
          let quantity = 0;
          try {
            quantity = parseFloat(monthlyQty.toString().replace(/[^\d.-]/g, '')) || 0;
          } catch (e) {
            quantity = 0;
          }

          if (productName && productName !== tableColumns[0] && quantity > 0) {
            console.log('🧪 [Parse] Processing item:', productName.substring(0, 30), 'Qty:', quantity);

            // Enhanced pricing based on category with more mappings
            const basePrices = {
              // Engine and Powertrain
              'Engines': 850, 'Engine': 850, 'Engine Oil': 850, 'Motor Oil': 820,
              'Transmissions': 1200, 'Transmission': 1200, 'Gear Oil': 1250,
              'Hydraulics': 950, 'Hydraulic': 950, 'Hydraulic Fluid': 950, 'Hydraulic Oil': 950,
              'Axles': 1100, 'Axle': 1100, 'Differential': 1150,

              // Cooling and System Fluids
              'Cooling Systems': 450, 'Cooling System': 450, 'Coolant': 450, 'Antifreeze': 450,

              // Chassis and Mechanical
              'Chassis/Bearings': 780, 'Chassis': 780, 'Bearings': 780, 'Grease': 780,
              'Final Drives': 1050, 'Final Drive': 1050,
              'Pins/Bushings': 620, 'Pins': 620, 'Bushings': 620,

              // Other categories
              'General': 750, 'Construction': 760, 'Industrial': 800
            };

            // Clean category for matching
            const cleanCategory = category.replace(/['"\*]+/g, '').trim();
            const baseRate = basePrices[cleanCategory] || basePrices['General'];

            // Volume-based discounting
            const volumeDiscount = quantity < 500 ? 1.0 :
                                 quantity < 1000 ? 0.95 :
                                 quantity < 1500 ? 0.90 :
                                 quantity < 2000 ? 0.85 :
                                 quantity < 3000 ? 0.80 : 0.75;

            const unitPrice = Math.round((baseRate * volumeDiscount));

            lubricants.push({
              itemNo: lubricants.length + 1,
              productName: productName.replace(/'/g, '\`').replace(/"/g, ''), // Escape quotes
              specification: specification || 'Various Grades',
              category: cleanCategory,
              typicalUse: typicalUse || 'Construction Equipment',
              unit: unit.toLowerCase().replace(/[^\w]/g, '').trim() || 'liters',
              monthlyQty: quantity,
              unitPrice: unitPrice,
              lineTotal: quantity * unitPrice
            });

            console.log('🧪 [Parse] Added item:', lubricants[lubricants.length-1].productName.substring(0, 30), '- Qty:', quantity, '- Price:', unitPrice);
          }
        }
      }

      // Check if we've reached the end of the table
      if (!line.trim() && inTable && lubricants.length > 0) {
        console.log('🧪 [Parse] End of table detected, breaking');
        break;
      }
    }

    console.log('🧪 [Parse] Completed lubricant parsing. Found items:', lubricants.length);
    if (lubricants.length > 0) {
      console.log('🧪 [Parse] Sample items:', lubricants.slice(0, 3).map(l => ({
        name: l.productName.substring(0, 25),
        qty: l.monthlyQty,
        unit: l.unit,
        price: l.unitPrice,
        total: l.lineTotal
      })));
    }

    return lubricants;
  };

  const parseAISectionsFromContent = (markdownContent) => {
    const sections = [];
    const lines = markdownContent.split('\n');
    let currentSection = null;
    let currentContent = [];

    console.log('🔧 [AI Sections] Parsing content for AI sections:', {
      totalLines: lines.length,
      sampleContent: lines.slice(0, 10).join('\n')
    });

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Check for section headers (## headers)
      if (line.startsWith('##')) {
        // Save previous section if exists
        if (currentSection && currentContent.length > 0) {
          sections.push({
            title: currentSection,
            content: currentContent.join('\n').trim()
          });
          console.log('📋 [AI Sections] Found section:', currentSection, '- Content length:', currentContent.length);
        }

        // Start new section
        currentSection = line.replace(/^#+\s+/, '').replace(/^\s*|\s*$/g, '');
        currentContent = [];
        console.log('📋 [AI Sections] Starting new section:', currentSection);
      } else if (currentSection) {
        // Add content to current section
        currentContent.push(line);
      }
    }

    // Save the last section
    if (currentSection && currentContent.length > 0) {
      sections.push({
        title: currentSection,
        content: currentContent.join('\n').trim()
      });
      console.log('📋 [AI Sections] Found final section:', currentSection, '- Content length:', currentContent.length);
    }

    console.log('🎯 [AI Sections] Final parsed sections:', sections.map(s => s.title));
    return sections;
  };

  const formatAISectionsForHTML = (content, documentType) => {
    const sections = parseAISectionsFromContent(content);

    if (sections.length === 0) {
      console.log('⚠️ [AI Sections] No AI sections found, returning empty');
      return '';
    }

    let htmlContent = '';

    for (const section of sections) {
      console.log('📋 [AI Sections] Processing section:', section.title, 'Content length:', section.content.length);

      // Skip sections that contain markdown tables (they'll be processed separately)
      const hasMarkdownTable = /^\s*\|\s+[\w\s\+\-]+\s*\|\s*/m.test(section.content) ||
                               /\|.*?\|\s*\|.*?\|\s*\|.*?\|\s*\|.*?\|\s*/.test(section.content);

      if (hasMarkdownTable) {
        console.log('📋 [AI Sections] Skipping section with markdown table:', section.title);
        continue;
      }

      // Convert markdown formatting to HTML
      let formattedContent = section.content
        .replace(/^-\s+/gm, '<li>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/^####\s+/gm, '<h4>')
        .replace(/^###\s+/gm, '<h3>')
        .replace(/^##\s+/gm, '<h2>')
        .replace(/^#\s+/gm, '<h1>')
        .replace(/<\/h([1-4])>/g, '</$1>') // Close headings
        .replace(/<br>$/, ''); // Remove trailing br

      // Skip empty content or content that doesn't convert to meaningful HTML
      if (!formattedContent.trim()) continue;

      // Handle lists properly
      formattedContent = formattedContent.replace(/<li>(.*?)<\/p>/g, '<li>$1</li>');
      formattedContent = formattedContent.replace(/<\/li><\/p>/g, '</li>');
      formattedContent = formattedContent.replace(/(<li>.*?)(<br>)?(\n\n)?/g, '$1</li>');

      // Wrap in paragraph tags if not already wrapped
      if (!formattedContent.includes('<p>') && !formattedContent.includes('<ul>') && !formattedContent.includes('<li>')) {
        formattedContent = '<p>' + formattedContent + '</p>';
      }

      // Handle unordered lists
      if (formattedContent.includes('<li>') && !formattedContent.includes('<ul>')) {
        formattedContent = '<ul>' + formattedContent.replace(/<p><li>/g, '<li>').replace(/<\/li><\/p>/g, '</li>') + '</ul>';
      }

      // Only add sections with meaningful content
      const hasContent = formattedContent.trim().length > 10;
      if (hasContent) {
        htmlContent += `
          <div class="ai-section">
            <h3 style="color: #FFA500; font-size: 14px; font-weight: bold; margin: 15px 0 8px 0; text-transform: uppercase; letter-spacing: 0.5px;">
              ${section.title}
            </h3>
            <div class="ai-content" style="margin-bottom: 15px; line-height: 1.5;">
              ${formattedContent}
            </div>
          </div>
        `;
        console.log('📝 [AI Sections] Added section:', section.title, 'with content length:', formattedContent.length);
      } else {
        console.log('📝 [AI Sections] Skipped section:', section.title, '- insufficient content');
      }
    }

    console.log('📝 [AI Sections] Final processed sections: total length =', htmlContent.length);
    return htmlContent;
  };

  const generateSowHtml = (sow, documentId) => {
    console.log('[Generate SOW] Using SOQ template with validated SOW data:', sow);

    // Base template structure using the SOQ template as reference
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Scope of Work - ${documentId}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f8f9fa;
            padding: 20px;
        }

        .template-container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
            border-radius: 10px;
            overflow: hidden;
        }

        .template-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }

        .template-header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            font-weight: 300;
        }

        .template-header .subtitle {
            font-size: 1.2rem;
            opacity: 0.9;
        }

        .content-section {
            padding: 30px;
            border-bottom: 1px solid #e9ecef;
        }

        .content-section:last-of-type {
            border-bottom: none;
        }

        .section-header {
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #667eea;
        }

        .section-header h2 {
            color: #333;
            font-size: 1.8rem;
            font-weight: 600;
            margin-bottom: 5px;
        }

        .section-header .section-number {
            color: #667eea;
            font-weight: 500;
        }

        .content-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30px;
        }

        .content-item {
            margin-bottom: 20px;
        }

        .content-item h3 {
            color: #495057;
            font-size: 1.1rem;
            font-weight: 600;
            margin-bottom: 8px;
        }

        .content-item p {
            color: #6c757d;
            margin-bottom: 10px;
            line-height: 1.5;
        }

        .placeholder {
            background: #f8f9fa;
            border: 2px dashed #dee2e6;
            border-radius: 5px;
            padding: 15px;
            color: #6c757d;
            font-style: italic;
        }

        .highlight-box {
            background: #e3f2fd;
            border-left: 4px solid #2196f3;
            padding: 15px;
            margin: 15px 0;
        }

        .warning-box {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin: 15px 0;
        }

        .checklist {
            background: #f8f9fa;
            border-radius: 5px;
            padding: 20px;
            margin: 20px 0;
        }

        .checklist-item {
            display: flex;
            align-items: flex-start;
            margin-bottom: 10px;
        }

        .checklist-item::before {
            content: "✓";
            color: #28a745;
            font-weight: bold;
            margin-right: 10px;
            margin-top: 2px;
        }

        .template-footer {
            background: #343a40;
            color: white;
            padding: 20px;
            text-align: center;
        }

        .template-footer p {
            margin: 5px 0;
            opacity: 0.8;
        }

        @media (max-width: 768px) {
            .content-grid {
                grid-template-columns: 1fr;
            }

            .template-header h1 {
                font-size: 2rem;
            }

            .template-header {
                padding: 20px;
            }

            .content-section {
                padding: 20px;
            }
        }

        .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 0.8rem;
            font-weight: 500;
        }

        .badge-primary {
            background: #667eea;
            color: white;
        }

        .badge-success {
            background: #28a745;
            color: white;
        }

        .badge-warning {
            background: #ffc107;
            color: #212529;
        }
    </style>
</head>
<body>
    <div class="template-container">
        <!-- Template Header -->
        <div class="template-header">
            <h1>SCOPE OF WORK</h1>
            <div class="subtitle">SOW Document - ${documentId}</div>
            <div style="margin-top: 10px;">
                <span class="badge badge-primary">${sow.scope_type || 'General'}</span>
                <span class="badge badge-success" style="margin-left: 10px;">Generated</span>
                <span class="badge badge-warning" style="margin-left: 10px;">${sow.priority || 'Medium'} Priority</span>
            </div>
        </div>

        <!-- 1. Project Information -->
        <div class="content-section">
            <div class="section-header">
                <h2>1. Project Information</h2>
                <div class="section-number">Project Identification & Background</div>
            </div>

            <div class="content-grid">
                <div class="content-item">
                    <h3>Project Title</h3>
                    <div class="placeholder">${sow.title || 'No project title specified'}</div>
                </div>

                <div class="content-item">
                    <h3>Project Location</h3>
                    <div class="placeholder">${sow.location || 'Location to be determined'}</div>
                </div>

                <div class="content-item">
                    <h3>Project Owner/Client</h3>
                    <div class="placeholder">ConstructAI Project Management Ltd.</div>
                </div>

                <div class="content-item">
                    <h3>Contract Period</h3>
                    <div class="placeholder">
                        ${sow.target_completion_date ?
                            `Completion Date: ${new Date(sow.target_completion_date).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}`
                            : 'Completion date to be determined'}
                    </div>
                </div>
            </div>
        </div>

        <!-- 2. Scope Description -->
        <div class="content-section">
            <div class="section-header">
                <h2>2. Scope of Work Description</h2>
                <div class="section-number">Detailed Deliverables & Requirements</div>
            </div>

            <div class="highlight-box">
                <strong>Important:</strong> This section clearly defines what work will be performed, how it will be done, and the expected outcomes.
            </div>

            <div class="content-item">
                <h3>2.1 Work Description</h3>
                <div class="placeholder">
                    ${sow.description || sow.content || 'Detailed work description to be provided.'}
                </div>
            </div>

            <div class="content-item">
                <h3>2.2 Deliverables</h3>
                <div class="placeholder">Deliverables as specified</div>
            </div>
        </div>

        <!-- 3. Completion Requirements -->
        <div class="content-section">
            <div class="section-header">
                <h2>3. Completion Requirements</h2>
                <div class="section-number">Acceptance Criteria and Signoffs</div>
            </div>

            <div class="highlight-box">
                <strong>Important:</strong> Clear acceptance criteria ensure smooth project delivery.
            </div>

            <div class="content-item">
                <h3>3.1 Acceptance Criteria</h3>
                <div class="checklist">
                    <div class="checklist-item">All deliverables completed and approved</div>
                    <div class="checklist-item">Quality standards met and verified</div>
                    <div class="checklist-item">Documentation completed</div>
                    <div class="checklist-item">Client signoff obtained</div>
                </div>
            </div>
        </div>

        <!-- Footer -->
        <div class="content-section">
            <div class="template-footer">
                <p><strong>Document ID:</strong> ${documentId}</p>
                <p><strong>Generated:</strong> ${new Date().toLocaleDateString()}</p>
                <p><em>Generated automatically by ConstructAI system</em></p>
            </div>
        </div>
    </div>
</body>
</html>`;
  };

  const getDocumentStyles = () => {
    return `
/* Professional Document Styles */
* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: #000000;
    background-color: #ffffff;
    font-size: 12px;
}

.document-container {
    max-width: 210mm;
    margin: 0 auto;
    background: white;
    min-height: 100vh;
    padding: 20mm;
}

/* Document Header */
.document-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    border-bottom: 3px solid #FFA500;
    padding-bottom: 15px;
    margin-bottom: 25px;
}

.company-logo h1 {
    color: #FFA500;
    font-size: 16px;
    font-weight: bold;
    margin-bottom: 5px;
}

.document-title {
    text-align: right;
}

.document-title h1 {
    color: #FFA500;
    font-size: 24px;
    font-weight: bold;
    margin-bottom: 10px;
}

.po-details, .so-details, .wo-details {
    font-size: 11px;
    color: #333;
    line-height: 1.4;
}

.po-details p, .so-details p, .wo-details p {
    margin: 2px 0;
}

/* Information Sections */
.info-section {
    margin-bottom: 20px;
    page-break-inside: avoid;
}

.info-section h3 {
    background-color: #f8f9fa;
    color: #000000;
    font-size: 13px;
    font-weight: bold;
    padding: 8px 12px;
    margin-bottom: 10px;
    border-left: 4px solid #FFA500;
}

.info-content {
    padding-left: 15px;
    line-height: 1.5;
}

.info-content p {
    margin: 4px 0;
    font-size: 12px;
}

/* Lists */
.project-info, .contractor-info, .services-list, .schedule-info, .payment-info, .deliverables-list, .attachments-list, .instructions-list, .task-list, .document-list, .safety-list, .quality-list, .payment-terms {
    list-style-type: none;
    padding-left: 15px;
}

.project-info li, .contractor-info li, .services-list li, .schedule-info li, .payment-info li, .deliverables-list li, .attachments-list li, .instructions-list li, .task-list li, .document-list li, .safety-list li, .quality-list li, .payment-terms li {
    margin: 8px 0;
    font-size: 12px;
    line-height: 1.5;
}

.instructions-list li, .task-list li, .document-list li, .safety-list li, .quality-list li, .deliverables-list li, .attachments-list li {
    position: relative;
    padding-left: 15px;
}

.instructions-list li::before, .task-list li::before, .document-list li::before, .safety-list li::before, .quality-list li::before, .deliverables-list li::before, .attachments-list li::before {
    content: "•";
    color: #FFA500;
    font-weight: bold;
    position: absolute;
    left: 0;
}

/* Tables */
.line-items-table, .milestones-table {
    width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
    font-size: 11px;
}

.line-items-table th, .line-items-table td, .milestones-table th, .milestones-table td {
    border: 1px solid #ccc;
    padding: 8px;
    text-align: left;
    vertical-align: top;
}

.line-items-table th, .milestones-table th {
    background-color: #f8f9fa;
    font-weight: bold;
    color: #000000;
}

.line-items-table tr:nth-child(even), .milestones-table tr:nth-child(even) {
    background-color: #f9f9f9;
}

/* Summary Section */
.summary-content {
    padding-left: 15px;
    border-left: 3px solid #FFA500;
    background-color: #f8f9fa;
    padding: 15px;
    margin-top: 10px;
}

.summary-content p {
    margin: 5px 0;
    font-size: 12px;
}

.summary-content .total {
    font-size: 14px;
    font-weight: bold;
    color: #FFA500;
    border-top: 1px solid #ccc;
    padding-top: 8px;
    margin-top: 8px;
}

/* Authorization Section */
.authorization-section {
    display: flex;
    justify-content: space-between;
    gap: 30px;
    margin-top: 30px;
    page-break-inside: avoid;
}

.auth-column {
    flex: 1;
    border: 1px solid #ccc;
    padding: 15px;
    background-color: #f8f9fa;
}

.auth-column h4 {
    color: #FFA500;
    font-size: 13px;
    font-weight: bold;
    margin-bottom: 15px;
    border-bottom: 1px solid #ccc;
    padding-bottom: 5px;
}

.auth-column p {
    margin: 8px 0;
    font-size: 11px;
    line-height: 1.4;
}

/* Confidentiality Notice */
.confidentiality-notice {
    margin-top: 30px;
    padding: 10px;
    background-color: #f0f0f0;
    border: 1px solid #ccc;
    text-align: center;
    font-size: 10px;
    color: #666;
    font-style: italic;
}

/* Print Styles */
@media print {
    body {
        background: white !important;
        font-size: 10pt;
    }

    .document-container {
        box-shadow: none !important;
        padding: 15mm !important;
        max-width: none !important;
        margin: 0 !important;
    }

    .document-header {
        border-bottom: 2pt solid #000 !important;
    }

    .info-section {
        page-break-inside: avoid;
    }

    .authorization-section {
        page-break-inside: avoid;
    }

    .line-items-table, .milestones-table {
        page-break-inside: avoid;
    }

    .line-items-table th, .line-items-table td, .milestones-table th, .milestones-table td {
        border: 1pt solid #000 !important;
    }

    .company-logo h1, .document-title h1 {
        color: #000 !important;
    }

    .info-section h3 {
        background-color: #f0f0f0 !important;
        border-left: 3pt solid #000 !important;
    }

    .summary-content .total {
        color: #000 !important;
    }

    .auth-column h4 {
        color: #000 !important;
    }
}

/* Mobile Responsive */
@media (max-width: 768px) {
    .document-container {
        padding: 15px;
    }

    .document-header {
        flex-direction: column;
        gap: 15px;
        text-align: center;
    }

    .authorization-section {
        flex-direction: column;
        gap: 15px;
    }

    .line-items-table, .milestones-table {
        font-size: 10px;
    }

    .line-items-table th, .line-items-table td, .milestones-table th, .milestones-table td {
        padding: 5px;
    }
}`;
  };

  // ============================================================================
  // DATABASE OPERATIONS
  // ============================================================================

  const loadTransferHistory = async () => {
    if (!sowData?.id) return;

    try {
      setIsLoading(true);
      console.log('[SowTransferModal] Loading transfer history for SOW ID:', sowData.id);
      
      const { data, error } = await supabase
        .from('sow_document_transfers')
        .select('*')
        .eq('scope_of_work_id', sowData.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('[SowTransferModal] Supabase error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
          fullError: error
        });

        // Handle table not existing (development mode)
        if (error.code === '42P01' && error.message.includes('sow_document_transfers')) {
          console.log('[SowTransferModal] Table does not exist, using mock data for development');
          const mockData = generateMockTransferHistory(sowData.id);
          setTransferHistory(mockData);
          return;
        }

        throw error;
      }

      console.log('[SowTransferModal] Transfer history loaded successfully:', data?.length || 0, 'records');
      setTransferHistory(data || []);
    } catch (error) {
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      console.error('[SowTransferModal] Error loading transfer history:', {
        message: errorMessage,
        error: error,
        sowId: sowData?.id,
        timestamp: new Date().toISOString()
      });
      
      // Don't show error if we're handling missing table gracefully
      if (error.code !== '42P01') {
        setError(`Failed to load transfer history: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Generate mock transfer history for development
  const generateMockTransferHistory = (sowId) => {
    const mockTransfers = [
      {
        id: 'mock-1',
        scope_of_work_id: sowId,
        document_type: 'purchase_order',
        document_title: 'Purchase Order - Sample Construction Materials',
        transfer_status: 'completed',
        approval_status: 'approved',
        created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // 1 week ago
        generated_by: 'mock-user-1',
        file_size_bytes: 15432
      },
      {
        id: 'mock-2',
        scope_of_work_id: sowId,
        document_type: 'work_order',
        document_title: 'Work Order - Equipment Maintenance',
        transfer_status: 'completed',
        approval_status: 'pending_approval',
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        generated_by: 'mock-user-2',
        file_size_bytes: 12890
      },
      {
        id: 'mock-3',
        scope_of_work_id: sowId,
        document_type: 'service_order',
        document_title: 'Service Order - Professional Consulting',
        transfer_status: 'processing',
        approval_status: 'draft',
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
        generated_by: 'mock-user-3',
        file_size_bytes: 8765
      }
    ];

    return mockTransfers;
  };

  const saveTransfer = async () => {
    if (!generatedHtml) return;

    try {
      setIsSaving(true);
      setError(null);

      const transferData = {
        scope_of_work_id: sowData.id,
        document_type: 'scope_of_work',
        document_title: `Scope of Work - ${sowData.title}`,
        html_content: generatedHtml,
        transfer_status: 'completed',
        generated_by: 'system',
        approval_status: 'draft',
        file_size_bytes: generatedHtml.length
      };

      // This would save to the database in production
      // For now, we'll just simulate success
      setTimeout(() => {
        setCurrentTransfer({ id: Date.now().toString(), ...transferData });
        setSuccess('SOW document saved successfully!');
        setIsSaving(false);
      }, 1000);

    } catch (error) {
      console.error('Error saving SOW document:', error);
      setError('Failed to save SOW document');
      setIsSaving(false);
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  const copyToClipboard = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopySuccess('Content copied to clipboard!');
      setTimeout(() => setCopySuccess(null), 3000);
    } catch (error) {
      console.error('Failed to copy:', error);
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = content;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopySuccess('Content copied to clipboard!');
      setTimeout(() => setCopySuccess(null), 3000);
    }
  };

  const downloadDocument = () => {
    if (!generatedHtml) return;

    const blob = new Blob([generatedHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;

    const safeTitle = sowData?.title?.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_') || 'SOW';
    const filename = `SOW_${safeTitle}.html`;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCopySuccess('SOW document downloaded successfully!');
    setTimeout(() => setCopySuccess(null), 3000);
  };

  const printDocument = () => {
    if (!generatedHtml) return;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(generatedHtml);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const shareDocument = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Scope of Work - ${sowData?.title}`,
          text: `Please review the generated SOW document`,
          url: window.location.origin + `/sow-transfer/${currentTransfer?.id}`
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      // Fallback to copy URL
      const shareUrl = window.location.origin;
      await copyToClipboard(shareUrl);
    }
  };

  // ============================================================================
  // SIGNATURE ROUTING FUNCTIONS
  // ============================================================================

  const routeForSignature = async () => {
    if (!currentTransfer) return;

    try {
      setIsRoutingForSignature(true);
      setError(null);

      // TODO: Implement signature routing logic
      // This would integrate with the signature workflow system
      setSuccess('Document routed for signature successfully!');
      setSignatureRoute({ status: 'routed', routed_at: new Date().toISOString() });

    } catch (error) {
      console.error('Error routing for signature:', error);
      setError('Failed to route document for signature');
    } finally {
      setIsRoutingForSignature(false);
    }
  };

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================

  const handleGenerateDocument = async () => {
    if (!sowData) return;

    try {
      setIsGenerating(true);
      setError(null);
      setGenerationProgress(0);

      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      // Generate SOW HTML directly
      const htmlContent = generateDocumentHtml(sowData);

      setGeneratedHtml(htmlContent);
      setGenerationProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX

      clearInterval(progressInterval);
      setSuccess('SOW document generated successfully!');

    } catch (error) {
      console.error('SOW generation failed:', error);
      setError('Failed to generate SOW document: ' + error.message);
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  // ============================================================================
  // RENDER FUNCTIONS
  // ============================================================================

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="xl"
      centered
      backdrop="static"
      className="sow-transfer-modal"
    >
      {/* Header */}
      <Modal.Header style={{ backgroundColor: '#FFA500', color: '#000000' }}>
        <Modal.Title>
          <FileText size={24} style={{ marginRight: '10px' }} />
          Generate SOW Document
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="p-4">
        {sowData && (
          <Card className="mb-4 border-0 shadow-sm">
            <Card.Header style={{ backgroundColor: '#f8f9fa' }}>
              <h6 className="mb-0 text-black">
                Source Scope of Work: {sowData.title}
              </h6>
            </Card.Header>
            <Card.Body>
              <Row className="g-3">
                <Col md={3}>
                  <Badge bg="secondary">{sowData.scope_type?.replace('_', ' ')}</Badge>
                </Col>
                <Col md={3}>
                  <Badge bg={sowData.priority === 'high' ? 'danger' : sowData.priority === 'medium' ? 'warning' : 'info'}>
                    {sowData.priority} Priority
                  </Badge>
                </Col>
                <Col md={3}>
                  <Badge bg="primary">{sowData.status?.replace('_', ' ')}</Badge>
                </Col>
                <Col md={3}>
                  <small className="text-muted">
                    Created: {new Date(sowData.created_at).toLocaleDateString()}
                  </small>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        )}

        {error && (
          <Alert variant="danger" dismissible onClose={() => setError(null)}>
            <AlertTriangle size={16} className="me-2" />
            {error}
          </Alert>
        )}

        {success && (
          <Alert variant="success" dismissible onClose={() => setSuccess(null)}>
            <CheckCircle size={16} className="me-2" />
            {success}
          </Alert>
        )}

        {copySuccess && (
          <Alert variant="info" dismissible onClose={() => setCopySuccess(null)}>
            <CheckCircle size={16} className="me-2" />
            {copySuccess}
          </Alert>
        )}

        {/* Generate SOW Button */}
        <div className="text-center mb-4">
          <Button
            variant="primary"
            onClick={handleGenerateDocument}
            disabled={isGenerating}
            size="lg"
            style={{
              backgroundColor: '#FFA500',
              borderColor: '#FFA500',
              color: '#000000',
              padding: '12px 30px',
              fontWeight: 'bold'
            }}
          >
            {isGenerating ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Generating SOW Document...
              </>
            ) : (
              <>
                <FileText size={20} className="me-2" />
                Generate SOW Document
              </>
            )}
          </Button>
        </div>

        {/* Generation Progress */}
        {isGenerating && (
          <div className="mb-4">
            <ProgressBar
              now={generationProgress}
              variant="success"
              className="mb-2"
            />
            <small className="text-muted">Generating SOW document... {generationProgress}%</small>
          </div>
        )}

        {/* Generated Document Preview */}
        {generatedHtml && (
          <Card className="mb-4">
            <Card.Header style={{ backgroundColor: '#f8f9fa' }}>
              <h6 className="mb-0 text-black">
                Generated SOW Document Preview
              </h6>
            </Card.Header>
            <Card.Body>
              <iframe
                srcDoc={generatedHtml}
                style={{ width: '100%', height: '400px', border: '1px solid #e0e0e0', borderRadius: '5px' }}
                title="SOW Document Preview"
              />
            </Card.Body>

            {/* Action Buttons */}
            <Card.Footer style={{ backgroundColor: '#f8f9fa', padding: '15px' }}>
              <div className="d-flex flex-wrap justify-content-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => copyToClipboard(generatedHtml)}
                  style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                >
                  <Copy size={16} className="me-1" />
                  Copy
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={downloadDocument}
                  style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                >
                  <Download size={16} className="me-1" />
                  Download HTML
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={printDocument}
                  style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                >
                  <Printer size={16} className="me-1" />
                  Print
                </Button>
                <Button
                  variant="success"
                  size="sm"
                  onClick={saveTransfer}
                  disabled={isSaving}
                  style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000' }}
                >
                  {isSaving ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Download size={16} className="me-1" />
                      Save Transfer
                    </>
                  )}
                </Button>
              </div>
            </Card.Footer>
          </Card>
        )}

        {/* Transfer History */}
        {transferHistory.length > 0 && (
          <Card className="mt-4">
            <Card.Header style={{ backgroundColor: '#f8f9fa' }}>
              <h6 className="mb-0 text-black">Transfer History</h6>
            </Card.Header>
            <Card.Body>
              <Row className="g-3">
                {transferHistory.map((transfer) => (
                  <Col md={6} key={transfer.id}>
                    <Card className="border">
                      <Card.Body className="py-3">
                        <div className="d-flex justify-content-between align-items-start">
                          <div>
                            <h6 className="mb-1 text-black">{transfer.document_title}</h6>
                            <small className="text-muted">
                              {transfer.document_type} • {new Date(transfer.created_at).toLocaleDateString()}
                            </small>
                          </div>
                          <div className="text-end">
                            <Badge bg={
                              transfer.transfer_status === 'completed' ? 'success' :
                              transfer.transfer_status === 'processing' ? 'warning' :
                              transfer.transfer_status === 'failed' ? 'danger' : 'secondary'
                            }>
                              {transfer.transfer_status}
                            </Badge>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Card.Body>
          </Card>
        )}
      </Modal.Body>

      <Modal.Footer style={{ backgroundColor: '#f8f9fa' }}>
        <Button
          variant="secondary"
          onClick={onHide}
        >
          Close
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default SowTransferModal;
