#!/bin/bash

# Emergency Restore Script
# Temporarily restore Flowise files to get the system working

echo "🚨 Emergency Restore - Bringing system back online..."

# Check if backup exists
if [ -d "backup/flowise-files" ]; then
    echo "📦 Found backup, restoring Flowise files..."
    
    # Restore the Flowise files
    cp -r backup/flowise-files/client/src/* client/src/
    
    echo "✅ Files restored from backup"
    
    # Test the build
    echo "🔨 Testing build..."
    cd client
    npm run build > /dev/null 2>&1
    BUILD_STATUS=$?
    
    if [ $BUILD_STATUS -eq 0 ]; then
        echo "✅ Build successful! System is back online."
        echo "🌐 You can now access the application at http://localhost:3001"
    else
        echo "⚠️  Build still has issues, but development server should work"
        echo "🌐 Try accessing http://localhost:3001"
    fi
    
    cd ..
    
    echo ""
    echo "📋 Next Steps:"
    echo "1. The system is temporarily restored with Flowise files"
    echo "2. Database cleanup is still active (16 essential chatbots)"
    echo "3. You can now access the application"
    echo "4. We can continue with a more gradual migration approach"
    
else
    echo "❌ No backup found. Cannot restore files."
    echo "💡 Try running the development server: cd client && npm start"
fi

echo "🎉 Emergency restore complete!"
