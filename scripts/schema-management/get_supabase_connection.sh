#!/bin/bash
# Script to get the correct Supabase database connection string

echo "🔧 SUPABASE CONNECTION HELPER"
echo "================================"
echo ""

# Check if .env file has Supabase credentials
if [ -f ".env" ]; then
    echo "📄 .env file found"
    SUPABASE_URL=$(grep "SUPABASE_URL" .env | cut -d'=' -f2- | sed 's/^"//' | sed 's/"$//')
    SUPABASE_SERVICE_KEY=$(grep "SUPABASE_SERVICE_KEY" .env | cut -d'=' -f2- | sed 's/^"//' | sed 's/"$//')

    if [ -n "$SUPABASE_URL" ] && [ -n "$SUPABASE_SERVICE_KEY" ]; then
        echo "✅ Supabase credentials found"
        echo "📍 Project URL: $SUPABASE_URL"
        echo "🔑 Service key length: ${#SUPABASE_SERVICE_KEY} characters"
        echo ""

        # Extract project ID from URL
        PROJECT_ID=$(echo "$SUPABASE_URL" | sed 's|https://||' | sed 's|\.supabase\.co||')
        echo "🆔 Project ID: $SUPABASE_PROJECT"

        echo ""
        echo "🔗 Connection Options:"
        echo ""

        # Option 1: Standard Supabase direct connection
        DATABASE_URL_STANDARD="postgresql://postgres:$SUPABASE_SERVICE_KEY@db.$PROJECT_ID.supabase.co:5432/postgres"
        echo "📋 Option 1: Standard Supabase"
        echo "DATABASE_URL=\"$DATABASE_URL_STANDARD\""
        echo ""

        # Option 2: Pooled connection (may work better for some networks)
        DATABASE_URL_POOLED="postgresql://postgres.$PROJECT_ID:$SUPABASE_SERVICE_KEY@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
        echo "📋 Option 2: Pooled Connection"
        echo "DATABASE_URL=\"$DATABASE_URL_POOLED\""
        echo ""

        # Option 3: Reference connection
        DATABASE_URL_REF="postgresql://postgres.[your-actual-connection]:[password]@[host]:5432/postgres"
        echo "📋 Option 3: Manual Connection"
        echo "Check your Supabase Dashboard → Settings → Database → Connection String"
        echo ""

        echo "🔧 Test Commands:"
        echo ""
        echo "# Test Standard Connection:"
        echo "export DATABASE_URL=\"$DATABASE_URL_STANDARD\""
        echo "psql \"\$DATABASE_URL\" -c \"SELECT count(*) FROM information_schema.tables WHERE table_schema='public';\""
        echo ""

        echo "# Test Pooled Connection:"
        echo "export DATABASE_URL=\"$DATABASE_URL_POOLED\""
        echo "psql \"\$DATABASE_URL\" -c \"SELECT count(*) FROM information_schema.tables WHERE table_schema='public';\""
        echo ""

        echo "# Extract Schema (once connection works):"
        echo "cd docs/schema"
        echo "pg_dump --schema-only --no-owner --clean --format=p --file=current-live-schema.sql \"\$DATABASE_URL\""
        echo ""

    else
        echo "❌ Supabase credentials not found in .env"
        echo "File contents preview:"
        head -5 .env
        exit 1
    fi

else
    echo "❌ .env file not found in current directory"
    echo "Please navigate to your project root or create .env file"
    exit 1
fi

echo ""
echo "💡 Tips:"
echo "1. Try Option 1 first (standard)"
echo "2. If it fails, try Option 2 (pooled)"
echo "3. If both fail, get the exact connection string from:"
echo "   Supabase Dashboard → Settings → Database → Connection String"
echo ""

echo "🎯 Expected Result:"
echo "When connected, you should see something like:"
echo "'public | [table_name] | BASE TABLE' repeated 200+ times"
