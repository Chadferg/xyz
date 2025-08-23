# Financial Invoice Processing System

## Overview

This system replicates the functionality of the N8N workflows (1200_001_Extract_Invoice_Details_Google and 1200_002_Invoice_Handling_Agent_Google) within a LangChain framework. It provides a complete standalone HTML interface with modal input, chatbot output display, and real-time streaming capabilities.

## Features

- **Modal Interface**: Clean, user-friendly modal for data input with black text and light orange activation buttons
- **File Upload**: Support for PDF and image invoice files
- **Chatbot Interface**: Real-time streaming of all agent outputs with conversation history
- **Multi-Agent Transparency**: Clear attribution of responses to specific agents
- **Reusable Components**: Modular design for integration across multiple HTML files

## Folder Structure

```
01200-Financial/
├── index.html
├── styles/
│   └── financial-agent.css
├── components/
│   └── agents/
│       └── financial-agent.js
├── chatbots/
│   └── financial-chatbot.js
├── modals/
│   └── InvoiceModal.js
├── docs/
│   └── README.md
└── supabase/
    └── invoice_tables.sql
```

## Implementation Architecture

### 1. Main Interface (index.html)
- Single activation button to open the modal
- Modal form with all necessary data input fields
- Chatbot interface for displaying processing results

### 2. Financial Agent (components/agents/financial-agent.js)
- Replicates N8N workflow functionality in LangChain framework
- Handles invoice extraction from file uploads
- Integrates with OpenAI for invoice detail extraction
- Manages storage upload and spreadsheet updates
- Provides real-time streaming of all operations
- Processes project metadata (organization, project name, project number)

### 3. Chatbot Interface (chatbots/financial-chatbot.js)
- Reusable component for displaying agent interactions
- Real-time streaming of responses
- Conversation history maintenance
- Multi-agent message attribution

### 4. Modal Interface (modals/InvoiceModal.js)
- Handles modal display and user input
- Validates form data
- Triggers invoice processing workflows

## PDF Extraction Methodology

### Current Implementation (LlamaParser + OpenAI Multi-Modal Approach)
The current implementation uses LlamaParser as the primary extraction method with OpenAI's GPT-4o-mini as a fallback approach for different file types:

### Document Processing Workflow
1. **File Upload Handling**
   - Accept PDF and image files through HTML5 File API
   - Validate file type and size constraints
   - Process files with LlamaParser as primary extraction method

2. **Content Extraction**
   - **Primary Method**: LlamaParser API for structured JSON extraction
   - **Fallback Method**: OpenAI Vision API for image files, OpenAI text analysis for PDF files
   - Preserve document structure and formatting during extraction

3. **AI-Powered Analysis**
   - Use Vision API for image files with structured prompts
   - Use text completion for PDF files with extracted text
   - Request JSON-formatted response for consistent parsing
   - Handle multi-page documents and complex layouts

4. **Data Validation and Structuring**
   - Validate extracted data against expected formats
   - Cross-reference fields for consistency
   - Handle missing or ambiguous data gracefully
   - Apply business rules for data normalization

### Current Models/Technologies Used
- **OpenAI GPT-4o-mini**: For intelligent document analysis and data extraction
- **Vision API**: For processing PDF and image files directly
- **JavaScript/HTML/CSS**: For client-side processing and UI

### OpenAI Integration Details
The system uses OpenAI's Vision API capabilities to process invoices:

1. **GPT-4o-mini Model**
   - Processes both PDF and image files directly
   - Handles complex table structures and layouts
   - Extracts itemized details with complete column information
   - Distinguishes between invoice date and due date accurately

2. **Structured Prompt**
```
Please extract the following information from this invoice and return as JSON:
- Invoice Number
- Service Description
- Amount Due
- Invoice Date
- Due Date
- Invoice Status

Also extract the complete itemized table data with columns: Item Code, Description, Quantity, Unit Price, Discount, Total
And extract the summary totals: Subtotal, VAT, Grand Total

If any information is not clearly visible, mark as "Not Found".
Format the response as valid JSON with these exact field names.
```

### File-Based Processing
1. User uploads invoice file (PDF/Image)
2. System converts file to base64 format
3. File is sent to OpenAI Vision API for intelligent analysis
4. AI returns structured JSON with complete invoice details
5. System validates and structures the data
6. Uploads invoice to storage
7. Appends details to spreadsheet
8. Displays results in chatbot and modal with complete table data

## API Requirements

### Authentication
- OpenAI API key stored in localStorage
- Google API credentials (in production implementation)

### Rate Limiting
- OpenAI API rate limits apply
- Retry logic implemented for failed requests
- Exponential backoff for rate limit handling

### Fallback Procedures
- Local storage for temporary data persistence
- Error handling for API failures
- User notifications for processing issues

## Deployment Instructions

1. **Setup**
   ```bash
   # No additional setup required for standalone HTML version
   # For production, configure API keys and service credentials
   ```

2. **Configuration**
   - Set OpenAI API key in the interface
   - Configure storage and spreadsheet integration endpoints
   - Update service account credentials for Google integration

3. **Integration**
   - Copy the entire folder structure to your project
   - Include the necessary script tags in your HTML
   - Initialize components with `initializeInvoiceModal()`, `initializeFinancialAgent()`, and `initializeChatbot()`

## Component Interactions

```
User Input → Modal → Financial Agent → Chatbot Output
                    ↳ OpenAI API
                    ↳ Storage Service
                    ↳ Spreadsheet Service
```

## Supabase Integration

For production deployment, the system can integrate with Supabase for data storage. See `supabase/invoice_tables.sql` for required table structures.

## Multi-Agent Transparency

All agent operations are streamed in real-time to the chatbot interface with clear attribution:
- System messages for workflow steps
- Agent responses for processing updates
- Error messages for troubleshooting
- Success confirmations for completed operations

## Error Handling

- Input validation for required fields
- API error handling with retry logic
- User-friendly error messages
- Graceful degradation for service failures

## Future Enhancements

- Integration with actual Google APIs for email, Drive, and Sheets
- Advanced invoice validation rules
- Support for multiple invoice formats
- Enhanced error recovery mechanisms
- Performance optimization for large files
