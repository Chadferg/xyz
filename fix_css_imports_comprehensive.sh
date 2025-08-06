#!/bin/bash

# Comprehensive CSS import fix script
echo "🔧 Fixing all CSS import issues comprehensively..."

# Fix any files that still have 4-digit or 6-digit prefixes
find client/src/common/css -name "*.css" -type f | while read file; do
    if grep -q "0200-all-components\.css\|000200-all-components\.css\|0200-all-base\.css\|000200-all-base\.css" "$file"; then
        echo "Fixing: $file"
        
        # Fix 4-digit to 5-digit
        perl -i -pe 's/0200-all-components\.css/00200-all-components.css/g' "$file"
        perl -i -pe 's/0200-all-base\.css/00200-all-base.css/g' "$file"
        
        # Fix 6-digit to 5-digit (in case of double replacement)
        perl -i -pe 's/000200-all-components\.css/00200-all-components.css/g' "$file"
        perl -i -pe 's/000200-all-base\.css/00200-all-base.css/g' "$file"
    fi
done

echo "✅ All CSS import fixes completed!"

# Final verification
echo ""
echo "🔍 Final verification:"
wrong_imports=$(find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css\|000200-all-components\.css" {} \; | wc -l)
echo "Files with wrong imports: $wrong_imports"

correct_imports=$(find client/src/common/css -name "*.css" -type f -exec grep -l "00200-all-components\.css" {} \; | wc -l)
echo "Files with correct imports: $correct_imports"

if [ "$wrong_imports" -eq 0 ]; then
    echo "🎉 All CSS import issues resolved!"
else
    echo "⚠️  Some files still need fixing:"
    find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css\|000200-all-components\.css" {} \;
fi
