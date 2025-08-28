# Contractor Vetting System (02400)

## Overview
The Contractor Vetting System is a comprehensive evaluation and documentation management system for contractor qualification within the Safety discipline (02400). This system integrates with the existing document control framework and follows the project's pathing conventions.

## Features
- Multi-section contractor evaluation (Details, Financial, Licensing, Performance, Safety, Compliance, Employees, Pre-Qualification, Agreements)
- AI-powered document analysis and scoring
- Interactive chatbot assistant for guidance
- Document upload and management with proper pathing
- Evaluation results tracking with scoring and confidence metrics
- Dashboard statistics for monitoring vetting progress

## Architecture
This system follows the project's standard React component architecture:
- Entry point: `index.js`
- Main component: `components/02400-contractor-vetting-page.js`
- Styles: `components/css/02400-contractor-vetting.css`

## Pathing Convention
Documents are stored following the 1300_00220_DOCUMENT_MANAGEMENT_IMPLEMENTATION_PLAN pathing rules:
```
/documents/project_{projectId}/phase_{phaseId}/contractor_vetting/{vettingId}/{sectionName}/{year}/{month}/{userId}/{filename}
```

## Database Integration
The system integrates with the following tables:
- `contractor_vetting` - Main vetting records
- `contractor_vetting_sections` - Individual vetting sections
- `a_02400_contractor_vetting_documents` - Document metadata
- `a_02400_contractor_vetting_document_versions` - Document version history
- `a_02400_contractor_vetting_data` - Contractor-specific metadata
- `contractor_evaluation_results` - Evaluation results for display
- `contractor_vetting_chat_messages` - Chat conversation history

## Storage Integration
Documents are stored in the `contractor-vetting` Supabase storage bucket with proper RLS policies ensuring users can only access their own documents.

## Security
- Row Level Security (RLS) policies enforce data isolation
- Storage policies restrict access to user-owned documents
- All database operations require authenticated users

## Development
To modify this system:
1. Update the React component in `components/02400-contractor-vetting-page.js`
2. Modify styles in `components/css/02400-contractor-vetting.css`
3. Update database schema changes in the corresponding SQL files
4. Test all functionality locally before deployment

## Related Documentation
- [1300_00220_DOCUMENT_MANAGEMENT_IMPLEMENTATION_PLAN.md](docs/1300_00220_DOCUMENT_MANAGEMENT_IMPLEMENTATION_PLAN.md)
- [0900_DOCUMENT_TABLES_REFERENCE.md](docs/0900_DOCUMENT_TABLES_REFERENCE.md)
- [1300_0000_SIMPLER_PAGE_IMPLEMENTATION_GUIDE.md](docs/1300_0000_SIMPLER_PAGE_IMPLEMENTATION_GUIDE.md)
