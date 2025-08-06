/**
 * @fileoverview Supabase Integration for UI Display Settings
 * Handles all Supabase-related operations for the UI Display Settings system.
 */

/**
 * Loads settings from Supabase
 * @param {Object} supabase Supabase client instance
 * @param {string} userId User ID
 * @param {string} userType User type
 * @param {string} contractorName Contractor name
 * @returns {Promise<Array>} Array of settings
 */
export async function loadSupabaseSettings(supabase, userId, userType, contractorName) {
    const { data: settings, error } = await supabase.rpc('get_ui_display_settings', {
        p_user_id: userId,
        p_user_type: userType,
        p_contractor_name: contractorName
    });

    if (error) throw error;
    return settings;
}

/**
 * Updates a setting in Supabase
 * @param {Object} supabase Supabase client instance
 * @param {string} userId User ID
 * @param {string} userType User type
 * @param {string} sectionId Section ID
 * @param {boolean} isVisible Visibility state
 * @param {string} contractorName Contractor name
 * @returns {Promise<void>}
 */
export async function updateSupabaseSetting(supabase, userId, userType, sectionId, isVisible, contractorName) {
    const { error } = await supabase.rpc('update_ui_display_setting', {
        p_user_id: userId,
        p_user_type: userType,
        p_section_id: sectionId,
        p_visible: isVisible,
        p_contractor_name: contractorName
    });

    if (error) throw error;
}

/**
 * Initializes default settings for a new user in Supabase
 * @param {Object} supabase Supabase client instance
 * @param {string} userId User ID
 * @param {string} userType User type
 * @param {string} contractorName Contractor name
 * @returns {Promise<void>}
 */
export async function initializeSupabaseSettings(supabase, userId, userType, contractorName) {
    const { error } = await supabase.rpc('initialize_user_display_settings', {
        p_user_id: userId,
        p_user_type: userType,
        p_contractor_name: contractorName
    });

    if (error) throw error;
}

/**
 * Maps Supabase setting to internal format
 * @param {Object} setting Supabase setting object
 * @param {Function} getSectionOptionId Function to get option ID from section ID
 * @param {Function} getDisplayOrder Function to get display order
 * @returns {Object} Internal setting format
 */
export function mapSupabaseSetting(setting, getSectionOptionId, getDisplayOrder) {
    return {
        option_id: getSectionOptionId(setting.section_id),
        option_name: setting.section_name,
        is_visible: setting.visible,
        parent_id: setting.parent_section_id ? 
            getSectionOptionId(setting.parent_section_id) : null,
        menu_level: setting.parent_section_id ? 1 : 0,
        display_order: getDisplayOrder(setting.section_id)
    };
}

/**
 * Gets section ID for Supabase from internal mapping
 * @param {Object} sectionMappings Section mappings object
 * @param {number} optionId Internal option ID
 * @returns {string} Section ID for Supabase
 */
export function getSupabaseSectionId(sectionMappings, optionId) {
    for (const [sectionId, section] of Object.entries(sectionMappings)) {
        if (section.optionId === optionId) {
            return sectionId;
        }
        if (section.subsections) {
            for (const [subSectionId, subSection] of Object.entries(section.subsections)) {
                if (subSection.optionId === optionId) {
                    return subSectionId;
                }
            }
        }
    }
    return `section-${optionId}`; // Fallback
}

/**
 * Validates Supabase setting structure
 * @param {Object} setting Setting object to validate
 * @returns {boolean} True if valid
 */
export function validateSupabaseSetting(setting) {
    return (
        setting &&
        typeof setting.section_id === 'string' &&
        typeof setting.section_name === 'string' &&
        typeof setting.visible === 'boolean' &&
        (setting.parent_section_id === null || typeof setting.parent_section_id === 'string')
    );
}
