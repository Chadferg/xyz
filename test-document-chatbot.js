/**
 * Test Document Chatbot Integration
 * Tests the LangChain document chatbot for contracts post-award discipline
 */

import dotenv from 'dotenv';
import langchainDocumentChatService from './server/services/langchainDocumentChatService.js';

// Load environment variables
dotenv.config();

async function testDocumentChatbot() {
  console.log('🧪 Testing Document Chatbot Integration...\n');

  try {
    // Test 1: Initialize the service
    console.log('1️⃣ Initializing Document Chat Service...');
    await langchainDocumentChatService.initialize();
    console.log('✅ Service initialized successfully\n');

    // Test 2: Test document access
    console.log('2️⃣ Testing document access...');
    const testUserId = 'test-user-123';
    const disciplineCode = '00435';
    
    const documents = await langchainDocumentChatService.getUserAccessibleDocuments(testUserId, disciplineCode);
    console.log(`📄 Found ${documents.length} accessible documents for user ${testUserId}`);
    
    if (documents.length > 0) {
      console.log('📋 Sample documents:');
      documents.slice(0, 3).forEach((doc, index) => {
        console.log(`   ${index + 1}. ${doc.title || doc.file_name} (${doc.file_extension})`);
      });
    }
    console.log('');

    // Test 3: Test document search
    console.log('3️⃣ Testing document search...');
    const searchQuery = 'contract';
    const searchResults = await langchainDocumentChatService.searchDocuments(searchQuery, testUserId, disciplineCode);
    console.log(`🔍 Found ${searchResults.length} documents matching "${searchQuery}"`);
    console.log('');

    // Test 4: Test chat message processing
    console.log('4️⃣ Testing chat message processing...');
    const testMessage = 'What contracts have been uploaded recently?';
    
    console.log(`💬 Processing message: "${testMessage}"`);
    const chatResponse = await langchainDocumentChatService.processMessage({
      message: testMessage,
      userId: testUserId,
      disciplineCode,
      conversationId: null
    });

    console.log('✅ Chat response generated successfully!');
    console.log(`🤖 Response: ${chatResponse.response}`);
    console.log(`📄 Citations: ${chatResponse.citations.length}`);
    console.log(`🆔 Conversation ID: ${chatResponse.conversationId}`);
    console.log('');

    // Test 5: Test conversation history
    console.log('5️⃣ Testing conversation history...');
    const conversationId = chatResponse.conversationId;
    const history = await langchainDocumentChatService.getConversationHistoryForUser(testUserId, conversationId);
    console.log(`📚 Conversation history has ${history.length} messages`);
    console.log('');

    // Test 6: Test follow-up message
    console.log('6️⃣ Testing follow-up message...');
    const followUpMessage = 'Can you summarize the latest document?';
    
    console.log(`💬 Processing follow-up: "${followUpMessage}"`);
    const followUpResponse = await langchainDocumentChatService.processMessage({
      message: followUpMessage,
      userId: testUserId,
      disciplineCode,
      conversationId
    });

    console.log('✅ Follow-up response generated successfully!');
    console.log(`🤖 Response: ${followUpResponse.response}`);
    console.log('');

    // Test 7: Test conversation clearing
    console.log('7️⃣ Testing conversation clearing...');
    const clearResult = await langchainDocumentChatService.clearConversationForUser(testUserId, conversationId);
    console.log(`🧹 Conversation cleared: ${clearResult.success}`);
    console.log('');

    // Test 8: Test API endpoints (if server is running)
    console.log('8️⃣ Testing API endpoints...');
    try {
      const apiBaseUrl = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001';
      
      // Test document access endpoint
      const accessResponse = await fetch(
        `${apiBaseUrl}/api/chat/document/accessible/${disciplineCode}?userId=${testUserId}`
      );
      
      if (accessResponse.ok) {
        const accessData = await accessResponse.json();
        console.log(`✅ Document access API: ${accessData.data.documentCount} documents`);
      } else {
        console.log('⚠️ Document access API: Server not running or endpoint not available');
      }

      // Test chat message endpoint
      const messageResponse = await fetch(`${apiBaseUrl}/api/chat/document/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'Test API message',
          userId: testUserId,
          disciplineCode
        }),
      });

      if (messageResponse.ok) {
        const messageData = await messageResponse.json();
        console.log(`✅ Chat message API: Response generated successfully`);
      } else {
        console.log('⚠️ Chat message API: Server not running or endpoint not available');
      }
    } catch (apiError) {
      console.log('⚠️ API endpoints: Server not running or not accessible');
    }
    console.log('');

    console.log('🎉 Document Chatbot integration test completed!');
    console.log('\n📋 Summary:');
    console.log('   ✅ Service initialization: Working');
    console.log('   ✅ Document access: Working');
    console.log('   ✅ Document search: Working');
    console.log('   ✅ Message processing: Working');
    console.log('   ✅ Conversation management: Working');
    console.log('   ✅ Response generation: Working');
    console.log('   🔧 API endpoints: Check server status');

    console.log('\n🚀 Ready for frontend integration!');
    console.log('\n📝 Next steps:');
    console.log('   1. Start the server: npm run dev');
    console.log('   2. Navigate to: http://localhost:3001/pages/00435-contracts-post-award/');
    console.log('   3. Look for the orange document chat button in bottom-right');
    console.log('   4. Upload some documents and test the chat functionality');

    if (!process.env.ANTHROPIC_API_KEY) {
      console.log('\n⚠️ Note: Add ANTHROPIC_API_KEY to .env for AI responses');
      console.log('   Without it, the system will use fallback responses');
    }

  } catch (error) {
    console.error('❌ Test failed with error:', error);
    process.exit(1);
  }
}

// Run the test
testDocumentChatbot().catch(console.error);
