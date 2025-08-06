import React from "react";

const ProcessingOptions = ({
  options,
  onOptionsChange,
  fileType,
  fileName,
  contractsTheme,
  disciplineOptions = {}
}) => {
  const handleOptionChange = (optionKey, value) => {
    const newOptions = {
      ...options,
      [optionKey]: value
    };
    onOptionsChange(newOptions);
  };

  const sectionStyle = {
    marginBottom: "20px",
    padding: "15px",
    backgroundColor: "#f8f9fa",
    border: "1px solid #dee2e6",
    borderRadius: "8px"
  };

  const sectionHeaderStyle = {
    fontSize: "1rem",
    fontWeight: "bold",
    color: contractsTheme?.primary || "#000",
    marginBottom: "15px",
    borderLeft: `4px solid ${contractsTheme?.orange || "#FF8C00"}`,
    paddingLeft: "12px",
  };

  const checkboxStyle = {
    marginRight: "8px",
    transform: "scale(1.1)"
  };

  const labelStyle = {
    display: "flex",
    alignItems: "center",
    marginBottom: "10px",
    cursor: "pointer",
    fontSize: "0.9rem"
  };

  const isPDF = fileType?.includes('pdf');
  const isImage = fileType?.includes('image');
  const isDocument = fileType?.includes('word') || fileType?.includes('docx') || fileType?.includes('text');
  const isSpreadsheet = fileType?.includes('excel') || fileType?.includes('spreadsheet') || fileType?.includes('csv');

  return (
    <div>
      {/* Core Processing Options */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          🔗 Core LangChain Processing
        </div>

        <label style={labelStyle}>
          <input
            type="checkbox"
            style={checkboxStyle}
            checked={options.enableAISearch || false}
            onChange={(e) => handleOptionChange('enableAISearch', e.target.checked)}
          />
          <span>
            <strong>Enable AI Search & Indexing</strong>
            <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
              Process document for semantic search and AI-powered retrieval
            </div>
          </span>
        </label>

        <label style={labelStyle}>
          <input
            type="checkbox"
            style={checkboxStyle}
            checked={options.extractMetadata || false}
            onChange={(e) => handleOptionChange('extractMetadata', e.target.checked)}
          />
          <span>
            <strong>Extract Document Metadata</strong>
            <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
              Automatically extract title, author, creation date, and other metadata
            </div>
          </span>
        </label>

        <label style={labelStyle}>
          <input
            type="checkbox"
            style={checkboxStyle}
            checked={options.generateSummary || false}
            onChange={(e) => handleOptionChange('generateSummary', e.target.checked)}
          />
          <span>
            <strong>Generate AI Summary</strong>
            <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
              Create an AI-generated summary of the document content
            </div>
          </span>
        </label>
      </div>

      {/* File-Type Specific Options */}
      {isPDF && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            📄 PDF Processing Options
          </div>

          <label style={labelStyle}>
            <input
              type="checkbox"
              style={checkboxStyle}
              checked={options.ocrEnabled || false}
              onChange={(e) => handleOptionChange('ocrEnabled', e.target.checked)}
            />
            <span>
              <strong>Enable OCR for Scanned PDFs</strong>
              <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                Extract text from scanned or image-based PDF pages
              </div>
            </span>
          </label>

          <label style={labelStyle}>
            <input
              type="checkbox"
              style={checkboxStyle}
              checked={options.extractTables || false}
              onChange={(e) => handleOptionChange('extractTables', e.target.checked)}
            />
            <span>
              <strong>Extract Tables</strong>
              <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                Identify and extract tabular data from the PDF
              </div>
            </span>
          </label>

          <label style={labelStyle}>
            <input
              type="checkbox"
              style={checkboxStyle}
              checked={options.extractImages || false}
              onChange={(e) => handleOptionChange('extractImages', e.target.checked)}
            />
            <span>
              <strong>Extract Images</strong>
              <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                Extract and analyze images embedded in the PDF
              </div>
            </span>
          </label>
        </div>
      )}

      {/* Discipline-Specific Options */}
      {Object.keys(disciplineOptions).length > 0 && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            ⚖️ Contracts-Specific Processing
          </div>

          {disciplineOptions.legal_analysis && (
            <label style={labelStyle}>
              <input
                type="checkbox"
                style={checkboxStyle}
                checked={options.legalAnalysis || false}
                onChange={(e) => handleOptionChange('legalAnalysis', e.target.checked)}
              />
              <span>
                <strong>Legal Analysis</strong>
                <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                  Analyze legal terms, obligations, and key contract provisions
                </div>
              </span>
            </label>
          )}

          {disciplineOptions.compliance_check && (
            <label style={labelStyle}>
              <input
                type="checkbox"
                style={checkboxStyle}
                checked={options.complianceCheck || false}
                onChange={(e) => handleOptionChange('complianceCheck', e.target.checked)}
              />
              <span>
                <strong>Compliance Check</strong>
                <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                  Check document against regulatory and company compliance standards
                </div>
              </span>
            </label>
          )}

          {disciplineOptions.contract_clause_extraction && (
            <label style={labelStyle}>
              <input
                type="checkbox"
                style={checkboxStyle}
                checked={options.clauseExtraction || false}
                onChange={(e) => handleOptionChange('clauseExtraction', e.target.checked)}
              />
              <span>
                <strong>Contract Clause Extraction</strong>
                <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                  Identify and extract key contract clauses (payment terms, deliverables, etc.)
                </div>
              </span>
            </label>
          )}

          <label style={labelStyle}>
            <input
              type="checkbox"
              style={checkboxStyle}
              checked={options.riskAssessment || false}
              onChange={(e) => handleOptionChange('riskAssessment', e.target.checked)}
            />
            <span>
              <strong>Risk Assessment</strong>
              <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
                Identify potential risks and liability issues in the document
              </div>
            </span>
          </label>
        </div>
      )}

      {/* Advanced Processing Options */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          🔧 Advanced Processing
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "5px", 
            fontWeight: "bold",
            fontSize: "0.9rem"
          }}>
            Chunking Strategy
          </label>
          <select
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "0.9rem",
              backgroundColor: "#fff"
            }}
            value={options.chunkingStrategy || 'recursive_character_text_splitter'}
            onChange={(e) => handleOptionChange('chunkingStrategy', e.target.value)}
          >
            <option value="recursive_character_text_splitter">Recursive Character Text Splitter</option>
            <option value="character_text_splitter">Character Text Splitter</option>
            <option value="token_text_splitter">Token Text Splitter</option>
            <option value="semantic_chunker">Semantic Chunker</option>
          </select>
          <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
            How the document will be split into chunks for processing
          </div>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "5px", 
            fontWeight: "bold",
            fontSize: "0.9rem"
          }}>
            Chunk Size
          </label>
          <input
            type="number"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "0.9rem"
            }}
            value={options.chunkSize || 1000}
            onChange={(e) => handleOptionChange('chunkSize', parseInt(e.target.value))}
            min="100"
            max="4000"
            step="100"
          />
          <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
            Maximum characters per chunk (100-4000)
          </div>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ 
            display: "block", 
            marginBottom: "5px", 
            fontWeight: "bold",
            fontSize: "0.9rem"
          }}>
            Chunk Overlap
          </label>
          <input
            type="number"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              fontSize: "0.9rem"
            }}
            value={options.chunkOverlap || 200}
            onChange={(e) => handleOptionChange('chunkOverlap', parseInt(e.target.value))}
            min="0"
            max="1000"
            step="50"
          />
          <div style={{ fontSize: "0.8rem", color: "#6c757d", marginTop: "2px" }}>
            Character overlap between chunks (0-1000)
          </div>
        </div>
      </div>

      {/* Processing Summary */}
      <div style={{
        padding: "15px",
        backgroundColor: "#e3f2fd",
        border: "1px solid #bbdefb",
        borderRadius: "8px",
        fontSize: "0.9rem"
      }}>
        <div style={{ fontWeight: "bold", marginBottom: "10px" }}>
          📋 Processing Summary
        </div>
        <div style={{ color: "#1565c0" }}>
          <div>📄 File: {fileName || 'Unknown'}</div>
          <div>🔧 Type: {fileType || 'Unknown'}</div>
          <div>🤖 AI Search: {options.enableAISearch ? 'Enabled' : 'Disabled'}</div>
          <div>📊 Metadata Extraction: {options.extractMetadata ? 'Enabled' : 'Disabled'}</div>
          {isPDF && options.ocrEnabled && <div>🔍 OCR: Enabled</div>}
          {options.legalAnalysis && <div>⚖️ Legal Analysis: Enabled</div>}
          <div>📏 Chunk Size: {options.chunkSize || 1000} characters</div>
        </div>
      </div>
    </div>
  );
};

ProcessingOptions.displayName = "ProcessingOptions";
export default ProcessingOptions;
