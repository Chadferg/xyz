#!/usr/bin/env node

/**
 * Generate Mock Tender Data Script
 * Outputs SQL for creating 10 additional tender records
 */

const fs = require('fs');
const path = require('path');

console.log('📊 MOCK TENDER DATA GENERATOR');
console.log('==============================\n');

try {
  // Read the SQL file
  const sqlFilePath = path.join(__dirname, 'generate_mock_tender_data.sql');
  const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

  console.log('✅ Mock data SQL file loaded successfully');
  console.log('📄 Contains 10 additional tender records\n');

  console.log('📋 INSTRUCTIONS FOR MOCK DATA:');
  console.log('===============================');
  console.log('1. After executing the main schema, run this SQL');
  console.log('2. Copy and paste the SQL content below');
  console.log('3. Execute in Supabase SQL Editor\n');

  console.log('📄 MOCK DATA SQL TO EXECUTE:');
  console.log('============================');
  console.log(sqlContent);
  console.log('============================\n');

  console.log('🎯 WHAT THIS MOCK DATA PROVIDES:');
  console.log('================================');
  console.log('✅ 10 additional tender records:');
  console.log('   - TND-2025-002: Construction Materials Supply');
  console.log('   - TND-2025-003: IT Infrastructure Upgrade');
  console.log('   - TND-2025-004: Security Services Contract');
  console.log('   - TND-2025-005: Office Cleaning Services');
  console.log('   - TND-2025-006: Vehicle Fleet Maintenance');
  console.log('   - TND-2025-007: Solar Panel Installation');
  console.log('   - TND-2025-008: Catering Services Contract');
  console.log('   - TND-2025-009: ERP System Implementation');
  console.log('   - TND-2025-010: Office Furniture Supply');
  console.log('   - TND-2025-011: Digital Marketing Services\n');

  console.log('✅ Tender items for construction materials');
  console.log('✅ Evaluation criteria for multiple tenders');
  console.log('✅ Realistic South African business scenarios\n');

  console.log('📝 TOTAL RECORDS AFTER EXECUTION:');
  console.log('==================================');
  console.log('• 11 tender records (1 from schema + 10 new)');
  console.log('• Multiple tender items');
  console.log('• Evaluation criteria for testing');
  console.log('• Ready for Tender Management page testing\n');

} catch (error) {
  console.error('❌ Error reading mock data file:', error.message);
  process.exit(1);
}
