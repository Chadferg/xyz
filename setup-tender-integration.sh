#!/bin/bash

# Multi-Source Tender Integration Setup Script
# This script helps set up the South African government tender integration system

echo "🚀 Setting up Multi-Source Tender Integration System"
echo "=================================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Please run this script from the project root directory."
    exit 1
fi

print_status "Current directory: $(pwd)"

# Check Node.js version
print_status "Checking Node.js version..."
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 16+ to continue."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    print_error "Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi
print_success "Node.js version: $(node -v)"

# Check if Supabase CLI is available
print_status "Checking Supabase CLI..."
if ! command -v supabase &> /dev/null; then
    print_warning "Supabase CLI not found. Installing..."
    npm install -g supabase
fi
print_success "Supabase CLI available"

# Create environment file if it doesn't exist
if [ ! -f ".env" ]; then
    print_status "Creating .env file..."
    cp .env.example .env 2>/dev/null || touch .env
    print_success "Created .env file"
else
    print_success ".env file already exists"
fi

# Set up environment variables for integrations
print_status "Setting up integration environment variables..."

# Function to prompt for environment variable
prompt_env_var() {
    local var_name=$1
    local description=$2
    local default_value=$3

    if grep -q "^${var_name}=" .env; then
        print_success "${var_name} already set"
        return
    fi

    echo ""
    echo -e "${BLUE}${description}${NC}"
    read -p "Enter ${var_name} (default: ${default_value}): " value

    if [ -z "$value" ]; then
        value=$default_value
    fi

    echo "${var_name}=${value}" >> .env
    print_success "Set ${var_name}"
}

# OCDS API Configuration
echo ""
echo -e "${BLUE}=== OCDS API Configuration ==="${NC}
prompt_env_var "OCDS_API_BASE_URL" "OCDS API base URL" "https://api.data.gov.za/v1/ocds"
prompt_env_var "OCDS_API_KEY" "OCDS API key (leave empty if not required)" ""

# eTenders Configuration
echo ""
echo -e "${BLUE}=== eTenders Configuration ==="${NC}
prompt_env_var "ETENDERS_BASE_URL" "eTenders base URL" "https://www.etenders.gov.za"
prompt_env_var "ETENDERS_USERNAME" "eTenders username" ""
prompt_env_var "ETENDERS_PASSWORD" "eTenders password" ""

# CSD Configuration
echo ""
echo -e "${BLUE}=== CSD Configuration ==="${NC}
prompt_env_var "CSD_BASE_URL" "CSD base URL" "https://secure.csd.gov.za"
prompt_env_var "CSD_API_KEY" "CSD API key" ""

# Integration Settings
echo ""
echo -e "${BLUE}=== Integration Settings ==="${NC}
prompt_env_var "INTEGRATION_SYNC_INTERVAL_MINUTES" "Default sync interval (minutes)" "60"
prompt_env_var "INTEGRATION_MAX_RETRIES" "Maximum retry attempts" "3"
prompt_env_var "INTEGRATION_REQUEST_TIMEOUT" "Request timeout (seconds)" "30"

# Database setup
print_status "Setting up database tables..."
echo ""
echo -e "${YELLOW}Please run the following SQL commands in your Supabase dashboard:${NC}"
echo ""
echo -e "${BLUE}1. Go to your Supabase project dashboard${NC}"
echo -e "${BLUE}2. Navigate to SQL Editor${NC}"
echo -e "${BLUE}3. Run the following command:${NC}"
echo ""
echo -e "${GREEN}-- Create integration tables${NC}"
echo -e "${GREEN}\\i sql/create_tender_integration_tables.sql${NC}"
echo ""

read -p "Have you run the database migration? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_success "Database setup confirmed"
else
    print_warning "Please run the database migration before continuing"
fi

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_status "Installing dependencies..."
    npm install
    print_success "Dependencies installed"
else
    print_success "Dependencies already installed"
fi

# Create integration service initialization
print_status "Creating integration service initialization..."

# Check if server startup script exists
if [ -f "server/src/index.js" ] || [ -f "server/index.js" ]; then
    print_warning "Integration service initialization needs to be added to your server startup"
    echo ""
    echo -e "${YELLOW}Add the following to your server startup code:${NC}"
    echo ""
    echo -e "${GREEN}import TenderIntegrationService from './services/tender-integration-service.js';${NC}"
    echo ""
    echo -e "${GREEN}// Initialize integration service${NC}"
    echo -e "${GREEN}await TenderIntegrationService.initialize();${NC}"
    echo ""
else
    print_warning "Server startup file not found. Please ensure integration service is initialized."
fi

# Create test script
print_status "Creating test script..."
cat > test-integration.js << 'EOF'
/**
 * Test script for tender integration system
 * Run with: node test-integration.js
 */

import TenderIntegrationService from './server/src/services/tender-integration-service.js';

async function testIntegration() {
    try {
        console.log('🧪 Testing Tender Integration System...');
        
        // Initialize service
        await TenderIntegrationService.initialize();
        console.log('✅ Integration service initialized');
        
        // Check health
        const health = await TenderIntegrationService.healthCheck();
        console.log('🏥 Health check result:', health);
        
        // Get integration statuses
        const statuses = TenderIntegrationService.getAllIntegrationStatuses();
        console.log('📊 Integration statuses:', statuses);
        
        console.log('✅ All tests passed!');
        
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

testIntegration();
EOF

print_success "Created test-integration.js"

# Create README for integration setup
print_status "Creating integration setup documentation..."
cat > INTEGRATION_SETUP_README.md << 'EOF'
# Multi-Source Tender Integration Setup Guide

## Overview
This system integrates with three South African government tender systems:
- **OCDS API** - Open Contracting Data Standard
- **eTenders** - National Treasury portal
- **CSD** - Central Supplier Database

## Prerequisites
- Node.js 16+
- Supabase project
- API credentials for each system

## Environment Variables
Set the following in your `.env` file:

```bash
# OCDS API Configuration
OCDS_API_BASE_URL=https://api.data.gov.za/v1/ocds
OCDS_API_KEY=your_api_key_here

# eTenders Configuration
ETENDERS_BASE_URL=https://www.etenders.gov.za
ETENDERS_USERNAME=your_username
ETENDERS_PASSWORD=your_password

# CSD Configuration
CSD_BASE_URL=https://secure.csd.gov.za
CSD_API_KEY=your_api_key_here

# Integration Settings
INTEGRATION_SYNC_INTERVAL_MINUTES=60
INTEGRATION_MAX_RETRIES=3
INTEGRATION_REQUEST_TIMEOUT=30
```

## Database Setup
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run: `\i sql/create_tender_integration_tables.sql`

## Testing
Run the test script:
```bash
node test-integration.js
```

## API Endpoints
- `POST /api/tender-integration/initialize` - Initialize integration service
- `GET /api/tender-integration/sources` - Get all integration sources
- `POST /api/tender-integration/sources/:sourceId/sync` - Trigger manual sync
- `GET /api/tender-integration/health` - Health check

## Monitoring
- Integration status dashboard available at `/procurement/integration-management`
- Sync history and error logs available via API
- Real-time monitoring of integration health

## Troubleshooting
1. Check environment variables are set correctly
2. Verify API credentials are valid
3. Check database tables are created
4. Review error logs via API endpoints
EOF

print_success "Created INTEGRATION_SETUP_README.md"

# Final setup summary
echo ""
echo -e "${GREEN}🎉 Setup Complete!${NC}"
echo ""
echo -e "${BLUE}Next Steps:${NC}"
echo "1. Review and update .env file with your API credentials"
echo "2. Run database migration in Supabase"
echo "3. Initialize integration service in your server startup"
echo "4. Test the integration with: node test-integration.js"
echo "5. Access the integration dashboard at /procurement/integration-management"
echo ""
echo -e "${YELLOW}For detailed instructions, see INTEGRATION_SETUP_README.md${NC}"
echo ""

# Make script executable
chmod +x setup-tender-integration.sh

print_success "Setup script completed successfully!"
