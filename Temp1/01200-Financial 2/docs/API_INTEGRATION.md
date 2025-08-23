# API Integration Guide

## Overview

This document details the API requirements and integration procedures for the Financial Invoice Processing system. The system is designed to integrate with external services while maintaining the core functionality demonstrated in the N8N workflows.

## Required APIs

### 1. OpenAI API (GPT-4o-mini)
**Purpose**: Intelligent invoice extraction from documents
**Authentication**: API Key
**Rate Limits**: Standard OpenAI limits apply
**Endpoints Used**:
- `POST /v1/chat/completions` for document analysis
- **Model**: gpt-4o-mini for cost-effective processing
- **Capabilities**: 
  - Vision API for image file processing
  - Text analysis for PDF file processing
  - Table extraction, structured data output

### 2. Google Drive API
**Purpose**: Invoice file storage
**Authentication**: OAuth 2.0
**Rate Limits**: Google API quotas
**Endpoints Used**:
- `POST /upload/drive/v3/files` for file upload
- `GET /drive/v3/files/{fileId}` for file metadata

### 3. Google Sheets API
**Purpose**: Invoice data storage
**Authentication**: OAuth 2.0
**Rate Limits**: Google API quotas
**Endpoints Used**:
- `POST /v4/spreadsheets/{spreadsheetId}/values/{range}:append` for data appending

## Authentication Methods

### OpenAI API Key
```javascript
// Store in localStorage
localStorage.setItem('openai-api-key', 'your-api-key-here');

// Retrieve for API calls
const apiKey = localStorage.getItem('openai-api-key');
```

### Google OAuth 2.0
For production implementation, use Google's OAuth 2.0 flow:
1. Register application in Google Cloud Console
2. Implement OAuth flow to obtain access tokens
3. Refresh tokens as needed

## Rate Limiting Considerations

### OpenAI Rate Limits
- **RPM** (Requests Per Minute): Varies by model and tier
- **TPM** (Tokens Per Minute): Varies by model and tier
- **Implementation**: Exponential backoff retry logic

### Google API Quotas
- **Daily quotas** for each service
- **Per-user limits** to prevent abuse
- **Implementation**: Request quota monitoring and retry logic

## Fallback Procedures

### API Failure Handling
1. **Retry Logic**: Exponential backoff (1s, 2s, 4s, 8s, 16s)
2. **Circuit Breaker**: Temporarily disable failing services
3. **Local Storage**: Cache critical data during outages
4. **User Notification**: Inform users of service issues

### Data Persistence
```javascript
// Example fallback for failed API calls
async function saveInvoiceWithFallback(invoiceData) {
    try {
        // Attempt primary storage
        await saveToGoogleSheets(invoiceData);
    } catch (error) {
        // Fallback to local storage
        const fallbackData = {
            ...invoiceData,
            savedLocally: new Date().toISOString(),
            syncPending: true
        };
        localStorage.setItem(`pending_invoice_${invoiceData.id}`, JSON.stringify(fallbackData));
        console.warn('Invoice saved locally, sync pending:', invoiceData.id);
    }
}
```

## Error Handling

### Common Error Scenarios
1. **Invalid API Key**: Prompt user for valid key
2. **Network Issues**: Retry with exponential backoff
3. **Rate Limiting**: Queue requests and retry later
4. **Service Unavailable**: Fallback to local storage
5. **Data Validation**: Reject invalid invoice data

### Error Recovery
```javascript
// Example error handling pattern
async function processInvoiceWithErrorHandling(invoiceData) {
    const maxRetries = 3;
    let attempts = 0;
    
    while (attempts < maxRetries) {
        try {
            return await processInvoice(invoiceData);
        } catch (error) {
            attempts++;
            if (attempts >= maxRetries) {
                throw new Error(`Failed after ${maxRetries} attempts: ${error.message}`);
            }
            
            // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempts) * 1000));
        }
    }
}
```

## Security Considerations

### API Key Security
- Never expose API keys in client-side code
- Use environment variables for server-side components
- Implement key rotation procedures
- Monitor API usage for anomalies

### Data Protection
- Encrypt sensitive data in transit and at rest
- Implement proper access controls
- Regular security audits
- Compliance with data protection regulations

## Monitoring and Logging

### API Usage Tracking
```javascript
// Log API calls for monitoring
function logApiCall(service, endpoint, status, duration) {
    console.log(`API Call: ${service} ${endpoint} - Status: ${status} - Duration: ${duration}ms`);
    
    // In production, send to monitoring service
    // analytics.track('api_call', { service, endpoint, status, duration });
}
```

### Performance Metrics
- Response time monitoring
- Error rate tracking
- Usage statistics
- Quota utilization

## Integration Testing

### Test Scenarios
1. **Happy Path**: All services working normally
2. **API Failure**: One or more services unavailable
3. **Rate Limiting**: Services returning 429 errors
4. **Invalid Data**: Malformed invoice data
5. **Network Issues**: Intermittent connectivity

### Testing Framework
```javascript
// Example integration test structure
describe('Invoice Processing Integration', () => {
    test('should process invoice from file with metadata', async () => {
        // Mock API responses
        mockOpenAIResponse(mockInvoiceData);
        const mockFile = new File(['test'], 'invoice.pdf', { type: 'application/pdf' });
        const metadata = {
            organizationName: 'ABC Solutions LTD',
            projectName: 'Website Redesign Project',
            projectNumber: 'PROJ-2025-001'
        };
        
        // Execute processing
        const result = await processInvoiceFromFile(mockFile, metadata);
        
        // Verify results
        expect(result).toBeDefined();
        expect(result.invoiceNumber).toBe('INV-20250310');
        expect(result.organizationName).toBe('ABC Solutions LTD');
    });
});
```

## Deployment Considerations

### Environment Configuration
```javascript
// Environment-specific configuration
const config = {
    development: {
        openai: {
            baseUrl: 'https://api.openai.com/v1',
            model: 'gpt-4o-mini'
        },
        google: {
            clientId: 'dev-client-id',
            redirectUri: 'http://localhost:3000/callback'
        }
    },
    production: {
        openai: {
            baseUrl: 'https://api.openai.com/v1',
            model: 'gpt-4o-mini'
        },
        google: {
            clientId: 'prod-client-id',
            redirectUri: 'https://yourdomain.com/callback'
        }
    }
};
```

### Service Health Checks
Implement health checks for all dependent services:
- OpenAI API availability
- Google service connectivity
- Database connectivity
- Storage service status

## Maintenance Procedures

### Regular Tasks
1. **API Key Rotation**: Update keys according to security policy
2. **Quota Monitoring**: Track usage against limits
3. **Performance Tuning**: Optimize slow operations
4. **Security Updates**: Apply security patches
5. **Backup Verification**: Test data recovery procedures

### Emergency Procedures
1. **Service Outage**: Switch to fallback mechanisms
2. **Security Incident**: Isolate affected components
3. **Data Corruption**: Restore from backups
4. **Performance Degradation**: Scale resources or disable non-critical features

This API integration guide provides the foundation for implementing the full functionality of the N8N workflows in a LangChain framework while maintaining robust error handling and security practices.
