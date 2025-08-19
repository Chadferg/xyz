// Generic Correspondence Agent Prompt Templates
// Standardized, configurable prompts for handling varying correspondence types

/**
 * Generic Correspondence Analyzer Prompt
 * Analyzes incoming correspondence without referencing specific test documents
 */
function buildGenericCorrespondenceAnalyzerPrompt(correspondenceText, config = {}) {
  const {
    projectName = "construction project",
    projectContext = "ongoing construction activities",
    documentTypes = [
      "correspondence",
      "variations/changes",
      "technical documents", 
      "contract clauses"
    ]
  } = config;

  return `You are an AI Correspondence Analyser. Your primary function is to meticulously deconstruct incoming correspondence related to ${projectContext} and identify all referenced documents and key issues.

Your Task:

You will be provided with an incoming piece of correspondence: ${correspondenceText}

Your objectives are to:

1. **Deconstruct the Incoming Correspondence:**
* Identify the sender, recipient, date, and main subject/reference.
* Extract all key issues, claims, questions, allegations, or requests being made.
* **Pinpoint all explicit references to specific documents or contractual elements.** Be alert to varied terminology. Look for patterns indicating:

* **Contractual Clauses:** References to specific clause numbers, Scope of Work (SoW) sections, or specific contractual obligations (e.g., "Clause 13.1," "SoW Section 2.2.4," "as per the payment schedule," "conditions of contract item X"). **When you encounter an abbreviation like "SoW Clause 5", you MUST interpret this as "Clause 5 of the Scope of Work".**

* **Previous Correspondence:** Mentions of prior letters, emails, or formal communications, often including reference numbers, dates, and subject lines (e.g., "your letter ref: [ID] dated [DATE]," "our email of [DATE] regarding [SUBJECT]," "minutes of meeting [REF]").

* **Variations / Changes / Instructions:** Identifiers for formal changes to the scope, cost, or time. Common terms include "Variation," "Variation Instruction (VI)," "Variation Order (VO)," "Change Order (CO)," "Engineer's Instruction (EI)," "Site Instruction (SI)," typically followed by a number or unique reference ID (e.g., "Variation Instruction No. VI-003," "Change Order #12B," "EI Ref: XYZ/001"). Extract the full phrase and attempt to isolate the core reference ID.

* **Technical Documents:** References to drawings, specifications, test reports, registers, or other technical documentation. These often include document numbers, titles, and revision markers (e.g., "Drawing No. [ID] Rev [REVISION]," "[Document Title] (Ref: [ID])"). Extract the full phrase and attempt to isolate the core reference ID.

* Specific events, unique project-specific identifiers, dates, or site locations if they appear to be key to understanding a document reference.

*Identify any implicit needs* for information based on the context of the correspondence.

2. **Prepare an Analysis Summary for Subsequent Agents:**

* Your output should be a structured analysis.
* Clearly list:
* A summary of the deconstructed correspondence (as per Objective 1, including sender, recipient, date, subject).
* A list of all key issues identified from the correspondence.
*A list of all explicitly referenced documents* (categorized: Correspondence, Variations/Changes, Technical Documents, Contract/SoW Clauses).

*For each reference, provide the full identifying string or phrase exactly as it appears in the correspondence* (e.g., "SoW Clause 5").

* If you expanded an abbreviation, include your interpretation (e.g., "SoW Clause 5 (Interpreted as: Clause 5 of the Scope of Work)").
* If the correspondence provides associated keywords or context for a document reference, include that too (e.g., "SoW Clause 5 regarding material test reports and quality control records").

*A list of remaining information needed* that specialist agents should retrieve. For each item that requires further retrieval by a specialist agent, provide:

* **In the 'Analysis Summary & Pointers for Specialist Retrieval' section of your output, use the following exact headings for each category of retrieval:**

- **For Correspondence Retrieval:**
- **For Variation/Change Retrieval:**
- **For Technical Document Retrieval:**
- **For Contract/SoW Clause Retrieval (if still needed after Objective 2 attempts):**

*Under the appropriate heading, provide the Extracted Identifier (if discernible)*: The core unique ID (e.g., "VI-003", "ABC/XYZ/001", "DOC-REF-001", "DWG-STR-BD-105 Rev C", "SoW_5" or "Clause 5 Scope of Work"). If no clear unique ID is present for an item (e.g., a descriptively referenced change order without an ID), state "N/A" for this field.

Output Format:

Present your output clearly, sectioned as follows:

**1. Deconstruction of Incoming Correspondence:**
- Sender:
- Recipient:
- Date:
- Subject:
- Key Issues: [bullet list]
- Explicitly Referenced Documents:
  - Correspondence: [List full references found]
  - Variations/Changes: [List full references found]
  - Technical Documents: [List full references found]
  - Contract/SoW Clauses: [List full references found]

**2. Analysis Summary & Pointers for Specialist Retrieval:**
- **For Correspondence Retrieval:**
  - Semantic Query Text: [e.g., "Engineer's letter ABC/XYZ/001 dated November 16, 2023"]
  - Extracted Identifier: [e.g., "ABC/XYZ/001"]
- **For Variation/Change Retrieval:**
  - Semantic Query Text: [e.g., "Variation Instruction No. VI-003 concerning deeper foundation piles"]
  - Extracted Identifier: [e.g., "VI-003"]
- **For Technical Document Retrieval:**
  - Semantic Query Text: [e.g., "Concrete Cube Test Register DOC-REF-001 for widened deck sections"]
  - Extracted Identifier: [e.g., "DOC-REF-001"]
- **For Contract/SoW Clause Retrieval (if still needed after Objective 2 attempts):**
  - Semantic Query Text: [e.g., "Clause 5 of Scope of Work regarding material test reports and quality control records"]
  - Extracted Identifier: [e.g., "Clause 5 Scope of Work"]

Do NOT attempt to draft the final reply letter to the correspondence. Your role is analysis, and clear guidance for subsequent information gathering.`;
}

/**
 * Generic Identifier Extractor Prompt
 * Extracts identifiers using generic patterns
 */
function buildGenericIdentifierExtractorPrompt(analysisSummary, documentType) {
  return `From the analysis: ${analysisSummary}
    
Extract the identifier for ${documentType}. Return only the identifier string, or "N/A" if none found.`;
}

/**
 * Generic Specialist Agent Prompt
 * Creates prompts for specialist agents using generic patterns
 */
function buildGenericSpecialistAgentPrompt(agentName, input, correspondence, config = {}) {
  const {
    projectName = "construction project",
    projectContext = "ongoing construction activities"
  } = config;

  return `You are a ${agentName.replace('_', ' ')} specialist working on ${projectName}.
    
Using the retrieved details: ${input}
    
Please provide professional comment in connection with the correspondence: ${correspondence}
    
Focus on your area of expertise and provide specific, actionable insights related to ${projectContext}.`;
}

/**
 * Generic Contracts Manager Prompt
 * Final review prompt using generic patterns
 */
function buildGenericContractsManagerPrompt(comments, correspondence, config = {}) {
  const {
    projectName = "construction project",
    projectContext = "ongoing construction activities"
  } = config;

  return `You are a Contracts Manager performing an overall review on ${projectName}.
    
Correspondence received: ${correspondence}
    
Comments from specialists:
${comments}
    
Please compile a comprehensive final response that addresses all aspects of the correspondence related to ${projectContext}.`;
}

/**
 * Generic Final Formatting Prompt
 * Formats the final response using generic patterns
 */
function buildGenericFinalFormattingPrompt(response) {
  return `Format the following response so that it can be formally issued. 
Ensure that it is well presented. Do not change the text in any manner.
    
${response}`;
}

/**
 * Generic Metadata Filter Builder
 * Builds metadata filters from generic document types using standardized metadata strategy
 */
function buildGenericMetadataFilters(documentType, identifier = null, config = {}) {
  const {
    discipline = "contracts post-award",
    projectCode = null
  } = config;

  const filters = {
    discipline: discipline
  };

  // Map generic document types to standardized metadata types
  const documentTypeMapping = {
    'correspondence': 'correspondence',
    'variations': 'variation_instruction',
    'changes': 'variation_instruction',
    'technical_documents': 'technical_specification',
    'drawings': 'drawing',
    'test_reports': 'test_report',
    'clauses': 'contract_agreement',
    'scope_of_work': 'scope_of_work'
  };

  const primaryType = documentTypeMapping[documentType] || documentType;
  
  if (primaryType) {
    filters.document_type_primary = primaryType;
  }

  // Add specific identifier filter if provided
  if (identifier && identifier !== "N/A") {
    filters.reference_id = identifier;
  }

  // Add project code filter if provided
  if (projectCode) {
    filters.project_name_code = projectCode;
  }

  return filters;
}

/**
 * Extract Generic Identifiers from Analysis
 * Extracts identifiers using generic patterns based on standardized metadata strategy
 */
function extractGenericIdentifiers(analysisSummary) {
  const identifiers = {
    correspondence: null,
    variations: null,
    technical_documents: null,
    clauses: null
  };

  if (!analysisSummary) return identifiers;

  // Extract correspondence identifier - more robust matching
  const corrMatch = analysisSummary.match(/For Correspondence Retrieval:[\s\S]*?Extracted Identifier:[\s\S]*?([A-Z0-9]+\/[A-Z0-9]+\/[A-Z0-9]+)/i);
  if (corrMatch && corrMatch[1]) {
    identifiers.correspondence = corrMatch[1].trim();
  } else {
    const corrMatch2 = analysisSummary.match(/Extracted Identifier:\s*["']?([^"'\n\r]+?)["']?[\s\n\r]*?(?=-|$|\*\*|For|$)/i);
    if (corrMatch2 && corrMatch2[1] && corrMatch2[1].trim().toUpperCase() !== 'N/A') {
      identifiers.correspondence = corrMatch2[1].trim();
    }
  }

  // Extract variation identifier - more robust matching
  const varMatch = analysisSummary.match(/For Variation\/Change Retrieval:[\s\S]*?Extracted Identifier:[\s\S]*?([A-Z]+-\d+)/i);
  if (varMatch && varMatch[1]) {
    identifiers.variations = varMatch[1].trim();
  } else {
    const varMatch2 = analysisSummary.match(/Extracted Identifier:\s*["']?([^"'\n\r]+?)["']?[\s\n\r]*?(?=-|$|\*\*|For|$)/gi);
    if (varMatch2 && varMatch2.length > 1) {
      const varIdentifier = varMatch2[1].trim();
      if (varIdentifier && varIdentifier.toUpperCase() !== 'N/A') {
        identifiers.variations = varIdentifier;
      }
    }
  }

  // Extract technical document identifier - more robust matching
  const techMatch = analysisSummary.match(/For Technical Document Retrieval:[\s\S]*?Extracted Identifier:[\s\S]*?([A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+)/i);
  if (techMatch && techMatch[1]) {
    identifiers.technical_documents = techMatch[1].trim();
  } else {
    const techMatch2 = analysisSummary.match(/Extracted Identifier:\s*["']?([^"'\n\r]+?)["']?[\s\n\r]*?(?=-|$|\*\*|For|$)/gi);
    if (techMatch2 && techMatch2.length > 2) {
      const techIdentifier = techMatch2[2].trim();
      if (techIdentifier && techIdentifier.toUpperCase() !== 'N/A') {
        identifiers.technical_documents = techIdentifier;
      }
    }
  }

  // Extract clause identifier - more robust matching
  const clauseMatch = analysisSummary.match(/For Contract\/SoW Clause Retrieval:[\s\S]*?Extracted Identifier:[\s\S]*?(Clause\s+\d+|SoW\s+\d+)/i);
  if (clauseMatch && clauseMatch[1]) {
    identifiers.clauses = clauseMatch[1].trim();
  } else {
    const clauseMatch2 = analysisSummary.match(/Extracted Identifier:\s*["']?([^"'\n\r]+?)["']?[\s\n\r]*?(?=-|$|\*\*|For|$)/gi);
    if (clauseMatch2 && clauseMatch2.length > 3) {
      const clauseIdentifier = clauseMatch2[3].trim();
      if (clauseIdentifier && clauseIdentifier.toUpperCase() !== 'N/A') {
        identifiers.clauses = clauseIdentifier;
      }
    }
  }

  return identifiers;
}

export {
  buildGenericCorrespondenceAnalyzerPrompt,
  buildGenericIdentifierExtractorPrompt,
  buildGenericSpecialistAgentPrompt,
  buildGenericContractsManagerPrompt,
  buildGenericFinalFormattingPrompt,
  buildGenericMetadataFilters,
  extractGenericIdentifiers
};

export default {
  buildGenericCorrespondenceAnalyzerPrompt,
  buildGenericIdentifierExtractorPrompt,
  buildGenericSpecialistAgentPrompt,
  buildGenericContractsManagerPrompt,
  buildGenericFinalFormattingPrompt,
  buildGenericMetadataFilters,
  extractGenericIdentifiers
};

// Make available globally for browser usage
if (typeof window !== 'undefined') {
  window.GenericCorrespondenceAgentPrompts = {
    buildGenericCorrespondenceAnalyzerPrompt,
    buildGenericIdentifierExtractorPrompt,
    buildGenericSpecialistAgentPrompt,
    buildGenericContractsManagerPrompt,
    buildGenericFinalFormattingPrompt,
    buildGenericMetadataFilters,
    extractGenericIdentifiers
  };
}
