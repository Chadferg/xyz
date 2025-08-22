# Travel Templates Import Guide

## 1. Import SQL Script
```bash
# Execute the import script using the SQL file
psql "postgresql://[username]:[password]@[host]:[port]/[database]" -f import-travel-templates.sql
```

## 2. Verify Import
Check Supabase `travel_templates` table to confirm all 3 templates appear:
- Business Class - International
- Heavy Equipment Transport 
- Multi-Site Inspection

## 3. Restart Dev Server
```bash
# If server is running, restart to refresh templates
./build_and_serve.sh
```

The templates will now be available in the "Manage Templates" modal of the Travel Arrangements page.
