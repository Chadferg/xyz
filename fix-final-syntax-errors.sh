#!/bin/bash

echo "🔧 Fixing final syntax errors..."

# Fix CorrespondenceReplyModal - malformed fetch call
echo "Fixing CorrespondenceReplyModal..."
sed -i '' 's/      try {/      try {/g' client/src/pages/00435-contracts-post-award/components/modals/00435-03-CorrespondenceReplyModal.js
sed -i '' 's/      const response = await fetch("\/api\/correspondence\/reply", {/      const response = await fetch("\/api\/correspondence\/reply", {\n        method: "POST",\n        body: formData\n      });\n\n      \/\/ Process response/g' client/src/pages/00435-contracts-post-award/components/modals/00435-03-CorrespondenceReplyModal.js

# Fix chatbot files - missing function call structure
echo "Fixing chatbot files..."
for file in client/src/pages/00900-document-control/components/chatbots/0900-*.js; do
    if [ -f "$file" ]; then
        echo "Fixing $file..."
        # Fix the malformed function call
        sed -i '' 's/        });/        });\n      }\n    } catch (error) {\n      console.error("Error:", error);\n    }/g' "$file"
    fi
done

# Fix quantity surveying modals - malformed try blocks
echo "Fixing quantity surveying modals..."
for file in client/src/pages/02025-quantity-surveying/components/modals/02025-Upsert*.js; do
    if [ -f "$file" ]; then
        echo "Fixing $file..."
        # Fix the malformed try block
        sed -i '' 's/    \/\/ --- API Call ---/    \/\/ --- API Call ---\n    if (!flowiseEndpoint) {\n      console.warn("Flowise endpoint cannot be constructed because chatbot_id is missing. Skipping API call.");\n      closeModal();\n      return;\n    }/g' "$file"
        sed -i '' 's/    try {/    try {\n      const response = await fetch(flowiseEndpoint, {/g' "$file"
    fi
done

echo "✅ Final syntax errors fixed!"
