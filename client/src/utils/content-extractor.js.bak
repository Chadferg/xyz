/**
 * Utility for extracting content from different sources (URLs, PDFs, etc.)
 */

/**
 * Extracts text content from a URL.
 * @param {string} url - The URL to extract content from.
 * @returns {Promise<string>} The text content of the page.
 */
async function extractContentFromUrl(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${url}`);
    }
    const html = await response.text();

    // Use a simple regex to extract text content (remove HTML tags)
    const text = html.replace(/<[^>]*>/g, '');
    return text.trim();
  } catch (error) {
    console.error('Error extracting content from URL:', error);
    throw error;
  }
}

export { extractContentFromUrl };