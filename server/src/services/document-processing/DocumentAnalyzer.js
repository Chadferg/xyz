import pdf from 'pdf-parse';
import * as docx from 'docx';
import fs from 'fs/promises';

class DocumentAnalyzer {
  constructor() {
    // No loaders needed - we'll handle all file types directly
  }

  async analyze(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    let textContent = '';

    // Handle all file types directly
    if (extension === 'pdf') {
      const data = await pdf(file.buffer);
      textContent = data.text;
    } else if (extension === 'docx') {
      textContent = await docx.extract(file.buffer);
    } else if (extension === 'txt') {
      textContent = file.buffer.toString('utf8');
    } else {
      // Fallback for other file types
      textContent = file.buffer.toString('utf8');
    }

    return this.analyzeText(textContent, extension);
  }

  calculateStats(docs) {
    const content = Array.isArray(docs) ? 
      docs.map(doc => doc.pageContent).join('\n\n') : 
      docs;

    const charCount = content.length;
    const wordCount = content.split(/\s+/).length;
    const paragraphCount = (content.match(/\n\s*\n/g)?.length || 0) + 1;
    
    return {
      charCount,
      wordCount,
      paragraphCount,
      avgParagraphLength: charCount / Math.max(1, paragraphCount)
    };
  }

  async analyzeText(text, documentType) {
    const stats = this.calculateStats(text);
    return {
      optimalChunkSize: this.calculateChunkSize(stats),
      optimalOverlap: this.calculateOverlap(stats),
      documentType,
      stats
    };
  }

  calculateChunkSize({ charCount, avgParagraphLength }) {
    // Heuristic rules
    if (avgParagraphLength > 1000) return 1500;
    if (charCount > 50000) return 2000;
    return 1000; // Default
  }

  calculateOverlap({ charCount }) {
    // 20% overlap, minimum 100 chars
    return Math.max(100, Math.floor(charCount * 0.2));
  }
}

export default DocumentAnalyzer;
