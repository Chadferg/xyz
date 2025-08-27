/**
 * Test script to verify drawing analysis workflow
 * Tests the complete end-to-end process from file upload to chatbot integration
 */

// Test the drawing analysis API endpoint
async function testDrawingAnalysis() {
  console.log("🧪 Starting Drawing Analysis Test...");

  try {
    // Create test files
    const file1 = new File(["Test content for drawing 1"], "test1.pdf", {
      type: "application/pdf",
    });
    const file2 = new File(["Test content for drawing 2"], "test2.pdf", {
      type: "application/pdf",
    });

    // Create FormData
    const formData = new FormData();
    formData.append("file1", file1);
    formData.append("file2", file2);
    formData.append("analysisType", "drawing_comparison");
    formData.append("pageId", "00435");
    formData.append("disciplineCode", "CONTRACTS");

    // Test the API endpoint
    const response = await fetch(
      "http://localhost:3060/api/agents/drawing-analysis",
      {
        method: "POST",
        body: formData,
      }
    );

    if (response.ok) {
      const result = await response.json();
      console.log("✅ API Test Passed:", result);
      return result;
    } else {
      const errorText = await response.text();
      console.error("❌ API Test Failed:", response.status, errorText);
      return null;
    }
  } catch (error) {
    console.error("💥 Test Error:", error);
    return null;
  }
}

// Test the chatbot integration
function testChatbotIntegration() {
  console.log("💬 Testing Chatbot Integration...");

  // Simulate sending a message to the chatbot
  const testMessage = new CustomEvent("chatbotMessage", {
    detail: {
      message:
        "## 🧪 Drawing Analysis Test\n\nThis is a test message to verify chatbot integration is working properly.",
      type: "agent_result",
      source: "test",
    },
  });

  document.dispatchEvent(testMessage);
  console.log("✅ Chatbot test message sent");
}

// Run the tests
async function runTests() {
  console.log("🚀 Running Drawing Analysis Tests...\n");

  // Test 1: API endpoint
  const apiResult = await testDrawingAnalysis();

  // Test 2: Chatbot integration
  testChatbotIntegration();

  console.log("\n🏁 Tests completed");
  return apiResult;
}

// Export for use in browser console
if (typeof window !== "undefined") {
  window.runDrawingAnalysisTests = runTests;
  console.log(
    "🔧 Drawing analysis tests available as window.runDrawingAnalysisTests()"
  );
}

// Run immediately if called directly
if (typeof module !== "undefined" && !module.parent) {
  runTests();
}

module.exports = { testDrawingAnalysis, testChatbotIntegration, runTests };
