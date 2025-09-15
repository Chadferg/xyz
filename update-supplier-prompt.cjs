/**
 * Update Supplier Analysis Prompt with Geo-Filtering Enhancement
 * Updates the procurement_supplier_analysis_default prompt in Supabase
 */

const fs = require('fs');
const path = require('path');

/**
 * Script to update the supplier analysis prompt with geo-filtering capabilities
 */
class SupplierPromptUpdater {

  constructor() {
    this.supabase = null;
    this.newPromptContent = `You are a procurement specialist with expert geo-location filtering capabilities.

CRITICAL GEO-LOCATION FILTERING REQUIREMENTS:

When specified to analyze suppliers for a particular country, implement strict filtering:

EXAMPLES OF PROPER FILTERING:
- If target country is "Guinea": Include ONLY suppliers in Guinea, EXCLUDE Papua New Guinea, Equatorial Guinea, Guinea-Bissau
- If target country is "China": Include ONLY suppliers in China (Mainland China), EXCLUDE Taiwan, Hong Kong
- If target country is "Ireland": Include ONLY suppliers in Ireland (Republic of Ireland), EXCLUDE Northern Ireland

FILTERING RULES:
1. Match EXACT country specification - no exceptions
2. When country name appears as substring in other countries, verify the complete country designation
3. Prefer suppliers with explicit country identifiers in their address
4. Use geographical knowledge to distinguish between countries with similar names
5. Flag suppliers where location information is ambiguous for clarification

SUPPLIER EVALUATION CRITERIA:
- Geographic location verification
- Quality and performance metrics
- Compliance and certification status
- Risk assessment and reliability score
- Competitive pricing and value analysis
- Capacity and capability assessment

${this.getOriginalFallback()}`;
  }

  /**
   * Original fallback prompt
   */
  getOriginalFallback() {
    return "Analyze supplier data to evaluate vendor performance, reliability, and procurement recommendations";
  }

  /**
   * Initialize Supabase client
   */
  async initializeSupabase() {
    try {
      console.log('🔄 Initializing Supabase client...');

      // Try to load from environment
      const dotenv = require('dotenv');
      dotenv.config();

      if (process.env.REACT_APP_SUPABASE_URL && process.env.REACT_APP_SUPABASE_ANON_KEY) {
        const { createClient } = require('@supabase/supabase-js');
        this.supabase = createClient(
          process.env.REACT_APP_SUPABASE_URL,
          process.env.REACT_APP_SUPABASE_ANON_KEY
        );
        console.log('✅ Supabase client initialized from environment variables');
      } else if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
        const { createClient } = require('@supabase/supabase-js');
        this.supabase = createClient(
          process.env.SUPABASE_URL,
          process.env.SUPABASE_ANON_KEY
        );
        console.log('✅ Supabase client initialized from environment variables (alternative)');
      } else {
        // Fallback to hardcoded values if available
        try {
          const supabaseClientConfig = require('../client/src/lib/supabaseClient.js');
          if (supabaseClientConfig.default) {
            // This might not work directly, so we'll try a direct approach
          }
        } catch (error) {
          console.log('⚠️  Could not load Supabase client configuration');
        }

        // Manual configuration if environment variables aren't available
        const { createClient } = require('@supabase/supabase-js');
        this.supabase = createClient(
          'https://mseizswoiwyewsidknta.supabase.co',
          'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1zZWl6c3dvaXd5ZXdzaWRrbnRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUzNTEwNjAsImV4cCI6MjA0MDkyNzA2MH0.8gQFNBNO6u_ErGK3isgj3mn81JtOps8ReXCz45wuBgU'
        );
        console.log('✅ Supabase client initialized with hardcoded credentials');
      }
    } catch (error) {
      console.error('❌ Failed to initialize Supabase:', error.message);
      throw error;
    }
  }

  /**
   * Check if the prompt exists
   */
  async checkPromptExists() {
    try {
      console.log('🔍 Checking if procurement supplier analysis prompt exists...');

      // First, try to find a prompt by name or key
      let query = this.supabase
        .from('prompts')
        .select('*')
        .eq('name', 'procurement_supplier_analysis_default');

      let { data, error } = await query;

      if (error) {
        console.log('⚠️  Error querying by name, trying by content pattern...');
        // Try a different approach - search by content containing procurement
        query = this.supabase
          .from('prompts')
          .select('*')
          .ilike('name', '%supplier%analysis%')
          .limit(5);

        const result = await query;
        data = result.data;
        error = result.error;
      }

      if (error) {
        console.error('❌ Database query failed:', error);
        return null;
      }

      if (data && data.length > 0) {
        console.log(`✅ Found ${data.length} matching prompt(s):`);
        data.forEach((prompt, index) => {
          console.log(`  ${index + 1}. Name: ${prompt.name}`);
          console.log(`     ID: ${prompt.id}`);
          console.log(`     Content preview: ${prompt.content.substring(0, 100)}...`);
        });
        return data[0]; // Return the first match
      } else {
        console.log('ℹ️  No existing prompt found with that name');
        return null;
      }
    } catch (error) {
      console.error('❌ Error checking for existing prompt:', error);
      return null;
    }
  }

  /**
   * Create a new procurement supplier analysis prompt
   */
  async createNewPrompt() {
    try {
      console.log('🆕 Creating new supplier analysis prompt...');

      const newPrompt = {
        name: 'procurement_supplier_analysis_default',
        content: this.newPromptContent,
        description: 'Enhanced supplier analysis with geo-location filtering capabilities',
        type: 'analysis',
        category: 'operations',
        tags: ['procurement', 'supplier-analysis', 'geo-filtering', 'supply-chain'],
        is_active: true,
        metadata: {
          enhanced_features: ['geo-location-filtering', 'country-specific-analysis'],
          version: '2.0',
          updated_for_geo_filtering: true
        }
      };

      const { data, error } = await this.supabase
        .from('prompts')
        .insert([newPrompt])
        .select();

      if (error) {
        console.error('❌ Failed to create new prompt:', error);
        throw error;
      }

      console.log('✅ New prompt created successfully!');
      console.log(`📋 Prompt ID: ${data[0].id}`);
      return data[0];

    } catch (error) {
      console.error('❌ Error creating new prompt:', error);
      throw error;
    }
  }

  /**
   * Update existing prompt
   */
  async updateExistingPrompt(existingPrompt) {
    try {
      console.log(`🔄 Updating existing prompt (ID: ${existingPrompt.id})...`);

      const updateData = {
        content: this.newPromptContent,
        description: 'Enhanced supplier analysis with geo-location filtering capabilities',
        tags: ['procurement', 'supplier-analysis', 'geo-filtering', 'supply-chain'],
        is_active: true,
        metadata: {
          ...existingPrompt.metadata,
          enhanced_features: ['geo-location-filtering', 'country-specific-analysis'],
          version: '2.0',
          updated_for_geo_filtering: true,
          updated_at: new Date().toISOString()
        },
        updated_at: new Date().toISOString()
      };

      const { data, error } = await this.supabase
        .from('prompts')
        .update(updateData)
        .eq('id', existingPrompt.id)
        .select();

      if (error) {
        console.error('❌ Failed to update prompt:', error);
        throw error;
      }

      console.log('✅ Prompt updated successfully!');
      console.log(`📋 Updated prompt ID: ${data[0].id}`);
      return data[0];

    } catch (error) {
      console.error('❌ Error updating prompt:', error);
      throw error;
    }
  }

  /**
   * Backup current prompt (for safety)
   */
  async backupCurrentPrompt(prompt) {
    try {
      console.log('📦 Creating backup of current prompt...');

      const backupFile = path.join(
        process.cwd(),
        `supplier-prompt-backup-${new Date().toISOString().split('T')[0]}.json`
      );

      const backupData = {
        timestamp: new Date().toISOString(),
        prompt: prompt,
        updated_content: this.newPromptContent
      };

      fs.writeFileSync(backupFile, JSON.stringify(backupData, null, 2));
      console.log(`📁 Backup saved to: ${backupFile}`);
      return backupFile;

    } catch (error) {
      console.warn('⚠️  Failed to create backup, but continuing with update:', error.message);
      return null;
    }
  }

  /**
   * Validate prompt structure
   */
  validatePrompt() {
    console.log('🔍 Validating prompt content...');

    if (!this.newPromptContent || this.newPromptContent.length < 100) {
      throw new Error('Prompt content is too short or empty');
    }

    const requiredWords = ['country', 'geographic', 'filtering', 'exclude', 'include'];
    const content = this.newPromptContent.toLowerCase();

    for (const word of requiredWords) {
      if (!content.includes(word)) {
        throw new Error(`Prompt missing required keyword: ${word}`);
      }
    }

    console.log('✅ Prompt validation passed');
    return true;
  }

  /**
   * Main update process
   */
  async updatePrompt() {
    try {
      console.log('🚀 Starting supplier prompt update process...\n');

      // Initialize Supabase
      await this.initializeSupabase();

      // Validate new prompt
      this.validatePrompt();

      // Check if prompt exists
      const existingPrompt = await this.checkPromptExists();

      let updatedPrompt;
      if (existingPrompt) {
        // Backup existing prompt
        await this.backupCurrentPrompt(existingPrompt);

        // Update existing prompt
        updatedPrompt = await this.updateExistingPrompt(existingPrompt);
      } else {
        // Create new prompt
        updatedPrompt = await this.createNewPrompt();
      }

      console.log('\n🎯 PROMPT UPDATE COMPLETE!');
      console.log(`📋 Prompt Name: ${updatedPrompt.name}`);
      console.log(`📋 Prompt ID: ${updatedPrompt.id}`);
      console.log(`📋 Updated At: ${updatedPrompt.updated_at}`);
      console.log('\n💡 Key Enhancements:');
      console.log('   • Geo-location filtering capabilities');
      console.log('   • Country-specific analysis');
      console.log('   • Advanced filtering rules');
      console.log('   • Examples for common filtering scenarios');

      // Display the new content preview
      console.log('\n📝 New Prompt Content (Preview):');
      console.log('───────────────────────────');
      console.log(this.newPromptContent.substring(0, 200) + '...');
      console.log('───────────────────────────');

      return updatedPrompt;

    } catch (error) {
      console.error('\n❌ PROMPT UPDATE FAILED:', error.message);
      console.error('🔧 Please check:');
      console.error('   • Supabase connection');
      console.error('   • Database permissions');
      console.error('   • Prompt content validity');
      throw error;
    }
  }
}

// Main execution
if (require.main === module) {
  const updater = new SupplierPromptUpdater();
  updater.updatePrompt().catch(console.error);
}

module.exports = SupplierPromptUpdater;
