#!/bin/bash
# Deployment script for Construct AI application

echo "=== Construct AI Deployment Script ==="
echo "Starting deployment process..."

# Build the application
echo "Building application..."
./build.sh

# Check if build was successful
if [ $? -eq 0 ]; then
    echo "Build successful!"
else
    echo "Build failed. Exiting deployment."
    exit 1
fi

# Commit and push changes
echo "Committing and pushing changes..."
git add .
git commit -m "Deploy updated 00435 Contracts Post-Award page - aligned with 00425 structure"
git push origin main

echo "Deployment completed successfully!"
echo "Changes have been pushed to GitHub and will be automatically deployed."
