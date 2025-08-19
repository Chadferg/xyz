/**
 * 00435 Contracts Post-Award - Correspondence Agent Modal Interface
 * 
 * This component provides a modal interface for the correspondence agent workflow.
 * It allows users to input correspondence, monitor workflow progress, and view results.
 */

class CorrespondenceAgentModal {
    constructor() {
        this.agent = null;
        this.isProcessing = false;
        this.currentStep = 0;
        this.totalSteps = 6;
        this.workflowSteps = [
            'Analyzing Correspondence',
            'Extracting Document Identifiers', 
            'Retrieving Documents',
            'Consulting Specialist Agents',
            'Contracts Manager Review',
            'Formatting Final Response'
        ];
        
        this.init();
    }

    init() {
        this.createModal();
        this.attachEventListeners();
        
        // Initialize the correspondence agent
        if (typeof CorrespondenceAgent !== 'undefined') {
            this.agent = new CorrespondenceAgent();
        } else {
            console.error('CorrespondenceAgent class not found. Please ensure 00435-04-correspondence-agent.js is loaded.');
        }
    }

    createModal() {
        const modalHTML = `
            <div id="correspondence-agent-modal" class="correspondence-modal-overlay" style="display: none;">
                <div class="correspondence-modal-container">
                    <div class="correspondence-modal-header">
                        <h2>00435 Correspondence Response Agent</h2>
                        <button class="correspondence-modal-close" id="correspondence-modal-close">&times;</button>
                    </div>
                    
                    <div class="correspondence-modal-content">
                        <!-- Input Section -->
                        <div class="correspondence-input-section" id="correspondence-input-section">
                            <h3>Input Correspondence</h3>
                            <div class="correspondence-input-group">
                                <label for="correspondence-text">Paste the incoming correspondence below:</label>
                                <textarea 
                                    id="correspondence-text" 
                                    class="correspondence-textarea"
                                    placeholder="Paste the correspondence text here..."
                                    rows="12"
                                ></textarea>
                            </div>
                            
                            <div class="correspondence-actions">
                                <button id="process-correspondence-btn" class="correspondence-btn correspondence-btn-primary">
                                    Process Correspondence
                                </button>
                                <button id="clear-correspondence-btn" class="correspondence-btn correspondence-btn-secondary">
                                    Clear
                                </button>
                            </div>
                        </div>

                        <!-- Progress Section -->
                        <div class="correspondence-progress-section" id="correspondence-progress-section" style="display: none;">
                            <h3>Processing Workflow</h3>
                            <div class="correspondence-progress-container">
                                <div class="correspondence-progress-bar">
                                    <div class="correspondence-progress-fill" id="correspondence-progress-fill"></div>
                                </div>
                                <div class="correspondence-progress-text" id="correspondence-progress-text">
                                    Step 1 of 6: Analyzing Correspondence
                                </div>
                            </div>
                            
                            <div class="correspondence-workflow-steps" id="correspondence-workflow-steps">
                                ${this.workflowSteps.map((step, index) => `
                                    <div class="correspondence-workflow-step" id="step-${index}">
                                        <div class="correspondence-step-indicator">
                                            <span class="correspondence-step-number">${index + 1}</span>
                                        </div>
                                        <div class="correspondence-step-content">
                                            <div class="correspondence-step-title">${step}</div>
                                            <div class="correspondence-step-status" id="step-status-${index}">Pending</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Results Section -->
                        <div class="correspondence-results-section" id="correspondence-results-section" style="display: none;">
                            <h3>Analysis Results</h3>
                            
                            <!-- Analysis Summary -->
                            <div class="correspondence-result-group">
                                <h4>Correspondence Analysis</h4>
                                <div class="correspondence-result-content" id="analysis-summary">
                                    <!-- Analysis results will be populated here -->
                                </div>
                            </div>

                            <!-- Specialist Comments -->
                            <div class="correspondence-result-group">
                                <h4>Specialist Agent Comments</h4>
                                <div class="correspondence-specialist-tabs">
                                    <button class="correspondence-tab-btn active" data-tab="variations">Variations</button>
                                    <button class="correspondence-tab-btn" data-tab="technical">Technical</button>
                                    <button class="correspondence-tab-btn" data-tab="correspondence">Correspondence</button>
                                    <button class="correspondence-tab-btn" data-tab="clauses">Clauses</button>
                                </div>
                                <div class="correspondence-tab-content">
                                    <div class="correspondence-tab-panel active" id="tab-variations">
                                        <div id="variations-comments">No variations identified</div>
                                    </div>
                                    <div class="correspondence-tab-panel" id="tab-technical">
                                        <div id="technical-comments">No technical documents identified</div>
                                    </div>
                                    <div class="correspondence-tab-panel" id="tab-correspondence">
                                        <div id="correspondence-comments">No previous correspondence identified</div>
                                    </div>
                                    <div class="correspondence-tab-panel" id="tab-clauses">
                                        <div id="clauses-comments">No contract clauses identified</div>
                                    </div>
                                </div>
                            </div>

                            <!-- Final Response -->
                            <div class="correspondence-result-group">
                                <h4>Final Response</h4>
                                <div class="correspondence-final-response" id="final-response">
                                    <!-- Final formatted response will be populated here -->
                                </div>
                            </div>

                            <div class="correspondence-actions">
                                <button id="copy-response-btn" class="correspondence-btn correspondence-btn-primary">
                                    Copy Response
                                </button>
                                <button id="download-response-btn" class="correspondence-btn correspondence-btn-secondary">
                                    Download Response
                                </button>
                                <button id="new-correspondence-btn" class="correspondence-btn correspondence-btn-secondary">
                                    Process New Correspondence
                                </button>
                            </div>
                        </div>

                        <!-- Error Section -->
                        <div class="correspondence-error-section" id="correspondence-error-section" style="display: none;">
                            <h3>Error</h3>
                            <div class="correspondence-error-content" id="correspondence-error-content">
                                <!-- Error messages will be populated here -->
                            </div>
                            <div class="correspondence-actions">
                                <button id="retry-correspondence-btn" class="correspondence-btn correspondence-btn-primary">
                                    Retry
                                </button>
                                <button id="back-to-input-btn" class="correspondence-btn correspondence-btn-secondary">
                                    Back to Input
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add modal to document body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    attachEventListeners() {
        // Modal controls
        document.getElementById('correspondence-modal-close').addEventListener('click', () => this.close());
        
        // Input section
        document.getElementById('process-correspondence-btn').addEventListener('click', () => this.processCorrespondence());
        document.getElementById('clear-correspondence-btn').addEventListener('click', () => this.clearInput());
        
        // Results section
        document.getElementById('copy-response-btn').addEventListener('click', () => this.copyResponse());
        document.getElementById('download-response-btn').addEventListener('click', () => this.downloadResponse());
        document.getElementById('new-correspondence-btn').addEventListener('click', () => this.resetForNewCorrespondence());
        
        // Error section
        document.getElementById('retry-correspondence-btn').addEventListener('click', () => this.processCorrespondence());
        document.getElementById('back-to-input-btn').addEventListener('click', () => this.showInputSection());
        
        // Tab switching
        document.querySelectorAll('.correspondence-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Close modal when clicking outside
        document.getElementById('correspondence-agent-modal').addEventListener('click', (e) => {
            if (e.target.classList.contains('correspondence-modal-overlay')) {
                this.close();
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen()) {
                this.close();
            }
        });
    }

    open() {
        document.getElementById('correspondence-agent-modal').style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Focus on textarea
        setTimeout(() => {
            document.getElementById('correspondence-text').focus();
        }, 100);
    }

    close() {
        document.getElementById('correspondence-agent-modal').style.display = 'none';
        document.body.style.overflow = 'auto';
        
        // Reset if not processing
        if (!this.isProcessing) {
            this.resetModal();
        }
    }

    isOpen() {
        return document.getElementById('correspondence-agent-modal').style.display !== 'none';
    }

    async processCorrespondence() {
        const correspondenceText = document.getElementById('correspondence-text').value.trim();
        
        if (!correspondenceText) {
            this.showError('Please enter correspondence text before processing.');
            return;
        }

        if (!this.agent) {
            this.showError('Correspondence agent is not initialized. Please refresh the page and try again.');
            return;
        }

        try {
            this.isProcessing = true;
            this.showProgressSection();
            
            // Process correspondence with progress updates
            const result = await this.agent.processCorrespondence(correspondenceText, {
                onProgress: (step, stepName, data) => this.updateProgress(step, stepName, data)
            });
            
            this.showResults(result);
            
        } catch (error) {
            console.error('Error processing correspondence:', error);
            this.showError(`Failed to process correspondence: ${error.message}`);
        } finally {
            this.isProcessing = false;
        }
    }

    updateProgress(step, stepName, data) {
        this.currentStep = step;
        
        // Update progress bar
        const progressPercent = ((step + 1) / this.totalSteps) * 100;
        document.getElementById('correspondence-progress-fill').style.width = `${progressPercent}%`;
        document.getElementById('correspondence-progress-text').textContent = 
            `Step ${step + 1} of ${this.totalSteps}: ${stepName}`;
        
        // Update workflow steps
        for (let i = 0; i <= step; i++) {
            const stepElement = document.getElementById(`step-${i}`);
            const statusElement = document.getElementById(`step-status-${i}`);
            
            if (i < step) {
                stepElement.classList.add('completed');
                statusElement.textContent = 'Completed';
            } else if (i === step) {
                stepElement.classList.add('active');
                statusElement.textContent = 'In Progress';
            }
        }
        
        // If step is completed, mark as such
        if (data && data.completed) {
            const stepElement = document.getElementById(`step-${step}`);
            const statusElement = document.getElementById(`step-status-${step}`);
            stepElement.classList.remove('active');
            stepElement.classList.add('completed');
            statusElement.textContent = 'Completed';
        }
    }

    showResults(result) {
        this.hideAllSections();
        document.getElementById('correspondence-results-section').style.display = 'block';
        
        // Populate analysis summary
        document.getElementById('analysis-summary').innerHTML = this.formatAnalysisSummary(result.analysis);
        
        // Populate specialist comments
        document.getElementById('variations-comments').innerHTML = 
            result.specialistComments.variations || 'No variations identified';
        document.getElementById('technical-comments').innerHTML = 
            result.specialistComments.technical || 'No technical documents identified';
        document.getElementById('correspondence-comments').innerHTML = 
            result.specialistComments.correspondence || 'No previous correspondence identified';
        document.getElementById('clauses-comments').innerHTML = 
            result.specialistComments.clauses || 'No contract clauses identified';
        
        // Populate final response
        document.getElementById('final-response').innerHTML = 
            `<pre>${result.finalResponse}</pre>`;
    }

    formatAnalysisSummary(analysis) {
        if (!analysis) return 'No analysis available';
        
        return `
            <div class="correspondence-analysis-details">
                <div class="correspondence-analysis-item">
                    <strong>Sender:</strong> ${analysis.sender || 'Not specified'}
                </div>
                <div class="correspondence-analysis-item">
                    <strong>Recipient:</strong> ${analysis.recipient || 'Not specified'}
                </div>
                <div class="correspondence-analysis-item">
                    <strong>Date:</strong> ${analysis.date || 'Not specified'}
                </div>
                <div class="correspondence-analysis-item">
                    <strong>Subject:</strong> ${analysis.subject || 'Not specified'}
                </div>
                <div class="correspondence-analysis-item">
                    <strong>Key Issues:</strong>
                    <ul>
                        ${(analysis.keyIssues || []).map(issue => `<li>${issue}</li>`).join('')}
                    </ul>
                </div>
                <div class="correspondence-analysis-item">
                    <strong>Referenced Documents:</strong>
                    <ul>
                        ${(analysis.referencedDocuments || []).map(doc => `<li>${doc}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.correspondence-tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        
        // Update tab panels
        document.querySelectorAll('.correspondence-tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`tab-${tabName}`).classList.add('active');
    }

    showError(message) {
        this.hideAllSections();
        document.getElementById('correspondence-error-section').style.display = 'block';
        document.getElementById('correspondence-error-content').textContent = message;
    }

    showInputSection() {
        this.hideAllSections();
        document.getElementById('correspondence-input-section').style.display = 'block';
    }

    showProgressSection() {
        this.hideAllSections();
        document.getElementById('correspondence-progress-section').style.display = 'block';
        this.resetProgress();
    }

    hideAllSections() {
        document.getElementById('correspondence-input-section').style.display = 'none';
        document.getElementById('correspondence-progress-section').style.display = 'none';
        document.getElementById('correspondence-results-section').style.display = 'none';
        document.getElementById('correspondence-error-section').style.display = 'none';
    }

    resetProgress() {
        this.currentStep = 0;
        document.getElementById('correspondence-progress-fill').style.width = '0%';
        document.getElementById('correspondence-progress-text').textContent = 
            `Step 1 of ${this.totalSteps}: ${this.workflowSteps[0]}`;
        
        // Reset all workflow steps
        document.querySelectorAll('.correspondence-workflow-step').forEach((step, index) => {
            step.classList.remove('active', 'completed');
            document.getElementById(`step-status-${index}`).textContent = 'Pending';
        });
    }

    clearInput() {
        document.getElementById('correspondence-text').value = '';
        document.getElementById('correspondence-text').focus();
    }

    resetForNewCorrespondence() {
        this.clearInput();
        this.showInputSection();
        this.resetProgress();
    }

    resetModal() {
        this.clearInput();
        this.showInputSection();
        this.resetProgress();
        this.currentStep = 0;
        this.isProcessing = false;
    }

    async copyResponse() {
        const responseText = document.getElementById('final-response').textContent;
        
        try {
            await navigator.clipboard.writeText(responseText);
            
            // Show temporary success message
            const btn = document.getElementById('copy-response-btn');
            const originalText = btn.textContent;
            btn.textContent = 'Copied!';
            btn.classList.add('success');
            
            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove('success');
            }, 2000);
            
        } catch (error) {
            console.error('Failed to copy response:', error);
            this.showError('Failed to copy response to clipboard');
        }
    }

    downloadResponse() {
        const responseText = document.getElementById('final-response').textContent;
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `correspondence-response-${timestamp}.txt`;
        
        const blob = new Blob([responseText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize the modal when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.correspondenceAgentModal = new CorrespondenceAgentModal();
});

// Make class available globally for integration
if (typeof window !== 'undefined') {
  window.CorrespondenceAgentModal = CorrespondenceAgentModal;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CorrespondenceAgentModal;
}
