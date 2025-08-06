#!/bin/bash

# Script to rename files from 4-digit to 5-digit prefixes
# This fixes the module resolution errors where imports expect 5-digit prefixes

echo "🔄 Starting prefix renaming process..."

# Function to rename a file if it exists
rename_if_exists() {
    local old_path="$1"
    local new_path="$2"
    
    if [ -f "$old_path" ]; then
        echo "✅ Renaming: $old_path -> $new_path"
        mv "$old_path" "$new_path"
    else
        echo "⚠️  File not found: $old_path"
    fi
}

# Auth files
rename_if_exists "client/src/common/js/auth/0100-auth-config.js" "client/src/common/js/auth/00100-auth-config.js"
rename_if_exists "client/src/common/js/auth/0175-auth-config.js" "client/src/common/js/auth/00175-auth-config.js"
rename_if_exists "client/src/common/js/auth/0175-auth-global.js" "client/src/common/js/auth/00175-auth-global.js"
rename_if_exists "client/src/common/js/auth/0175-auth-logger.js" "client/src/common/js/auth/00175-auth-logger.js"
rename_if_exists "client/src/common/js/auth/0175-auth-password.js" "client/src/common/js/auth/00175-auth-password.js"
rename_if_exists "client/src/common/js/auth/0175-auth-roles.js" "client/src/common/js/auth/00175-auth-roles.js"
rename_if_exists "client/src/common/js/auth/0175-auth-utils-config.js" "client/src/common/js/auth/00175-auth-utils-config.js"
rename_if_exists "client/src/common/js/auth/0175-auth-utils.js" "client/src/common/js/auth/00175-auth-utils.js"
rename_if_exists "client/src/common/js/auth/0175-captcha.js" "client/src/common/js/auth/00175-captcha.js"
rename_if_exists "client/src/common/js/auth/0175-google-provider.js" "client/src/common/js/auth/00175-google-provider.js"
rename_if_exists "client/src/common/js/auth/0175-supabase-client.js" "client/src/common/js/auth/00175-supabase-client.js"

# Config files
rename_if_exists "client/src/common/js/config/0200-chatbot-config.js" "client/src/common/js/config/00200-chatbot-config.js"
rename_if_exists "client/src/common/js/config/0200-i18n-config.js" "client/src/common/js/config/00200-i18n-config.js"
rename_if_exists "client/src/common/js/config/0200-organization-config.js" "client/src/common/js/config/00200-organization-config.js"
rename_if_exists "client/src/common/js/config/0200-sector-config.js" "client/src/common/js/config/00200-sector-config.js"
rename_if_exists "client/src/common/js/config/0200-ui-display-mappings.js" "client/src/common/js/config/00200-ui-display-mappings.js"
rename_if_exists "client/src/common/js/config/0200-vector-store-config-handler.js" "client/src/common/js/config/00200-vector-store-config-handler.js"

# Components files
rename_if_exists "client/src/common/js/components/0200-base-modal.js" "client/src/common/js/components/00200-base-modal.js"
rename_if_exists "client/src/common/js/components/0200-home-background.js" "client/src/common/js/components/00200-home-background.js"
rename_if_exists "client/src/common/js/components/0200-modal-initializer.js" "client/src/common/js/components/00200-modal-initializer.js"
rename_if_exists "client/src/common/js/components/0200-modal-registry.js" "client/src/common/js/components/00200-modal-registry.js"

# Login files
rename_if_exists "client/src/common/js/login/0100-login.js" "client/src/common/js/login/00100-login.js"

# Other files
rename_if_exists "client/src/common/js/other/0200-all-common-global.js" "client/src/common/js/other/00200-all-common-global.js"

# Services files
rename_if_exists "client/src/common/js/services/0200-path-service.js" "client/src/common/js/services/00200-path-service.js"
rename_if_exists "client/src/common/js/services/0200-settings-manager.js" "client/src/common/js/services/00200-settings-manager.js"
rename_if_exists "client/src/common/js/services/0200-vector-store-adapter.js" "client/src/common/js/services/00200-vector-store-adapter.js"

# UI files
rename_if_exists "client/src/common/js/ui/0200-all-modal-base.js" "client/src/common/js/ui/00200-all-modal-base.js"
rename_if_exists "client/src/common/js/ui/0200-all-modal-initializer.js" "client/src/common/js/ui/00200-all-modal-initializer.js"
rename_if_exists "client/src/common/js/ui/0200-all-modal-registry.js" "client/src/common/js/ui/00200-all-modal-registry.js"
rename_if_exists "client/src/common/js/ui/0200-section-creator.js" "client/src/common/js/ui/00200-section-creator.js"
rename_if_exists "client/src/common/js/ui/0200-translation-mapping.js" "client/src/common/js/ui/00200-translation-mapping.js"
rename_if_exists "client/src/common/js/ui/0200-ui-builder.js" "client/src/common/js/ui/00200-ui-builder.js"
rename_if_exists "client/src/common/js/ui/0200-ui-buttons.js" "client/src/common/js/ui/00200-ui-buttons.js"
rename_if_exists "client/src/common/js/ui/0200-ui-display-defaults.js" "client/src/common/js/ui/00200-ui-display-defaults.js"
rename_if_exists "client/src/common/js/ui/0200-ui-display-mappings.js" "client/src/common/js/ui/00200-ui-display-mappings.js"
rename_if_exists "client/src/common/js/ui/0200-ui-display-supabase.js" "client/src/common/js/ui/00200-ui-display-supabase.js"
rename_if_exists "client/src/common/js/ui/0200-ui-settings-scanner.js" "client/src/common/js/ui/00200-ui-settings-scanner.js"
rename_if_exists "client/src/common/js/ui/0200-ui-settings.js" "client/src/common/js/ui/00200-ui-settings.js"
rename_if_exists "client/src/common/js/ui/0200-ui-toast.js" "client/src/common/js/ui/00200-ui-toast.js"
rename_if_exists "client/src/common/js/ui/0210-image-theme-helper.js" "client/src/common/js/ui/00210-image-theme-helper.js"

# User files
rename_if_exists "client/src/common/js/user/0155-audit-logging.js" "client/src/common/js/user/00155-audit-logging.js"
rename_if_exists "client/src/common/js/user/0155-company-management.js" "client/src/common/js/user/00155-company-management.js"
rename_if_exists "client/src/common/js/user/0155-role-management.js" "client/src/common/js/user/00155-role-management.js"
rename_if_exists "client/src/common/js/user/0155-user-core.js" "client/src/common/js/user/00155-user-core.js"
rename_if_exists "client/src/common/js/user/0155-user-management-ui.js" "client/src/common/js/user/00155-user-management-ui.js"

# Utils files
rename_if_exists "client/src/common/js/utils/0200-env-loader.js" "client/src/common/js/utils/00200-env-loader.js"
rename_if_exists "client/src/common/js/utils/0200-file-paths.js" "client/src/common/js/utils/00200-file-paths.js"
rename_if_exists "client/src/common/js/utils/0200-llama-utils.js" "client/src/common/js/utils/00200-llama-utils.js"
rename_if_exists "client/src/common/js/utils/0200-loading-animation.js" "client/src/common/js/utils/00200-loading-animation.js"
rename_if_exists "client/src/common/js/utils/0200-markdown-utils.js" "client/src/common/js/utils/00200-markdown-utils.js"
rename_if_exists "client/src/common/js/utils/0200-path-resolver.js" "client/src/common/js/utils/00200-path-resolver.js"
rename_if_exists "client/src/common/js/utils/0200-url-utils.js" "client/src/common/js/utils/00200-url-utils.js"

echo "✅ Prefix renaming process completed!"
echo "🔄 Now testing the accordion builder import..."

# Test if the original error is fixed
if [ -f "client/src/components/accordion/js/00200-accordion-builder.js" ]; then
    echo "📁 Accordion builder file exists"
    if [ -f "client/src/common/js/other/00200-all-common.js" ]; then
        echo "✅ Target import file exists: 00200-all-common.js"
    else
        echo "❌ Target import file missing: 00200-all-common.js"
    fi
else
    echo "❌ Accordion builder file not found"
fi
