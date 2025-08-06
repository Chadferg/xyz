/**
 * Document Numbering Service
 * Handles API calls for document numbering functionality
 */

import organizationConfig from '../common/js/config/00200-organization-config.js';

const API_BASE_URL = '/api/document-numbering';

class DocumentNumberingService {
    /**
     * Get document types for a specific discipline and organization
     * @param {string} disciplineCode - The discipline code (e.g., '00435')
     * @param {string} organizationId - The organization ID
     * @param {string} companyId - The company ID (UUID)
     * @returns {Promise<Array>} Array of document types
     */
    async getDocumentTypes(disciplineCode, organizationId, companyId) {
        try {
            console.log('[DocumentNumberingService] getDocumentTypes called with:', {
                disciplineCode,
                organizationId, 
                companyId
            });

            if (!disciplineCode) {
                throw new Error('disciplineCode is required to fetch document types');
            }

            if (!companyId) {
                throw new Error('companyId is required to fetch document types');
            }
            
            const params = new URLSearchParams({
                discipline_code: disciplineCode,
                company_id: companyId
            });
            
            // Include organization_id if it has a value (it's optional on the server)
            if (organizationId) {
                params.append('organization_id', organizationId);
            }

            const url = `${API_BASE_URL}/types?${params}`;
            console.log('[DocumentNumberingService] Making request to:', url);
            
            const response = await fetch(url);
            console.log('[DocumentNumberingService] Response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('[DocumentNumberingService] API error response:', errorText);
                throw new Error(errorText || 'Failed to fetch document types');
            }
            
            const result = await response.json();
            console.log('[DocumentNumberingService] API response:', result);

            return result.data || [];
        } catch (error) {
            console.error('Error fetching document types:', error);
            throw error;
        }
    }

    /**
     * Generate a new document number
     * @param {Object} params - Generation parameters
     * @param {string} params.disciplineCode - The discipline code
     * @param {string} params.documentType - The document type
     * @param {string} params.organizationId - The organization ID
     * @param {string} params.companyId - The company ID (UUID)
     * @param {string} params.organizationId - The organization ID
     * @param {string} params.companyId - The company ID (UUID)
     * @param {Object} params.context - Additional context (package_no, contract_no, etc.)
     * @returns {Promise<string>} Generated document number
     */
    async generateDocumentNumber({ disciplineCode, documentType, organizationId, companyId, context = {} }) {
        try {
            const requestBody = {
                discipline_code: disciplineCode,
                document_type: documentType,
                organization_id: organizationId,
                company_id: companyId,
                context
            };

            console.log('[DocumentNumberingService] Generate API call:', {
                url: `${API_BASE_URL}/generate`,
                method: 'POST',
                body: requestBody
            });

            const response = await fetch(`${API_BASE_URL}/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('[DocumentNumberingService] Generate response status:', response.status);
            
            const result = await response.json();
            console.log('[DocumentNumberingService] Generate response body:', result);

            if (!response.ok) {
                console.error('[DocumentNumberingService] Generate API error:', result);
                throw new Error(result.error || 'Failed to generate document number');
            }

            return result.document_number;
        } catch (error) {
            console.error('[DocumentNumberingService] Error generating document number:', error);
            throw error;
        }
    }

    /**
     * Preview what the next document number would be without generating it
     * @param {Object} params - Preview parameters
     * @param {string} params.disciplineCode - The discipline code
     * @param {string} params.documentType - The document type
     * @param {string} params.organizationId - The organization ID
     * @param {number} params.companyId - The company ID
     * @param {Object} params.context - Additional context
     * @returns {Promise<Object>} Preview information
     */
    async previewDocumentNumber({ disciplineCode, documentType, organizationId, companyId, context = {} }) {
        try {
            const params = new URLSearchParams({
                discipline_code: disciplineCode,
                document_type: documentType,
                organization_id: organizationId,
                company_id: companyId,
                context: JSON.stringify(context)
            });

            const fullUrl = `${API_BASE_URL}/preview?${params}`;
            console.log('[DocumentNumberingService] Preview API call:', {
                url: fullUrl,
                params: {
                    discipline_code: disciplineCode,
                    document_type: documentType,
                    organization_id: organizationId,
                    company_id: companyId,
                    context
                }
            });

            const response = await fetch(fullUrl);
            console.log('[DocumentNumberingService] Preview response status:', response.status);
            
            const result = await response.json();
            console.log('[DocumentNumberingService] Preview response body:', result);

            if (!response.ok) {
                console.error('[DocumentNumberingService] Preview API error:', result);
                throw new Error(result.error || 'Failed to preview document number');
            }

            return result;
        } catch (error) {
            console.error('[DocumentNumberingService] Error previewing document number:', error);
            throw error;
        }
    }

    /**
     * Get available numbering methodologies for an organization
     * @param {string} organizationId - The organization ID
     * @param {string} companyId - The company ID (UUID)
     * @returns {Promise<Array>} Array of methodologies
     */
    async getMethodologies(organizationId, companyId) {
        try {
            const params = new URLSearchParams({
                organization_id: organizationId,
                company_id: companyId
            });

            const response = await fetch(`${API_BASE_URL}/methodologies?${params}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch methodologies');
            }

            return result.data || [];
        } catch (error) {
            console.error('Error fetching methodologies:', error);
            throw error;
        }
    }

    /**
     * Create a new document type configuration
     * @param {Object} documentTypeData - Document type configuration
     * @returns {Promise<Object>} Created document type
     */
    async createDocumentType(documentTypeData) {
        try {
            const response = await fetch(`${API_BASE_URL}/document-types`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(documentTypeData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to create document type');
            }

            return result.data;
        } catch (error) {
            console.error('Error creating document type:', error);
            throw error;
        }
    }

    /**
     * Update a document type configuration
     * @param {string} id - Document type ID
     * @param {Object} updateData - Update data
     * @returns {Promise<Object>} Updated document type
     */
    async updateDocumentType(id, updateData) {
        try {
            const response = await fetch(`${API_BASE_URL}/document-types/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updateData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to update document type');
            }

            return result.data;
        } catch (error) {
            console.error('Error updating document type:', error);
            throw error;
        }
    }

    /**
     * Register a temporary upload
     * @param {Object} uploadData - Upload data
     * @returns {Promise<Object>} Registered upload
     */
    async registerTemporaryUpload(uploadData) {
        try {
            const response = await fetch(`${API_BASE_URL}/temporary-upload`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(uploadData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to register temporary upload');
            }

            return result.data;
        } catch (error) {
            console.error('Error registering temporary upload:', error);
            throw error;
        }
    }

    /**
     * Get temporary uploads for a user
     * @param {string} userId - User ID
     * @param {string} organizationId - Organization ID (optional)
     * @param {number} companyId - Company ID (optional)
     * @returns {Promise<Array>} Array of temporary uploads
     */
    async getTemporaryUploads(userId, organizationId = null, companyId = null) {
        try {
            const params = new URLSearchParams({
                user_id: userId
            });

            if (organizationId) {
                params.append('organization_id', organizationId);
            }

            if (companyId) {
                params.append('company_id', companyId);
            }

            const response = await fetch(`${API_BASE_URL}/temporary-uploads?${params}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch temporary uploads');
            }

            return result.data || [];
        } catch (error) {
            console.error('Error fetching temporary uploads:', error);
            throw error;
        }
    }

    /**
     * Manually trigger cleanup of expired temporary uploads
     * @returns {Promise<Object>} Cleanup result
     */
    async cleanupExpiredUploads() {
        try {
            const response = await fetch(`${API_BASE_URL}/cleanup-expired`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to cleanup expired uploads');
            }

            return result;
        } catch (error) {
            console.error('Error cleaning up expired uploads:', error);
            throw error;
        }
    }

    /**
     * Helper method to extract discipline code from current page
     * @returns {string|null} Discipline code or null if not found
     */
    getCurrentDisciplineCode() {
        console.log('[DocumentNumberingService] Attempting to get current discipline code...');
        
        // Extract from URL path or page identifier
        const path = window.location.pathname;
        console.log('[DocumentNumberingService] Current path:', path);
        
        // Check for specific path mappings first
        const pathMappings = {
            '/contracts-post-award': '00435',
            '/contracts': '00435'
        };
        
        if (pathMappings[path]) {
            const code = pathMappings[path];
            console.log('[DocumentNumberingService] Found discipline code via path mapping:', code);
            return code;
        }
        
        // Try multiple patterns to match discipline codes
        const patterns = [
            /\/(\d{5})-/,           // Pattern: /00435-contracts-post-award
            /\/(\d{5})\//,          // Pattern: /00435/
            /\/(\d{5})$/,           // Pattern: /00435 (end of path)
            /(\d{5})-/,             // Pattern: 00435-contracts-post-award (anywhere)
            /(\d{5})/               // Pattern: any 5 digits (fallback)
        ];
        
        for (const pattern of patterns) {
            const match = path.match(pattern);
            if (match) {
                const code = match[1];
                console.log('[DocumentNumberingService] Found discipline code:', code, 'using pattern:', pattern);
                return code;
            }
        }
        
        // If no discipline code found in URL, check if we're on the document numbering page
        if (path.includes('document-numbering')) {
            console.log('[DocumentNumberingService] Document numbering page detected, but no discipline code specified - this page handles all disciplines');
            return null; // Let the page handle discipline selection
        }
        
        console.warn('[DocumentNumberingService] No discipline code found in path:', path);
        return null;
    }

    /**
     * Helper method to get organization and company info from current context
     * This should be adapted based on how your app stores this information
     * @returns {Object} Organization and company information
     */
    /**
     * Gets the current organization and company context using OrganizationConfig
     * @returns {Promise<Object>} Context object with organizationId and companyId
     * @throws {Error} If required context cannot be determined
     */
    // No longer needed - all IDs are now UUIDs
    mapNumericOrgIdToUuid(id) {
        return id; // Pass through UUIDs directly
    }

    async getCurrentContext() {
        console.log('[DocumentNumberingService] Attempting to get current context...');
        
        try {
            // Initialize organization config if not already done
            if (!organizationConfig.isInitialized) {
                console.log('[DocumentNumberingService] Initializing organization config...');
                await organizationConfig.initialize();
            }

            // Get active organization from config
            const activeOrganizations = organizationConfig.getActiveOrganization();
            console.log('[DocumentNumberingService] Active organizations from config:', activeOrganizations);

            let organizationId;
            if (!activeOrganizations || activeOrganizations.length === 0) {
                console.warn('[DocumentNumberingService] No active organization, defaulting to EPCM');
                const epcmOrg = organizationConfig.getAllOrganizations().find(org => 
                    org.organization_name === 'Organisations - EPCM'
                );
                if (!epcmOrg) {
                    throw new Error('Default EPCM organization not found');
                }
                organizationId = epcmOrg.organization_id;
            } else {
                // Use the first active organization
                const activeOrg = activeOrganizations[0];
                console.log('[DocumentNumberingService] Using active organization:', activeOrg);
                organizationId = activeOrg.organization_id;
            }

            const context = {
                organizationId,
                companyId: '50a4dab9-bd07-40cd-8f16-25606df6c0d4' // Default to Company One
            };

            console.log('[DocumentNumberingService] Resolved context:', context);
            return context;

        } catch (error) {
            console.error('[DocumentNumberingService] Context resolution failed:', error.message);
            
            // Provide helpful error message
            const helpfulError = new Error(
                'Could not determine organization context. Please ensure:\n' +
                '1. An organization is selected via Organization Management page\n' +
                '2. Organization configuration is properly initialized\n' +
                'Original error: ' + error.message
            );
            throw helpfulError;
        }
    }

    /**
     * Convenience method to get document types for current context
     * @param {Object} params - Parameters including organizationId and companyId
     * @param {string} params.organizationId - The organization ID (preferred)
     * @param {string} params.companyId - The company ID (fallback for backward compatibility)
     * @returns {Promise<Array>} Document types for current discipline
     */
    async getDocumentTypesForCurrentContext({ organizationId, companyId }) {
        console.log('=== [DocumentNumberingService] getDocumentTypesForCurrentContext START ===');
        console.log('[DocumentNumberingService] Input parameters:');
        console.log('  - organizationId:', organizationId);
        console.log('  - companyId:', companyId);
        console.log('  - organizationId type:', typeof organizationId);
        console.log('  - companyId type:', typeof companyId);
        
        const disciplineCode = this.getCurrentDisciplineCode();
        console.log('[DocumentNumberingService] Discipline code resolution:');
        console.log('  - Retrieved disciplineCode:', disciplineCode);
        console.log('  - Current URL path:', window.location.pathname);
        
        if (!disciplineCode) {
            const err = 'Could not determine current discipline code from URL path: ' + window.location.pathname;
            console.error('[DocumentNumberingService] ERROR:', err);
            throw new Error(err);
        }

        // Prioritize organizationId over companyId
        let effectiveOrganizationId = organizationId;
        let effectiveCompanyId = companyId;
        
        console.log('[DocumentNumberingService] ID resolution (organization-first approach):');
        
        // If no organizationId provided, try to get it from context
        if (!effectiveOrganizationId) {
            console.log('[DocumentNumberingService] No organizationId provided, trying to get from context...');
            try {
                const context = await this.getCurrentContext();
                console.log('[DocumentNumberingService] Retrieved context:', context);
                effectiveOrganizationId = context.organizationId;
                console.log('[DocumentNumberingService] Using organizationId from context:', effectiveOrganizationId);
            } catch (error) {
                console.warn('[DocumentNumberingService] Could not get organization context:', error.message);
            }
        }
        
        // For backward compatibility, if we have a companyId but no organizationId, use the companyId as organizationId
        if (!effectiveOrganizationId && effectiveCompanyId) {
            console.log('[DocumentNumberingService] No organizationId available, using companyId as organizationId for backward compatibility');
            effectiveOrganizationId = effectiveCompanyId;
        }
        
        if (!effectiveOrganizationId) {
            const err = 'Organization ID is required to fetch document types (either organizationId or companyId must be provided)';
            console.error('[DocumentNumberingService] ERROR:', err);
            throw new Error(err);
        }

        console.log('[DocumentNumberingService] Final API call parameters:');
        console.log('  - disciplineCode:', disciplineCode);
        console.log('  - effectiveOrganizationId:', effectiveOrganizationId);
        console.log('  - effectiveCompanyId (fallback):', effectiveCompanyId);

        console.log('[DocumentNumberingService] Calling getDocumentTypes...');
        // Use organizationId as companyId for the API call (the API will be updated to handle this)
        const result = await this.getDocumentTypes(disciplineCode, effectiveOrganizationId, effectiveOrganizationId);
        console.log('[DocumentNumberingService] getDocumentTypes result:', result);
        console.log('=== [DocumentNumberingService] getDocumentTypesForCurrentContext END ===');
        
        return result;
    }

    /**
     * Convenience method to generate document number for current context
     * @param {string} documentType - The document type
     * @param {Object} context - Additional context
     * @returns {Promise<string>} Generated document number
     */
    async generateDocumentNumberForCurrentContext(documentType, context = {}) {
        const disciplineCode = this.getCurrentDisciplineCode();
        const { organizationId, companyId } = await this.getCurrentContext();

        if (!disciplineCode) {
            throw new Error('Could not determine current discipline code');
        }

        return this.generateDocumentNumber({
            disciplineCode,
            documentType,
            organizationId,
            companyId,
            context
        });
    }

    /**
     * Get saved patterns for current context
     * @returns {Promise<Array>} Array of saved patterns
     */
    async getPatterns() {
        try {
            const { organizationId, companyId } = await this.getCurrentContext();
            const params = new URLSearchParams({
                organization_id: organizationId,
                company_id: companyId
            });

            const response = await fetch(`${API_BASE_URL}/patterns?${params}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch patterns');
            }

            return { data: result.data || [] };
        } catch (error) {
            console.error('Error fetching patterns:', error);
            throw error;
        }
    }

    /**
     * Get a specific pattern by ID
     * @param {string} patternId - Pattern ID
     * @returns {Promise<Object>} Pattern data
     */
    async getPattern(patternId) {
        try {
            const response = await fetch(`${API_BASE_URL}/patterns/${patternId}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch pattern');
            }

            return { data: result.data };
        } catch (error) {
            console.error('Error fetching pattern:', error);
            throw error;
        }
    }

    /**
     * Save a new pattern
     * @param {Object} pattern - Pattern data
     * @returns {Promise<Object>} Saved pattern
     */
    async savePattern(pattern) {
        try {
            const { organizationId, companyId } = await this.getCurrentContext();
            const patternData = {
                ...pattern,
                organization_id: organizationId,
                company_id: companyId
            };

            const response = await fetch(`${API_BASE_URL}/patterns`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(patternData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to save pattern');
            }

            return result;
        } catch (error) {
            console.error('Error saving pattern:', error);
            throw error;
        }
    }

    /**
     * Preview a pattern without saving
     * @param {Object} params - Preview parameters
     * @returns {Promise<Object>} Preview data
     */
    async previewPattern(params) {
        try {
            const { organizationId, companyId } = await this.getCurrentContext();
            const previewData = {
                ...params,
                organization_id: organizationId,
                company_id: companyId
            };

            const response = await fetch(`${API_BASE_URL}/patterns/preview`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(previewData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to preview pattern');
            }

            return { data: result.data };
        } catch (error) {
            console.error('Error previewing pattern:', error);
            throw error;
        }
    }

    /**
     * Get available document numbering components
     * @returns {Promise<Object>} Available components
     */
    async getNumberingComponents() {
        try {
            const response = await fetch(`${API_BASE_URL}/config/components`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch numbering components');
            }

            return result;
        } catch (error) {
            console.error('Error fetching numbering components:', error);
            throw error;
        }
    }

    /**
     * Get document numbering configuration for an organization
     * @param {string} organizationId - The organization ID
     * @returns {Promise<Object>} Configuration object
     */
    async getNumberingConfig(organizationId) {
        try {
            const response = await fetch(`${API_BASE_URL}/config?organization_id=${organizationId}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch numbering config');
            }

            return result;
        } catch (error) {
            console.error('Error fetching numbering config:', error);
            throw error;
        }
    }

    /**
     * Save document numbering configuration
     * @param {string} organizationId - The organization ID
     * @param {Object} config - Configuration to save
     * @returns {Promise<Object>} Saved configuration
     */
    async saveNumberingConfig(organizationId, config) {
        try {
            const response = await fetch(`${API_BASE_URL}/config`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    organization_id: organizationId,
                    ...config
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to save numbering config');
            }

            return result;
        } catch (error) {
            console.error('Error saving numbering config:', error);
            throw error;
        }
    }
}

// Export singleton instance
const documentNumberingService = new DocumentNumberingService();
export default documentNumberingService;
