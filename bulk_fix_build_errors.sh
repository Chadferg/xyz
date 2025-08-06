#!/bin/bash
echo "Applying bulk fixes for build errors..."

# 1. Create missing modal context files
echo "Creating missing modal context files..."
mkdir -p client/src/components/modal/context
echo "export const ModalContext = null;" > client/src/components/modal/context/00170-ModalContext.js
mkdir -p client/src/components/modal/components
echo "export const ModalPortal = null;" > client/src/components/modal/components/00170-ModalPortal.js

# 2. Create missing page CSS files
echo "Creating missing page CSS files..."
touch client/src/pages/00100-home/00100-home.css
touch client/src/pages/00100-user-login/00100-user-login.css

mkdir -p client/src/pages/00150-user-signup/styles
touch client/src/pages/00150-user-signup/styles/00150-style.css

mkdir -p client/src/pages/00155-user-management/css
touch client/src/pages/00155-user-management/css/00155-user-management.css

mkdir -p client/src/pages/00165-ui-settings/styles
touch client/src/pages/00165-ui-settings/styles/00165-language-settings.css
touch client/src/pages/00165-ui-settings/styles/00165-theme-settings.css

mkdir -p client/src/pages/00170-modal-and-chatbot-management/css
touch client/src/pages/00170-modal-and-chatbot-management/css/00170-modal-and-chatbot-management.css

mkdir -p client/src/pages/00170-modal-management/css
touch client/src/pages/00170-modal-management/css/00170-modal-management.css

# 3. Fix remaining CSS import paths
echo "Fixing CSS import paths..."
find client/src/pages -name "*.js" -exec sed -i '' 's|/0102-administration/0102-pages-style.css|/00102-administration/00102-pages-style.css|g' {} \;
find client/src/pages -name "*.js" -exec sed -i '' 's|/0200-commercial/0200-pages-style.css|/00200-commercial/00200-pages-style.css|g' {} \;

# 4. Fix chatbot import statements and create missing chatbot files
echo "Fixing chatbot import statements..."
find client/src/pages -name "*.js" -exec sed -i '' 's|./chatbots/00102-|./chatbots/0102-|g' {} \;
find client/src/pages -name "*.js" -exec sed -i '' 's|./chatbots/00200-|./chatbots/0200-|g' {} \;
find client/src/pages -name "*.js" -exec sed -i '' 's|./chatbots/00300-|./chatbots/0300-|g' {} \;

echo "Creating missing chatbot files with 4-digit prefixes..."
# Create missing chatbot files with 4-digit prefixes
for page in 0102-administration 0200-commercial 0300-construction; do
  page_5digit=$(echo $page | sed 's/^0/00/')
  mkdir -p "client/src/pages/${page_5digit}/components/chatbots"
  
  # Create workspace chatbot
  cat > "client/src/pages/${page_5digit}/components/chatbots/${page}-01-workspace-flowise.js" << EOF
import React from 'react';

export default function ${page}WorkspaceChatbot() {
  return (
    <div className="chatbot-placeholder">
      <p>Workspace Chatbot for ${page}</p>
    </div>
  );
}
EOF

  # Create upsert chatbot
  cat > "client/src/pages/${page_5digit}/components/chatbots/${page}-02-upsert-flowise.js" << EOF
import React from 'react';

export default function ${page}UpsertChatbot() {
  return (
    <div className="chatbot-placeholder">
      <p>Upsert Chatbot for ${page}</p>
    </div>
  );
}
EOF

  # Create agent chatbot
  cat > "client/src/pages/${page_5digit}/components/chatbots/${page}-03-agent-flowise.js" << EOF
import React from 'react';

export default function ${page}AgentChatbot() {
  return (
    <div className="chatbot-placeholder">
      <p>Agent Chatbot for ${page}</p>
    </div>
  );
}
EOF

  echo "Created chatbot files for ${page_5digit}"
done

# 5. Fix export/import mismatches
echo "Fixing export/import mismatches..."
sed -i '' 's/import { ConstructionPage }/import ConstructionPage/g' client/src/pages/00300-construction/00300-index.js
sed -i '' 's/import { DirectorProjectPage }/import DirectorProjectPage/g' client/src/pages/00890-director-project/00890-index.js
sed -i '' 's/import { GovernancePage }/import GovernancePage/g' client/src/pages/01300-governance/01300-index.js

echo ""
echo "✅ Bulk fixes applied successfully!"
echo ""
echo "Summary of changes:"
echo "- Created missing modal context files"
echo "- Created missing page CSS files"
echo "- Fixed CSS import paths to use 5-digit prefixes"
echo "- Fixed chatbot import statements to use 4-digit prefixes"
echo "- Created missing chatbot files with 4-digit naming"
echo "- Fixed export/import mismatches for page components"
echo ""
echo "Next steps:"
echo "1. Run 'npm run build' to verify fixes"
echo "2. Test key pages for functionality"
echo "3. Review placeholder content and implement proper functionality"
