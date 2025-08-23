# Sample Prompts Data

This directory contains sample data for the prompts management system.

## Files

- `sample-prompts-data.json` - Sample prompts data in JSON format
- `import-sample-prompts.js` - Script to import sample data into Supabase

## Sample Data Structure

The sample data includes 10 diverse prompts covering different types and categories:

1. **Code Review Prompt** - Development/coding prompt
2. **Legal Document Analysis** - Legal analysis prompt  
3. **Financial Report Summary** - Finance summary prompt
4. **Project Status Chat Assistant** - Chat assistant prompt
5. **Engineering Design Review** - Engineering review prompt
6. **HR Policy Template Generator** - HR template prompt
7. **Document Processing Assistant** - Document processing prompt
8. **General Inquiry Assistant** - General purpose prompt
9. **Contract Analysis Template** - Legal contract analysis (inactive)
10. **Meeting Minutes Template** - Operations template

## Importing Sample Data

To import the sample data into your Supabase database:

1. **Set Environment Variables**: Copy the `.env.example` file to `.env` and configure your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
   
   Then edit the `.env` file and set your Supabase configuration:
   - `SUPABASE_URL` - Your Supabase project URL
   - `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key (required for server-side operations)

2. Run the import script:
   ```bash
   node server/scripts/import-sample-prompts.js
   ```

**Note**: The `.env` file should be in the root directory of the project (same level as `.env.example`). The import script uses `dotenv` to automatically load these environment variables.

## Data Fields

Each prompt includes the following fields:

- `name` - Display name for the prompt
- `content` - The actual prompt content/template with placeholders
- `description` - Description of what the prompt does
- `organization_id` - Organization this prompt belongs to (can be null)
- `sector_id` - Sector this prompt is associated with (can be null)
- `type` - Type of prompt (coding, analysis, chat, template, etc.)
- `category` - Category for organizing prompts
- `tags` - Array of tags for searching and filtering
- `is_active` - Whether the prompt is active and available for use
- `metadata` - Additional metadata in JSON format

## Placeholder Variables

Many prompts use placeholder variables in the format `{{variable_name}}` that should be replaced with actual values when used:

- `{{code}}` - Code to review
- `{{document}}` - Document content
- `{{report}}` - Financial report
- `{{project_name}}` - Project name
- `{{question}}` - User question
- etc.

## Organizations and Sectors

The sample data uses the following organization and sector IDs that match the mock data in the frontend:

**Organizations:**
- `org-default-uuid` - Default Organization
- `org-epcm-uuid` - EPCM Organization  
- `org-contractor-uuid` - Contractor Organization

**Sectors:**
- `epcm-sector-uuid` - EPCM
- `contractor-sector-uuid` - Contractor
- `legal-sector-uuid` - Legal
- `finance-sector-uuid` - Finance
