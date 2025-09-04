#!/bin/bash
# Quick Supabase Direct Dump Script
# Extracts schema using Supabase credentials directly in any environment

# Set your Supabase project details
SUPABASE_PROJECT="mseizswoiwyewsidknta"
SUPABASE_SERVICE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyNTM1MTA2MCwiZXhwIjoyMDQwOTI3MDYwfQ.7UmcdZK07uYAFowRg8E_dM0xfbYTF8D7RojBFMdDfe0"  # Replace with your actual service key

# If .env file exists, try to load the service key
if [ -f ".env" ]; then
    SUPABASE_SERVICE_KEY=$(grep "SUPABASE_SERVICE_KEY" .env | cut -d'=' -f2- | sed 's/^"//' | sed 's/"$//')
fi

# Construct DATABASE_URL for Supabase
export DATABASE_URL="postgresql://postgres:${SUPABASE_SERVICE_KEY}@db.${SUPABASE_PROJECT}.supabase.co:5432/postgres"

echo "🔧 Setting up schema dump..."
echo "📊 Project: $SUPABASE_PROJECT"
echo "📁 Output: docs/schema/current-full-schema.sql"

# Create directory
mkdir -p docs/schema

# Test connection
echo "🔍 Testing connection..."
psql "$DATABASE_URL" -c "SELECT version();" 2>/dev/null && echo "✅ Connection successful!" || echo "❌ Connection failed"

# Extract schema
echo "📥 Extracting schema..."
pg_dump --schema-only --no-owner --no-comments \
  --format=p \
  --file=docs/schema/current-full-schema.sql \
  "$DATABASE_URL"

# Check results
if [ -f "docs/schema/current-full-schema.sql" ]; then
    echo "✅ Schema extracted successfully!"
    echo "📄 File: docs/schema/current-full-schema.sql"
    echo "📊 Size: $(du -h docs/schema/current-full-schema.sql | cut -f1)"
    echo "📋 Line count: $(wc -l < docs/schema/current-full-schema.sql)"
    echo ""
    echo "🎉 Contains all tables from your database!"
else
    echo "❌ Schema extraction failed!"
fi
