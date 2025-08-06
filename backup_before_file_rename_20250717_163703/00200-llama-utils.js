// @ts-nocheck
// Utility functions for LLama integration

import log from "@common/js/utils/00200-logger.js";

/**
 * Sends a file to Llama for processing
 * @param {File} file - The file to send to Llama
 * @returns {Promise<Object>} The response from Llama
 */
async function sendFileToLlama(file) {
  log("🔄 [Llama] sendFileToLlama function called");
  const formData = new FormData();
  formData.append("file", file);

  const settings = JSON.parse(localStorage.getItem("simandouAISettings") || "{}");
  const llamaApiKey = settings.llamaApiKey;
  if (!llamaApiKey) {
    throw new Error("Llama API key not found. Please set it in the settings page.");
  }

  log("🔄 [Llama] Sending file to Llama API...");
  const response = await fetch("https://api.cloud.llamaindex.ai/api/parsing/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${llamaApiKey}`,
    },
    body: formData,
  });

  log(`🔍 [Llama] Response status: ${response.status}`);
  if (!response.ok) {
    throw new Error(`Failed to upload file to Llama: ${response.statusText}`);
  }

  log("✅ [Llama] File uploaded successfully");
  return await response.json();
}

/**
 * Gets the results from Llama for a specific job
 * @param {string} jobId - The ID of the Llama job
 * @returns {Promise<Object>} The results from Llama
 */
async function getLlamaResults(jobId) {
  log("🔄 [Llama] getLlamaResults function called");
  const settings = JSON.parse(localStorage.getItem("simandouAISettings") || "{}");
  const llamaApiKey = settings.llamaApiKey;
  if (!llamaApiKey) {
    throw new Error("Llama API key not found. Please set it in the settings page.");
  }

  log("🔑 [Llama] API Key (first 5 chars):", llamaApiKey.substring(0, 5));
  log("🔍 [Llama] Getting results for job ID:", jobId);

  const maxRetries = 10;
  const retryDelay = 5000; // 5 seconds

  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(`https://api.cloud.llamaindex.ai/api/parsing/job/${jobId}/result/json`, {
      headers: {
        Authorization: `Bearer ${llamaApiKey}`,
      },
    });

    log("🔍 [Llama] API Response Status:", response.status);
    log("🔍 [Llama] API Response Status Text:", response.statusText);

    if (response.status === 200) {
      const result = await response.json();
      log("✅ [Llama] API Response Body:", result);
      return result;
    }
    
    if (response.status === 404) {
      log(`⏳ [Llama] Job not completed yet. Retrying in ${retryDelay / 1000} seconds...`);
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
      continue;
    }
    
    const errorBody = await response.text();
    log.error("❌ [Llama] API Error Response Body:", errorBody);
    throw new Error(`Failed to retrieve results from Llama: ${response.statusText}. Error body: ${errorBody}`);
  }

  throw new Error(`Failed to retrieve results from Llama after ${maxRetries} retries.`);
}

// Export the functions
export {
  sendFileToLlama,
  getLlamaResults
};
