// Invoice Modal Implementation
// Handles the modal interface for invoice processing

class InvoiceModal {
    constructor() {
        this.modal = null;
        this.form = null;
        this.isInitialized = false;
    }

    // Initialize modal
    initialize() {
        if (this.isInitialized) return;
        
        this.modal = document.getElementById('invoiceModal');
        this.form = document.getElementById('invoiceForm');
        this.viewOutputBtn = document.getElementById('viewOutputBtn');
        this.resultsSection = document.getElementById('resultsSection');
        this.resultsContent = document.getElementById('resultsContent');
        this.closeResultsBtn = document.getElementById('closeResultsBtn');
        
        if (this.modal && this.form) {
            this.setupEventListeners();
            this.isInitialized = true;
            console.log('Invoice Modal initialized');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Open modal button
        const openBtn = document.getElementById('openModalBtn');
        if (openBtn) {
            openBtn.addEventListener('click', () => this.open());
        }
        
        // Close modal
        const closeBtn = this.modal.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }
        
        // Close modal when clicking outside
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });
        
        // Form submission
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // View output button
        if (this.viewOutputBtn) {
            this.viewOutputBtn.addEventListener('click', () => this.viewOutput());
        }
        
        // Close results button
        if (this.closeResultsBtn) {
            this.closeResultsBtn.addEventListener('click', () => this.closeResults());
        }
    }

    // Open modal
    open() {
        if (!this.isInitialized) {
            this.initialize();
        }
        
        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }

    // Close modal
    close() {
        this.modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Clear form
        this.form.reset();
    }

    // Handle form submission
    async handleSubmit(e) {
        e.preventDefault();
        
        if (window.financialAgent && window.financialAgent.isProcessing) {
            alert('Invoice processing is already in progress. Please wait.');
            return;
        }
        
        const formData = new FormData(this.form);
        const file = formData.get('invoiceFile');
        const organizationName = formData.get('organizationName');
        const projectName = formData.get('projectName');
        const projectNumber = formData.get('projectNumber');
        const openaiApiKey = document.getElementById('openaiApiKey').value;
        
        // Validate required input
        if (!file || file.size === 0) {
            alert('Please upload an invoice file.');
            return;
        }
        
        if (!organizationName) {
            alert('Please enter organization name.');
            return;
        }
        
        if (!projectName) {
            alert('Please enter project name.');
            return;
        }
        
        if (!projectNumber) {
            alert('Please enter project number.');
            return;
        }
        
        // Validate and set API key
        if (!openaiApiKey) {
            alert('Please enter your OpenAI API key.');
            return;
        }
        
        // Save API key and set it in the financial agent
        localStorage.setItem('openai-api-key', openaiApiKey);
        if (window.financialAgent) {
            window.financialAgent.saveApiKey(openaiApiKey);
        }
        
        // Process from file with additional metadata
        this.startProcessingFeedback();
        const result = await window.processInvoiceFromFile(file, { organizationName, projectName, projectNumber });
        
        this.endProcessingFeedback();
        
        // Display results in modal if processing was successful
        if (result) {
            this.displayResults(result);
        }
    }

    // Start processing feedback
    startProcessingFeedback() {
        const openBtn = document.getElementById('openModalBtn');
        if (openBtn) {
            openBtn.disabled = true;
            openBtn.textContent = 'Processing...';
            openBtn.innerHTML = '<span class="loading"></span> Processing...';
        }
        
        // Hide view output button during processing
        if (this.viewOutputBtn) {
            this.viewOutputBtn.style.display = 'none';
        }
    }

    // End processing feedback
    endProcessingFeedback() {
        const openBtn = document.getElementById('openModalBtn');
        if (openBtn) {
            openBtn.disabled = false;
            openBtn.textContent = 'Process Invoice';
        }
        
        // Show view output button after processing
        if (this.viewOutputBtn) {
            this.viewOutputBtn.style.display = 'block';
        }
    }
    
    // View output functionality
    viewOutput() {
        // Scroll to chatbot container
        const chatbotContainer = document.getElementById('chatbotContainer');
        if (chatbotContainer) {
            chatbotContainer.scrollIntoView({ behavior: 'smooth' });
            
            // Add a visual highlight to show the output
            chatbotContainer.style.boxShadow = '0 0 10px rgba(255, 213, 128, 0.5)';
            setTimeout(() => {
                chatbotContainer.style.boxShadow = 'none';
            }, 2000);
        }
        
        // Close modal
        this.close();
    }
    
    // Display results in modal
    displayResults(result) {
        if (this.resultsSection && this.resultsContent) {
            // Format the results for display in HTML table format
            let resultsHTML = `
                <div style="font-size: 14px; line-height: 1.4;">
                    <h4 style="margin-top: 0; color: #333; text-align: center;">Invoice Processing Results</h4>
                    <div style="background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-bottom: 15px;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tbody>
            `;
            
            if (result.invoiceNumber) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Invoice Number:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.invoiceNumber}</td>
                    </tr>
                `;
            }
            // Add Service row
            if (result.service) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Service:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.service}</td>
                    </tr>
                `;
            }
            // Add Due Date row
            if (result.dueDate) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Due Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.dueDate}</td>
                    </tr>
                `;
            }
            // Add Status row
            if (result.invoiceStatus) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Status:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.invoiceStatus}</td>
                    </tr>
                `;
            }
            if (result.organizationName) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Organization:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.organizationName}</td>
                    </tr>
                `;
            }
            if (result.projectName) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Project:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.projectName}</td>
                    </tr>
                `;
            }
            if (result.projectNumber) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Project Number:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.projectNumber}</td>
                    </tr>
                `;
            }
            if (result.invoiceDate) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Invoice Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.invoiceDate}</td>
                    </tr>
                `;
            }
            if (result.dueDate && result.dueDate !== 'Not Found') {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Due Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.dueDate}</td>
                    </tr>
                `;
            } else if (result.dueDate === 'Not Found') {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Due Date:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: #6c757d;">Not Found</td>
                    </tr>
                `;
            }
            if (result.amountDue) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Amount Due:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.amountDue}</td>
                    </tr>
                `;
            }
            if (result.invoiceStatus) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Status:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">${result.invoiceStatus}</td>
                    </tr>
                `;
            }
            // Service row is already displayed earlier in the table
            if (result.storageUrl) {
                resultsHTML += `
                    <tr>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6; font-weight: bold;">Storage URL:</td>
                        <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">
                            <a href="${result.storageUrl}" target="_blank" style="color: #0066cc; text-decoration: none;">View Document</a>
                        </td>
                    </tr>
                `;
            }
            
            resultsHTML += `
                            </tbody>
                        </table>
                    </div>
            `;
            
            // Add table data if available
            if (result.tableData && result.tableData.items && result.tableData.items.length > 0) {
                resultsHTML += `
                    <div style="background-color: #f8f9fa; border: 1px solid #dee2e6; border-radius: 4px; padding: 15px; margin-top: 15px;">
                        <h5 style="margin-top: 0; color: #333;">Itemized Details</h5>
                        <div style="max-height: 300px; overflow-y: auto;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                                <thead>
                                    <tr style="background-color: #e9ecef;">
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: left;">Item Code</th>
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: left;">Description</th>
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: right;">Quantity</th>
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: right;">Unit Price</th>
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: right;">Discount</th>
                                        <th style="padding: 8px; border: 1px solid #dee2e6; text-align: right;">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                `;
                
                result.tableData.items.forEach(item => {
                    resultsHTML += `
                        <tr>
                            <td style="padding: 6px; border: 1px solid #dee2e6;">${item.itemCode}</td>
                            <td style="padding: 6px; border: 1px solid #dee2e6;">${item.description}</td>
                            <td style="padding: 6px; border: 1px solid #dee2e6; text-align: right;">${item.quantity}</td>
                            <td style="padding: 6px; border: 1px solid #dee2e6; text-align: right;">${item.unitPrice}</td>
                            <td style="padding: 6px; border: 1px solid #dee2e6; text-align: right;">${item.discount}</td>
                            <td style="padding: 6px; border: 1px solid #dee2e6; text-align: right;">${item.total}</td>
                        </tr>
                    `;
                });
                
                resultsHTML += `
                                </tbody>
                            </table>
                        </div>
                        <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #dee2e6;">
                            <table style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="padding: 4px; font-weight: bold;">Subtotal:</td>
                                    <td style="padding: 4px; text-align: right;">${result.tableData.subtotal}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 4px; font-weight: bold;">VAT (15%):</td>
                                    <td style="padding: 4px; text-align: right;">${result.tableData.vat}</td>
                                </tr>
                                <tr>
                                    <td style="padding: 4px; font-weight: bold;">Grand Total:</td>
                                    <td style="padding: 4px; text-align: right;">${result.tableData.grandTotal}</td>
                                </tr>
                            </table>
                        </div>
                    </div>
                `;
            } else {
                // Show message if no table data was extracted
                resultsHTML += `
                    <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 4px; padding: 15px; margin-top: 15px;">
                        <h5 style="margin-top: 0; color: #856404;">Note</h5>
                        <p style="margin: 0; color: #856404;">No itemized details were extracted from the document. This may be due to complex table formatting or image-based content.</p>
                    </div>
                `;
            }
            
            resultsHTML += `
                </div>
            `;
            
            this.resultsContent.innerHTML = resultsHTML;
            this.resultsSection.style.display = 'block';
            
            // Hide the form
            if (this.form) {
                this.form.style.display = 'none';
            }
        }
    }
    
    // Close results section
    closeResults() {
        if (this.resultsSection) {
            this.resultsSection.style.display = 'none';
        }
        if (this.form) {
            this.form.style.display = 'block';
        }
        if (this.viewOutputBtn) {
            this.viewOutputBtn.style.display = 'none';
        }
    }
}

// Global modal instance
let invoiceModal = null;

// Initialize modal
function initializeInvoiceModal() {
    invoiceModal = new InvoiceModal();
    invoiceModal.initialize();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { InvoiceModal, initializeInvoiceModal };
}
