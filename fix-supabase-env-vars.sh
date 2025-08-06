#!/bin/bash

# Script to replace SUPABASE_SERVICE_KEY with SUPABASE_SERVICE_ROLE_KEY in all JavaScript files

echo "Fixing SUPABASE_SERVICE_KEY references in JavaScript files..."

# Find all .js files and replace SUPABASE_SERVICE_KEY with SUPABASE_SERVICE_ROLE_KEY
find . -name "*.js" -type f -exec sed -i '' 's/SUPABASE_SERVICE_KEY/SUPABASE_SERVICE_ROLE_KEY/g' {} +

echo "Replacement complete!"

# Show a summary of files that were changed
echo "Files that contained SUPABASE_SERVICE_KEY references:"
find . -name "*.js" -type f -exec grep -l "SUPABASE_SERVICE_ROLE_KEY" {} +

echo "Done!"
