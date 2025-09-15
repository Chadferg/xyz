/**
 * Procurement Category Service
 * Handles dynamic loading of procurement categories from database
 * Supports i18n translations for multiple languages
 */

// Use shared Supabase client instance
import supabase from '../lib/supabaseClient.js';

class ProcurementCategoryService {
    constructor() {
        this.cache = {
            categories: null,
            languages: ['en', 'fr'], // Supported languages
            lastLoad: null
        };
        this.isLoading = false;
    }

    /**
     * Load all procurement categories from database
     * @param {string} language - Language code ('en' or 'fr')
     * @param {boolean} forceRefresh - Force reload from database
     * @returns {Promise<Object>} Hierarchical category structure
     */
    async loadCategories(language = 'en', forceRefresh = false) {
        // Check cache validity (5 minute TTL)
        if (!forceRefresh && this.cache.categories && this.cache.lastLoad) {
            const cacheAge = Date.now() - this.cache.lastLoad;
            if (cacheAge < 5 * 60 * 1000) {
                return this.cache.categories;
            }
        }

        if (this.isLoading && !forceRefresh) {
            return this.cache.categories; // Return cached data while loading
        }

        this.isLoading = true;

        try {
            const { data, error } = await supabase
                .from('procurement_categories')
                .select('*')
                .eq('is_active', true)
                .order('display_order', { ascending: true });

            if (error) throw error;

            // Detailed logging - what records we got from database
            console.log('=== CATEGORIES LOAD DEBUG ===');
            console.log(`Language: ${language}`);
            console.log(`Total records from database: ${data.length}`);

            if (data && data.length > 0) {
                console.log('First database record:', data[0]);
                console.log('Sample main category records (level1_code only):',
                    data.filter(r => r.level1_code).slice(0, 5).map(r => ({
                        code: r.level1_code,
                        name: r.level1_name,
                        name_fr: r.level1_name_fr
                    })));

                // Specific check for A, B, C categories
                ['A', 'B', 'C'].forEach(code => {
                    const categoryRecord = data.find(r => r.level1_code === code);
                    console.log(`Category ${code} record:`, categoryRecord ? {
                        code: categoryRecord.level1_code,
                        name: categoryRecord.level1_name,
                        name_fr: categoryRecord.level1_name_fr,
                        hasName: !!categoryRecord.level1_name,
                        hasNameFr: !!categoryRecord.level1_name_fr
                    } : 'NOT FOUND');
                });
            }

        // Transform flat data into hierarchical structure
            const categories = this._buildHierarchy(data, language);
            console.log(`Categories built: ${Object.keys(categories).length} main categories`);
            console.log('Final category summary:', Object.keys(categories).map(code => ({
                code,
                name: categories[code].name,
                subcategories: Object.keys(categories[code].subcategories).length
            })));

            // Cache the result
            this.cache.categories = categories;
            this.cache.lastLoad = Date.now();

            return categories;

        } catch (error) {
            console.error('Error loading procurement categories:', error);
            // Return cached data if available
            if (this.cache.categories) {
                console.warn('Returning cached categories due to error');
                return this.cache.categories;
            }
            // Return fallback data
            return this._getFallbackCategories(language);
        } finally {
            this.isLoading = false;
        }
    }

    /**
     * Build hierarchical structure from flat database records
     * @param {Array} records - Flat database records
     * @param {string} language - Language for translations
     * @returns {Object} Hierarchical category structure
     */
    _buildHierarchy(records, language = 'en') {
        const categories = {};

        // Group by level1 code first
        const level1Groups = {};

  records.forEach(record => {
    if (!level1Groups[record.level1_code]) {
      // Find the first record with non-null name for this category
      const firstRecordWithName = records.find(r =>
        r.level1_code === record.level1_code &&
        (language === 'fr' ? r.level1_name_fr || r.level1_name : r.level1_name)
      ) || record;

      const categoryName = language === 'fr' ?
        firstRecordWithName.level1_name_fr || firstRecordWithName.level1_name :
        firstRecordWithName.level1_name;

      console.log(`Creating main category ${record.level1_code} with name:`, categoryName);

      level1Groups[record.level1_code] = {
        code: record.level1_code,
        name: categoryName,
        count: 0,
        color: this._getCategoryColor(record.level1_code),
        subcategories: {}
      };
    }

            // Add level2 subcategories
            if (record.level2_code) {
                const mainCat = level1Groups[record.level1_code];

                if (!mainCat.subcategories[record.level2_code]) {
                    mainCat.subcategories[record.level2_code] = {
                        code: record.level2_code,
                        name: language === 'fr' ? record.level2_name_fr || record.level2_name : record.level2_name,
                        count: 0,
                        hasChildren: records.some(r => r.level2_code === record.level2_code && r.level3_code)
                    };
                }

                // Add level3 detailed categories
                if (record.level3_code) {
                    mainCat.subcategories[record.level2_code][record.level3_code] = {
                        code: record.level3_code,
                        name: language === 'fr' ? record.level3_name_fr || record.level3_name : record.level3_name,
                        templates: [] // Can be populated from templates table
                    };
                    mainCat.subcategories[record.level2_code].count++;
                }
            }
        });

        // Convert to array format for easier consumption
        Object.keys(level1Groups).forEach(code => {
            categories[code] = level1Groups[code];
        });

        return categories;
    }

    /**
     * Get color for main category (used for UI styling)
     * @param {string} categoryCode - Level 1 category code
     * @returns {string} Bootstrap color class
     */
    _getCategoryColor(categoryCode) {
        const colorMap = {
            'A': 'primary',    // Energy and Fluid
            'B': 'info',       // Industrial equipment
            'C': 'success',    // Industrial supplies (includes lubricants)
            'D': 'warning',    // Overheads
            'E': 'danger',     // Real Estate
            'F': 'secondary',  // Computing and Telecoms
            'G': 'primary',    // Logistics and packaging
            'H': 'info',       // Raw materials
            'J': 'success',    // Services to sites
            'K': 'warning',    // Intellectual services
            'L': 'danger',     // Industrial services
            'M': 'secondary'   // Production subcontracting
        };
        return colorMap[categoryCode] || 'primary';
    }

    /**
     * Get available languages
     * @returns {Array} Array of supported language codes
     */
    getLanguages() {
        return this.cache.languages;
    }

    /**
     * Change current language for categories
     * @param {string} language - New language code
     * @returns {Promise<Object>} Categories in new language
     */
    async changeLanguage(language) {
        if (this.cache.languages.includes(language)) {
            // Clear cache to force reload in new language
            this.cache.lastLoad = 0;
            return this.loadCategories(language);
        }
        throw new Error(`Language '${language}' not supported`);
    }

    /**
     * Search categories by code or name
     * @param {string} query - Search query
     * @param {string} language - Language for search
     * @returns {Promise<Array>} Filtered categories
     */
    async searchCategories(query, language = 'en') {
        const categories = await this.loadCategories(language);

        if (!query) return Object.values(categories);

        const lowercaseQuery = query.toLowerCase();
        const results = [];

        Object.values(categories).forEach(category => {
            // Search in main category
            if (category.code.toLowerCase().includes(lowercaseQuery) ||
                category.name.toLowerCase().includes(lowercaseQuery)) {
                results.push(category);
            } else {
                // Search in subcategories
                Object.values(category.subcategories).forEach(subcat => {
                    if (subcat.code.toLowerCase().includes(lowercaseQuery) ||
                        (subcat.name && subcat.name.toLowerCase().includes(lowercaseQuery))) {
                        results.push({
                            ...category,
                            searchedSubcategory: subcat
                        });
                    }
                });
            }
        });

        return results;
    }

    /**
     * Fallback categories when database is unavailable
     * @param {string} language - Language code
     * @returns {Object} Basic category structure
     */
    _getFallbackCategories(language = 'en') {
        const fallbackFr = language === 'fr';

        return {
            A: {
                name: fallbackFr ? 'Energie et fluides' : 'Energy and Fluid',
                count: 25,
                color: 'primary',
                subcategories: {
                    'A00': { name: fallbackFr ? 'Systèmes électriques' : 'Electrical Systems', count: 12 },
                    'A01': { name: fallbackFr ? 'Systèmes pneumatiques' : 'Pneumatic Systems', count: 6 },
                    'A02': { name: fallbackFr ? 'Dynamique des fluides' : 'Fluid Dynamics', count: 7 }
                }
            },
            B: {
                name: fallbackFr ? 'Equipements industriels' : 'Industrial equipment',
                count: 45,
                color: 'info',
                subcategories: {
                    'B01': { name: fallbackFr ? 'Machines lourdes' : 'Heavy Machinery', count: 18 },
                    'B02': { name: fallbackFr ? 'Equipements de traitement' : 'Processing Equipment', count: 15 },
                    'B03': { name: fallbackFr ? 'Systèmes de contrôle' : 'Control Systems', count: 12 }
                }
            },
            C: {
                name: fallbackFr ? 'Fournitures et Consommables industriels' : 'Industrial supplies and consumables',
                count: 32,
                color: 'success',
                subcategories: {
                    'C01': { name: fallbackFr ? 'Outils et Quincaillerie' : 'Tools & Hardware', count: 14 },
                    'C02': { name: fallbackFr ? 'Equipements de sécurité' : 'Safety Equipment', count: 10 },
                    'C03': { name: fallbackFr ? 'Consumables' : 'Consumables', count: 8 },
                    'C06': { name: fallbackFr ? 'Fournitures industrielles' : 'Industrial Supplies', count: 8 }
                }
            }
        };
    }

    /**
     * Clear cache (useful for testing or manual refresh)
     */
    clearCache() {
        this.cache.categories = null;
        this.cache.lastLoad = null;
    }

    /**
     * Get category by code
     * @param {string} code - Category code (e.g., 'C06', 'A00')
     * @param {string} language - Language code
     * @returns {Promise<Object>} Category object
     */
    async getCategoryByCode(code, language = 'en') {
        const categories = await this.loadCategories(language);

        // Search in main categories
        if (categories[code]) {
            return categories[code];
        }

        // Search in subcategories
        for (const category of Object.values(categories)) {
            if (category.subcategories && category.subcategories[code]) {
                return category.subcategories[code];
            }
        }

        return null;
    }

    /**
     * Check if service is initialized
     * @returns {boolean} Whether categories have been loaded
     */
    isInitialized() {
        return this.cache.categories !== null;
    }
}

// Create singleton instance
const procurementCategoryService = new ProcurementCategoryService();

// Export both the class and the singleton instance
export { ProcurementCategoryService };
export default procurementCategoryService;
