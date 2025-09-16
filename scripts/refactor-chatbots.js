import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pagesDir = path.resolve(__dirname, '../client/src/pages');
const refactoredContentCache = new Map(); // Cache to avoid re-reading modified files

// --- Helper Functions ---

async function fileExists(filePath) {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

async function readFileContent(filePath) {
    if (refactoredContentCache.has(filePath)) {
        return refactoredContentCache.get(filePath);
    }
    return await fs.readFile(filePath, 'utf-8');
}

async function writeFileContent(filePath, content) {
    await fs.writeFile(filePath, content, 'utf-8');
    refactoredContentCache.set(filePath, content);
}

// --- Code Generation Functions ---

function generateFetchUseEffect(themeConfigString) {
    // Ensure all backticks and template literal placeholders inside the generated code are escaped
    return \`
  // Effect to fetch the flow_id and build config
  useEffect(() => {
    const fetchAndSetConfig = async () => {
      setIsLoading(true);
      setError(null);
      setFlowiseConfig(null);
      console.log(\\\`🚀 [\\\${pageId}-\\\${state}] Starting fetch for chatbot config...\\\`);

      try {
        const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || '';
        const apiUrl = \\\`\\\${apiBaseUrl}/api/chatbots/\\\${pageId}/\\\${state}\\\`;
        console.log(\\\`📡 [\\\${pageId}-\\\${state}] Fetching from: \\\${apiUrl}\\\`);

        const response = await fetch(apiUrl);
        if (!response.ok) {
          const errorText = await response.text();
          let detail = errorText;
          try { const errJson = JSON.parse(errorText); detail = errJson.error || errorText; } catch(e) {}
          throw new Error(\\\`Failed to fetch chatbot ID (\\\${response.status}): \\\${detail}\\\`);
        }
        const data = await response.json();
        const chatflowid = data.flow_id;

        if (!chatflowid) {
          throw new Error(\\\`Flow ID not found in response for \\\${pageId}/\\\${state}\\\`);
        }
        console.log(\\\`✅ [\\\${pageId}-\\\${state}] Received flow_id: \\\${chatflowid}\\\`);

        const dimensions = getChatbotDimensions(); // Assuming getChatbotDimensions exists
        const apiHost = process.env.REACT_APP_FLOWISE_API_HOST || "https://flowise-l8hx.onrender.com";
        console.log(\\\`🔧 [\\\${pageId}-\\\${state}] Using Flowise host: \\\${apiHost}\\\`);

        // Construct the config object using the extracted theme string
        const config = {
          chatflowid: chatflowid,
          apiHost: apiHost,
          theme: \${themeConfigString} // Inject the theme object literal string
        };

        setFlowiseConfig(config);
        console.log(\\\`⚙️ [\\\${pageId}-\\\${state}] Flowise config set successfully.\\\`);

      } catch (err) {
        console.error(\\\`❌ [\\\${pageId}-\\\${state}] Error fetching/setting chatbot config:\\\`, err);
        setError(err.message || "An unknown error occurred while fetching config.");
        setFlowiseConfig(null);
      } finally {
        setIsLoading(false);
        console.log(\\\`🏁 [\\\${pageId}-\\\${state}] Fetch process finished.\\\`);
      }
    };

    fetchAndSetConfig();
  }, [pageId, state]);
\`;
}

function generateInitCleanupUseEffect() {
    // Ensure all backticks and template literal placeholders inside the generated code are escaped
    return \`
  // Effect for initialization and cleanup based on fetched config
  useEffect(() => {
    const initChatbot = () => {
      if (flowiseConfig && chatbotContainerRef.current && !chatbotInstanceRef.current) {
        console.log(\\\`🚀 [\\\${pageId}-\\\${state}] Initializing Flowise embed...\\\`);
        try {
          if (Chatbot && typeof Chatbot.init === 'function') {
              chatbotInstanceRef.current = Chatbot.init(flowiseConfig);
              console.log(\\\`✅ [\\\${pageId}-\\\${state}] Chatbot initialized successfully.\\\`);
          } else {
              console.error(\\\`❌ [\\\${pageId}-\\\${state}] Chatbot.init is not a function or Chatbot is undefined.\\\`);
              setError("Chatbot library failed to load.");
          }
        } catch (error) {
          console.error(\\\`❌ [\\\${pageId}-\\\${state}] Error initializing Chatbot:\\\`, error);
          setError("Failed to initialize chatbot component.");
        }
      }
    };

    let timerId = null;
    if (flowiseConfig) {
       timerId = setTimeout(initChatbot, 100);
    }

    // --- Resize Handler Logic (Simplified) ---
    const handleResize = () => {
        if (chatbotInstanceRef.current?.updateConfig) {
            const dimensions = getChatbotDimensions(); // Assumes getChatbotDimensions exists
            chatbotInstanceRef.current.updateConfig({
                theme: { chatWindow: { height: dimensions.height, width: dimensions.width } }
            });
             console.log(\\\`🔄 [\\\${pageId}-\\\${state}] Updated chat window dimensions on resize.\\\`);
        }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup function for timer and resize listener
    return () => {
      if (timerId) clearTimeout(timerId);
      window.removeEventListener('resize', handleResize);
      console.log(\\\`🧹 [\\\${pageId}-\\\${state}] Removed resize listener (simplified cleanup).\\\`);
    };
  }, [flowiseConfig, pageId, state]); // Dependency array for init/resize effect

  // --- Add separate useEffect for destroy ---
  useEffect(() => {
    // Cleanup function for destroy only
    return () => {
      if (chatbotInstanceRef.current?.destroy) {
        console.log(\\\`🧹 [\\\${pageId}-\\\${state}] Destroying chatbot instance... (unmount/config change)\\\`);
        try {
          chatbotInstanceRef.current.destroy();
          chatbotInstanceRef.current = null;
          console.log(\\\`✅ [\\\${pageId}-\\\${state}] Chatbot instance destroyed.\\\`);
        } catch (destroyError) {
          console.error(\\\`❌ [\\\${pageId}-\\\${state}] Error destroying chatbot instance:\\\`, destroyError);
        }
      }
    };
  }, [flowiseConfig, pageId, state]); // Rerun destroy if config/props change
\`;
}

function generateRenderLogic() {
     // Ensure all backticks and template literal placeholders inside the generated code are escaped
    return \`
  // Render loading/error state or the container
  if (isLoading) return null; // Render nothing while loading
  if (error) return <p style={{ color: 'red', padding: '10px', border: '1px solid red' }}>Error loading chatbot: {error}</p>;
  if (!flowiseConfig) return null; // Render nothing if config is unavailable

  // Render container for Flowise to attach to, using a dynamic ID
  return <div ref={chatbotContainerRef} id={\\\`flowise-chatbot-container-\\\${pageId}-\\\${state}\\\`}></div>;
\`;
}


// Function to refactor a single chatbot component file
async function refactorChatbotComponent(filePath, pageId, state) {
    console.log(\`  Refactoring chatbot component: \${path.basename(filePath)} for page: \${pageId}, state: \${state}\`);
    try {
        let content = await readFileContent(filePath);

        // Basic check if already refactored
        if (content.includes('useState(null); // State to hold the config') || content.includes('const Admin')) {
             console.log(\`    Skipping already refactored/prefixed: \${path.basename(filePath)}\`);
             const componentNameMatch = content.match(/const\\s+(\\w+)\\s*=\\s*\\(/);
             const currentComponentName = componentNameMatch ? componentNameMatch[1] : null;
             const originalComponentName = currentComponentName ? currentComponentName.replace(/^Admin/, '').replace(/Chatbot$/, 'Chatbot') : null;
             return { success: true, newComponentName: currentComponentName, originalComponentName: originalComponentName, filePath: filePath, state: state };
        }

        // --- Apply Refactoring Logic ---

        // 1. Add useState import
        if (!content.includes('useState } from \\'react\\'')) {
            content = content.replace(
                /import React, { useEffect, useRef } from 'react';/,
                "import React, { useEffect, useRef, useState } from 'react';"
            );
        }

        // 2. Update component signature
        const componentNameMatch = content.match(/const\\s+(\\w+)\\s*=\\s*\\({.*}\\)/);
        if (!componentNameMatch) {
            console.error(\`    ERROR: Could not find component signature in \${path.basename(filePath)}\`);
            return { success: false, filePath: filePath, state: state };
        }
        const originalComponentName = componentNameMatch[1];
        const newComponentName = \`Admin\${state.charAt(0).toUpperCase() + state.slice(1)}Chatbot\`;
        const oldSignatureRegex = new RegExp(\`const\\\\s+\${originalComponentName}\\\\s*=\\\\s*\\\\({[^}]*}\\\\)\`);
        content = content.replace(
            oldSignatureRegex,
            \`const \${newComponentName} = ({ pageId = "\${pageId}", state = "\${state}" }) =>\`
        );

        // 3. Add state hooks
        const stateHooks = \`
  // State for managing config, loading, and errors
  const [flowiseConfig, setFlowiseConfig] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
\`;
        const lastRefMatch = content.match(/const \\w+Ref = useRef\\(null\\);/g);
        if (lastRefMatch) {
            const lastRef = lastRefMatch[lastRefMatch.length - 1];
            content = content.replace(lastRef, \`\${lastRef}\${stateHooks}\`);
        } else {
             console.error(\`    ERROR: Could not find ref declarations in \${path.basename(filePath)}\`);
             return { success: false, filePath: filePath, state: state };
        }

        // --- Preserve Theme ---
        const getConfigMatch = content.match(/const getConfig = \\(\\) => {([\\s\\S]*?)return {([\\s\\S]*?)};/m);
        let themeConfigString = '{}';
        if (getConfigMatch && getConfigMatch[2]) {
            const themeMatch = getConfigMatch[2].match(/theme:\\s*({[\\s\\S]*?\\n\\s*})[,}]/m);
            if (themeMatch && themeMatch[1]) {
                 themeConfigString = themeMatch[1].trim();
                 if (themeConfigString.endsWith(',')) {
                    themeConfigString = themeConfigString.slice(0, -1);
                 }
                 console.log(\`    Extracted theme for \${path.basename(filePath)}\`);
            } else {
                console.warn(\`    WARN: Could not reliably extract theme from getConfig in \${path.basename(filePath)}. Using default {}.\`);
            }
        } else {
             console.warn(\`    WARN: Could not find getConfig function in \${path.basename(filePath)}. Using default theme {}.\`);
        }
        // --- End Theme Handling ---

        // 4. Replace old useEffect with new fetch useEffect
        const oldUseEffectRegex = /useEffect\\(\\( => {([\\s\\S]*?)}\\s*,\\s*\\[flowId\\]\\);/m;
        const newFetchUseEffect = generateFetchUseEffect(themeConfigString); // Generate the code string

        if (oldUseEffectRegex.test(content)) {
            content = content.replace(oldUseEffectRegex, newFetchUseEffect);
        } else {
             console.error(\`    ERROR: Could not find old useEffect based on [flowId] in \${path.basename(filePath)}\`);
             return { success: false, filePath: filePath, state: state };
        }

        // Remove the old getConfig function
        content = content.replace(/const getConfig = \\(\\) => {([\\s\\S]*?)};/m, '');

        // 5. Add new useEffect for initialization/cleanup
        const initUseEffect = generateInitCleanupUseEffect(); // Generate the code string

        // Insert the init/destroy useEffects after the fetch useEffect
        const fetchUseEffectEndMarker = '}, [pageId, state]);';
        const insertionPoint = content.indexOf(fetchUseEffectEndMarker);
        if (insertionPoint !== -1) {
            const insertionIndex = insertionPoint + fetchUseEffectEndMarker.length;
            content = content.slice(0, insertionIndex) + initUseEffect + content.slice(insertionIndex);
        } else {
             console.error(\`    ERROR: Could not find insertion point for init useEffect in \${path.basename(filePath)}\`);
             return { success: false, filePath: filePath, state: state };
        }

        // 6. Update render logic
        const renderLogic = generateRenderLogic(); // Generate the code string

        const oldReturnRegex = /return\\s+\\(<div ref={chatbotContainerRef}.*<\\/div>\\);/s;
        if (oldReturnRegex.test(content)) {
            content = content.replace(oldReturnRegex, renderLogic);
        } else {
             console.error(\`    ERROR: Could not find old return statement in \${path.basename(filePath)}\`);
             return { success: false, filePath: filePath, state: state };
        }

        // 7. Update export statement
        const oldExportRegex = new RegExp(\`export default \${originalComponentName};\`);
        if (oldExportRegex.test(content)) {
            content = content.replace(oldExportRegex, \`export default \${newComponentName};\`);
        } else {
             console.error(\`    ERROR: Could not find export statement for \${originalComponentName} in \${path.basename(filePath)}\`);
        }

        // Final cleanup
        content = content.replace(/import React, { useEffect, useRef, useState } from 'react';\\s*import React, { useEffect, useRef, useState } from 'react';/, "import React, { useEffect, useRef, useState } from 'react';");

        await writeFileContent(filePath, content);
        console.log(\`    Successfully refactored: \${path.basename(filePath)}\`);
        return { success: true, newComponentName: newComponentName, originalComponentName: originalComponentName, filePath: filePath, state: state };

    } catch (error) {
        console.error(\`    ERROR processing \${filePath}:\`, error);
        return { success: false, filePath: filePath, state: state };
    }
}

// Function to refactor the parent page component
async function refactorParentComponent(parentFilePath, pageId, chatbotUpdates) {
    console.log(\`  Refactoring parent component: \${parentFilePath}\`);
    if (!await fileExists(parentFilePath)) {
        console.warn(\`    Parent component not found: \${parentFilePath}. Skipping.\`);
        return;
    }

    try {
        let content = await readFileContent(parentFilePath);
        let modified = false;

        // Update imports
        for (const update of chatbotUpdates) {
            if (update.success && update.newComponentName && update.originalComponentName && update.filePath) {
                 const chatbotFileName = path.basename(update.filePath);
                 // Use regex constructor for dynamic variable and escape special chars
                 const oldImportRegex = new RegExp(\`import\\\\s+\${update.originalComponentName}\\\\s+from\\\\s+['"]\\\\./chatbots/\${chatbotFileName.replace(/[.*+?^\${}()|[\]\\\\]/g, '\\\\$&')}['"];?\`);
                 const newImport = \`import \${update.newComponentName} from './chatbots/\${chatbotFileName}';\`;

                 if (oldImportRegex.test(content)) {
                    content = content.replace(oldImportRegex, newImport);
                    console.log(\`    Updated import for \${update.originalComponentName} to \${update.newComponentName}\`);
                    modified = true;
                 } else {
                     const oldImportRegexNoJs = new RegExp(\`import\\\\s+\${update.originalComponentName}\\\\s+from\\\\s+['"]\\\\./chatbots/\${chatbotFileName.replace('.js', '').replace(/[.*+?^\${}()|[\]\\\\]/g, '\\\\$&')}['"];?\`);
                     if (oldImportRegexNoJs.test(content)) {
                         content = content.replace(oldImportRegexNoJs, newImport);
                         console.log(\`    Updated import for \${update.originalComponentName} to \${update.newComponentName} (no .js extension)\`);
                         modified = true;
                     } else {
                        console.warn(\`    WARN: Could not find import for \${update.originalComponentName} from './chatbots/\${chatbotFileName}' in \${parentFilePath}\`);
                     }
                 }
            }
        }

        // Update rendering logic
        const renderContainerMatch = content.match(/(<div\\s+className=["']chatbot-container["']\\s*>)([\\s\\S]*?)(<\\/div>)/m);
        if (renderContainerMatch) {
            let containerContent = renderContainerMatch[2];
            let containerModified = false;

            for (const update of chatbotUpdates) {
                 if (update.success && update.newComponentName && update.originalComponentName && update.state) {
                    // Use regex constructor and escape special chars in component name
                    const oldRenderRegex = new RegExp(\`(<${update.originalComponentName.replace(/[.*+?^${}()|[\]\\\\]/g, '\\\\$&')}\\\\s*(?:flowId=['"][^'"]*['"])?\\\\s*\\\\/?>)\`);
                    const state = update.state;
                    const newRender = \`<${update.newComponentName} pageId="\${pageId}" state="\${state}" />\`;

                    if (oldRenderRegex.test(containerContent)) {
                        containerContent = containerContent.replace(oldRenderRegex, newRender);
                        console.log(\`    Updated rendering for \${update.originalComponentName} to use \${update.newComponentName} with props\`);
                        containerModified = true;
                    } else {
                         console.warn(\`    WARN: Could not find rendering instance for \${update.originalComponentName} in \${parentFilePath}\`);
                    }
                 }
            }
            if (containerModified) {
                // Use template literal for replacement string construction
                content = content.replace(renderContainerMatch[0], \`\${renderContainerMatch[1]}\${containerContent}\${renderContainerMatch[3]}\`);
                modified = true;
            }
        } else {
             console.warn(\`    WARN: Could not find chatbot-container div in \${parentFilePath}\`);
        }

        if (modified) {
            await writeFileContent(parentFilePath, content);
            console.log(\`    Successfully refactored parent: \${parentFilePath}\`);
        } else {
             console.log(\`    No changes needed for parent: \${parentFilePath}\`);
        }

    } catch (error) {
        console.error(\`    ERROR processing parent \${parentFilePath}:\`, error);
    }
}

// --- Main Script Logic ---
async function main() {
    console.log("Starting chatbot refactoring script...");
    const pageDirs = await fs.readdir(pagesDir, { withFileTypes: true });

    for (const pageDir of pageDirs) {
        if (pageDir.isDirectory()) {
            const pageId = pageDir.name;
            if (pageId === '0102-administration') {
                console.log(\`Skipping manually refactored page: \${pageId}\`);
                continue;
            }

            const chatbotsPath = path.join(pagesDir, pageId, 'components', 'chatbots');
            const componentsPath = path.join(pagesDir, pageId, 'components');

            if (await fileExists(chatbotsPath)) {
                console.log(\`Processing page: \${pageId}\`);
                const chatbotFiles = await fs.readdir(chatbotsPath);
                const chatbotUpdates = [];

                for (const chatbotFile of chatbotFiles) {
                    if (chatbotFile.endsWith('.js') && chatbotFile.includes('-flowise')) {
                        const filePath = path.join(chatbotsPath, chatbotFile);
                        // Regex updated to handle potential variations like -01- or just -
                        const stateMatch = chatbotFile.match(/-\\d{1,2}-?([\\w-]+)-flowise\\.js$/) || chatbotFile.match(/-([\\w-]+)-flowise\\.js$/);
                        const state = stateMatch ? stateMatch[1] : null;

                        if (!state) {
                             console.warn(\`  Could not determine state for \${chatbotFile}. Skipping.\`);
                             continue;
                        }

                        const result = await refactorChatbotComponent(filePath, pageId, state);
                        chatbotUpdates.push({ ...result, filePath: filePath, state: state });
                    }
                }

                if (chatbotUpdates.length > 0 && chatbotUpdates.some(u => u.success)) {
                    // Try to find the parent component (improved heuristic)
                    let parentFilePath = null;
                    const parentFileNamePattern = \`\${pageId}-page.js\`; // e.g., 0300-construction-page.js
                    const componentFiles = await fs.readdir(componentsPath);

                    // Look for exact match first
                    const exactMatch = componentFiles.find(f => f === parentFileNamePattern);
                    if (exactMatch && await fileExists(path.join(componentsPath, exactMatch))) {
                        parentFilePath = path.join(componentsPath, exactMatch);
                        console.log(\`  Found parent component (exact match): \${exactMatch}\`);
                    } else {
                        // Fallback: Look for file containing '-page.js'
                        const likelyParent = componentFiles.find(f => f.startsWith(pageId) && f.endsWith('.js') && f.includes('-page'));
                        if (likelyParent && await fileExists(path.join(componentsPath, likelyParent))) {
                            parentFilePath = path.join(componentsPath, likelyParent);
                            console.log(\`  Found likely parent component (heuristic): \${likelyParent}\`);
                        }
                    }

                    if (parentFilePath) {
                         await refactorParentComponent(parentFilePath, pageId, chatbotUpdates);
                    } else {
                        console.warn(\`  Could not find likely parent component for page \${pageId}. Manual check required.\`);
                    }
                } else if (chatbotUpdates.length > 0) {
                     console.log(\`  Skipping parent refactor for \${pageId} as no child chatbots were successfully refactored or needed refactoring.\`);
                }
            }
        }
    }
    console.log("Chatbot refactoring script finished.");
}

main().catch(console.error);
