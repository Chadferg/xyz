import MarkdownIt from 'markdown-it';
import log from "@common/js/utils/00200-logger.js";

const md = new MarkdownIt({
    html: true,        // Enable HTML tags in source
    breaks: true,      // Convert '\n' in paragraphs into <br>
    linkify: true,     // Autoconvert URL-like text to links
    typographer: true  // Enable some language-neutral replacement + quotes beautification
});

/**
 * Converts markdown content to plain text by:
 * 1. Converting markdown to HTML
 * 2. Removing HTML tags
 * 3. Decoding HTML entities
 * 4. Normalizing whitespace
 * 
 * @param {string} markdownContent - The markdown content to convert
 * @returns {string} Plain text version of the content
 */
export const markdownToText = (markdownContent) => {
    try {
        // Convert markdown to HTML
        const html = md.render(markdownContent);
        
        // Remove HTML tags and decode entities
        const text = html
            .replace(/<[^>]*>/g, ' ')           // Replace HTML tags with space
            .replace(/&[^;]+;/g, ' ')           // Replace HTML entities with space
            .replace(/\s+/g, ' ')               // Normalize whitespace
            .trim();                            // Remove leading/trailing whitespace
        
        return text;
    } catch (error) {
        log.error('❌ Error converting markdown to text:', error);
        return markdownContent; // Return original content if conversion fails
    }
};

/**
 * Splits text into chunks of approximately the specified size,
 * trying to break at sentence boundaries where possible
 * 
 * @param {string} text - The text to split into chunks
 * @param {number} chunkSize - Target size for each chunk (default 1000 characters)
 * @returns {string[]} Array of text chunks
 */
export const splitIntoChunks = (text, chunkSize = 1000) => {
    try {
        const chunks = [];
        let currentChunk = '';
        
        // Split into sentences (basic implementation)
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        
        for (const sentence of sentences) {
            if (currentChunk.length + sentence.length <= chunkSize) {
                currentChunk += sentence;
            } else {
                if (currentChunk) chunks.push(currentChunk.trim());
                currentChunk = sentence;
            }
        }
        
        if (currentChunk) chunks.push(currentChunk.trim());
        
        return chunks;
    } catch (error) {
        log.error('❌ Error splitting text into chunks:', error);
        return [text]; // Return entire text as single chunk if splitting fails
    }
};

/**
 * Process markdown content into chunks ready for embedding
 * 
 * @param {string} markdownContent - The markdown content to process
 * @param {number} chunkSize - Target size for each chunk
 * @returns {string[]} Array of text chunks ready for embedding
 */
export const processMarkdownForEmbedding = (markdownContent, chunkSize = 1000) => {
    const plainText = markdownToText(markdownContent);
    return splitIntoChunks(plainText, chunkSize);
};
