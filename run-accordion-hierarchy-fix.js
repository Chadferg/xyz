#!/usr/bin/env node

/**
 * Accordion Hierarchy Comprehensive Fix Runner
 * 
 * This script executes the comprehensive accordion hierarchy fix
 * to ensure all sections follow the correct structure as documented.
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Missing Supabase environment variables');
    console.error('Please ensure SUPABASE_URL and SUPABASE_ANON_KEY are set in your .env file');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runAccordionHierarchyFix() {
    try {
        console.log('🚀 Starting Accordion Hierarchy Comprehensive Fix...\n');

        // Read the SQL fix file
        const sqlFilePath = path.join(__dirname, 'fix-accordion-hierarchy-comprehensive.sql');
        
        if (!fs.existsSync(sqlFilePath)) {
            throw new Error(`SQL file not found: ${sqlFilePath}`);
        }

        const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
        
        console.log('📄 Loaded SQL fix script');
        console.log('🔧 Executing comprehensive hierarchy fix...\n');

        // Execute the SQL script
        const { data, error } = await supabase.rpc('exec_sql', {
            sql_query: sqlContent
        });

        if (error) {
            console.error('❌ Error executing SQL fix:', error);
            throw error;
        }

        console.log('✅ Accordion hierarchy fix completed successfully!\n');

        // Run verification queries
        console.log('🔍 Running verification queries...\n');

        // Check accordion_sections hierarchy
        const { data: sectionsData, error: sectionsError } = await supabase
            .from('accordion_sections')
            .select('section_key, title, parent_section_key, display_order, is_active')
            .eq('is_active', true)
            .order('display_order');

        if (sectionsError) {
            console.error('❌ Error fetching accordion sections:', sectionsError);
        } else {
            console.log('📊 Accordion Sections Hierarchy:');
            console.log('================================');
            
            const mainSections = sectionsData.filter(s => !s.parent_section_key);
            const subSections = sectionsData.filter(s => s.parent_section_key);
            
            mainSections.forEach(section => {
                console.log(`🔹 ${section.section_key} - ${section.title} (MAIN BUTTON)`);
                
                const children = subSections.filter(s => s.parent_section_key === section.section_key);
                children.forEach(child => {
                    console.log(`   └── ${child.section_key} - ${child.title} (SUB-BUTTON)`);
                });
            });
            
            console.log(`\n📈 Summary: ${mainSections.length} main sections, ${subSections.length} sub-sections\n`);
        }

        // Check pages with standard links
        const { data: pagesData, error: pagesError } = await supabase
            .from('pages')
            .select(`
                page_prefix,
                page_name,
                parent_page_id,
                pages!parent_page_id(page_prefix, page_name)
            `)
            .in('page_prefix', ['00200', '03010'])
            .not('parent_page_id', 'is', null);

        if (pagesError) {
            console.error('❌ Error fetching pages data:', pagesError);
        } else {
            console.log('🔗 Standard Links Added:');
            console.log('========================');
            
            const groupedByParent = {};
            pagesData.forEach(page => {
                const parentPrefix = page.pages?.page_prefix || 'UNKNOWN';
                const parentName = page.pages?.page_name || 'UNKNOWN';
                
                if (!groupedByParent[parentPrefix]) {
                    groupedByParent[parentPrefix] = {
                        name: parentName,
                        links: []
                    };
                }
                
                groupedByParent[parentPrefix].links.push({
                    prefix: page.page_prefix,
                    name: page.page_name
                });
            });
            
            Object.keys(groupedByParent).sort().forEach(parentPrefix => {
                const parent = groupedByParent[parentPrefix];
                console.log(`🔹 ${parentPrefix} - ${parent.name}`);
                parent.links.forEach(link => {
                    console.log(`   └── ${link.prefix} - ${link.name}`);
                });
            });
            
            console.log(`\n📈 Standard links added to ${Object.keys(groupedByParent).length} sections\n`);
        }

        console.log('🎉 Accordion Hierarchy Comprehensive Fix completed successfully!');
        console.log('\n📋 Next Steps:');
        console.log('1. Test the accordion in the frontend application');
        console.log('2. Verify all sections display correctly');
        console.log('3. Check that navigation links work properly');
        console.log('4. Test organization and sector filtering');
        console.log('\n📚 For detailed information, see: ACCORDION_HIERARCHY_COMPREHENSIVE_FIX_SUMMARY.md');

    } catch (error) {
        console.error('❌ Failed to run accordion hierarchy fix:', error);
        process.exit(1);
    }
}

// Handle command line execution
if (require.main === module) {
    runAccordionHierarchyFix();
}

module.exports = { runAccordionHierarchyFix };
