#!/bin/bash

echo "🔧 GitHub App Integration Setup Helper"
echo "======================================"
echo ""
echo "To fix the GitHub sync error, you need to get the actual private key from GitHub:"
echo ""
echo "1. Go to: https://github.com/settings/apps"
echo "2. Find your GitHub App (ID: 1640692)"
echo "3. Click on the app name to open settings"
echo "4. Scroll to 'Private keys' section"
echo "5. Click 'Generate a private key'"
echo "6. Download the .pem file (usually goes to ~/Downloads/)"
echo "7. Open the .pem file on Mac using one of these methods:"
echo "   • TextEdit: Right-click → Open With → TextEdit"
echo "   • Terminal: cat ~/Downloads/your-app-name.*.pem"
echo "   • VS Code: code ~/Downloads/your-app-name.*.pem"
echo "8. Copy ALL content (including -----BEGIN/END----- lines)"
echo "9. Run this script with the private key as argument:"
echo ""
echo "   ./setup-github-integration.sh \"-----BEGIN RSA PRIVATE KEY-----"
echo "   [your private key content here]"
echo "   -----END RSA PRIVATE KEY-----\""
echo ""

if [ $# -eq 0 ]; then
    echo "❌ No private key provided. Please follow the steps above."
    exit 1
fi

PRIVATE_KEY="$1"

# Validate the private key format
if [[ ! "$PRIVATE_KEY" == *"-----BEGIN"* ]] || [[ ! "$PRIVATE_KEY" == *"-----END"* ]]; then
    echo "❌ Invalid private key format. Make sure to include the full key with BEGIN/END markers."
    exit 1
fi

if [[ "$PRIVATE_KEY" == *"SHA256:"* ]]; then
    echo "❌ This appears to be a fingerprint, not the actual private key."
    echo "   Please copy the full private key content from the .pem file."
    exit 1
fi

echo "✅ Private key format looks valid. Updating .env file..."

# Backup current .env
cp .env .env.backup.$(date +%Y%m%d_%H%M%S)

# Update .env file
cat > .env.temp << EOF
NODE_ENV=development
LOCAL_MODE=true
API_PORT=3060
REACT_APP_API_BASE_URL=http://localhost:3060
SUPABASE_URL=https://mseizswoiwyewsidknta.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0
PG_HOST=localhost
PG_USER=your_pg_user
PG_PASSWORD=your_pg_password
PG_DATABASE=your_pg_database
PG_PORT=5432
# Flowise Configuration
DEBUG=flowise:*
FLOWISE_URL=https://flowise-l8hx.onrender.com
FLOWISE_API_KEY=OH/B2Q3LuEryNcP1ogl4x1aF9yWWxP6eBP64/93hjWw=

# OpenAI Configuration
OPENAI_API_KEY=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

# Cohere Configuration
COHERE_API_KEY=mVpI4CPZVQRtWjnSTKcTHL8l6N15hWHpNRc6GJZc

# GitHub App Configuration
GITHUB_APP_ID=1640692
GITHUB_APP_PRIVATE_KEY="$PRIVATE_KEY"
GITHUB_APP_CLIENT_ID=Iv23liLNg0A27ZNdZTJ2
GITHUB_APP_CLIENT_SECRET=1a23145bb2b895814447cb14bf29591ffa6744f3
GITHUB_APP_INSTALLATION_ID=76871008
GITHUB_ORG=Construct-AI-primary
GITHUB_REPO=construct_ai
EOF

mv .env.temp .env

echo "✅ GitHub integration configured successfully!"
echo "📁 Backup saved as: .env.backup.$(date +%Y%m%d_%H%M%S)"
echo "🔄 Please restart your server to apply changes:"
echo "   cd server && npm start"
echo ""
echo "🧪 Test the integration by visiting:"
echo "   http://localhost:3060/00180-contributor-hub"
echo "   and clicking 'Sync with GitHub'"
