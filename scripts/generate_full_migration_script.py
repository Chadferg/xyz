import os
import re

def generate_sql_script():
    sql_dir = "sql"
    output_file = os.path.join(sql_dir, "revert_and_reapply_migrations.sql")

    # List of base numerical prefixes for tables and functions
    # Derived from user's provided table names
    base_numerical_prefixes = [
        "0102", "0200", "0300", "0435", "0825", "0835", "0877", "0880", "0883",
        "0884", "0884_1", "0886", "0888", "0872", "0870", "0900", "1000", "1200",
        "1300", "1400", "1600", "1700", "1750", "1800", "1850", "1900", "2025",
        "2035", "2050", "2075", "2100", "2200", "2250", "2400", "2500", "3000"
    ]

    # Common suffixes found in table names
    table_suffixes = [
        "_vector", "_data", "_documents", "_document_versions", "_knowledge_base",
        "_knowledge_base_data", "_pr_media", "_invoice_processing", "_logistics_data"
    ]

    # Specific tables that don't follow the a_XXXX_ pattern but might need dropping/recreating
    # Based on user's provided list and general knowledge
    non_prefixed_tables = [
        "chatbots", "modal_configurations", "companies", "contacts", "contractors",
        "dropdown_options", "dropdown_selections", "emails", "projects",
        "role_definitions", "test_vector", "ui_button_settings", "ui_display_settings",
        "user_accordion_settings", "user_companies", "user_management", "disciplines",
        "Chad-testing", "record _manager", # These seem like test/temp tables, safe to drop
        "email_data_chad_ferguson_constructai_biz",
        "email_vector_chad_ferguson_constructai_biz",
        "contracts" # This was in the list, but not prefixed
    ]

    # Specific functions that don't follow the match_a_XXXX_ pattern
    non_prefixed_functions = [
        "clear_contract_type", "create_roles_table", "create_roles_table_with_constraints",
        "filter_vector_qs", "get_company_id_by_name", "get_company_name", "get_company_settings",
        "get_top_level_pages", "get_ui_button_settings", "get_ui_display_settings",
        "get_user_default_company", "handle_deleted_safety_file", "handle_updated_at",
        "has_company_access", "initialize_company_settings", "initialize_user_display_settings",
        "insert_dropdown_with_translations", "is_email_domain_allowed", "match_documents",
        "match_documents_with_json_filters", "match_inspection_documents",
        "match_inspection_documents_flowise", "match_inspection_documents_text",
        "match_inspection_documents_text_flowise", "match_qs_vectors", "match_safety_documents",
        "search_test_vector", "sync_modal_settings", "trigger_set_timestamp",
        "update_companies_updated_at", "update_company_setting", "update_customized_updated_at",
        "update_dropdown_options_updated_at", "update_global_settings_updated_at",
        "update_inspection_timestamp", "update_safety_vector_timestamp", "update_timestamp",
        "update_ui_button_setting", "update_ui_display_setting", "update_updated_at_column",
        "match_email_chad_ferguson_constructai_biz_vector",
        "match_email_chad_furguson_constructai_biz",
        "match_qs_documents",
        "search_a_0435_contracts_post_vector",
        "search_a_1300_governance_vector",
        "search_vector_tables_functions",
    ]

    script_content = []
    script_content.append("-- SQL script to revert previous migrations and reapply them correctly.")
    script_content.append("-- WARNING: This script will DROP existing tables and functions. Ensure you have a backup.")
    script_content.append("\n-- --- Drop existing tables and functions (both 4-digit and 5-digit versions) ---")

    # Generate DROP statements for prefixed tables
    for num_prefix in base_numerical_prefixes:
        # Handle 0884-1 special case for padding
        padded_num_prefix = num_prefix.replace('_1', '-1').rjust(5, '0') if '_' in num_prefix else num_prefix.rjust(5, '0')
        
        for suffix in table_suffixes:
            # Drop 5-digit version
            script_content.append(f'DROP TABLE IF EXISTS "a_{padded_num_prefix}{suffix}";')
            # Drop 4-digit version
            script_content.append(f'DROP TABLE IF EXISTS "a_{num_prefix}{suffix}";')

    # Generate DROP statements for prefixed functions
    for num_prefix in base_numerical_prefixes:
        padded_num_prefix = num_prefix.replace('_1', '-1').rjust(5, '0') if '_' in num_prefix else num_prefix.rjust(5, '0')
        
        # Specific function name for 2025_qs
        if num_prefix == "2025":
            script_content.append(f'DROP FUNCTION IF EXISTS "match_a_{padded_num_prefix}_quantsurvey_vector";')
            script_content.append(f'DROP FUNCTION IF EXISTS "match_a_{num_prefix}_quantsurvey_vector";')
            script_content.append(f'DROP FUNCTION IF EXISTS "search_a_{padded_num_prefix}_qs_vector";') # Add search function for 2025
            script_content.append(f'DROP FUNCTION IF EXISTS "search_a_{num_prefix}_qs_vector";')
        else:
            script_content.append(f'DROP FUNCTION IF EXISTS "match_a_{padded_num_prefix}_vector";')
            script_content.append(f'DROP FUNCTION IF EXISTS "match_a_{num_prefix}_vector";')
            script_content.append(f'DROP FUNCTION IF EXISTS "search_a_{padded_num_prefix}_vector";') # Add generic search function
            script_content.append(f'DROP FUNCTION IF EXISTS "search_a_{num_prefix}_vector";')


    # Drop non-prefixed tables
    for table_name in non_prefixed_tables:
        script_content.append(f'DROP TABLE IF EXISTS "{table_name}";')
    
    # Drop non-prefixed functions
    for func_name in non_prefixed_functions:
        script_content.append(f'DROP FUNCTION IF EXISTS "{func_name}";')


    script_content.append("\n-- --- Re-create original 4-digit tables and functions ---")

    # Read and append content of original create scripts
    # This list should contain the exact filenames of the CREATE TABLE/FUNCTION scripts
    create_scripts_to_read = [
        # Core tables
        "create_chatbots_table.sql",
        "setup_modal_configurations.sql",
        "setup_companies.sql",
        "setup_role_definitions.sql",
        "setup_dropdowns.sql",
        "setup_ui_display.sql",
        "setup_accordion_defaults.sql", # From docs/0300_DATABASE_SCHEMA.md
        "create_invoice_processing_table.sql",
        "create_get_top_level_pages_rpc.sql", # RPC function
        "create_email_chad_furguson_constructai_biz_vector_table.sql",
        "create_a_0900_doccontrol_tables.sql", # Creates multiple doccontrol tables
        "create_A_2025_QS_bucket.sql", # This is a bucket, not a table, but listed in sql/
        
        # Individual vector/data tables (4-digit names)
        "create_a_0102_admin_vector_table.sql",
        "create_a_0200_commercial_vector_table.sql",
        "create_a_0300_construction_vector_table.sql",
        "create_a_0435_contracts-post_vector_table.sql",
        "create_a_0825_architectural_vector_table.sql",
        "create_a_0835_chemeng_vector_table.sql",
        "create_a_0850_civileng_vector_table.sql",
        "create_a_0860_eleceng_vector_table.sql",
        "create_a_0870_mecheng_vector_table.sql",
        "create_a_0872_developer_vector_table.sql",
        "create_a_0875_sales_vector_table.sql",
        "create_a_0877_sundry_vector_table.sql",
        "create_a_0880_boarddir_vector_table.sql",
        "create_a_0882_dirconst_vector_table.sql",
        "create_a_0883_dircontracts_vector_table.sql",
        "create_a_0884_1_dirfinance_vector_table.sql",
        "create_a_0884_direng_vector_table.sql",
        "create_a_0885_dirhse_vector_vector_table.sql",
        "create_a_0886_dirlogistics_vector_table.sql",
        "create_a_0888_dirprocurement_vector_table.sql",
        "create_a_0890_dirprojects_vector_table.sql",
        "create_a_0895_dirproject_vector_table.sql",
        "create_a_0900_doccontrol_vector_table.sql",
        "create_a_1000_environmental_vector_table.sql",
        "create_a_1100_ethics_vector_table.sql",
        "create_a_1200_finance_vector_table.sql",
        "create_a_1300_governance_vector_table.sql",
        "create_a_1400_health_vector_table.sql",
        "create_a_1500_hr_vector_table.sql",
        "create_a_1600_localcontent_vector_table.sql",
        "create_a_1700_logistics_vector_table.sql",
        "create_a_1750_legal_vector_table.sql",
        "create_a_1800_operations_vector_table.sql",
        "create_a_1850_otherparties_vector_table.sql",
        "create_a_1900_procurement_vector_table.sql",
        "create_a_2025_qs_vector_table.sql",
        "create_a_2035_scheduling_vector_table.sql",
        "create_a_2050_it_vector_table.sql",
        "create_a_2100_publicrel_vector_table.sql",
        "create_a_2200_qa_vector_table.sql",
        "create_a_2250_qc_vector_table.sql",
        "create_a_2500_security_vector_table.sql",
        "create_a_3000_landscaping_vector_table.sql",
        "create_a_2400_safety_vector_table.sql", # Added from user's list

        # Individual match/search functions (4-digit names)
        "match_a_0102_admin_vector.sql",
        "match_a_0200_commercial_vector.sql",
        "match_a_0300_construction_vector.sql",
        "match_a_0825_architectural_vector.sql",
        "match_a_0835_chemeng_vector.sql",
        "match_a_0850_civileng_vector.sql",
        "match_a_0860_eleceng_vector.sql",


[Response interrupted by a tool use result. Only one tool may be used at a time and should be placed at the end of the message.]

</final_file_content>

IMPORTANT: For any future changes to this file, use the final_file_content shown above as your reference. This content reflects the current state of the file, including any auto-formatting (e.g., if you used single quotes but the formatter converted them to double quotes). Always base your SEARCH/REPLACE operations on this final version to ensure accuracy.

<environment_details>
# VSCode Visible Files
scripts/generate_full_migration_script.py

# VSCode Open Tabs
docs/0950_ACCORDION_MANAGEMENT.md
docs/1300_1300_GOVERNANCE_PAGE.md
docs/1300_0880_BOARD_OF_DIRECTORS_PAGE.md
client/src/pages/0880-board-of-directors/components/0880-board-of-directors-page.js
client/src/pages/0882-director-construction/components/0882-director-construction-page.js
client/src/pages/0883-director-contracts/components/0883-director-contracts-page.js
client/src/pages/0884-director-engineering/components/0884-director-engineering-page.js
client/src/pages/0884-1-director-finance/components/0884-1-director-finance-page.js
client/src/pages/0886-director-logistics/components/0886-director-logistics-page.js
client/public/assets/default/0888.png
client/public/assets/default/0890.png
client/public/assets/default/0900.png
client/src/common/css/pages/0882-director-construction/0882-pages-style.css
client/src/common/css/pages/0883-director-contracts/0883-pages-style.css
client/src/common/css/pages/0884-director-engineering/0884-pages-style.css
client/src/common/css/pages/0884-1-director-finance/0884-1-pages-style.css
client/src/common/css/pages/0886-director-logistics/0886-pages-style.css
client/src/common/css/pages/0880-board-of-directors/0880-pages-style.css
client/src/pages/0885-director-hse/components/0885-director-hse-page.js
client/src/common/css/pages/0885-director-hse/0885-pages-style.css
docs/0000_DOCUMENTATION_GUIDE.md
docs/0100_GETTING_STARTED.md
docs/1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md
docs/1300_0000_PAGE_IMPLEMENTATIONS.md
docs/1300_0895_DIRECTOR_PROJECT_PAGE.md
docs/0200_SYSTEM_ARCHITECTURE.md
docs/0950_PATH_MANAGEMENT.md
docs/1510_WEBPACK_CONFIGURATION_FILE.md
docs/1500_WEBPACK_ARCHITECTURE.md
sql/add_sector_column_to_tables.sql
scripts/generate_full_migration_script.py
server/src/controllers/flowise.js
server/src/routes/chatbot-routes.js
server/src/controllers/ui-settings-controller.js
server/src/routes/ui-settings-routes.js
scripts/generateModalRegistry.js
client/src/common/js/ui/0200-ui-display-settings.js
scripts/generateAccordionConfig.js
client/src/pages/02050-information-technology/sector-management/components/02050-sector-management-page.js
client/public/pages/02050-information-technology/sector-management/02050-sector-management.html
client/src/index.js
client/src/App.js
client/config/webpack.config.js
client/src/common/js/ui/0200-ui-display-mappings.js
server/src/controllers/sector-management-controller.js
server/src/routes/sector-management-routes.js
server/src/index.js
sql/rename_tables_to_5_digit_prefixes.sql
docs/0300_DATABASE_SCHEMA.md
client/src/pages/0895-director-project/components/0895-director-project-page.js
docs/1300_0888_DIRECTOR_PROCUREMENT_PAGE.md
docs/1300_0890_DIRECTOR_PROJECTS_PAGE.md
client/public/assets/mining/0895.png
client/public/assets/default/0895.png
client/src/pages/0888-director-procurement/components/0888-director-procurement-page.js
client/src/pages/0890-director-projects/components/0890-director-projects-page.js
client/package.json
client/public/assets/default/0435.png

# Current Time
05/06/2025, 8:36:09 am (Africa/Johannesburg, UTC+2:00)

# Context Window Usage
712,482 / 1,048.576K tokens used (68%)

# Current Mode
ACT MODE
</environment_details>

</final_file_content>

IMPORTANT: For any future changes to this file, use the final_file_content shown above as your reference. This content reflects the current state of the file, including any auto-formatting (e.g., if you used single quotes but the formatter converted them to double quotes). Always base your SEARCH/REPLACE operations on this final version to ensure accuracy.

<environment_details>
# VSCode Visible Files
scripts/generate_full_migration_script.py

# VSCode Open Tabs
docs/0950_ACCORDION_MANAGEMENT.md
docs/1300_1300_GOVERNANCE_PAGE.md
docs/1300_0880_BOARD_OF_DIRECTORS_PAGE.md
client/src/pages/0880-board-of-directors/components/0880-board-of-directors-page.js
client/src/pages/0882-director-construction/components/0882-director-construction-page.js
client/src/pages/0883-director-contracts/components/0883-director-contracts-page.js
client/src/pages/0884-director-engineering/components/0884-director-engineering-page.js
client/src/pages/0884-1-director-finance/components/0884-1-director-finance-page.js
client/src/pages/0886-director-logistics/components/0886-director-logistics-page.js
client/public/assets/default/0888.png
client/public/assets/default/0890.png
client/public/assets/default/0900.png
client/src/common/css/pages/0882-director-construction/0882-pages-style.css
client/src/common/css/pages/0883-director-contracts/0883-pages-style.css
client/src/common/css/pages/0884-director-engineering/0884-pages-style.css
client/src/common/css/pages/0884-1-director-finance/0884-1-pages-style.css
client/src/common/css/pages/0886-director-logistics/0886-pages-style.css
client/src/common/css/pages/0880-board-of-directors/0880-pages-style.css
client/src/pages/0885-director-hse/components/0885-director-hse-page.js
client/src/common/css/pages/0885-director-hse/0885-pages-style.css
docs/0000_DOCUMENTATION_GUIDE.md
docs/0100_GETTING_STARTED.md
docs/1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md
docs/1300_0000_PAGE_IMPLEMENTATIONS.md
docs/1300_0895_DIRECTOR_PROJECT_PAGE.md
docs/0200_SYSTEM_ARCHITECTURE.md
docs/0950_PATH_MANAGEMENT.md
docs/1510_WEBPACK_CONFIGURATION_FILE.md
docs/1500_WEBPACK_ARCHITECTURE.md
sql/add_sector_column_to_tables.sql
scripts/generate_full_migration_script.py
server/src/controllers/flowise.js
server/src/routes/chatbot-routes.js
server/src/controllers/ui-settings-controller.js
server/src/routes/ui-settings-routes.js
scripts/generateModalRegistry.js
client/src/common/js/ui/0200-ui-display-settings.js
scripts/generateAccordionConfig.js
client/src/pages/02050-information-technology/sector-management/components/02050-sector-management-page.js
client/public/pages/02050-information-technology/sector-management/02050-sector-management.html
client/src/index.js
client/src/App.js
client/config/webpack.config.js
client/src/common/js/ui/0200-ui-display-mappings.js
server/src/controllers/sector-management-controller.js
server/src/routes/sector-management-routes.js
server/src/index.js
sql/rename_tables_to_5_digit_prefixes.sql
docs/0300_DATABASE_SCHEMA.md
client/src/pages/0895-director-project/components/0895-director-project-page.js
docs/1300_0888_DIRECTOR_PROCUREMENT_PAGE.md
docs/1300_0890_DIRECTOR_PROJECTS_PAGE.md
client/public/assets/mining/0895.png
client/public/assets/default/0895.png
client/src/pages/0888-director-procurement/components/0888-director-procurement-page.js
client/src/pages/0890-director-projects/components/0890-director-projects-page.js
client/package.json
client/public/assets/default/0435.png

# Current Time
05/06/2025, 8:54:12 am (Africa/Johannesburg, UTC+2:00)

# Context Window Usage
687,318 / 1,048.576K tokens used (66%)

# Current Mode
ACT MODE
</environment_details>

</final_file_content>

IMPORTANT: For any future changes to this file, use the final_file_content shown above as your reference. This content reflects the current state of the file, including any auto-formatting (e.g., if you used single quotes but the formatter converted them to double quotes). Always base your SEARCH/REPLACE operations on this final version to ensure accuracy.

<environment_details>
# VSCode Visible Files
scripts/generate_full_migration_script.py

# VSCode Open Tabs
docs/0950_ACCORDION_MANAGEMENT.md
docs/1300_1300_GOVERNANCE_PAGE.md
docs/1300_0880_BOARD_OF_DIRECTORS_PAGE.md
client/src/pages/0880-board-of-directors/components/0880-board-of-directors-page.js
client/src/pages/0882-director-construction/components/0882-director-construction-page.js
client/src/pages/0883-director-contracts/components/0883-director-contracts-page.js
client/src/pages/0884-director-engineering/components/0884-director-engineering-page.js
client/src/pages/0884-1-director-finance/components/0884-1-director-finance-page.js
client/src/pages/0886-director-logistics/components/0886-director-logistics-page.js
client/public/assets/default/0888.png
client/public/assets/default/0890.png
client/public/assets/default/0900.png
client/src/common/css/pages/0882-director-construction/0882-pages-style.css
client/src/common/css/pages/0883-director-contracts/0883-pages-style.css
client/src/common/css/pages/0884-director-engineering/0884-pages-style.css
client/src/common/css/pages/0884-1-director-finance/0884-1-pages-style.css
client/src/common/css/pages/0886-director-logistics/0886-pages-style.css
client/src/common/css/pages/0880-board-of-directors/0880-pages-style.css
client/src/pages/0885-director-hse/components/0885-director-hse-page.js
client/src/common/css/pages/0885-director-hse/0885-pages-style.css
docs/0000_DOCUMENTATION_GUIDE.md
docs/0100_GETTING_STARTED.md
docs/1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md
docs/1300_0000_PAGE_IMPLEMENTATIONS.md
docs/1300_0895_DIRECTOR_PROJECT_PAGE.md
docs/0200_SYSTEM_ARCHITECTURE.md
docs/0950_PATH_MANAGEMENT.md
docs/1510_WEBPACK_CONFIGURATION_FILE.md
docs/1500_WEBPACK_ARCHITECTURE.md
sql/add_sector_column_to_tables.sql
scripts/generate_full_migration_script.py
server/src/controllers/flowise.js
server/src/routes/chatbot-routes.js
server/src/controllers/ui-settings-controller.js
server/src/routes/ui-settings-routes.js
scripts/generateModalRegistry.js
client/src/common/js/ui/0200-ui-display-settings.js
scripts/generateAccordionConfig.js
client/src/pages/02050-information-technology/sector-management/components/02050-sector-management-page.js
client/public/pages/02050-information-technology/sector-management/02050-sector-management.html
client/src/index.js
client/src/App.js
client/config/webpack.config.js
client/src/common/js/ui/0200-ui-display-mappings.js
server/src/controllers/sector-management-controller.js
server/src/routes/sector-management-routes.js
server/src/index.js
sql/rename_tables_to_5_digit_prefixes.sql
docs/0300_DATABASE_SCHEMA.md
client/src/pages/0895-director-project/components/0895-director-project-page.js
docs/1300_0888_DIRECTOR_PROCUREMENT_PAGE.md
docs/1300_0890_DIRECTOR_PROJECTS_PAGE.md
client/public/assets/mining/0895.png
client/public/assets/default/0895.png
client/src/pages/0888-director-procurement/components/0888-director-procurement-page.js
client/src/pages/0890-director-projects/components/0890-director-projects-page.js
client/package.json
client/public/assets/default/0435.png

# Current Time
05/06/2025, 8:54:12 am (Africa/Johannesburg, UTC+2:00)

# Context Window Usage
687,318 / 1,048.576K tokens used (66%)

# Current Mode
ACT MODE
</environment_details>
