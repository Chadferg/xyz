const fs = require('fs');
const path = require('path');

function findFormsInDirectory(dirPath, disciplineCode, disciplineName) {
  const forms = [];

  if (!fs.existsSync(dirPath)) {
    console.log(`Directory not found: ${dirPath}`);
    return forms;
  }

  try {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const item of items) {
      const itemPath = path.join(dirPath, item.name);

      if (item.isDirectory()) {
        // Check for common forms subdirectories
        if (item.name.toLowerCase() === 'forms' ||
            item.name.toLowerCase().includes('form') ||
            item.name.toLowerCase() === 'templates') {

          const formsInDir = fs.readdirSync(itemPath)
            .filter(file => file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx'))
            .map(file => ({
              file_name: file,
              file_path: path.join(itemPath, file),
              discipline_code: disciplineCode,
              discipline_name: disciplineName,
              form_type: item.name,
              full_path: path.relative(process.cwd(), path.join(itemPath, file))
            }));

          forms.push(...formsInDir);
        }

        // Also check recursively for forms directories deeper in the structure
        const nestedForms = findNestedForms(itemPath, disciplineCode, disciplineName);
        forms.push(...nestedForms);
      }
    }
  } catch (error) {
    console.log(`Error reading directory ${dirPath}: ${error.message}`);
  }

  return forms;
}

function findNestedForms(dirPath, disciplineCode, disciplineName) {
  const forms = [];

  try {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });

    for (const item of items) {
      const itemPath = path.join(dirPath, item.name);

      if (item.isDirectory()) {
        if (item.name.toLowerCase() === 'forms' ||
            item.name.toLowerCase().includes('form') ||
            item.name.toLowerCase() === 'templates') {

          const formsInDir = fs.readdirSync(itemPath)
            .filter(file => file.endsWith('.html') || file.endsWith('.js') || file.endsWith('.jsx') || file.endsWith('.ts') || file.endsWith('.tsx'))
            .map(file => ({
              file_name: file,
              file_path: path.join(itemPath, file),
              discipline_code: disciplineCode,
              discipline_name: disciplineName,
              form_type: item.name,
              full_path: path.relative(process.cwd(), path.join(itemPath, file))
            }));

          forms.push(...formsInDir);
        } else {
          // Continue looking deeper
          const deeperForms = findNestedForms(itemPath, disciplineCode, disciplineName);
          forms.push(...deeperForms);
        }
      }
    }
  } catch (error) {
    console.log(`Error reading nested directory ${dirPath}: ${error.message}`);
  }

  return forms;
}

function extractMetaData(formPath) {
  try {
    const content = fs.readFileSync(formPath, 'utf8');

    // Extract title
    const titleMatch = content.match(/<title[^>]*>([^<]+)<\/title>/i) ||
                      content.match(/<h1[^>]*>([^<]+)<\/h1>/i) ||
                      content.match(/document\.title\s*=\s*['"]([^'"]+)['"]/i);

    // Extract description or purpose
    const descMatch = content.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
                     content.match(/purpose:?\s*([^<\n]+)/i) ||
                     content.match(/description:?\s*([^<\n]+)/i);

    // Extract any form fields (inputs, selects, textareas)
    const fieldMatches = content.match(/<(input|select|textarea)[^>]*>/gi) || [];
    const fields = fieldMatches.map(tag => {
      const name = tag.match(/name=["']([^"']+)["']/)?.[1] ||
                   tag.match(/id=["']([^"']+)["']/)?.[1] ||
                   'unnamed';
      return name;
    });

    return {
      title: titleMatch ? titleMatch[1].trim() : path.basename(formPath, path.extname(formPath)),
      description: descMatch ? descMatch[1].trim() : '',
      fields: fields,
      content_length: content.length
    };
  } catch (error) {
    console.log(`Error reading form ${formPath}: ${error.message}`);
    return {
      title: path.basename(formPath, path.extname(formPath)),
      description: '',
      fields: [],
      content_length: 0
    };
  }
}

// Define all discipline folders to check
const disciplineFolders = [
  { code: '00100', name: 'Home', path: 'client/src/pages/00100-home' },
  { code: '00105', name: 'Travel Arrangements', path: 'client/src/pages/00105-travel-arrangements' },
  { code: '00250', name: 'Commercial', path: 'client/src/pages/00250-commercial' },
  { code: '00300', name: 'Construction', path: 'client/src/pages/00300-construction' },
  { code: '00400', name: 'Contracts', path: 'client/src/pages/00400-contracts' },
  { code: '00425', name: 'Contracts Pre-Award', path: 'client/src/pages/00425-contracts-pre-award' },
  { code: '00435', name: 'Contracts Post-Award', path: 'client/src/pages/00435-contracts-post-award' },
  { code: '00800', name: 'Design', path: 'client/src/pages/00800-design' },
  { code: '00825', name: 'Architectural', path: 'client/src/pages/00825-architectural' },
  { code: '00835', name: 'Chemical Engineering', path: 'client/src/pages/00835-chemical-engineering' },
  { code: '00850', name: 'Civil Engineering', path: 'client/src/pages/00850-civil-engineering' },
  { code: '00860', name: 'Electrical Engineering', path: 'client/src/pages/00860-electrical-engineering' },
  { code: '00870', name: 'Mechanical Engineering', path: 'client/src/pages/00870-mechanical-engineering' },
  { code: '00871', name: 'Process Engineering', path: 'client/src/pages/00871-process-engineering' },
  { code: '00875', name: 'Sales', path: 'client/src/pages/00875-sales' },
  { code: '00877', name: 'Sundry', path: 'client/src/pages/00877-sundry' },
  { code: '00880', name: 'Board of Directors', path: 'client/src/pages/00880-board-of-directors' },
  { code: '00882', name: 'Director Construction', path: 'client/src/pages/00882-director-construction' },
  { code: '00883', name: 'Director Contracts', path: 'client/src/pages/00883-director-contracts' },
  { code: '00884', name: 'Director Engineering', path: 'client/src/pages/00884-director-engineering' },
  { code: '00885', name: 'Director HSE', path: 'client/src/pages/00885-director-hse' },
  { code: '00886', name: 'Director Logistics', path: 'client/src/pages/00886-director-logistics' },
  { code: '00888', name: 'Director Procurement', path: 'client/src/pages/00888-director-procurement' },
  { code: '00889', name: 'Director Finance', path: 'client/src/pages/00889-director-finance' },
  { code: '00890', name: 'Director Projects', path: 'client/src/pages/00890-director-projects' },
  { code: '00895', name: 'Director Project', path: 'client/src/pages/00895-director-project' },
  { code: '00900', name: 'Document Control', path: 'client/src/pages/00900-document-control' },
  { code: '01000', name: 'Environmental', path: 'client/src/pages/01000-environmental' },
  { code: '01100', name: 'Ethics', path: 'client/src/pages/01100-ethics' },
  { code: '01200', name: 'Finance', path: 'client/src/pages/01200-finance' },
  { code: '01300', name: 'Governance', path: 'client/src/pages/01300-governance' },
  { code: '01400', name: 'Health', path: 'client/src/pages/01400-health' },
  { code: '01500', name: 'Human Resources', path: 'client/src/pages/01500-human-resources' },
  { code: '01600', name: 'Local Content', path: 'client/src/pages/01600-local-content' },
  { code: '01700', name: 'Logistics', path: 'client/src/pages/01700-logistics' },
  { code: '01750', name: 'Legal', path: 'client/src/pages/01750-legal' },
  { code: '01800', name: 'Operations', path: 'client/src/pages/01800-operations' },
  { code: '01900', name: 'Procurement', path: 'client/src/pages/01900-procurement' },
  { code: '02000', name: 'Project Controls', path: 'client/src/pages/02000-project-controls' },
  { code: '02025', name: 'Quantity Surveying', path: 'client/src/pages/02025-quantity-surveying' },
  { code: '02035', name: 'Scheduling', path: 'client/src/pages/02035-scheduling' },
  { code: '02050', name: 'Information Technology', path: 'client/src/pages/02050-information-technology' },
  { code: '02075', name: 'Inspection', path: 'client/src/pages/02075-inspection' },
  { code: '02100', name: 'Public Relations', path: 'client/src/pages/02100-public-relations' },
  { code: '02200', name: 'Quality Assurance', path: 'client/src/pages/02200-quality-assurance' },
  { code: '02250', name: 'Quality Control', path: 'client/src/pages/02250-quality-control' },
  { code: '02400', name: 'Safety', path: 'client/src/pages/02400-safety' },
  { code: '02500', name: 'Security', path: 'client/src/pages/02500-security' },
  { code: '03000', name: 'Landscaping', path: 'client/src/pages/03000-landscaping' }
];

async function main() {
  const allForms = [];

  console.log('Searching for forms in all discipline folders...\n');

  for (const discipline of disciplineFolders) {
    console.log(`Checking ${discipline.code} - ${discipline.name}`);
    const disciplineForms = findFormsInDirectory(discipline.path, discipline.code, discipline.name);

    if (disciplineForms.length > 0) {
      console.log(`Found ${disciplineForms.length} forms in ${discipline.code}`);

      // Extract metadata for each form
      for (const form of disciplineForms) {
        const metadata = extractMetaData(form.file_path);
        allForms.push({
          ...form,
          ...metadata
        });
      }
    }
  }

  console.log(`\nTotal forms found: ${allForms.length}`);

  // Group by discipline for summary
  const formsByDiscipline = allForms.reduce((acc, form) => {
    if (!acc[form.discipline_code]) {
      acc[form.discipline_code] = [];
    }
    acc[form.discipline_code].push(form);
    return acc;
  }, {});

  console.log('\nForms by discipline:');
  Object.entries(formsByDiscipline).forEach(([code, forms]) => {
    console.log(`${code}: ${forms.length} forms`);
  });

  // Output detailed form information
  console.log('\n=== DETAILED FORM LIST ===');
  allForms.forEach((form, index) => {
    console.log(`${index + 1}. ${form.discipline_code} - ${form.discipline_name}`);
    console.log(`   Title: ${form.title}`);
    console.log(`   File: ${form.full_path}`);
    console.log(`   Description: ${form.description || 'N/A'}`);
    console.log(`   Fields: ${form.fields.join(', ') || 'N/A'}`);
    console.log('');
  });

  // Save results to JSON file for processing
  const outputPath = './all_forms_found.json';
  fs.writeFileSync(outputPath, JSON.stringify(allForms, null, 2));
  console.log(`\nResults saved to ${outputPath}`);
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = { findFormsInDirectory, extractMetaData };
