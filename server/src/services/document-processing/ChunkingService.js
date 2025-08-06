import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import DocumentAnalyzer from './DocumentAnalyzer.js';

class ChunkingService {
  constructor() {
    this.analyzer = new DocumentAnalyzer();
  }

  async chunkDocument(file, customConfig = {}) {
    const analysis = await this.analyzer.analyze(file);
    
    const config = {
      chunkSize: customConfig.chunkSize || analysis.optimalChunkSize,
      chunkOverlap: customConfig.chunkOverlap || analysis.optimalOverlap
    };

    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: config.chunkSize,
      chunkOverlap: config.chunkOverlap,
      separators: ['\n\n', '\n', ' ', '']
    });

    const docs = await splitter.createDocuments([file.content]);
    return {
      chunks: docs,
      config,
      analysis
    };
  }

  async chunkText(text, config = {}) {
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: config.chunkSize || 1000,
      chunkOverlap: config.chunkOverlap || 200,
      separators: ['\n\n', '\n', ' ', '']
    });

    return splitter.createDocuments([text]);
  }
}

export default ChunkingService;
