#!/bin/bash

# Update all server files to use 'organizations' instead of 'organisations'

echo "🔄 Updating server files to use 'organizations' table name..."

# Update the main organisations controller
if [ -f "server/src/controllers/organisations.js" ]; then
    echo "📝 Updating organisations.js controller..."
    sed -i '' 's/\.from('\''organisations'\'')/\.from('\''organizations'\'')/g' server/src/controllers/organisations.js
    sed -i '' 's/organisations:/organizations:/g' server/src/controllers/organisations.js
    sed -i '' 's/organisations\b/organizations/g' server/src/controllers/organisations.js
fi

# Update other files that reference the organisations table
echo "📝 Updating other server files..."

# Update process routes
if [ -f "server/src/routes/process-routes.js" ]; then
    sed -i '' 's/\.from('\''organisations'\'')/\.from('\''organizations'\'')/g' server/src/routes/process-routes.js
fi

# Update discipline document paths routes
if [ -f "server/src/routes/discipline-document-paths-routes.js" ]; then
    sed -i '' 's/user_organisations/user_organizations/g' server/src/routes/discipline-document-paths-routes.js
    sed -i '' 's/organisation_id/organization_id/g' server/src/routes/discipline-document-paths-routes.js
fi

# Update AI document analysis controller
if [ -f "server/src/controllers/aiDocumentAnalysisController.js" ]; then
    sed -i '' 's/\.from('\''organisations'\'')/\.from('\''organizations'\'')/g' server/src/controllers/aiDocumentAnalysisController.js
fi

# Update API process index
if [ -f "server/api/process/index.js" ]; then
    sed -i '' 's/\.from('\''organisations'\'')/\.from('\''organizations'\'')/g' server/api/process/index.js
fi

# Update section creator
if [ -f "server/src/routes/section-creator.js" ]; then
    sed -i '' 's/org-organisations-/org-organizations-/g' server/src/routes/section-creator.js
    sed -i '' 's/Organisations -/Organizations -/g' server/src/routes/section-creator.js
fi

echo "✅ Server files updated successfully!"
echo "📋 Summary of changes:"
echo "   ✓ Updated table references from 'organisations' to 'organizations'"
echo "   ✓ Updated column references from 'organisation_id' to 'organization_id'"
echo "   ✓ Updated user table from 'user_organisations' to 'user_organizations'"
echo "   ✓ Updated organization names to use American spelling"
