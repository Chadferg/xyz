/**
 * Safety Analysis Prompts Import Script
 * Imports safety analysis prompts into the prompts management system
 * 
 * Usage: node client/src/common/scripts/import-safety-prompts.cjs
 */

const fs = require('fs');
const path = require('path');

// Safety analysis prompts data
const safetyPrompts = [
  {
    name: "Safety Image Analysis Default",
    key: "safety_image_analysis_default",
    type: "analysis",
    category: "safety",
    content: "Analyze these construction images for safety hazards, focusing on: equipment condition, PPE compliance, environmental risks, and regulatory violations. Provide specific recommendations.",
    description: "Default prompt for construction safety image analysis",
    is_active: true,
    tags: ["safety", "construction", "image", "hazards", "ppe"],
    metadata: {
      temperature: 0.3,
      max_tokens: 1500,
      focus_areas: ["equipment", "ppe", "environment", "compliance"]
    }
  },
  {
    name: "Safety Video Analysis Default",
    key: "safety_video_analysis_default",
    type: "analysis",
    category: "safety",
    content: "Analyze this construction video for safety hazards, focusing on: real-time equipment monitoring, PPE compliance verification, environmental safety risks, and procedural violations. Provide timestamped observations.",
    description: "Default prompt for construction safety video analysis",
    is_active: true,
    tags: ["safety", "construction", "video", "hazards", "ppe", "monitoring"],
    metadata: {
      temperature: 0.3,
      max_tokens: 2000,
      focus_areas: ["equipment", "ppe", "environment", "compliance", "monitoring"]
    }
  },
  {
    name: "Equipment Inspection Safety",
    key: "safety_equipment_inspection",
    type: "analysis",
    category: "safety",
    content: "Inspect construction equipment for safety compliance and potential hazards. Focus on: structural integrity, safety features, maintenance status, and operational protocols.",
    description: "Prompt for detailed equipment safety inspection",
    is_active: true,
    tags: ["safety", "equipment", "inspection", "maintenance"],
    metadata: {
      temperature: 0.2,
      max_tokens: 1200,
      focus_areas: ["integrity", "safety_features", "maintenance", "protocols"]
    }
  },
  {
    name: "PPE Compliance Analysis",
    key: "safety_ppe_compliance",
    type: "analysis",
    category: "safety",
    content: "Analyze images for personal protective equipment compliance and violations. Focus on: helmet usage, safety vest compliance, footwear standards, and high-visibility clothing requirements.",
    description: "Prompt for PPE compliance checking",
    is_active: true,
    tags: ["safety", "ppe", "compliance", "personal_protection"],
    metadata: {
      temperature: 0.2,
      max_tokens: 1000,
      focus_areas: ["helmets", "vests", "footwear", "visibility"]
    }
  },
  {
    name: "Hazard Identification",
    key: "safety_hazard_identification",
    type: "analysis",
    category: "safety",
    content: "Identify and classify safety hazards in the construction environment. Focus on: fall risks, electrical hazards, chemical exposure, confined spaces, and general environmental dangers.",
    description: "Prompt for comprehensive hazard identification",
    is_active: true,
    tags: ["safety", "hazards", "risk_assessment", "environment"],
    metadata: {
      temperature: 0.3,
      max_tokens: 1800,
      focus_areas: ["fall_risks", "electrical", "chemical", "confined_spaces", "environmental"]
    }
  }
];

// Function to generate SQL insert statements
function generateSQL() {
  let sql = `-- Safety Analysis Prompts SQL Import
-- Generated on ${new Date().toISOString()}

`;

  safetyPrompts.forEach((prompt, index) => {
    sql += `-- Prompt ${index + 1}: ${prompt.name}
INSERT INTO prompts (
  name,
  key,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  '${prompt.name}',
  '${prompt.key}',
  '${prompt.type}',
  '${prompt.category}',
  '${prompt.content.replace(/'/g, "''")}', -- Escape single quotes
  '${prompt.description}',
  ${prompt.is_active ? 'true' : 'false'},
  '${JSON.stringify(prompt.tags)}',
  '${JSON.stringify(prompt.metadata).replace(/'/g, "''")}' -- Escape single quotes
);

`;
  });

  return sql;
}

// Function to generate JSON data
function generateJSON() {
  return JSON.stringify(safetyPrompts, null, 2);
}

// Main execution
function main() {
  try {
    // Generate SQL file
    const sqlContent = generateSQL();
    const sqlFilePath = path.join(__dirname, '..', 'data', 'safety-prompts.sql');
    fs.writeFileSync(sqlFilePath, sqlContent);
    console.log(`✅ SQL file generated: ${sqlFilePath}`);

    // Generate JSON file
    const jsonContent = generateJSON();
    const jsonFilePath = path.join(__dirname, '..', 'data', 'safety-prompts.json');
    fs.writeFileSync(jsonFilePath, jsonContent);
    console.log(`✅ JSON file generated: ${jsonFilePath}`);

    console.log('\n📋 Safety prompts generated successfully!');
    console.log('📝 Files created:');
    console.log(`   - ${sqlFilePath}`);
    console.log(`   - ${jsonFilePath}`);
    console.log('\n🚀 To import into database, run the SQL file or use the prompts management UI.');

  } catch (error) {
    console.error('❌ Error generating safety prompts:', error.message);
    process.exit(1);
  }
}

// Execute if run directly
if (require.main === module) {
  main();
}

module.exports = { safetyPrompts, generateSQL, generateJSON };
