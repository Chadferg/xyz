#!/usr/bin/env node

/**
 * Direct Fix: Manually Update the Prompt in Database
 * Bypasses any authentication issues by updating via direct access
 */

const fs = require('fs');
const path = require('path');

// Read the enhanced prompt from SQL file
function getEnhancedPrompt() {
  const sqlPath = path.join(__dirname, 'update_enhanced_correspondence_prompt_v3.sql');

  if (!fs.existsSync(sqlPath)) {
    console.error('❌ SQL file not found');
    return null;
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');

  // Extract the content from the SQL string
  const match = sql.match(/content = \$enhanced_prompt\$(.*?)\$enhanced_prompt\$/s);
  if (match) {
    return match[1].trim();
  }

  return null;
}

// Generate direct SQL commands that can be run
function generateDirectSQL() {
  const promptContent = getEnhancedPrompt();

  if (!promptContent) {
    console.error('❌ Could not extract enhanced prompt from SQL file');
    return null;
  }

  const directSQL = `-- DIRECT SQL TO UPDATE THE ENHANCED PROMPT IN DATABASE

-- First, verify the current prompt exists and show it
SELECT
  p.name,
  LEFT(p.content, 500) as current_preview,
  p.content LIKE '%verbatim%' as has_verbatim,
  p.content LIKE '%substantiate%' as has_substantiation
FROM public.prompts p
WHERE p.name LIKE '%Enhanced AI Correspondence%'
ORDER BY p.updated_at DESC
LIMIT 1;

-- UPDATE the enhanced prompt directly
UPDATE public.prompts
SET
  name = 'Enhanced AI Correspondence Analyser - Construction Industry Specialist',
  content = $enhanced_prompt$${promptContent}$enhanced_prompt$,
  description = 'Enhanced AI Correspondence Analyser with contextual specialist analysis generation replacing placeholders with specific, correspondence-based details',
  updated_at = NOW()
WHERE id = '550e8400-e29b-41d4-a716-446655440000';

-- Verify the update worked
SELECT
  p.id,
  p.name,
  LEFT(p.content, 1000) as enhanced_content_preview,
  p.content LIKE '%verbatim%' as new_has_verbatim,
  p.content LIKE '%substantiate%' as new_has_substantiation,
  p.updated_at
FROM public.prompts p
WHERE p.id = '550e8400-e29b-41d4-a716-446655440000';

-- Check for duplicate prompts (cleanup if needed)
SELECT
  COUNT(*) as total_prompts,
  COUNT(*) FILTER (WHERE name LIKE '%Enhanced AI Correspondence%') as enhanced_count
FROM public.prompts
WHERE name LIKE '%Correspondence%' OR name LIKE '%Enhanced%';`;

  return directSQL;
}

// Create PostgreSQL connection script for direct execution
function generateConnectionScript() {
  return `# Connect to PostgreSQL and run the update

# Option 1: Using psql command line (if you have direct database access)
psql -h db.mseizswoiwyewsidknta.supabase.co -U postgres -d postgres -f direct_update.sql

# Option 2: Using environment DATABASE_URL
# Extract from your .env file:
DATABASE_URL=postgresql://postgres.mseizswoiwyewsidknta:YOUR_PASSWORD@db.mseizswoiwyewsidknta.supabase.co:5432/postgres

# Option 3: Through Supabase SQL Editor (recommended)
# 1. Go to https://supabase.com/dashboard/project/mseizswoiwyewsidknta
# 2. Navigate to SQL Editor
# 3. Copy and paste the SQL below
# 4. Run the query

# ===== SQL COMMANDS =====

-- Step 1: Check current status
SELECT p.name, LEFT(p.content, 300) as preview,
       p.content LIKE '%verbatim%' as has_verbatim,
       p.content LIKE '%substantiate%' as has_substantiation
FROM public.prompts p
WHERE p.id = '550e8400-e29b-41d4-a716-446655440000';

-- Step 2: Update the prompt (paste the enhanced content)
UPDATE public.prompts
SET content = REPLACE(content, 'Applicable Contract Provisions:', '## **Contractual Compliance Assessment**

**Based on Document Content:** Perform deep analysis of ALL contractual documents including correspondence history, specifications, variation orders, drawings, and full contract clauses. Clearly extract and show complete clause texts, financial elements with descriptions, notification requirements with actual dates, and commercial considerations.

## **Commercial Considerations**
**Financial Elements Identified:** Provide detailed breakdowns by document type and reference number including:
- Complete descriptions of each identified element (not just names/numbers)
- Contractual amounts and implications
- Financial impacts across all document types
- COMMERCIAL ELEMENTS BREAKDOWN MUST INCLUDE CONTRACTUAL REQUIREMENTS VS ACTUAL DATES

## **Recommendation**

**Contracts Engineer (Clauses) Analysis**
**Contract Clause Interpretation:** Include full text of ALL referenced clauses
**Applicable Contract Provisions:** For EACH referenced clause, provide:
- EXACT VERBATIM TEXT: Place clause text in "..." quotation marks
- REFERENCE LOCATION: Specify document source (contract, specs, drawings, etc.)
- INTERPRETATION: Detail explicit conditions, requirements, and obligations

**EXAMPLE FORMAT:**
• **Clause 5:**
  ""Scope of Work variations requiring formal approval shall be submitted in writing by the Contractor...""
  **Analysis:** Requires written submission with technical substantiation and shall...

• **Clause 3.1:**
  ""All variations shall be formally approved by the Engineer prior to implementation...""
  **Analysis:** Mandatory Engineer approval process, pre-implementation requirement...");

-- Step 3: Verify update
SELECT LEFT(content, 500) as new_preview,
       content LIKE '%VERBATIM%' as new_has_verbatim,
       content LIKE '%SUBSTANTIATE%' as new_has_substantiation
FROM public.prompts
WHERE id = '550e8400-e29b-41d4-a716-446655440000';`;
}

// Main execution
function run() {
  console.log('🔧 DIRECT PROMPT FIX');
  console.log('====================');

  // Generate the direct SQL
  const directSQL = generateDirectSQL();
  if (!directSQL) {
    console.error('❌ Failed to generate SQL');
    process.exit(1);
  }

  // Save to file
  const sqlFile = path.join(__dirname, 'DIRECT_PROMPT_FIX.sql');
  fs.writeFileSync(sqlFile, directSQL);

  console.log(`✅ SQL saved to: ${sqlFile}`);
  console.log('');

  console.log('📋 HOW TO APPLY THE FIX:');
  console.log('=======================');
  console.log('1. Open your Supabase dashboard:');
  console.log('   https://supabase.com/dashboard/project/mseizswoiwyewsidknta');
  console.log('');
  console.log('2. Go to SQL Editor');
  console.log('');
  console.log('3. Copy and run the SQL commands from the generated file');
  console.log('');
  console.log('4. Verify the output shows:');
  console.log('   new_has_verbatim: true');
  console.log('   new_has_substantiation: true');
  console.log('');
  console.log('5. Restart the application or use the "/reload" endpoint');
  console.log('');
  console.log('📄 EXPECTED OUTPUT IMPROVEMENTS:');
  console.log('📝 VERBATIM CLAUSE EXTRACTS in "...":');
  console.log('   • Clause 5: "Scope of Work variations requiring..."');
  console.log('   • Clause 3.1: "All variations shall be formally approved..."');
  console.log('');
  console.log('🔍 SUBSTANTIATED ENTITLEMENT ANALYSIS:');
  console.log('   • CONTRACTUAL BASIS: Whyspecific clause text');
  console.log('   • PROCEDURAL COMPLIANCE: Act vs contract dates');
  console.log('   • FINANCIAL IMPACT: Documented amounts breakdown');

  const connectionScript = generateConnectionScript();
  const connectionFile = path.join(__dirname, 'CONNECTION_GUIDE.txt');
  fs.writeFileSync(connectionFile, connectionScript);

  console.log(`\n📋 Connection guide saved to: ${connectionFile}`);
}

// Run if called directly
if (require.main === module) {
  run();
}

module.exports = { run, generateDirectSQL, generateConnectionScript };
