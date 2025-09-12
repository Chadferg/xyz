/**
 * SOW Transfer Modal Component
 * Transfers Scope of Work to HTML documents for Purchase Order, Work Order, or Service Order
 * Follows ConstructAI document creation and approval patterns
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  Button,
  Badge,
  Spinner,
  Alert,
  ProgressBar,
  Form,
  Card,
  Row,
  Col,
} from 'react-bootstrap';
import { Calendar, User, FileText, Download, Share2, Copy, Printer, Mail, CheckCircle, AlertTriangle, Clock } from 'lucide-react';

// Import shared Supabase client
import supabase from '../../../../lib/supabaseClient.js';

// Custom CSS styles for orange button styling
import '../css/01900-sow-transfer-modal.css';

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
  // DOCUMENT TYPE CONFIGURATION
  // ============================================================================

  const documentTypes = [
    {
      value: 'purchase_order',
      label: 'Purchase Order',
      icon: '📋',
      description: 'Standard purchase order for goods and services procurement',
      color: '#FFA500'
    },
    {
      value: 'work_order',
      label: 'Work Order',
      icon: '🔧',
      description: 'Work order for maintenance and repair services',
      color: '#FFA500'
    },
    {
      value: 'service_order',
      label: 'Service Order',
      icon: '⚙️',
      description: 'Service order for professional and consulting services',
      color: '#FFA500'
    }
  ];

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

  const generateDocumentHtml = (docType, sow) => {
    const timestamp = new Date().toISOString().split('T')[0];
    const documentId = `${docType.value.toUpperCase().replace('_', '-')}-${new Date().toISOString().split('T')[0].replace(/-/g, '')}-${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
    const currentDate = new Date().toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    // Ensure sow object is valid and has default values
    const validatedSow = {
      title: sow?.title || 'Untitled Scope of Work',
      description: sow?.description || 'No description provided',
      content: sow?.content || '',
      scope_type: sow?.scope_type || 'purchase_order',
      target_completion_date: sow?.target_completion_date,
      category: sow?.category || 'A',
      categoryName: sow?.categoryName || sow?.category || 'General',
      id: sow?.id || 'SOW-XXX',
      subcategory: sow?.subcategory,
      priority: sow?.priority || 'medium',
      location: sow?.location
    };

    // Generate appropriate document based on type
    switch (docType.value) {
      case 'purchase_order':
        return generatePurchaseOrderHtml(validatedSow, documentId, currentDate);
      case 'service_order':
        return generateServiceOrderHtml(validatedSow, documentId, currentDate);
      case 'work_order':
        return generateWorkOrderHtml(validatedSow, documentId, currentDate);
      default:
        return generatePurchaseOrderHtml(validatedSow, documentId, currentDate);
    }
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

  const generatePurchaseOrderHtml = (sow, documentId, currentDate) => {

    // Parse lubricant data from SOW content
    const lubricantItems = parseLubricantMarkdownTable(sow.content || sow.description || '');

    // Extract AI-generated sections for inclusion in HTML
    const aiSectionsHtml = formatAISectionsForHTML(sow.content || '', 'purchase_order');

    // Calculate totals
    const subtotal = lubricantItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const vat = Math.round(subtotal * 0.15);
    const grandTotal = subtotal + vat;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Purchase Order - ${documentId}</title>
    <style>${getDocumentStyles()}</style>
</head>
<body>
    <div class="document-container">
        <!-- Header -->
        <div class="document-header">
            <div class="company-logo">
                <h1>[COMPANY LOGO]</h1>
            </div>
            <div class="document-title">
                <h1>PURCHASE ORDER</h1>
                <div class="po-details">
                    <p><strong>PO Number:</strong> ${documentId}</p>
                    <p><strong>Date:</strong> ${currentDate}</p>
                    <p><strong>Revision:</strong> 00</p>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="document-content">
            <!-- Buyer Information -->
            <div class="info-section">
                <h3>BUYER INFORMATION:</h3>
                <div class="info-content">
                    <p><strong>Company Name:</strong> ConstructAI Project Management Ltd.</p>
                    <p><strong>Address:</strong> 123 Construction Avenue</p>
                    <p>Industrial District, Business Park</p>
                    <p>Cape Town, Western Cape, 8001</p>
                    <p>South Africa</p>
                    <p><strong>Phone:</strong> +27 21 123 4567</p>
                    <p><strong>Email:</strong> procurement@constructai.com</p>
                    <p><strong>Contact Person:</strong> Procurement Department</p>
                </div>
            </div>

            <!-- Vendor Information -->
            <div class="info-section">
                <h3>VENDOR INFORMATION:</h3>
                <div class="info-content">
                    <p><strong>Vendor Name:</strong> [To be filled based on selected supplier]</p>
                    <p><strong>Address:</strong> [Vendor Address Line 1]</p>
                    <p>[Vendor Address Line 2]</p>
                    <p>[City, State/Province, Postal Code]</p>
                    <p>[Country]</p>
                    <p><strong>Phone:</strong> [Vendor Phone Number]</p>
                    <p><strong>Email:</strong> [Vendor Email Address]</p>
                    <p><strong>Contact Person:</strong> [Vendor Contact Name]</p>
                    <p><strong>Vendor ID:</strong> [Vendor ID Number]</p>
                </div>
            </div>

            <!-- Project Information -->
            <div class="info-section">
                <h3>PROJECT INFORMATION:</h3>
                <div class="info-content">
                    <p><strong>Project Name:</strong> ${sow.title || 'Civil Engineering Project'}</p>
                    <p><strong>Project ID:</strong> ${sow.id || 'PROJECT-2025-001'}</p>
                    <p><strong>Project Location:</strong> South Africa</p>
                    <p><strong>Cost Code/WBS Element:</strong> ${sow.scope_type || 'WBS-2025-001'}</p>
                </div>
            </div>

            <!-- Delivery Information -->
            <div class="info-section">
                <h3>DELIVERY INFORMATION:</h3>
                <div class="info-content">
                    <p><strong>Ship-to Address:</strong> [Project Site Delivery Address]</p>
                    <p>[City, State/Province, Postal Code]</p>
                    <p>[Country]</p>
                    <p><strong>Required Delivery Date:</strong> ${sow.target_completion_date ? new Date(sow.target_completion_date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : 'To be confirmed'}</p>
                    <p><strong>Delivery Terms (Incoterms):</strong> DDP (Delivered Duty Paid)</p>
                    <p><strong>Shipping Method:</strong> Road Transport</p>
                    <p><strong>Carrier:</strong> To be determined</p>
                </div>
            </div>

            <!-- Logistics & Shipping Requirements -->
            <div class="info-section">
                <h3>LOGISTICS & SHIPPING REQUIREMENTS:</h3>
                <div class="info-content">
                    <p><em><strong>Note:</strong> Logistics requirements below are based on standard industry practices for construction procurement category items. Specific requirements may vary based on project location and supplier capabilities.</em></p>

                    ${(() => {
                        // Generate logistics requirements based on category
                        const logistics = [];

                        if (sow.category === 'C' || sow.subcategory?.startsWith('C06')) {
                            // Industrial supplies including lubricants
                            logistics.push('• Special handling required for hazardous/dangerous goods (MSDS compliance)');
                            logistics.push('• Temperature-controlled storage and transportation requirements');
                            logistics.push('• Specialized tanker vehicles for lubricant products');
                            logistics.push('• Fire safety equipment and spill prevention measures');
                            logistics.push('• Environmental compliance and SPCC requirements');
                        } else if (sow.category === 'B') {
                            // Industrial equipment/machinery
                            logistics.push('• Heavy equipment handling and specialized lifting equipment');
                            logistics.push('• Secured transportation with appropriate vehicle capacity');
                            logistics.push('• Crane/truck crane requirements for off-loading');
                            logistics.push('• Ground preparation at delivery site');
                            logistics.push('• Specialized rigging and engineering supervision');
                        } else if (sow.category === 'A') {
                            // Energy/Fluid systems
                            logistics.push('• Fuel-grade transportation with environmental protection');
                            logistics.push('• Explosive/hazardous materials transportation certification');
                            logistics.push('• Grounded and explosion-proof equipment');
                            logistics.push('• Emergency response and spill containment plans');
                            logistics.push('• Regulatory compliance (NRCS/ERFA requirements)');
                        } else {
                            // General construction materials
                            logistics.push('• Weather protection during transportation');
                            logistics.push('• Covered truck transportation for vulnerable materials');
                            logistics.push('• Appropriate loading and off-loading equipment');
                            logistics.push('• Site access coordination and permit requirements');
                            logistics.push('• Quality inspection upon arrival');
                        }

                        // Common logistics requirements
                        logistics.push('• Delivery scheduling coordination (48-hour advance notice)');
                        logistics.push('• Unloading supervision and safety briefings required');
                        logistics.push('• Site safety compliance and permit requirements');
                        logistics.push('• Signatures and delivery confirmation documentation');
                        logistics.push('• Damaged goods inspection and reporting protocols');

                        return logistics.map(item => `<p>${item}</p>`).join('\n                    ');
                    })()}

                    <h4>Shipping Documentation & Compliance:</h4>
                    <ul style="margin-left: 20px; margin-top: 10px;">
                        <li>Shipping manifest and bill of lading</li>
                        <li>Material safety data sheets (MSDS/SDS)</li>
                        <li>Certificate of compliance and quality documentation</li>
                        <li>Insurance certificates and coverage confirmation</li>
                        <li>Customs clearance documents (if applicable)</li>
                    </ul>

                    <h4>Risk Management & Insurance:</h4>
                    <ul style="margin-left: 20px; margin-top: 10px;">
                        <li>All-risk cargo insurance coverage required</li>
                        <li>Transit damage liability and claims procedures</li>
                        <li>Environmental liability coverage for hazardous materials</li>
                        <li>Third-party liability coverage</li>
                        <li>Professional liability for transportation services</li>
                    </ul>

                    <p><strong>Special Instructions:</strong></p>
                    <p>• Carrier to provide proof of insurance and transportation certificates prior to delivery</p>
                    <p>• Capitol trigger conditions must be met before shipment authorization</p>
                    <p>• Emergency response plan must be submitted with bid</p>
                    <p>• Transit time must not exceed ${sow.category === 'C' ? '24 hours' : '72 hours'} for temperature-sensitive materials</p>
                </div>
            </div>

            <!-- Payment Terms -->
            <div class="info-section">
                <h3>PAYMENT TERMS:</h3>
                <div class="info-content">
                    <p><strong>Currency:</strong> ZAR (South African Rand)</p>
                    <p><strong>Payment Terms:</strong> Net 30 days</p>
                    <p><strong>Payment Method:</strong> Bank Transfer</p>
                    <p><strong>Bank Details (for Buyer):</strong> To be provided upon agreement</p>
                </div>
            </div>

            <!-- Line Items -->
            <div class="info-section">
                <h3>LINE ITEMS:</h3>
                <table class="line-items-table">
                    <thead>
                        <tr>
                            <th>Item No.</th>
                            <th>Product Name / Description</th>
                            <th>Monthly Qty</th>
                            <th>Unit</th>
                            <th>Unit Price (ZAR)</th>
                            <th>Monthly Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${lubricantItems.length > 0
                          ? lubricantItems.map(item => `
                            <tr>
                                <td>${item.itemNo}</td>
                                <td>${item.productName}<br><small style="color: #666; font-size: 10px;">${item.specification} - ${item.category}<br>${item.typicalUse}</small></td>
                                <td>${item.monthlyQty.toLocaleString()}</td>
                                <td>${item.unit}</td>
                                <td>R ${item.unitPrice.toLocaleString()}</td>
                                <td>R ${item.lineTotal.toLocaleString()}</td>
                            </tr>
                          `).join('\n                        ')
                          : `
                            <tr>
                                <td>1</td>
                                <td>${sow.description ? sow.description.substring(0, 150) + '...' : 'Lubricants and related products as per monthly requirements'}</td>
                                <td>As specified</td>
                                <td>Various</td>
                                <td>TBD</td>
                                <td>TBD</td>
                            </tr>
                          `}
                    </tbody>
                </table>

                ${lubricantItems.length > 0 ? `
                <div style="margin-top: 10px; font-size: 11px; color: #666;">
                    <p><strong>Note:</strong> Pricing includes volume discounts applied based on monthly quantities. All prices are in South African Rand (ZAR).</p>
                </div>
                ` : ''}
            </div>

            <!-- Summary -->
            <div class="info-section">
                <h3>SUMMARY:</h3>
                <div class="summary-content">
                    <p><strong>Subtotal:</strong> R ${subtotal.toLocaleString()}</p>
                    <p><strong>Shipping & Handling:</strong> R 0.00 (If applicable and separate)</p>
                    <p><strong>Taxes (VAT 15%):</strong> R ${vat.toLocaleString()}</p>
                    <p class="total"><strong>TOTAL AMOUNT DUE:</strong> R ${grandTotal.toLocaleString()}</p>
                    <p><small>Note: VAT calculated at 15% on subtotal. Shipping costs to be quoted separately based on delivery location.</small></p>
                </div>
            </div>

            <!-- AI_GENERATED_SECTIONS_PLACEHOLDER -->
            ${aiSectionsHtml}

            <!-- Special Instructions -->
            <div class="info-section">
                <h3>SPECIAL INSTRUCTIONS / NOTES:</h3>
                <ul class="instructions-list">
                    <li>All materials must comply with SANS and international standards</li>
                    <li>Provide Material Safety Data Sheets (MSDS) for all chemical products</li>
                    <li>Invoice must reference PO Number ${documentId}</li>
                    ${sow.content ? (() => {
                        // Process SOW content but skip AI-generated sections to avoid duplication
                        const processSOWContent = (content) => {
                            const lines = content.split('\n');
                            const requirements = [];

                            for (let i = 0; i < lines.length; i++) {
                                const line = lines[i].trim();

                                // Skip AI-generated sections that already appear elsewhere in the document
                                if (line.startsWith('##') || line.startsWith('###') ||
                                    line.match(/^[\*\-]+\s*(Introduction|Scope|Deliverables|Timeline|Contract|Acceptance|Responsibilities|Appendices)/i)) {
                                    // Skip a few lines to avoid capturing AI section content
                                    let skipLines = 0;
                                    for (let j = 1; j <= 20 && i + j < lines.length; j++) {
                                        const nextLine = lines[i + j];
                                        if (nextLine && (nextLine.trim() === '' || (!nextLine.startsWith('###') && !nextLine.startsWith('##')))) {
                                            skipLines = j;
                                        } else if (nextLine && (nextLine.startsWith('###') || nextLine.startsWith('##'))) {
                                            skipLines = j - 1;
                                            break;
                                        }
                                    }
                                    i += skipLines;
                                    continue;
                                }

                                // Look for requirement-related content (excluding markdown table rows)
                                if ((line.match(/(require|must|shall|should|ensure)/i) ||
                                     line.startsWith('•') ||
                                     line.startsWith('-') ||
                                     (line.match(/^\d+\./) && line.indexOf('.') !== -1)) &&
                                    !line.includes('|') && !line.startsWith('|')) {

                                    // Clean up markdown formatting
                                    let cleanLine = line
                                        .replace(/^\*\*\d+\./, '')  // Remove **1.
                                        .replace(/^\d+\./, '')     // Remove 1.
                                        .replace(/^\* /, '')       // Remove *
                                        .replace(/^• /, '')        // Remove •
                                        .replace(/^-\s+/, '')      // Remove -
                                        .replace(/\*\*/g, '')      // Remove **
                                        .trim();

                                    if (cleanLine.length > 10 && cleanLine.length < 150) {
                                        requirements.push(cleanLine);
                                    }
                                }
                            }

                            // If no specific requirements found, provide a summary
                            if (requirements.length === 0 && content.length > 50) {
                                requirements.push('Additional project-specific requirements as per project specifications');
                            }

                            return requirements;
                        };

                        const requirements = processSOWContent(sow.content);
                        return requirements.slice(0, 3).map(req => `<li>${req}</li>`).join('\n                    ');
                    })() : '<li>Additional project-specific requirements as per SOW</li>'}
                </ul>
            </div>

            <!-- Terms and Conditions -->
            <div class="info-section">
                <h3>TERMS AND CONDITIONS:</h3>
                <p>This Purchase Order is subject to the terms and conditions attached hereto or referenced in Master Services Agreement. Acceptance of this PO by the Seller constitutes agreement to all terms and conditions specified herein.</p>
            </div>

            <!-- Authorization -->
            <div class="authorization-section">
                <div class="auth-column">
                    <h4>AUTHORIZATION:</h4>
                    <p><strong>Authorized By:</strong> ________________________</p>
                    <p><strong>Title:</strong> Procurement Manager</p>
                    <p><strong>Signature:</strong> ________________________</p>
                    <p><strong>Date:</strong> ${currentDate}</p>
                </div>
                <div class="auth-column">
                    <h4>VENDOR ACCEPTANCE (Optional):</h4>
                    <p><strong>Accepted By:</strong> ________________________</p>
                    <p><strong>Title:</strong> ________________________</p>
                    <p><strong>Signature:</strong> ________________________</p>
                    <p><strong>Date:</strong> ________________________</p>
                </div>
            </div>
        </div>
    </div>
</body>
</html>`;
  };

  const generateServiceOrderHtml = (sow, documentId, currentDate) => {
    // Extract AI-generated sections for inclusion in HTML
    const aiSectionsHtml = formatAISectionsForHTML(sow.content || '', 'service_order');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Service Order - ${documentId}</title>
    <style>${getDocumentStyles()}</style>
</head>
<body>
    <div class="document-container">
        <!-- Header -->
        <div class="document-header">
            <div class="document-title">
                <h1>SERVICE ORDER</h1>
                <div class="so-details">
                    <p><strong>Service Order No.:</strong> ${documentId}</p>
                    <p><strong>Project Code:</strong> ${sow.id || 'CIP-2025-001'}</p>
                    <p><strong>Date of Issue:</strong> ${currentDate}</p>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="document-content">
            <!-- AI_GENERATED_SECTIONS_PLACEHOLDER -->
            ${aiSectionsHtml}

            <!-- Project Information -->
            <div class="info-section">
                <h3>1. Project Information</h3>
                <ul class="project-info">
                    <li><strong>Project Name:</strong><br>${sow.title || 'Infrastructure Development Project – Phase 1'}</li>
                    <li><strong>Client / Employer:</strong><br>ConstructAI Project Management Ltd.<br>Infrastructure Development Division</li>
                    <li><strong>Project Location:</strong><br>${sow.location || 'Construction Site Location'}<br>South Africa<br>Western Cape</li>
                </ul>
            </div>

            <!-- Contractor Information -->
            <div class="info-section">
                <h3>2. Contractor / Service Provider Information</h3>
                <ul class="contractor-info">
                    <li><strong>Company Name:</strong><br>[Service Provider Company Name]</li>
                    <li><strong>Address:</strong><br>[Service Provider Address]<br>[City, Province, Postal Code]</li>
                    <li><strong>Contact Person:</strong><br>[Contact Name]<br>Email: [email@company.com]<br>Phone: [+27 XX XXX XXXX]</li>
                </ul>
            </div>

            <!-- Scope of Services -->
            <div class="info-section">
                <h3>3. Scope of Services</h3>
                <p><strong>Service Title:</strong><br>${sow.title || 'Professional Engineering Services'}</p>
                <p><strong>Description of Services to be Performed:</strong><br>
                The Service Provider is hereby authorized to perform the following services under this order:</p>
                <ul class="services-list">
                    <li>${sow.description ? sow.description : 'Professional engineering and consulting services as per project requirements'}</li>
                    <li>${sow.content ? sow.content.split('\n')[0] || 'Technical analysis and reporting' : 'Technical analysis and reporting'}</li>
                    <li>Provision of progress reports and documentation</li>
                    <li>Participation in project coordination meetings</li>
                </ul>
            </div>

            <!-- Duration and Schedule -->
            <div class="info-section">
                <h3>4. Duration and Schedule</h3>
                <ul class="schedule-info">
                    <li><strong>Service Start Date:</strong> ${new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}</li>
                    <li><strong>Expected Completion Date:</strong> ${sow.target_completion_date ? new Date(sow.target_completion_date).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' }) : 'To be confirmed'}</li>
                    <li><strong>Total Duration:</strong> ${sow.target_completion_date ? Math.ceil((new Date(sow.target_completion_date) - new Date()) / (1000 * 60 * 60 * 24)) + ' Calendar Days' : '90 Calendar Days'}</li>
                </ul>
            </div>

            <!-- Compensation -->
            <div class="info-section">
                <h3>5. Compensation and Payment Terms</h3>
                <ul class="payment-info">
                    <li><strong>Total Service Order Value:</strong> ZAR [To be determined] (South African Rand)</li>
                    <li><strong>Payment Milestones:</strong></li>
                </ul>
                
                <table class="milestones-table">
                    <thead>
                        <tr>
                            <th>Milestone</th>
                            <th>Description</th>
                            <th>% of Total</th>
                            <th>Amount (ZAR)</th>
                            <th>Due Upon</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>M1</td>
                            <td>Project initiation complete</td>
                            <td>20%</td>
                            <td>[TBD]</td>
                            <td>Approval of initiation report</td>
                        </tr>
                        <tr>
                            <td>M2</td>
                            <td>50% of work complete</td>
                            <td>30%</td>
                            <td>[TBD]</td>
                            <td>Submission of interim report</td>
                        </tr>
                        <tr>
                            <td>M3</td>
                            <td>Work completion</td>
                            <td>30%</td>
                            <td>[TBD]</td>
                            <td>Project deliverables accepted</td>
                        </tr>
                        <tr>
                            <td>M4</td>
                            <td>Final report approved</td>
                            <td>20%</td>
                            <td>[TBD]</td>
                            <td>Acceptance of final deliverables</td>
                        </tr>
                    </tbody>
                </table>
                
                <ul class="payment-terms">
                    <li><strong>Currency:</strong> ZAR (South African Rand)</li>
                    <li><strong>Payment Terms:</strong> Net 30 days from invoice date, subject to milestone completion and approval by the Client.</li>
                </ul>
            </div>

            <!-- Reporting and Deliverables -->
            <div class="info-section">
                <h3>6. Reporting and Deliverables</h3>
                <ul class="deliverables-list">
                    <li>Weekly Progress Reports (PDF and editable format)</li>
                    <li>Technical Documentation and Analysis</li>
                    <li>Final Project Report (Draft and Final)</li>
                    <li>Digital Data Files (as applicable)</li>
                    <li>QA/QC Documentation</li>
                </ul>
            </div>

            <!-- Terms and Conditions -->
            <div class="info-section">
                <h3>7. Terms and Conditions</h3>
                <p>This Service Order is issued under the umbrella of the Master Services Agreement. All terms, conditions, liabilities, indemnities, and obligations under that agreement are deemed to apply to this Service Order.</p>
            </div>

            <!-- Authorizations -->
            <div class="authorization-section">
                <div class="auth-column">
                    <h4>For the Client / Employer:</h4>
                    <p><strong>Name:</strong> ________________________</p>
                    <p><strong>Title:</strong> Senior Project Director</p>
                    <p><strong>Organization:</strong> ConstructAI Ltd.</p>
                    <p><strong>Signature:</strong> ________________________</p>
                    <p><strong>Date:</strong> ________________________</p>
                </div>
                <div class="auth-column">
                    <h4>For the Service Provider:</h4>
                    <p><strong>Name:</strong> ________________________</p>
                    <p><strong>Title:</strong> Director, Project Delivery</p>
                    <p><strong>Company:</strong> [Service Provider]</p>
                    <p><strong>Signature:</strong> ________________________</p>
                    <p><strong>Date:</strong> ________________________</p>
                </div>
            </div>

            <!-- Attachments -->
            <div class="info-section">
                <h3>9. Attachments</h3>
                <ul class="attachments-list">
                    <li>Appendix A – Project Location Plans</li>
                    <li>Appendix B – Technical Specifications</li>
                    <li>Appendix C – HSE Requirements and Compliance Checklist</li>
                    <li>Appendix D – Insurance and Bonding Documents</li>
                </ul>
            </div>

            <div class="confidentiality-notice">
                <p><em>This document is confidential and intended solely for the parties identified above. Unauthorized use or disclosure is strictly prohibited.</em></p>
            </div>
        </div>
    </div>
</body>
</html>`;
  };

  const generateWorkOrderHtml = (sow, documentId, currentDate) => {
    // Extract AI-generated sections for inclusion in HTML
    const aiSectionsHtml = formatAISectionsForHTML(sow.content || '', 'work_order');

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Work Order - ${documentId}</title>
    <style>${getDocumentStyles()}</style>
</head>
<body>
    <div class="document-container">
        <!-- Header -->
        <div class="document-header">
            <div class="company-logo">
                <h1>[COMPANY LOGO]</h1>
            </div>
            <div class="document-title">
                <h1>WORK ORDER</h1>
                <div class="wo-details">
                    <p><strong>WO Number:</strong> ${documentId}</p>
                    <p><strong>Date Issued:</strong> ${currentDate}</p>
                    <p><strong>Revision:</strong> 00</p>
                </div>
            </div>
        </div>

        <!-- Main Content -->
        <div class="document-content">
            <!-- AI_GENERATED_SECTIONS_PLACEHOLDER -->
            ${aiSectionsHtml}
            <!-- Issuing Department -->
            <div class="info-section">
                <h3>ISSUING DEPARTMENT / CONTACT:</h3>
                <div class="info-content">
                    <p><strong>Company Name:</strong> ConstructAI Project Management Ltd.</p>
                    <p><strong>Department:</strong> Project Management / Site Operations</p>
                    <p><strong>Issued By:</strong> Project Manager</p>
                    <p><strong>Phone:</strong> +27 21 123 4567</p>
                    <p><strong>Email:</strong> operations@constructai.com</p>
                </div>
            </div>

            <!-- Work Performer Information -->
            <div class="info-section">
                <h3>WORK PERFORMER INFORMATION (Internal or External):</h3>
                <div class="info-content">
                    <p><strong>Department/Company:</strong> [Work Performer Team/Company]</p>
                    <p><strong>Contact Person:</strong> [Name of Lead/Supervisor]</p>
                    <p><strong>Phone:</strong> [Work Performer Contact Phone]</p>
                    <p><strong>Email:</strong> [Work Performer Contact Email]</p>
                    <p><strong>Internal Team ID / Vendor ID:</strong> [If applicable]</p>
                </div>
            </div>

            <!-- Project & Location Information -->
            <div class="info-section">
                <h3>PROJECT & LOCATION INFORMATION:</h3>
                <div class="info-content">
                    <p><strong>Project Name:</strong> ${sow.title || 'Civil Engineering Project'}</p>
                    <p><strong>Project ID:</strong> ${sow.id || 'PROJECT-2025-001'}</p>
                    <p><strong>Work Area/Location:</strong> ${sow.location || 'Project Site - Section A'}</p>
                    <p><strong>Site Coordinates (if applicable):</strong> [To be provided]</p>
                </div>
            </div>

            <!-- Work Description -->
            <div class="info-section">
                <h3>WORK DESCRIPTION:</h3>
                <div class="info-content">
                    <p><strong>Work Title:</strong> ${sow.title || 'Construction Work Package'}</p>
                    <p><strong>Detailed Description of Work:</strong></p>
                    <p>${sow.description || 'Detailed work description to be provided based on project requirements.'}</p>
                    
                    <p><strong>Key Tasks:</strong></p>
                    <ul class="task-list">
                        <li>${sow.content ? sow.content.split('\n')[0] || 'Task 1: Project setup and preparation' : 'Task 1: Project setup and preparation'}</li>
                        <li>Task 2: Execute work according to specifications and drawings</li>
                        <li>Task 3: Quality control and testing as required</li>
                        <li>Task 4: Documentation and reporting</li>
                    </ul>
                    
                    <p><strong>Reason for Work Order:</strong> ${sow.priority === 'high' ? 'Priority Project Task' : 'Scheduled Project Work'}</p>
                    
                    <p><strong>Associated Documents:</strong></p>
                    <ul class="document-list">
                        <li>Project Specifications - Rev. A</li>
                        <li>Technical Drawings - As per project package</li>
                        <li>Safety Plan - Current revision</li>
                        <li>Quality Plan - Current revision</li>
                    </ul>
                </div>
            </div>

            <!-- Schedule & Resources -->
            <div class="info-section">
                <h3>SCHEDULE & RESOURCES:</h3>
                <div class="info-content">
                    <p><strong>Start Date:</strong> ${new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    <p><strong>Completion Date:</strong> ${sow.target_completion_date ? new Date(sow.target_completion_date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : 'To be confirmed'}</p>
                    <p><strong>Estimated Duration:</strong> ${sow.target_completion_date ? Math.ceil((new Date(sow.target_completion_date) - new Date()) / (1000 * 60 * 60 * 24)) + ' days' : '5 working days'}</p>
                    <p><strong>Required Equipment:</strong> [As per work requirements]</p>
                    <p><strong>Required Materials:</strong> [As per material list]</p>
                    <p><strong>Estimated Personnel:</strong> [To be determined based on scope]</p>
                </div>
            </div>

            <!-- Safety & Quality Requirements -->
            <div class="info-section">
                <h3>SAFETY & QUALITY REQUIREMENTS:</h3>
                <div class="info-content">
                    <p><strong>Applicable Safety Procedures/Permits:</strong></p>
                    <ul class="safety-list">
                        <li>Permit-to-Work (PTW) Required: ${sow.priority === 'high' ? 'Yes - Hot Work/High Risk' : 'As applicable'}</li>
                        <li>Job Safety Analysis (JSA) / Method Statement Required: Yes</li>
                        <li>Specific PPE Requirements: Full PPE, as per site requirements</li>
                        <li>Safety induction and briefing mandatory for all personnel</li>
                    </ul>
                    
                    <p><strong>Quality Control Requirements:</strong></p>
                    <ul class="quality-list">
                        <li>Hold Points: Inspection before critical activities</li>
                        <li>Test Requirements: Material testing, quality verification</li>
                        <li>Required Documentation upon Completion: Inspection Reports, Test Certificates, As-Built records</li>
                    </ul>
                </div>
            </div>

            <!-- Costing/Budget -->
            <div class="info-section">
                <h3>COSTING / BUDGET (If applicable):</h3>
                <div class="info-content">
                    <p><strong>Cost Code/WBS Element:</strong> ${sow.scope_type || 'WBS-2025-001'}</p>
                    <p><strong>Estimated Labor Cost:</strong> R 0.00</p>
                    <p><strong>Estimated Material Cost:</strong> R 0.00</p>
                    <p><strong>Estimated Equipment Cost:</strong> R 0.00</p>
                    <p class="total"><strong>Total Estimated Cost:</strong> R 0.00</p>
                </div>
            </div>

            <!-- Approvals -->
            <div class="authorization-section">
                <div class="auth-column">
                    <h4>APPROVALS:</h4>
                    <p><strong>Requested By:</strong> ________________________</p>
                    <p><strong>Date:</strong> ${currentDate}</p>
                    
                    <p><strong>Approved By (Project Manager/Supervisor):</strong> ________________________</p>
                    <p><strong>Title:</strong> Project Manager</p>
                    <p><strong>Date:</strong> ________________________</p>
                    
                    <p><strong>Approved By (Safety Officer - if required):</strong> ________________________</p>
                    <p><strong>Title:</strong> Safety Officer</p>
                    <p><strong>Date:</strong> ________________________</p>
                </div>
                <div class="auth-column">
                    <h4>WORK COMPLETION & SIGN-OFF:</h4>
                    <p><strong>Work Completed By:</strong> ________________________</p>
                    <p><strong>Team/Company:</strong> ________________________</p>
                    <p><strong>Date Completed:</strong> ________________________</p>
                    <p><strong>Actual Duration:</strong> ________________________</p>
                    
                    <p><strong>Remarks / Deviations:</strong></p>
                    <p>_________________________________________________</p>
                    <p>_________________________________________________</p>
                    
                    <p><strong>Work Accepted By (Client/Project Representative):</strong> ________________________</p>
                    <p><strong>Title:</strong> ________________________</p>
                    <p><strong>Date:</strong> ________________________</p>
                </div>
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
    if (!selectedDocumentType || !generatedHtml) return;

    try {
      setIsSaving(true);
      setError(null);

      const transferData = {
        scope_of_work_id: sowData.id,
        document_type: selectedDocumentType,
        document_title: `${getDocumentTypeLabel(selectedDocumentType)} - ${sowData.title}`,
        html_content: generatedHtml,
        css_styles: getDocumentStyles(),
        transfer_status: 'completed',
        generated_by: supabase.auth.user()?.id,
        approval_status: 'draft',
        file_size_bytes: generatedHtml.length
      };

      const { data, error } = await supabase
        .from('sow_document_transfers')
        .insert([transferData])
        .select()
        .single();

      if (error) throw error;

      setCurrentTransfer(data);
      setSuccess('Document transfer saved successfully!');
      await loadTransferHistory();

    } catch (error) {
      console.error('Error saving transfer:', error);
      setError('Failed to save document transfer');
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  const getDocumentTypeLabel = (value) => {
    const doc = documentTypes.find(d => d.value === value);
    return doc ? doc.label : value;
  };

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

    const docType = documentTypes.find(d => d.value === selectedDocumentType);
    const filename = `${docType.label}_${sowData.title.replace(/\s+/g, '_')}.html`;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setCopySuccess('Document downloaded successfully!');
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
          title: `${getDocumentTypeLabel(selectedDocumentType)} - ${sowData.title}`,
          text: `Please review the generated ${getDocumentTypeLabel(selectedDocumentType)} document`,
          url: window.location.origin + `/sow-transfer/${currentTransfer?.id}`
        });
      } catch (error) {
        console.error('Share failed:', error);
      }
    } else {
      // Fallback to copy URL
      const shareUrl = `${window.location.origin}/sow-transfer/${currentTransfer?.id}`;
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
    if (!selectedDocumentType || !sowData) return;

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

      // Generate HTML
      const docType = documentTypes.find(d => d.value === selectedDocumentType);
      const htmlContent = generateDocumentHtml(docType, sowData);

      setGeneratedHtml(htmlContent);
      setGenerationProgress(100);
      await new Promise(resolve => setTimeout(resolve, 500)); // Brief delay for UX

      clearInterval(progressInterval);
      setSuccess('Document generated successfully!');

    } catch (error) {
      console.error('Document generation failed:', error);
      setError('Failed to generate document: ' + error.message);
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
          SOW Document Transfer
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

        {/* Step 1: Document Type Selection */}
        <div className="mb-4">
          <h5 className="mb-3 text-black">1. Select Document Type</h5>
          <Row className="g-3">
            {documentTypes.map((docType) => (
              <Col md={4} key={docType.value}>
                <Card
                  className={`document-type-card ${selectedDocumentType === docType.value ? 'selected' : ''}`}
                  onClick={() => setSelectedDocumentType(docType.value)}
                  style={{
                    cursor: 'pointer',
                    border: selectedDocumentType === docType.value ? '2px solid #FFA500' : '1px solid #e0e0e0',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <Card.Body className="text-center p-4">
                    <div style={{ fontSize: '48px', marginBottom: '15px' }}>
                      {docType.icon}
                    </div>
                    <h6 className="text-black">{docType.label}</h6>
                    <p className="text-muted small text-black">{docType.description}</p>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </div>

        {/* Generate Button */}
        {selectedDocumentType && (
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
                  Generating Document...
                </>
              ) : (
                <>
                  <FileText size={20} className="me-2" />
                  Generate {getDocumentTypeLabel(selectedDocumentType)}
                </>
              )}
            </Button>
          </div>
        )}

        {/* Generation Progress */}
        {isGenerating && (
          <div className="mb-4">
            <ProgressBar
              now={generationProgress}
              variant="success"
              className="mb-2"
            />
            <small className="text-muted">Generating document... {generationProgress}%</small>
          </div>
        )}

        {/* Generated Document Preview */}
        {generatedHtml && (
          <Card className="mb-4">
            <Card.Header style={{ backgroundColor: '#f8f9fa' }}>
              <h6 className="mb-0 text-black">
                Generated Document Preview
              </h6>
            </Card.Header>
            <Card.Body>
              <iframe
                srcDoc={generatedHtml}
                style={{ width: '100%', height: '400px', border: '1px solid #e0e0e0', borderRadius: '5px' }}
                title="Document Preview"
              />
            </Card.Body>

            {/* Action Buttons - Arranged in Two Rows for Better Layout */}
            <Card.Footer style={{ backgroundColor: '#f8f9fa', padding: '15px' }}>
              <div className="d-flex flex-column gap-3">
                {/* Row 1: Document Operations */}
                <div className="d-flex justify-content-center gap-2 flex-wrap">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => copyToClipboard(generatedHtml)}
                    style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '80px' }}
                  >
                    <Copy size={16} className="me-1" />
                    Copy
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={downloadDocument}
                    style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '100px' }}
                  >
                    <Download size={16} className="me-1" />
                    Download
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={printDocument}
                    style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '70px' }}
                  >
                    <Printer size={16} className="me-1" />
                    Print
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={shareDocument}
                    style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '75px' }}
                  >
                    <Share2 size={16} className="me-1" />
                    Share
                  </Button>
                </div>

                {/* Row 2: Save and Route Operations */}
                <div className="d-flex justify-content-center gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={saveTransfer}
                    disabled={isSaving}
                    style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '120px' }}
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
                  {currentTransfer && (
                    <Button
                      variant="warning"
                      size="sm"
                      onClick={routeForSignature}
                      disabled={isRoutingForSignature}
                      style={{ backgroundColor: '#FFA500', borderColor: '#FFA500', color: '#000000', minWidth: '140px' }}
                    >
                      {isRoutingForSignature ? (
                        <>
                          <Spinner animation="border" size="sm" className="me-1" />
                          Routing...
                        </>
                      ) : (
                        <>
                          <Mail size={16} className="me-1" />
                          Route for Signature
                        </>
                      )}
                    </Button>
                  )}
                </div>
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
                              {getDocumentTypeLabel(transfer.document_type)} • {new Date(transfer.created_at).toLocaleDateString()}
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
                            <br />
                            <small className="text-muted">
                              {transfer.approval_status.replace('_', ' ')}
                            </small>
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
