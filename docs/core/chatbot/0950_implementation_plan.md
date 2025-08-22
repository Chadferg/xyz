# Implementation Plan for Real-Time Correspondence Agent Streaming

[Overview]
Implement real-time streaming of agent responses through WebSocket integration and chunked message delivery while maintaining system reliability.

[Types]  
1. StreamingMessageChunk type:
- id: string (UUID)
- agent: string 
- content: string
- isFinal: boolean
- timestamp: ISO8601
- sequence: number

2. ErrorPayload type:
- code: string
- message: string
- recoverable: boolean
- retryAfter: number (ms)

[Files]
1. New Files:
- client/src/lib/streaming/websocketService.js (WebSocket manager)
- client/src/components/chatbots/streaming/ChunkedMessageRenderer.jsx (UI component)

2. Modified Files:
- CorrespondenceReplyModal.js:
  - Replace CustomEvent dispatch with WebSocket pipeline
  - Implement chunk splitting logic
  - Add error boundary handling

- ChatbotBase.js:
  - Add WebSocket subscription
  - Implement chunk aggregation
  - Add streaming UI states

3. Documentation Updates:
- docs/chatbot/streaming-implementation.md (New streaming architecture)
- docs/chatbot/agent-workflows.md (Update correspondence flow)

[Functions]
1. New Functions:
- websocketService.connectSession(sessionId)
- websocketService.subscribeToAgent(agentId)
- ChunkedMessageRenderer.renderChunk(chunk)

2. Modified Functions:
- processCorrespondence():
  - Split into async generator
  - Yield progressive chunks
- handleChatbotMessage():
  - Handle chunked messages
  - Manage message aggregation

[Classes]
1. New Classes:
- StreamingSessionManager (Handles WS connections)
- MessageChunker (Breaks responses into tokens)

2. Modified Classes:
- GenericCorrespondenceAgent:
  - Implement AsyncIterable interface
  - Add streaming control methods

[Dependencies]
- Add ws@8.12.0 (WebSocket client)
- Add lodash.chunk@4.3.0
- Remove flowise-embed (Legacy)

[Testing]
1. New Test Files:
- tests/streaming/throughput.test.js
- tests/ui/ChunkedRenderer.test.jsx

2. Test Cases:
- Message chunking under load
- Network interruption recovery
- Multi-agent session isolation

[Implementation Order]
1. Establish WebSocket infrastructure
2. Modify agent response generation
3. Implement chunked UI rendering
4. Add error recovery mechanisms
5. Update documentation
6. Performance testing
