# Generic Correspondence Agent Implementation

## Overview

This implementation refactors the correspondence agent to use generic, configurable patterns instead of hardcoded references to specific test documents. The new system allows the agent to handle varying correspondence types without being tied to specific document references like "CCTR-DHBEP-Phase1" or "UIC/DHBEP/E002".

## Key Features

### 1. Generic Prompt Templates
- **`buildGenericCorrespondenceAnalyzerPrompt()`** - Analyzes correspondence without hardcoded document references
- **`buildGenericIdentifierExtractorPrompt()`** - Extracts identifiers using generic patterns
- **`buildGenericSpecialistAgentPrompt()`** - Creates prompts for specialist agents with generic context
- **`buildGenericContractsManagerPrompt()`** - Final review prompt with generic project context
- **`buildGenericFinalFormattingPrompt()`** - Formats final responses generically

### 2. Metadata-Based Document Retrieval
- **`buildGenericMetadataFilters()`** - Builds standardized metadata filters using the documented strategy
- **`extractGenericIdentifiers()`** - Extracts document identifiers from analysis using standardized patterns

### 3. Dual Agent Implementation
- **`GenericCorrespondenceAgent`** - New generic implementation with configurable parameters
- **`CorrespondenceAgent`** - Legacy implementation with backward compatibility

## Implementation Details

### File Structure
```
src/pages/00435-contracts-post-award/components/agents/
├── 00435-03-generic-correspondence-agent.js          # Generic agent implementation
├── 00435-03-generic-correspondence-agent-prompts.js  # Generic prompt templates
├── 00435-03-generic-correspondence-agent-README.md   # This documentation
└── 00435-03-validation-test.js                      # Validation tests
```

### Configuration Options
The generic agent supports these configuration parameters:
- `projectName` - Name of the project (default: "construction project")
- `projectContext` - Context description (default: "ongoing construction activities")
- `pageId` - Page identifier (default: "00435")
- `disciplineCode` - Discipline code (default: "CONTRACTS")

### Metadata Strategy Integration
The implementation follows the standardized metadata strategy from `docs/0910_METADATA_STRATEGY.md`:
- Uses `document_type_primary` for document categorization
- Uses `reference_id` for specific document identification
- Supports discipline-based filtering

## Usage Examples

### Initialize Generic Agent
```javascript
const agent = new GenericCorrespondenceAgent({
  projectName: "Durban Highway Bridge Expansion",
  projectContext: "bridge construction project in Durban",
  pageId: '00435',
  disciplineCode: 'CONTRACTS'
});
```

### Process Correspondence
```javascript
const response = await agent.processCorrespondence("Correspondence text here...");
```

### Using Prompt Templates
```javascript
import { 
  buildGenericCorrespondenceAnalyzerPrompt,
  buildGenericMetadataFilters 
} from './00435-03-generic-correspondence-agent-prompts.js';

const prompt = buildGenericCorrespondenceAnalyzerPrompt(
  "Sample correspondence text", 
  { projectName: "Test Project" }
);

const filters = buildGenericMetadataFilters('variations', 'VI-003');
```

## Benefits

1. **Flexibility**: Can handle any correspondence type without hardcoded references
2. **Maintainability**: Single source of truth for prompt templates
3. **Scalability**: Easy to extend with new document types
4. **Backward Compatibility**: Legacy agent still works for existing integrations
5. **Standardization**: Follows documented metadata strategy for consistent document handling

## Migration Path

The legacy `CorrespondenceAgent` class maintains backward compatibility while the new `GenericCorrespondenceAgent` provides the enhanced functionality. Both can coexist during the transition period.

## Testing

Run validation tests:
```bash
# In browser console
runCorrespondenceAgentValidation();

# Or in Node.js
const { runValidationTests } = require('./00435-03-validation-test.js');
runValidationTests();
```

## Integration

The generic agent integrates with the existing system through:
- `CorrespondenceAgentIntegration` helper class
- `CorrespondenceReplyModal` interface
- Standardized metadata-based document retrieval
