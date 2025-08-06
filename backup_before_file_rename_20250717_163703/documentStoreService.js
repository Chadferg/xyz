/**
 * Document Store Service
 * Handles API calls for document store management
 */

const API_BASE_URL = '/api/documents';

class DocumentStoreService {
    /**
     * Get all active document stores
     * @returns {Promise<Array>} Array of document store objects
     */
    async getDocumentStores() {
        try {
            const response = await fetch(`${API_BASE_URL}/stores`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch document stores');
            }

            return result || [];
        } catch (error) {
            console.error('Error fetching document stores:', error);
            throw error;
        }
    }

    /**
     * Get a specific document store by discipline code
     * @param {string} disciplineCode - The discipline code (e.g., '00435')
     * @returns {Promise<Object>} Document store object
     */
    async getDocumentStoreByDisciplineCode(disciplineCode) {
        try {
            const response = await fetch(`${API_BASE_URL}/stores?discipline_code=${disciplineCode}`);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || `Failed to fetch document store for discipline ${disciplineCode}`);
            }

            // Assuming the API returns an array and we need the first match
            return result[0] || null; 
        } catch (error) {
            console.error(`Error fetching document store for discipline ${disciplineCode}:`, error);
            throw error;
        }
    }
}

// Export singleton instance
const documentStoreService = new DocumentStoreService();
export default documentStoreService;
