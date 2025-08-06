#!/bin/bash

# Check if we're on the Render server
if [ -d "/opt/render" ]; then
    # We're on the Render server, use the correct path
    cd /opt/render/project/src
else
    # We're on a local machine, use the original path
    cd /Users/_PropAI/simandou-ai-bundle
fi

# Check if there are any changes
if [[ -z $(git status -s) ]]; then
    echo "No changes to commit."
    exit 0
fi

# Stage all changes
git add .

# Commit changes with a timestamp
git commit -m "Automated update: $(date)"

# Push changes to the server
git push origin main

echo "Changes have been pushed to the server."