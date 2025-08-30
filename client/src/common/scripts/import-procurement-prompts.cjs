/**
 * Script to import procurement prompts into the PromptsManagement system
 * This script can be run manually or integrated into the application startup process
 */

const fs = require('fs');
const path = require('path');

class ProcurementPromptsImporter {
  constructor() {
    this.promptsFilePath = path.join(__dirname, '../data/procurement-prompts.json');
  }

  /**
   * Read procurement prompts from JSON file
   */
  async readProcurementPrompts() {
    try {
      const data = fs.readFileSync(this.promptsFilePath, 'utf8');
      const allPrompts = JSON.parse(data);
      const procurementPrompts = allPrompts.filter(prompt => prompt.category === 'procurement');
      console.log(`[ProcurementPromptsImporter] Loaded ${procurementPrompts.length} procurement prompts from file`);
      return procurementPrompts;
    } catch (error) {
      console.error('[ProcurementPromptsImporter] Error reading procurement prompts file:', error.message);
      throw error;
    }
  }

  /**
   * Check if a prompt already exists in the database
   */
  async promptExists(promptKey) {
    try {
      const response = await fetch(`http://localhost:3000/api/prompts/key/${promptKey}`);
      if (response.ok) {
        const result = await response.json();
        return result.success && result.data;
      }
      return false;
    } catch (error) {
      console.warn(`[ProcurementPromptsImporter] Error checking if prompt ${promptKey} exists:`, error.message);
      return false;
    }
  }

  /**
   * Create a new prompt in the database
   */
  async createPrompt(promptData) {
    try {
      const response = await fetch('http://localhost:3000/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promptData)
      });

      const result = await response.json();
      if (result.success) {
        console.log(`[ProcurementPromptsImporter] Created prompt: ${promptData.name}`);
        return true;
      } else {
        console.error(`[ProcurementPromptsImporter] Failed to create prompt ${promptData.name}:`, result.error);
        return false;
      }
    } catch (error) {
      console.error(`[ProcurementPromptsImporter] Error creating prompt ${promptData.name}:`, error.message);
      return false;
    }
  }

  /**
   * Update an existing prompt in the database
   */
  async updatePrompt(promptId, promptData) {
    try {
      const response = await fetch(`http://localhost:3000/api/prompts/${promptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(promptData)
      });

      const result = await response.json();
      if (result.success) {
        console.log(`[ProcurementPromptsImporter] Updated prompt: ${promptData.name}`);
        return true;
      } else {
        console.error(`[ProcurementPromptsImporter] Failed to update prompt ${promptData.name}:`, result.error);
        return false;
      }
    } catch (error) {
      console.error(`[ProcurementPromptsImporter] Error updating prompt ${promptData.name}:`, error.message);
      return false;
    }
  }

  /**
   * Import all procurement prompts
   */
  async importProcurementPrompts() {
    try {
      console.log('[ProcurementPromptsImporter] Starting procurement prompts import...');
      
      const prompts = await this.readProcurementPrompts();
      let createdCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;

      for (const prompt of prompts) {
        try {
          const exists = await this.promptExists(prompt.key);
          
          if (exists) {
            // Update existing prompt (optional - you might want to skip instead)
            console.log(`[ProcurementPromptsImporter] Prompt ${prompt.key} already exists, updating...`);
            // Note: You might want to make this configurable
            const updated = await this.updatePrompt(exists.id, prompt);
            if (updated) updatedCount++;
            else skippedCount++;
          } else {
            // Create new prompt
            const created = await this.createPrompt(prompt);
            if (created) createdCount++;
            else skippedCount++;
          }
        } catch (error) {
          console.error(`[ProcurementPromptsImporter] Error processing prompt ${prompt.key}:`, error.message);
          skippedCount++;
        }
      }

      console.log(`[ProcurementPromptsImporter] Import completed! Created: ${createdCount}, Updated: ${updatedCount}, Skipped: ${skippedCount}`);
      return { created: createdCount, updated: updatedCount, skipped: skippedCount };

    } catch (error) {
      console.error('[ProcurementPromptsImporter] Fatal error during import:', error.message);
      throw error;
    }
  }

  /**
   * Export current procurement prompts from database to file (reverse operation)
   */
  async exportProcurementPrompts() {
    try {
      console.log('[ProcurementPromptsImporter] Starting procurement prompts export...');
      
      // This would require an API endpoint to list prompts by category
      const response = await fetch('http://localhost:3000/api/prompts?category=procurement&prompt_type=discipline');
      const result = await response.json();
      
      if (result.success) {
        const exportData = {
          prompts: result.data,
          exportedAt: new Date().toISOString(),
          version: '1.0'
        };
        
        fs.writeFileSync(
          path.join(__dirname, '../data/exported-procurement-prompts.json'),
          JSON.stringify(exportData, null, 2)
        );
        
        console.log('[ProcurementPromptsImporter] Procurement prompts exported successfully');
        return true;
      } else {
        console.error('[ProcurementPromptsImporter] Failed to export procurement prompts:', result.error);
        return false;
      }
    } catch (error) {
      console.error('[ProcurementPromptsImporter] Error exporting procurement prompts:', error.message);
      return false;
    }
  }
}

// Run the importer if this script is executed directly
if (require.main === module) {
  const importer = new ProcurementPromptsImporter();
  
  const action = process.argv[2] || 'import';
  
  if (action === 'import') {
    importer.importProcurementPrompts()
      .then(result => {
        console.log('Import process completed successfully');
        process.exit(0);
      })
      .catch(error => {
        console.error('Import process failed:', error.message);
        process.exit(1);
      });
  } else if (action === 'export') {
    importer.exportProcurementPrompts()
      .then(success => {
        if (success) {
          console.log('Export process completed successfully');
          process.exit(0);
        } else {
          console.error('Export process failed');
          process.exit(1);
        }
      })
      .catch(error => {
        console.error('Export process failed:', error.message);
        process.exit(1);
      });
  } else {
    console.log('Usage: node import-procurement-prompts.cjs [import|export]');
    process.exit(1);
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ProcurementPromptsImporter;
}

module.exports = ProcurementPromptsImporter;
