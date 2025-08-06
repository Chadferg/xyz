#!/bin/bash

echo "🔧 Fixing remaining syntax errors..."

# Fix UpsertUrlModal
echo "Fixing UpsertUrlModal..."
sed -i '' 's/      \/\/ Use actual URL import API endpoint/      \/\/ Use actual URL import API endpoint\n      const response = await fetch("\/api\/url\/import", {/g' client/src/pages/00435-contracts-post-award/components/modals/00435-02-UpsertUrlModal.js

# Fix CorrespondenceReplyModal
echo "Fixing CorrespondenceReplyModal..."
sed -i '' 's/    try {/    try {\n      const response = await fetch("\/api\/correspondence\/reply", {/g' client/src/pages/00435-contracts-post-award/components/modals/00435-03-CorrespondenceReplyModal.js

# Fix DocumentUploadModal
echo "Fixing DocumentUploadModal..."
sed -i '' 's/    const endpoint = makeSearchable/    const endpoint = makeSearchable\n      ? `${apiUrl}\/api\/documents\/upload-searchable`/g' client/src/pages/00900-document-control/components/modals/00900-DocumentUploadModal.js

# Fix quantity surveying modals
echo "Fixing quantity surveying modals..."
for file in client/src/pages/02025-quantity-surveying/components/modals/02025-Upsert*.js; do
    if [ -f "$file" ]; then
        echo "Fixing $file..."
        sed -i '' 's/    \/\/ --- Construct Flowise Endpoint ---/    \/\/ --- Construct Flowise Endpoint ---\n    const flowiseEndpoint = chatbot_id\n      ? `${flowiseBaseUrl}\/api\/v1\/prediction\/${chatbot_id}`/g' "$file"
    fi
done

# Fix chatbot files
echo "Fixing chatbot files..."
for file in client/src/pages/00900-document-control/components/chatbots/0900-*.js; do
    if [ -f "$file" ]; then
        echo "Fixing $file..."
        # Fix the function call syntax error
        sed -i '' 's/    };/    });\n    \/\/ End of function/g' "$file"
    fi
done

echo "✅ Syntax errors fixed!"
