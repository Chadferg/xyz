import fs from 'fs/promises';
import path from 'path';
const pagesBasePath = path.resolve(process.cwd(), 'client/src/pages');
const targetFileNameRegex = /^\d{4,}-\d{2,}-[\w-]+-flowise\.js$/; // Regex to match the target filename pattern

console.log(`Recursively searching for *-flowise.js components within ${pagesBasePath}`);

async function refactorChatbotComponent(filePath) {
  console.log(`Processing: ${path.relative(process.cwd(), filePath)}`);
  try {
    let content = await fs.readFile(filePath, 'utf-8');
    let modified = false;

    // 1. Remove getChatbotId import
    const importRegex = /import\s+\{\s*getChatbotId\s*\}\s+from\s+['"].*chatbot-ids\.js['"];?\s*\n?/g;
    if (importRegex.test(content)) {
      content = content.replace(importRegex, '// Removed import for getChatbotId\n');
      modified = true;
      console.log(`   - Removed getChatbotId import.`);
    }

    // 2. Add flowId prop to component definition
    // Matches: const ComponentName = () => { OR const ComponentName = ({ existingProp }) => {
    const componentDefRegex = /const\s+(\w+)\s*=\s*\(\s*(\{?.*?\}?)\s*\)\s*=>\s*\{/;
    content = content.replace(componentDefRegex, (match, componentName, existingProps) => {
      // Check if flowId is already a prop (idempotency)
      if (existingProps.includes('flowId')) {
        return match; // Already has flowId, no change needed
      }
      // Add flowId to existing props if they exist, otherwise create new props object
      let newProps = '{ flowId }';
      if (existingProps && existingProps !== '{}') {
         // Remove surrounding {} if present, trim whitespace, add flowId
         const trimmedProps = existingProps.replace(/[{}]/g, '').trim();
         if (trimmedProps) {
            newProps = `{ ${trimmedProps}, flowId }`;
         }
      }
      modified = true;
      console.log(`   - Added flowId prop to ${componentName}.`);
      return `const ${componentName} = (${newProps}) => {`;
    });


    // 3. Replace getChatbotId call in getConfig
    // Matches: const chatflowid = getChatbotId("...", "...");
    const getConfigRegex = /const\s+chatflowid\s*=\s*getChatbotId\([^)]+\);/;
    if (getConfigRegex.test(content)) {
      content = content.replace(getConfigRegex, 'const chatflowid = flowId; // Use the prop directly');
      modified = true;
      console.log(`   - Replaced getChatbotId call with flowId prop.`);
    }

    // 4. Modify useEffect hook
    // Add check for flowId at the beginning
    const useEffectStartRegex = /(\n\s*\/\/\s*Effect for initialization and cleanup.*\n\s*useEffect\(\(\)\s*=>\s*\{)/;
     if (useEffectStartRegex.test(content) && !content.includes('if (!flowId) {')) {
       content = content.replace(useEffectStartRegex,
         `$1\n    // Only initialize if flowId is provided\n    if (!flowId) {\n      console.log("🤔 [...] No flowId provided, skipping initialization.");\n      return; // Don't initialize if flowId is missing\n    }\n`
       );
       modified = true;
       console.log(`   - Added flowId check at start of useEffect.`);
     }

    // Update initial console log in useEffect
    const useEffectLogRegex = /console\.log\(\s*`?🚀\s*\[(\w+)\]\s*Component mounted, initializing chatbot\.\.\.`?\s*\);/;
    content = content.replace(useEffectLogRegex, (match, prefix) => {
        modified = true;
        console.log(`   - Updated useEffect initial log.`);
        return `console.log(\`🚀 [${prefix}] Component mounted with flowId \${flowId}, initializing chatbot...\`);`;
    });


    // Add flowId check inside initChatbot
    const initChatbotCheckRegex = /if\s*\(\s*chatbotContainerRef\.current\s*&&\s*!chatbotInstanceRef\.current\s*\)/g;
    content = content.replace(initChatbotCheckRegex, (match) => {
        // Avoid double-adding the check
        if (!match.includes('&& flowId')) {
            modified = true;
            console.log(`   - Added flowId check inside initChatbot.`);
            return 'if (chatbotContainerRef.current && !chatbotInstanceRef.current && flowId)';
        }
        return match;
    });


    // Add flowId to useEffect dependency array
    const useEffectDepRegex = /(\n\s*\}\s*\);\s*\n\s*\/\/\s*Provide a unique container ID|\n\s*\}\s*,\s*\[\s*\]\s*\);\s*\n)/; // Match existing empty or non-existent dependency array before return
    if (useEffectDepRegex.test(content) && !content.match(/},\s*\[\s*flowId\s*\]\s*\);/)) { // Check if flowId isn't already there
        content = content.replace(useEffectDepRegex, (match, p1) => {
            modified = true;
            console.log(`   - Added flowId to useEffect dependency array.`);
            // Handle case with or without existing empty array
            if (match.includes('[]')) {
                return match.replace('[]', '[flowId]');
            } else {
                 // Insert array if none exists (less likely based on examples)
                 return `\n    }\n  }, [flowId]);\n\n  // Provide a unique container ID`;
            }
        });
    }


    // Write back only if modified
    if (modified) {
      await fs.writeFile(filePath, content, 'utf-8');
      console.log(`   - File updated successfully.`);
    } else {
      console.log(`   - No changes needed.`);
    }

  } catch (error) {
    console.error(`Error processing file ${filePath}:`, error);
  }
}

// Recursive function to find target files
async function findChatbotFiles(dir) {
  let results = [];
  try {
    const list = await fs.readdir(dir, { withFileTypes: true });
    for (const dirent of list) {
      const fullPath = path.resolve(dir, dirent.name);
      if (dirent.isDirectory()) {
        // Check if the directory is 'components' or 'chatbots' to potentially optimize,
        // but a full recursive search is safer for varying structures.
        results = results.concat(await findChatbotFiles(fullPath));
      } else if (dirent.isFile()) {
        // Check if the file is in a 'chatbots' directory and matches the pattern
        const dirname = path.basename(path.dirname(fullPath));
        if (dirname === 'chatbots' && targetFileNameRegex.test(dirent.name)) {
          results.push(fullPath);
        }
      }
    }
  } catch (error) {
    // Ignore errors like permission denied for specific directories
    if (error.code !== 'EACCES' && error.code !== 'EPERM') {
      console.error(`Error reading directory ${dir}:`, error);
    }
  }
  return results;
}


async function runRefactor() {
  try {
    const files = await findChatbotFiles(pagesBasePath);
    console.log(`Found ${files.length} potential chatbot component files.`);

    if (files.length === 0) {
        console.log("No matching files found. Exiting.");
        return;
    }

    // Process files sequentially to avoid overwhelming logs
    for (const file of files) {
      await refactorChatbotComponent(file);
    }

    console.log("\nRefactoring script finished.");
    console.log("IMPORTANT: Remember to manually refactor the parent page components to fetch IDs and pass the 'flowId' prop down.");

  } catch (error) {
    console.error("Error finding files:", error);
  }
}

runRefactor();
