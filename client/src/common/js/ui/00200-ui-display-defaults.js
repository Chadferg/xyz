/**
 * @fileoverview Default UI Display Settings
 * Provides fallback settings for the accordion menu when database settings are unavailable
 */

/**
 * Default mock settings for local development and fallback
 * Each section's visibility is set to true by default
 * Parent IDs use base numbers (e.g., 5)
 * Child IDs use parent number + incremental (e.g., 501, 502)
 */
export const defaultMockSettings = [
    { option_id: 1, is_visible: true, parent_id: null },   // Home
    { option_id: 2, is_visible: true, parent_id: null },   // Administration
    { option_id: 3, is_visible: true, parent_id: null },   // Commercial
    { option_id: 4, is_visible: true, parent_id: null },   // Construction mgmt
    { option_id: 5, is_visible: true, parent_id: null },   // Contracts
    { option_id: 501, is_visible: true, parent_id: 5 },    // Pre-award (child of Contracts)
    { option_id: 502, is_visible: true, parent_id: 5 },    // Post-award (child of Contracts)
    { option_id: 6, is_visible: true, parent_id: null },   // Design
    { option_id: 601, is_visible: true, parent_id: 6 },    // Architectural (child of Design)
    { option_id: 602, is_visible: true, parent_id: 6 },    // Chemical engineering (child of Design)
    { option_id: 603, is_visible: true, parent_id: 6 },    // Civil engineering (child of Design)
    { option_id: 604, is_visible: true, parent_id: 6 },    // Electrical engineering (child of Design)
    { option_id: 605, is_visible: true, parent_id: 6 },    // Mechanical engineering (child of Design)
    { option_id: 7, is_visible: true, parent_id: null },   // Directors
    { option_id: 701, is_visible: true, parent_id: 7 },    // Board of Directors (child of Directors)
    { option_id: 702, is_visible: true, parent_id: 7 },    // Director: Construction (child of Directors)
    { option_id: 703, is_visible: true, parent_id: 7 },    // Director: Contracts (child of Directors)
    { option_id: 704, is_visible: true, parent_id: 7 },    // Director: Engineering (child of Directors)
    { option_id: 705, is_visible: true, parent_id: 7 },    // Director: Finance (child of Directors)
    { option_id: 706, is_visible: true, parent_id: 7 },    // Director: HSE (child of Directors)
    { option_id: 707, is_visible: true, parent_id: 7 },    // Director: Logistics (child of Directors)
    { option_id: 708, is_visible: true, parent_id: 7 },    // Director: Procurement (child of Directors)
    { option_id: 709, is_visible: true, parent_id: 7 },    // Director: Project (child of Directors)
    { option_id: 8, is_visible: true, parent_id: null },   // Document control
    { option_id: 9, is_visible: true, parent_id: null },   // Environmental
    { option_id: 10, is_visible: true, parent_id: null },  // Ethics
    { option_id: 11, is_visible: true, parent_id: null },  // Finance
    { option_id: 12, is_visible: true, parent_id: null },  // Governance
    { option_id: 13, is_visible: true, parent_id: null },  // Health
    { option_id: 14, is_visible: true, parent_id: null },  // Human Resources
    { option_id: 15, is_visible: true, parent_id: null },  // Information Technology
    { option_id: 16, is_visible: true, parent_id: null },  // Landscaping
    { option_id: 17, is_visible: true, parent_id: null },  // Local content
    { option_id: 18, is_visible: true, parent_id: null },  // Logistics
    { option_id: 19, is_visible: true, parent_id: null },  // Operations
    { option_id: 20, is_visible: true, parent_id: null },  // Other parties
    { option_id: 21, is_visible: true, parent_id: null },  // Procurement
    { option_id: 22, is_visible: true, parent_id: null },  // Project controls
    { option_id: 23, is_visible: true, parent_id: null },  // Public relations
    { option_id: 24, is_visible: true, parent_id: null },  // Quality Assurance
    { option_id: 25, is_visible: true, parent_id: null },  // Quality Control
    { option_id: 26, is_visible: true, parent_id: null },  // Safety
    { option_id: 27, is_visible: true, parent_id: null },  // Security
    { option_id: 2075, is_visible: true, parent_id: null } // 2075 Inspection
];

// Add error event listener to catch any unhandled errors
window.addEventListener("error", (event) => {
    // Check if event and event.error exist to prevent null reference errors
    if (event && event.error !== null && event.error !== undefined) {
        console.error("🚨 Unhandled UI defaults error:", event.error);
    } else if (event) {
        console.error("🚨 Unhandled UI defaults error: Unknown error occurred", {
            message: event.message || 'No message',
            filename: event.filename || 'Unknown file',
            lineno: event.lineno || 0,
            colno: event.colno || 0
        });
    } else {
        console.error("🚨 Unhandled UI defaults error: Event object is null or undefined");
    }
});
