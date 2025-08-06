-- 00000 Contributor Hub Setup
-- This script sets up the contributor hub page in the application

-- Insert page configuration
INSERT INTO public.ui_display (
  page_prefix, 
  page_name, 
  display_name, 
  page_type, 
  is_active, 
  sort_order, 
  parent_page_prefix, 
  icon, 
  description
) VALUES (
  '00000', 
  'contributor-hub', 
  'Contributor Hub', 
  'administration', 
  true, 
  1, 
  '00102', 
  '👥', 
  'Centralized resources for contributor development and agent management'
);

-- Insert navigation button
INSERT INTO public.ui_button_settings (
  page_prefix, 
  button_id, 
  button_text, 
  button_type, 
  action_type, 
  target_url, 
  sort_order, 
  is_active, 
  css_class
) VALUES (
  '00102', 
  'btn-contributor-hub', 
  'Contributor Hub', 
  'navigation', 
  'navigate', 
  '/pages/00000-contributor-hub', 
  100, 
  true, 
  'btn-primary'
);

-- Insert modal configuration for branch creation
INSERT INTO public.modal_configurations (
  modal_key, 
  display_name, 
  component_path, 
  target_page_prefix, 
  target_state, 
  chatbot_id, 
  integration_type, 
  interaction_style, 
  is_legacy
) VALUES (
  'A-00000-01-001-create-branch', 
  'Create Contributor Branch', 
  '@pages/00000-contributor-hub/components/modals/BranchCreatorModal.js', 
  '00000', 
  'Admin', 
  'contributor-branch-creator', 
  'React', 
  'Form', 
  false
);

-- Insert dropdown options for contributor types
INSERT INTO public.dropdown_options (
  dropdown_key, 
  option_value, 
  option_label, 
  sort_order, 
  is_active
) VALUES 
  ('contributor-types', 'chad', 'Chad - Legal Expert', 1, true),
  ('contributor-types', 'sarah', 'Sarah - Financial Analyst', 2, true),
  ('contributor-types', 'mike', 'Mike - Risk Specialist', 3, true),
  ('contributor-types', 'alex', 'Alex - Test Engineer', 4, true);

-- Insert dropdown options for agent types
INSERT INTO public.dropdown_options (
  dropdown_key, 
  option_value, 
  option_label, 
  sort_order, 
  is_active
) VALUES 
  ('agent-types', 'legal', 'Legal Analysis', 1, true),
  ('agent-types', 'financial', 'Financial Analysis', 2, true),
  ('agent-types', 'risk', 'Risk Assessment', 3, true),
  ('agent-types', 'test', 'Testing & Validation', 4, true),
  ('agent-types', 'compliance', 'Compliance Check', 5, true),
  ('agent-types', 'security', 'Security Review', 6, true);

-- Insert role permissions for contributor hub access
INSERT INTO public.role_definitions (
  role_name, 
  description, 
  permissions, 
  is_active
) VALUES 
  ('contributor_developer', 
   'Access to contributor hub and development tools', 
   '["view_contributor_hub", "create_branches", "download_tools", "validate_structure"]', 
   true);

-- Insert user role assignments for contributors
INSERT INTO public.user_roles (
  user_id, 
  role_name, 
  assigned_by, 
  assigned_date
) VALUES 
  ('chad-user-id', 'contributor_developer', 'system', NOW()),
  ('sarah-user-id', 'contributor_developer', 'system', NOW()),
  ('mike-user-id', 'contributor_developer', 'system', NOW()),
  ('alex-user-id', 'contributor_developer', 'system', NOW());

-- Insert notification settings for contributor updates
INSERT INTO public.notification_settings (
  user_id, 
  notification_type, 
  is_enabled, 
  delivery_method
) VALUES 
  ('chad-user-id', 'contributor_updates', true, 'email'),
  ('sarah-user-id', 'contributor_updates', true, 'email'),
  ('mike-user-id', 'contributor_updates', true, 'email'),
  ('alex-user-id', 'contributor_updates', true, 'email');

-- Insert activity tracking for contributor hub
INSERT INTO public.activity_tracking (
  user_id, 
  activity_type, 
  page_prefix, 
  details, 
  timestamp
) VALUES 
  ('system', 'page_created', '00000', 'Contributor hub page created', NOW()),
  ('system', 'tools_configured', '00000', 'Development tools configured', NOW());

-- Insert validation rules for contributor structure
INSERT INTO public.validation_rules (
  rule_name, 
  rule_type, 
  target_table, 
  validation_query, 
  error_message, 
  is_active
) VALUES 
  ('contributor_naming', 
   'naming_convention', 
   'components', 
   'SELECT * FROM components WHERE name NOT LIKE ''%-%-%.js''', 
   'Component names must follow contributor-agent-type.js pattern', 
   true),
  ('prefix_validation', 
   'prefix_check', 
   'components', 
   'SELECT * FROM components WHERE name NOT LIKE ''00435-%''', 
   'All components must use 00435 prefix', 
   true);

-- Insert success message for contributor hub setup
INSERT INTO public.system_messages (
  message_key, 
  message_text, 
  message_type, 
  is_active
) VALUES (
  'contributor_hub_ready', 
  '✅ Contributor Hub is ready! All contributors can now access development tools and resources.', 
  'success', 
  true
);

-- Insert page navigation for contributor hub
INSERT INTO public.navigation_menu (
  menu_key, 
  parent_key, 
  display_name, 
  url, 
  sort_order, 
  is_active, 
  icon
) VALUES 
  ('nav-contributor-hub', 
   'nav-administration', 
   'Contributor Hub', 
   '/pages/00000-contributor-hub', 
   50, 
   true, 
   '👥');

-- Insert page permissions for contributor hub
INSERT INTO public.page_permissions (
  page_prefix, 
  role_name, 
  can_view, 
  can_edit, 
  can_delete
) VALUES 
  ('00000', 'contributor_developer', true, true, false),
  ('00000', 'admin', true, true, true),
  ('00000', 'super_admin', true, true, true);

-- Insert welcome message for contributor hub
INSERT INTO public.welcome_messages (
  page_prefix, 
  message_text, 
  message_type, 
  is_active
) VALUES (
  '00000', 
  'Welcome to the Contributor Development Hub! Here you can access all tools, documentation, and resources needed for 00435 agent development.', 
  'info', 
  true
);
