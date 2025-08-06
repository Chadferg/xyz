/**
 * Translation Mapping Service
 * Provides a centralized way to map section/link IDs to display text
 */

const translations = {
  // Main sections
  "section_home": "Home",
  "section_administration": "Administration",
  "section_commercial": "Commercial",
  "section_construction": "Construction",
  "section_contracts": "Contracts",
  "section_contracts_pre_award": "Pre-award",
  "section_contracts_post_award": "Post-award",
  "section_design": "Design",
  "section_design_architectural": "Architectural",
  "section_design_civil": "Civil",
  "section_design_electrical": "Electrical",
  "section_design_mechanical": "Mechanical",
  "section_directors": "Directors",
  "section_directors_board": "Board of Directors",
  "section_directors_construction": "Construction",
  "section_directors_contracts": "Contracts",
  "section_directors_engineering": "Engineering",
  "section_directors_finance": "Finance",
  "section_directors_hse": "HSE",
  "section_directors_logistics": "Logistics",
  "section_directors_procurement": "Procurement",
  "section_directors_project": "Project",
  "section_document_control": "Document Control",
  "section_environmental": "Environmental",
  "section_ethics": "Ethics",
  "section_finance": "Finance",
  "section_governance": "Governance",
  "section_health": "Health",
  "section_hr": "Human Resources",
  "section_it": "Information Technology",
  "section_landscaping": "Landscaping",
  "section_local": "Local Content",
  "section_logistics": "Logistics",
  "section_operations": "Operations",
  "section_other_parties": "Other Parties",
  "section_procurement": "Procurement",
  "section_project_controls": "Project Controls",
  "section_public_relations": "Public Relations",
  "section_qa": "Quality Assurance",
  "section_qc": "Quality Control",
  "section_safety": "Safety",
  "section_security": "Security",
  "section_settings": "Settings",
  "section_settings_accordion": "Accordion",
  "section_settings_language": "Language",
  "section_settings_theme": "Theme",
  "section_settings_modal_templates": "Modal Templates",
  "section_settings_vector_store": "Vector Store",

  // Links
  "link_home": "Home",
  "link_administration": "Administration",
  "link_commercial": "Commercial",
  "link_construction": "Construction",
  "link_contracts": "Contracts",
  "link_design": "Design",
  "link_directors": "Directors",
  "link_documents": "Documents",
  "link_team_chat": "Team Chat",
  "link_user_management": "User Management",
  "link_accordion": "Accordion Settings",
  "link_language": "Language Settings",
  "link_theme": "Theme Settings",
  "link_modal_templates": "Modal Templates",
  "link_vector_store": "Vector Store",
  "link_settings": "Settings"
};

function getTranslation(key) {
  console.log("🔍 [Translation] Getting translation:", { key });
  
  // Get translation or fallback to prettified key
  const translation = translations[key] || key.replace(/^(section_|link_)/, '').replace(/_/g, " ");
  
  console.log("✨ [Translation] Result:", { 
    key,
    translation,
    wasFound: key in translations
  });
  
  return translation;
}

export { getTranslation };
