# Chatbot System Documentation

This document provides comprehensive documentation for the chatbot system, including Flowise AI integration, document processing, and conversational AI capabilities.

## Overview

The chatbot system leverages Flowise AI to provide intelligent document analysis and conversational interfaces across the EPCM platform. It integrates seamlessly with the document management system to enable AI-powered interactions with uploaded documents.

## System Architecture

### Flowise Integration
- **Platform**: Flowise AI for building LLM applications
- **Document Processing**: Automatic embedding and vector storage
- **Conversational AI**: Natural language queries against document content
- **Multi-modal Support**: Text, PDF, and structured data processing

### Core Components
- **Document Stores**: Dedicated storage for each page's documents
- **Vector Embeddings**: Semantic search capabilities
- **Chat Interfaces**: Modal-based chat windows
- **Context Management**: Maintains conversation history and context

## Document Store Integration

### Store Configuration
Each page has dedicated Flowise document stores:
- **00435-store**: Contracts and legal documents
- **00889-store**: Financial documents
- **03010-store**: Email archives
- **00300-store**: Construction documents

### Store Capabilities
- **Vector Search**: Semantic similarity search
- **Context Retrieval**: Relevant document excerpts
- **Multi-document Queries**: Cross-document analysis
- **Real-time Updates**: New documents immediately available

## Chatbot Types

### Page-Specific Chatbots
| Page Prefix | Chatbot Focus | Document Types |
|-------------|---------------|----------------|
| **00435** | Contract Analysis | Legal contracts, agreements, correspondence |
| **00889** | Financial Analysis | Budgets, invoices, financial reports |
| **03010** | Email Management | Email archives, attachments, communications |
| **00300** | Construction Analysis | Plans, safety reports, progress documents |

### Agent Integration
Chatbots are integrated with specific AI agents:
- **Legal Analysis Agent**: Contract interpretation and analysis
- **Financial Analysis Agent**: Budget and financial data insights
- **Email Categorization Agent**: Email content classification
- **Construction Progress Agent**: Project status and safety analysis

## Conversational Capabilities

### Query Types
- **Document Q&A**: Ask questions about specific documents
- **Comparative Analysis**: Compare multiple documents
- **Summary Generation**: Generate document summaries
- **Extraction**: Extract specific information (dates, amounts, terms)

### Context Features
- **Conversation History**: Maintains chat context
- **Document References**: Links to source documents
- **Citation Tracking**: Shows document sources for answers
- **Multi-turn Dialog**: Follow-up questions and clarifications

## Technical Implementation

### Flowise Configuration
```json
{
  "chatflow": {
    "name": "EPCM Document Chatbot",
    "nodes": [
      {
        "type": "Document Store",
        "config": {
          "storeId": "00435-store-uuid",
          "chunkSize": 1000,
          "chunkOverlap": 200
        }
      },
      {
        "type": "Conversational Retrieval QA Chain",
        "config": {
          "llm": "gpt-4",
          "memory": true,
          "returnSourceDocuments": true
        }
      }
    ]
  }
}
```

### API Integration
```javascript
// Initialize chatbot session
POST /api/chatbot/init
{
  "store_id": "00435-store-uuid",
  "page_prefix": "00435",
  "user_id": "contributor-uuid"
}

// Send message to chatbot
POST /api/chatbot/message
{
  "session_id": "session-uuid",
  "message": "What are the key terms in this contract?",
  "document_ids": ["doc-uuid-1", "doc-uuid-2"]
}

// Get conversation history
GET /api/chatbot/history?session_id=session-uuid
```

## Document Processing Pipeline

### 1. Document Ingestion
- **Upload**: Documents uploaded to appropriate store
- **Text Extraction**: Content extracted using appropriate parsers
- **Chunking**: Documents split into manageable chunks
- **Embedding**: Text converted to vector representations

### 2. Vector Storage
- **Storage**: Vectors stored in Flowise document store
- **Indexing**: Optimized for fast retrieval
- **Metadata**: Document metadata preserved
- **Updates**: Real-time updates when documents added

### 3. Query Processing
- **Vector Search**: Semantic similarity matching
- **Context Assembly**: Relevant chunks assembled
- **LLM Processing**: GPT models generate responses
- **Response Formatting**: Human-readable answers with sources

## Chat Interface Design

### Modal Integration
Chatbots are integrated into modal dialogs:
- **Full-screen Mode**: Dedicated chat interface
- **Side Panel**: Document preview with chat
- **Inline Chat**: Contextual chat within documents
- **Mobile Responsive**: Optimized for mobile devices

### UI Components
```javascript
// Chatbot modal component structure
<ChatbotModal>
  <DocumentViewer />
  <ChatInterface>
    <MessageHistory />
    <InputArea />
    <QuickActions />
  </ChatInterface>
</ChatbotModal>
```

## Performance Optimization

### Caching Strategy
- **Query Cache**: Cache frequent queries
- **Document Cache**: Cache processed documents
- **Embedding Cache**: Cache vector embeddings
- **Session Cache**: Cache conversation context

### Scaling Considerations
- **Load Balancing**: Distribute across multiple Flowise instances
- **Document Sharding**: Split large document sets
- **Rate Limiting**: Prevent API abuse
- **Resource Monitoring**: Track usage and performance

## Security & Privacy

### Data Protection
- **Document Encryption**: Encrypted storage for sensitive documents
- **Access Control**: Role-based document access
- **Audit Logging**: Track all chatbot interactions
- **Data Retention**: Configurable retention policies

### Privacy Features
- **PII Detection**: Automatic detection of personal information
- **Redaction**: Sensitive information redaction
- **Consent Management**: User consent for document processing
- **Right to be Forgotten**: Document deletion capabilities

## Monitoring & Analytics

### Usage Metrics
- **Query Volume**: Number of questions asked
- **Response Quality**: User satisfaction ratings
- **Document Usage**: Most frequently accessed documents
- **Performance Metrics**: Response times and accuracy

### Health Monitoring
```sql
-- Check chatbot usage by page
SELECT 
  ds.storage_path,
  COUNT(*) as total_queries,
  AVG(response_time) as avg_response_time,
  COUNT(DISTINCT user_id) as unique_users
FROM chatbot_sessions cs
JOIN document_stores ds ON cs.store_id = ds.id
WHERE cs.created_at > NOW() - INTERVAL '7 days'
GROUP BY ds.storage_path;

-- Monitor document processing status
SELECT 
  store_id,
  COUNT(*) as total_docs,
  SUM(CASE WHEN is_embedded = true THEN 1 ELSE 0 END) as embedded_docs,
  AVG(processing_time) as avg_processing_time
FROM flowise_documents
GROUP BY store_id;
```

## Troubleshooting

### Common Issues
1. **Chatbot not responding**: Check Flowise service status
2. **Document not found**: Verify document store configuration
3. **Slow responses**: Check vector store performance
4. **Inaccurate answers**: Review document quality and embedding settings

### Debug Tools
```javascript
// Test chatbot connectivity
GET /api/chatbot/health

// Check document store status
GET /api/chatbot/store/{store_id}/status

// Validate document embedding
GET /api/chatbot/document/{document_id}/validate

// Reset chatbot session
POST /api/chatbot/session/{session_id}/reset
```

## Best Practices

### Document Preparation
- **Quality Documents**: Ensure documents are high-quality and readable
- **Consistent Formatting**: Use consistent document formats
- **Clear Structure**: Well-structured documents yield better results
- **Metadata**: Include relevant metadata for context

### Query Optimization
- **Specific Questions**: Ask specific, focused questions
- **Context Provision**: Provide context when asking questions
- **Document Selection**: Select relevant documents for queries
- **Follow-up Questions**: Use conversation history effectively

### User Experience
- **Clear Instructions**: Provide clear guidance on chatbot usage
- **Feedback Mechanism**: Allow users to rate responses
- **Help Documentation**: Provide examples and tips
- **Error Handling**: Graceful handling of errors and edge cases

## Future Enhancements

### Planned Features
- **Multi-language Support**: Support for multiple languages
- **Voice Integration**: Voice-to-text and text-to-voice
- **Advanced Analytics**: Detailed conversation analytics
- **Custom Models**: Fine-tuned models for specific domains

### Integration Roadmap
- **External APIs**: Integration with external document sources
- **Collaborative Features**: Shared chat sessions and annotations
- **Mobile App**: Native mobile chatbot applications
- **Voice Assistants**: Integration with voice assistants like Alexa/Siri
