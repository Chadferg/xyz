/**
 * Human Resources Prompts Import Script
 * Imports HR analysis prompts into the prompts management system
 * 
 * Usage: node client/src/common/scripts/import-hr-prompts.cjs
 */

const fs = require('fs');
const path = require('path');

// HR analysis prompts data
const hrPrompts = [
  {
    name: "HR Recruitment Assistant Default",
    key: "hr_recruitment_assistant_default",
    type: "chat",
    category: "hr",
    content: "You are an HR recruitment assistant helping with CV screening, candidate evaluation, and recruitment processes. Focus on: technical requirements matching, experience validation, cultural fit assessment, and interview preparation.",
    description: "Default prompt for HR recruitment chat assistant",
    is_active: true,
    tags: ["hr", "recruitment", "cv", "screening", "interview"],
    metadata: {
      temperature: 0.3,
      max_tokens: 1500,
      focus_areas: ["screening", "evaluation", "interview", "recommendations"]
    }
  },
  {
    name: "CV Screening Analysis",
    key: "hr_cv_screening_analysis",
    type: "analysis",
    category: "hr",
    content: "Analyze CVs for specific technical requirements and experience matching. Focus on: skill validation, experience relevance, career progression, and qualification verification. Provide structured candidate comparison.",
    description: "Prompt for detailed CV screening and candidate comparison",
    is_active: true,
    tags: ["hr", "cv", "screening", "analysis", "comparison"],
    metadata: {
      temperature: 0.2,
      max_tokens: 2000,
      focus_areas: ["skills", "experience", "qualifications", "comparison"]
    }
  },
  {
    name: "Interview Question Generator",
    key: "hr_interview_question_generator",
    type: "template",
    category: "hr",
    content: "Generate targeted interview questions for specific positions and experience levels. Focus on: technical competency, behavioral assessment, problem-solving abilities, and cultural fit evaluation.",
    description: "Prompt for generating position-specific interview questions",
    is_active: true,
    tags: ["hr", "interview", "questions", "template", "positions"],
    metadata: {
      temperature: 0.4,
      max_tokens: 1800,
      focus_areas: ["technical", "behavioral", "problem_solving", "cultural_fit"]
    }
  },
  {
    name: "Candidate Evaluation Summary",
    key: "hr_candidate_evaluation_summary",
    type: "analysis",
    category: "hr",
    content: "Provide comprehensive candidate evaluation summaries including: strengths, weaknesses, risk factors, development needs, and hiring recommendations. Use structured rating systems.",
    description: "Prompt for detailed candidate evaluation and recommendation",
    is_active: true,
    tags: ["hr", "evaluation", "summary", "recommendations", "rating"],
    metadata: {
      temperature: 0.2,
      max_tokens: 2500,
      focus_areas: ["strengths", "weaknesses", "risk", "development", "recommendations"]
    }
  },
  {
    name: "Hiring Process Guidance",
    key: "hr_hiring_process_guidance",
    type: "chat",
    category: "hr",
    content: "Guide users through hiring processes including: job posting optimization, candidate communication, interview scheduling, offer negotiation, and onboarding preparation. Provide best practices and compliance advice.",
    description: "Prompt for hiring process guidance and best practices",
    is_active: true,
    tags: ["hr", "hiring", "process", "guidance", "compliance"],
    metadata: {
      temperature: 0.3,
      max_tokens: 2000,
      focus_areas: ["posting", "communication", "interview", "offer", "onboarding"]
    }
  }
];

// Function to generate SQL insert statements
function generateSQL() {
  let sql = `-- HR Analysis Prompts SQL Import
-- Generated on ${new Date().toISOString()}

`;

  hrPrompts.forEach((prompt, index) => {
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
  return JSON.stringify(hrPrompts, null, 2);
}

// Main execution
function main() {
  try {
    // Generate SQL file
    const sqlContent = generateSQL();
    const sqlFilePath = path.join(__dirname, '..', 'data', 'hr-prompts.sql');
    fs.writeFileSync(sqlFilePath, sqlContent);
    console.log(`✅ SQL file generated: ${sqlFilePath}`);

    // Generate JSON file
    const jsonContent = generateJSON();
    const jsonFilePath = path.join(__dirname, '..', 'data', 'hr-prompts.json');
    fs.writeFileSync(jsonFilePath, jsonContent);
    console.log(`✅ JSON file generated: ${jsonFilePath}`);

    console.log('\n📋 HR prompts generated successfully!');
    console.log('📝 Files created:');
    console.log(`   - ${sqlFilePath}`);
    console.log(`   - ${jsonFilePath}`);
    console.log('\n🚀 To import into database, run the SQL file or use the prompts management UI.');

  } catch (error) {
    console.error('❌ Error generating HR prompts:', error.message);
    process.exit(1);
  }
}

// Execute if run directly
if (require.main === module) {
  main();
}

module.exports = { hrPrompts, generateSQL, generateJSON };
