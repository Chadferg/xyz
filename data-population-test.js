#!/usr/bin/env node

// Test Data Population for Template Creation
// This script verifies the data is ready and tests the API endpoints

import 'dotenv/config';

const API_BASE = 'http://localhost:3060';

async function testAPI(endpoint, method = 'GET', body = null) {
  const url = `${API_BASE}${endpoint}`;
  console.log(`${method} ${endpoint}`);

  const options = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json();
    console.log(`  ✅ ${response.status}: ${data.length || 'OK'} items`);
    return { response, data };
  } catch (error) {
    console.log(`  ❌ Error: ${error.message}`);
    return { error };
  }
}

async function runDataTests() {
  console.log('🧪 Testing Template Creation Data Population...\n');

  // Test disciplines endpoint
  console.log('1. Testing disciplines endpoint...');
  await testAPI('/api/disciplines');

  // Test pages endpoint (used as disciplines)
  console.log('\n2. Testing pages endpoint...');
  await testAPI('/api/pages');

  // Test template categories endpoint
  console.log('\n3. Testing template categories...');
  await testAPI('/api/template-categories');

  // Test governance templates endpoint
  console.log('\n4. Testing governance templates...');
  await testAPI('/api/governance-templates');

  console.log('\n🎯 Summary:');
  console.log('   Check http://localhost:3001 for the populated Template Creation page');
  console.log('   The page should display categories for each discipline with mock data');

  console.log('\n📊 Expected Results:');
  console.log('   - Disciplines: 23 engineering disciplines');
  console.log('   - Categories: 72 categories (3 per discipline)');
  console.log('   - Templates: 17+ comprehensive templates');
  console.log('   - Filter dropdowns should be populated');
}

runDataTests();
