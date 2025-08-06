#!/bin/bash

echo "Fixing remaining build errors..."

# 1. Fix JavaScript function names in chatbot files (numbers can't start function names)
echo "Fixing chatbot function names..."

# Fix 0102-administration chatbot files
for file in client/src/pages/00102-administration/components/chatbots/0102-administration-*.js; do
  if [ -f "$file" ]; then
    sed -i '' 's/export default function 0102-administration/export default function Administration/g' "$file"
    sed -i '' 's/for 0102-administration/for Administration/g' "$file"
  fi
done

# Fix 0200-commercial chatbot files  
for file in client/src/pages/00200-commercial/components/chatbots/0200-commercial-*.js; do
  if [ -f "$file" ]; then
    sed -i '' 's/export default function 0200-commercial/export default function Commercial/g' "$file"
    sed -i '' 's/for 0200-commercial/for Commercial/g' "$file"
  fi
done

# Fix 0300-construction chatbot files
for file in client/src/pages/00300-construction/components/chatbots/0300-construction-*.js; do
  if [ -f "$file" ]; then
    sed -i '' 's/export default function 0300-construction/export default function Construction/g' "$file"
    sed -i '' 's/for 0300-construction/for Construction/g' "$file"
  fi
done

# 2. Fix modal context exports
echo "Fixing modal context exports..."

cat > client/src/components/modal/context/00170-ModalContext.js << 'EOF'
import React, { createContext, useContext } from 'react';

const ModalContext = createContext();

export const useModalContext = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModalContext must be used within a ModalProvider');
  }
  return context;
};

export { ModalContext };
export default ModalContext;
EOF

cat > client/src/components/modal/components/00170-ModalPortal.js << 'EOF'
import React from 'react';
import { createPortal } from 'react-dom';

const ModalPortal = ({ children, target = document.body }) => {
  return createPortal(children, target);
};

export default ModalPortal;
export { ModalPortal };
EOF

# 3. Fix remaining CSS import paths that still have 4-digit prefixes
echo "Fixing remaining CSS import paths..."

# Update all remaining 4-digit CSS paths to 5-digit
find client/src/pages -name "*.js" -exec grep -l "common/css/pages/[0-9]\{4\}-" {} \; | while read file; do
  echo "Updating CSS paths in: $file"
  
  # Fix all 4-digit CSS paths to 5-digit
  sed -i '' 's|/0300-construction/0300-pages-style.css|/00300-construction/00300-pages-style.css|g' "$file"
  sed -i '' 's|/0425-contracts-pre-award/0425-pages-style.css|/00425-contracts-pre-award/00425-pages-style.css|g' "$file"
  sed -i '' 's|/0435-contracts-post-award/0435-pages-style.css|/00435-contracts-post-award/00435-pages-style.css|g' "$file"
  sed -i '' 's|/0825-architectural/0825-pages-style.css|/00825-architectural/00825-pages-style.css|g' "$file"
  sed -i '' 's|/0835-chemical-engineering/0835-pages-style.css|/00835-chemical-engineering/00835-pages-style.css|g' "$file"
  sed -i '' 's|/0850-civil-engineering/0850-pages-style.css|/00850-civil-engineering/00850-pages-style.css|g' "$file"
  sed -i '' 's|/0860-electrical-engineering/0860-pages-style.css|/00860-electrical-engineering/00860-pages-style.css|g' "$file"
  sed -i '' 's|/0870-mechanical-engineering/0870-pages-style.css|/00870-mechanical-engineering/00870-pages-style.css|g' "$file"
  sed -i '' 's|/0872-developer/0872-pages-style.css|/00872-developer/00872-pages-style.css|g' "$file"
  sed -i '' 's|/0875-sales/0875-pages-style.css|/00875-sales/00875-pages-style.css|g' "$file"
  sed -i '' 's|/0880-board-of-directors/0880-pages-style.css|/00880-board-of-directors/00880-pages-style.css|g' "$file"
  sed -i '' 's|/0882-director-construction/0882-pages-style.css|/00882-director-construction/00882-pages-style.css|g' "$file"
  sed -i '' 's|/0883-director-contracts/0883-pages-style.css|/00883-director-contracts/00883-pages-style.css|g' "$file"
  sed -i '' 's|/0884-director-engineering/0884-pages-style.css|/00884-director-engineering/00884-pages-style.css|g' "$file"
  sed -i '' 's|/0884-1-director-finance/0884-1-pages-style.css|/00884-1-director-finance/00884-1-pages-style.css|g' "$file"
  sed -i '' 's|/0885-director-hse/0885-pages-style.css|/00885-director-hse/00885-pages-style.css|g' "$file"
  sed -i '' 's|/0886-director-logistics/0886-pages-style.css|/00886-director-logistics/00886-pages-style.css|g' "$file"
  sed -i '' 's|/0888-director-procurement/0888-pages-style.css|/00888-director-procurement/00888-pages-style.css|g' "$file"
  sed -i '' 's|/0890-director-project/0890-pages-style.css|/00890-director-project/00890-pages-style.css|g' "$file"
  sed -i '' 's|/0890-director-projects/0890-pages-style.css|/00890-director-projects/00890-pages-style.css|g' "$file"
  sed -i '' 's|/0895-director-project/0895-pages-style.css|/00895-director-project/00895-pages-style.css|g' "$file"
  sed -i '' 's|/0900-document-control/0900-pages-style.css|/00900-document-control/00900-pages-style.css|g' "$file"
  sed -i '' 's|/1000-environmental/1000-pages-style.css|/01000-environmental/01000-pages-style.css|g' "$file"
  sed -i '' 's|/1100-ethics/1100-pages-style.css|/01100-ethics/01100-pages-style.css|g' "$file"
  sed -i '' 's|/1200-finance/1200-pages-style.css|/01200-finance/01200-pages-style.css|g' "$file"
  sed -i '' 's|/1300-governance/1300-pages-style.css|/01300-governance/01300-pages-style.css|g' "$file"
  sed -i '' 's|/1400-health/1400-pages-style.css|/01400-health/01400-pages-style.css|g' "$file"
  sed -i '' 's|/1500-human-resources/1500-pages-style.css|/01500-human-resources/01500-pages-style.css|g' "$file"
  sed -i '' 's|/1600-local-content/1600-pages-style.css|/01600-local-content/01600-pages-style.css|g' "$file"
  sed -i '' 's|/1700-logistics/1700-pages-style.css|/01700-logistics/01700-pages-style.css|g' "$file"
  sed -i '' 's|/1750-legal/1750-pages-style.css|/01750-legal/01750-pages-style.css|g' "$file"
  sed -i '' 's|/1800-operations/1800-pages-style.css|/01800-operations/01800-pages-style.css|g' "$file"
  sed -i '' 's|/1850-other-parties/1850-pages-style.css|/01850-other-parties/01850-pages-style.css|g' "$file"
  sed -i '' 's|/1900-procurement/1900-pages-style.css|/01900-procurement/01900-pages-style.css|g' "$file"
  sed -i '' 's|/2025-quantity-surveying/2025-pages-style.css|/02025-quantity-surveying/02025-pages-style.css|g' "$file"
  sed -i '' 's|/2035-scheduling/2035-pages-style.css|/02035-scheduling/02035-pages-style.css|g' "$file"
  sed -i '' 's|/2050-information-technology/2050-pages-style.css|/02050-information-technology/02050-pages-style.css|g' "$file"
  sed -i '' 's|/2075-inspection/2075-pages-style.css|/02075-inspection/02075-pages-style.css|g' "$file"
  sed -i '' 's|/2100-public-relations/2100-pages-style.css|/02100-public-relations/02100-pages-style.css|g' "$file"
  sed -i '' 's|/2200-quality-assurance/2200-pages-style.css|/02200-quality-assurance/02200-pages-style.css|g' "$file"
  sed -i '' 's|/2250-quality-control/2250-pages-style.css|/02250-quality-control/02250-pages-style.css|g' "$file"
  sed -i '' 's|/2400-safety/2400-pages-style.css|/02400-safety/02400-pages-style.css|g' "$file"
  sed -i '' 's|/2500-security/2500-pages-style.css|/02500-security/02500-pages-style.css|g' "$file"
  sed -i '' 's|/3000-landscaping/3000-pages-style.css|/03000-landscaping/03000-pages-style.css|g' "$file"
  sed -i '' 's|/3010-email-management/3010-pages-style.css|/03010-email-management/03010-pages-style.css|g' "$file"
done

echo "✅ Critical fixes applied!"
echo "Fixed:"
echo "- JavaScript function naming errors in chatbot files"
echo "- Modal context exports"
echo "- Remaining CSS import paths"
echo ""
echo "Note: Many chatbot files and CSS files still need to be created."
echo "The build should now have fewer critical errors."
