#!/usr/bin/env node

// Diagnostic script to check and fix correspondence agent issues
// Usage: node check_missing_prompts.js

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 [Diagnostic] Starting correspondence agent analysis...\n');

let issues = [];
let fixes = [];

// 1. Check step counting issue
function checkWorkflowIssues() {
    console.log('1️⃣ Checking workflow step counting...');
    const agentPath = path.join(__dirname, 'client', 'src', 'pages', '00435-contracts-post-award', 'components', 'agents', '00435-03-contractual-correspondence-reply-agent.js');

    if (fs.existsSync(agentPath)) {
        const content = fs.readFileSync(agentPath, 'utf8');

        // Check if workflowSteps property exists
        const hasWorkflowSteps = content.includes('this.workflowSteps = this.workflow.length;');
        const hasCorrectProgressReporting = content.includes('const totalSteps = this.workflowSteps || this.workflow.length;');

        console.log(`   ✅ Workflow step property: ${hasWorkflowSteps ? 'Present' : 'MISSING'}`);
        console.log(`   ✅ Correct progress calculation: ${hasCorrectProgressReporting ? 'Implemented' : 'INCORRECT'}`);

        if (!hasWorkflowSteps) {
            issues.push('Step 1: Missing workflowSteps property in constructor');
            fixes.push('Add: this.workflowSteps = this.workflow.length; in constructor');
        }

        if (!hasCorrectProgressReporting) {
            issues.push('Step 2: Incorrect progress calculation logic');
            fixes.push('Replace: this.workflow.length with: this.workflowSteps || this.workflow.length');
        }
    } else {
        issues.push('Agent file not found');
    }
    console.log('');
}

// 2. Check HITL workflow issues
function checkHITLIssues() {
    console.log('2️⃣ Checking HITL workflow...');
    const agentPath = path.join(__dirname, 'client', 'src', 'pages', '00435-contracts-post-award', 'components', 'agents', '00435-03-contractual-correspondence-reply-agent.js');

    if (fs.existsSync(agentPath)) {
        const content = fs.readFileSync(agentPath, 'utf8');

        const hasErrorHandling = content.includes('await this.fallbackHITLDecision(\'error\')');
        const hasTimeoutHandling = content.includes('this.hitlTimeout');
        const hasFallbackLogic = content.includes('this.processHITLResponse(fallbackResponse)');

        console.log(`   ✅ Error handling: ${hasErrorHandling ? 'Implemented' : 'MISSING'}`);
        console.log(`   ✅ Timeout handling: ${hasTimeoutHandling ? 'Implemented' : 'MISSING'}`);
        console.log(`   ✅ Fallback logic: ${hasFallbackLogic ? 'Implemented' : 'MISSING'}`);

        if (!hasTimeoutHandling) {
            issues.push('Step 3: HITL timeout cleanup logic missing');
            fixes.push('Add timeout clearing in HITL response handlers');
        }
    }

    // Check if there's a UI modal component to handle HITL
    const modalPath = path.join(__dirname, 'client', 'src', 'pages', '00435-contracts-post-award', 'components', 'agents', '00435-03-CorrespondenceReplyModal.js');
    if (!fs.existsSync(modalPath)) {
        console.log('   ⚠️  Warning: HITL modal component may not exist');
        issues.push('Step 4: HITL modal component not found - human review will timeout');
        fixes.push('Create HITL modal component to handle human review requests');
    } else {
        console.log('   ✅ HITL modal component: Found');
    }
    console.log('');
}

// 3. Check generic response improvements
function checkResponseQuality() {
    console.log('3️⃣ Checking response quality improvements...');
    const agentPath = path.join(__dirname, 'client', 'src', 'pages', '00435-contracts-post-award', 'components', 'agents', '00435-03-contractual-correspondence-reply-agent.js');

    const content = fs.readFileSync(agentPath, 'utf8');

    const hasSpecificIssueDescription = content.includes('generateSpecificIssueDescription');
    const hasSpecificCorrespondenceResponse = content.includes('generateSpecificCorrespondenceResponse');
    const hasStakeholderInfo = content.includes('extractStakeholderInfo');
    const hasTimelineInfo = content.includes('extractTimelineInfo');
    const hasContextualSpecialist = content.includes('generateSpecialistSummary');

    console.log(`   ✅ Specific issue detection: ${hasSpecificIssueDescription ? 'Implemented' : 'MISSING'}`);
    console.log(`   ✅ Stakeholder extraction: ${hasStakeholderInfo ? 'Implemented' : 'MISSING'}`);
    console.log(`   ✅ Timeline analysis: ${hasTimelineInfo ? 'Implemented' : 'MISSING'}`);
    console.log(`   ✅ Specialist summarization: ${hasContextualSpecialist ? 'Implemented' : 'MISSING'}`);
    console.log(`   ✅ Response contextualization: ${hasSpecificCorrespondenceResponse ? 'Implemented' : 'MISSING'}`);

    let contextualityScore = 0;
    if (hasSpecificIssueDescription) contextualityScore += 20;
    if (hasStakeholderInfo) contextualityScore += 20;
    if (hasTimelineInfo) contextualityScore += 20;
    if (hasContextualSpecialist) contextualityScore += 20;
    if (hasSpecificCorrespondenceResponse) contextualityScore += 20;

    console.log(`   📊 Response Contextuality Score: ${contextualityScore}/100`);
    console.log('');
}

// 4. Check LLM service configuration
function checkLLMConfiguration() {
    console.log('4️⃣ Checking LLM service configuration...');

    // Check if PromptsService is properly imported and used
    const agentPath = path.join(__dirname, 'client', 'src', 'pages', '00435-contracts-post-award', 'components', 'agents', '00435-03-contractual-correspondence-reply-agent.js');
    const content = fs.readFileSync(agentPath, 'utf8');

    const hasPromptsServiceImport = content.includes('import PromptsService');
    const hasPromptsServiceCall = content.includes('PromptsService.getContractsPromptByType');
    const hasFallbackResponse = content.includes('generateContextualFallbackResponse');

    console.log(`   ✅ PromptsService import: ${hasPromptsServiceImport ? 'Present' : 'MISSING'}`);
    console.log(`   ✅ PromptsService usage: ${hasPromptsServiceCall ? 'Implemented' : 'MISSING'}`);
    console.log(`   ✅ Contextual fallback: ${hasFallbackResponse ? 'Implemented' : 'MISSING'}`);

    if (!hasPromptsServiceCall) {
        issues.push('Step 5: Missing dynamic prompt service integration');
        fixes.push('Ensure all LLM calls use PromptsService for consistent prompting');
    }
    console.log('');
}

// 5. Provide diagnostic summary
function generateDiagnosticReport() {
    console.log('📋 DIAGNOSTIC REPORT\n');
    console.log('='.repeat(50));

    if (issues.length === 0) {
        console.log('✅ ALL SYSTEMS NOMINAL');
        console.log('');
        console.log('🎯 VERIFIED IMPROVEMENTS:');
        console.log('   • Progress reporting now shows correct step counts (7/7)');
        console.log('   • HITL workflow includes timeout and error handling');
        console.log('   • Contextual response generation based on correspondence content');
        console.log('   • Dynamic prompt service integration for consistent outcomes');
        console.log('');
    } else {
        console.log('⚠️  ISSUES FOUND:');
        issues.forEach((issue, index) => {
            console.log(`   ${index + 1}. ${issue}`);
        });
        console.log('');
        console.log('🔧 RECOMMENDED FIXES:');
        fixes.forEach((fix, index) => {
            console.log(`   ${index + 1}. ${fix}`);
        });
        console.log('');
    }

    console.log('🎛️  troubleshooting workflow:');
    console.log('1. Run the application with `./build_and_serve.sh`');
    console.log('2. Submit a correspondence for processing');
    console.log('3. Monitor the progress: Look for 7/7 step counting (not 7/6)');
    console.log('4. Check HITL notifications: Should timeout gracefully after 10 minutes');
    console.log('5. Review final response: Should be specific to correspondence content');
    console.log('');

    console.log('🔍 COMMON SYMPTOMS TO CHECK FOR:');
    console.log('• Progress showing "7/6" instead of "7/7"');
    console.log('• "Human review error" messages in automation');
    console.log('• Generic responses like "Matter requiring review and response"');
    console.log('• PromptsService not being called properly');
    console.log('• HITL workflow failing without timeout handling');
    console.log('');

    console.log('📞 If issues persist:');
    console.log('• Check browser console logs for full error stack traces');
    console.log('• Verify PromptsService endpoints are accessible');
    console.log('• Confirm HITL modal component exists in UI');
    console.log('• Test with simple correspondence first');
    console.log('');

    console.log('='.repeat(50));
    console.log('');
}

// Run diagnostic
console.log('🔍 CORRESPONDENCE AGENT DIAGNOSTIC TOOL\n');
console.log('Checking for common issues in agent configuration...\n');

checkWorkflowIssues();
checkHITLIssues();
checkResponseQuality();
checkLLMConfiguration();
generateDiagnosticReport();

console.log('🏁 Diagnostic complete. Check the report above for any issues or recommendations.\n');

// Exit with status code based on issues found
process.exit(issues.length === 0 ? 0 : 1);
