import React from 'react';
import langchainSettingsService from '../../services/langchainSettingsService.js';

const ProcessingOptions = ({ 
  fileType, 
  fileName, 
  onOptionsChange, 
  initialOptions = {},
  disciplineOptions = {}
}) => {
  const [options, setOptions] = React.useState({
    extract_text: true,
    generate_embeddings: true,
    store_original: true,
    ...initialOptions
  });

  // Load user's LangChain settings as defaults
  React.useEffect(() => {
    const loadUserDefaults = async () => {
      try {
        if (langchainSettingsService.isInitialized) {
          const processingDefaults = langchainSettingsService.getProcessingDefaults();
          setOptions(prev => ({
            ...prev,
            extract_text: processingDefaults.enableEmbeddings || prev.extract_text,
            generate_embeddings: processingDefaults.enableEmbeddings || prev.generate_embeddings,
            store_original: prev.store_original,
            // Apply other processing defaults
            enable_summarization: processingDefaults.enableSummarization,
            enable_keyword_extraction: processingDefaults.enableKeywordExtraction,
            enable_entity_extraction: processingDefaults.enableEntityExtraction,
            ...initialOptions // Override with any explicitly passed options
          }));
        }
      } catch (error) {
        console.warn('Could not load LangChain processing defaults:', error);
      }
    };

    loadUserDefaults();
  }, []); // Remove initialOptions from dependency array to prevent infinite loop

  React.useEffect(() => {
    onOptionsChange(options);
  }, [options]);

  const handleOptionChange = (optionName, value) => {
    setOptions(prev => ({
      ...prev,
      [optionName]: value
    }));
  };

  const getFileTypeSpecificOptions = () => {
    if (!fileType) return [];

    const options = [];

    // PDF-specific options
    if (fileType === 'application/pdf') {
      options.push(
        {
          key: 'ocr_enabled',
          label: 'Enable OCR for scanned documents',
          type: 'checkbox',
          default: true,
          description: 'Extract text from scanned PDFs using OCR'
        },
        {
          key: 'extract_images',
          label: 'Extract embedded images',
          type: 'checkbox',
          default: false,
          description: 'Extract and process images within the PDF'
        }
      );
    }

    // Word document options
    if (fileType?.includes('word') || fileType?.includes('docx')) {
      options.push(
        {
          key: 'preserve_formatting',
          label: 'Preserve document formatting',
          type: 'checkbox',
          default: true,
          description: 'Maintain original formatting when processing'
        },
        {
          key: 'extract_comments',
          label: 'Extract comments and track changes',
          type: 'checkbox',
          default: true,
          description: 'Include comments and revision history'
        },
        {
          key: 'extract_metadata',
          label: 'Extract document properties',
          type: 'checkbox',
          default: true,
          description: 'Include author, creation date, and other metadata'
        }
      );
    }

    // Image-specific options
    if (fileType?.startsWith('image/')) {
      options.push(
        {
          key: 'ocr_enabled',
          label: 'Extract text from image (OCR)',
          type: 'checkbox',
          default: true,
          description: 'Use OCR to extract text content from images'
        },
        {
          key: 'extract_exif',
          label: 'Extract EXIF metadata',
          type: 'checkbox',
          default: false,
          description: 'Include camera settings and location data'
        }
      );
    }

    // Video-specific options
    if (fileType?.startsWith('video/')) {
      options.push(
        {
          key: 'extract_audio',
          label: 'Extract audio track',
          type: 'checkbox',
          default: true,
          description: 'Extract audio for transcription'
        },
        {
          key: 'transcribe_audio',
          label: 'Transcribe audio to text',
          type: 'checkbox',
          default: true,
          description: 'Convert speech to text using Whisper'
        },
        {
          key: 'extract_frames',
          label: 'Extract key frames',
          type: 'checkbox',
          default: true,
          description: 'Extract representative frames for analysis'
        },
        {
          key: 'frame_extraction_interval',
          label: 'Frame extraction interval (seconds)',
          type: 'number',
          default: 5,
          min: 1,
          max: 60,
          description: 'How often to extract frames'
        }
      );
    }

    // Audio-specific options
    if (fileType?.startsWith('audio/')) {
      options.push(
        {
          key: 'transcribe_audio',
          label: 'Transcribe audio to text',
          type: 'checkbox',
          default: true,
          description: 'Convert speech to text using Whisper'
        },
        {
          key: 'audio_chunking',
          label: 'Split audio into chunks',
          type: 'checkbox',
          default: true,
          description: 'Process audio in smaller segments'
        }
      );
    }

    return options;
  };

  const renderOption = (option) => {
    const value = options[option.key] ?? option.default;

    const containerStyle = {
      marginBottom: '15px',
      padding: '12px',
      border: '1px solid #e9ecef',
      borderRadius: '6px',
      backgroundColor: '#f8f9fa'
    };

    const labelStyle = {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '4px',
      fontWeight: '500',
      fontSize: '0.9rem'
    };

    const descriptionStyle = {
      fontSize: '0.8rem',
      color: '#6c757d',
      marginTop: '4px',
      marginLeft: '24px'
    };

    const inputStyle = {
      marginLeft: '8px',
      padding: '4px 8px',
      border: '1px solid #ccc',
      borderRadius: '4px',
      fontSize: '0.8rem',
      width: '80px'
    };

    switch (option.type) {
      case 'checkbox':
        return (
          <div key={option.key} style={containerStyle}>
            <label style={labelStyle}>
              <input
                type="checkbox"
                checked={value}
                onChange={(e) => handleOptionChange(option.key, e.target.checked)}
              />
              {option.label}
            </label>
            {option.description && (
              <div style={descriptionStyle}>{option.description}</div>
            )}
          </div>
        );

      case 'number':
        return (
          <div key={option.key} style={containerStyle}>
            <label style={labelStyle}>
              {option.label}
              <input
                type="number"
                style={inputStyle}
                value={value}
                min={option.min}
                max={option.max}
                onChange={(e) => handleOptionChange(option.key, parseInt(e.target.value))}
              />
            </label>
            {option.description && (
              <div style={descriptionStyle}>{option.description}</div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const sectionStyle = {
    marginBottom: '20px'
  };

  const sectionHeaderStyle = {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '12px',
    borderLeft: '4px solid #007bff',
    paddingLeft: '12px'
  };

  const coreOptionsStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '10px',
    marginBottom: '15px'
  };

  const coreOptionStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px',
    backgroundColor: '#f8f9fa',
    borderRadius: '4px'
  };

  const fileTypeSpecificOptions = getFileTypeSpecificOptions();

  return (
    <div>
      {/* Core Processing Options */}
      <div style={sectionStyle}>
        <div style={sectionHeaderStyle}>⚙️ Core Processing</div>
        <div style={coreOptionsStyle}>
          <label style={coreOptionStyle}>
            <input
              type="checkbox"
              checked={options.extract_text}
              onChange={(e) => handleOptionChange('extract_text', e.target.checked)}
            />
            <span>Extract text content</span>
          </label>
          <label style={coreOptionStyle}>
            <input
              type="checkbox"
              checked={options.generate_embeddings}
              onChange={(e) => handleOptionChange('generate_embeddings', e.target.checked)}
            />
            <span>Generate embeddings for AI search</span>
          </label>
          <label style={coreOptionStyle}>
            <input
              type="checkbox"
              checked={options.store_original}
              onChange={(e) => handleOptionChange('store_original', e.target.checked)}
            />
            <span>Store original file</span>
          </label>
        </div>
      </div>

      {/* File-Type Specific Options */}
      {fileTypeSpecificOptions.length > 0 && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>
            🎯 {fileType?.startsWith('video/') ? 'Video' : 
                 fileType?.startsWith('audio/') ? 'Audio' : 
                 fileType?.startsWith('image/') ? 'Image' : 
                 'Document'} Processing Options
          </div>
          {fileTypeSpecificOptions.map(renderOption)}
        </div>
      )}

      {/* Discipline-Specific Options */}
      {Object.keys(disciplineOptions).length > 0 && (
        <div style={sectionStyle}>
          <div style={sectionHeaderStyle}>📋 Discipline-Specific Options</div>
          {Object.entries(disciplineOptions).map(([key, config]) => {
            if (typeof config === 'boolean') {
              return (
                <label key={key} style={coreOptionStyle}>
                  <input
                    type="checkbox"
                    checked={options[key] ?? config}
                    onChange={(e) => handleOptionChange(key, e.target.checked)}
                  />
                  <span>{key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                </label>
              );
            }
            return null;
          })}
        </div>
      )}

      {/* Enhanced LangChain Information */}
      {fileName && (
        <div style={{
          marginTop: '20px',
          padding: '15px',
          backgroundColor: '#e7f3ff',
          border: '1px solid #007bff',
          borderRadius: '8px'
        }}>
          <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '12px', color: '#0056b3' }}>
            🔗 LangChain Processing Configuration
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', fontSize: '0.85rem' }}>
            <div>
              <div style={{ fontWeight: '500', color: '#333', marginBottom: '4px' }}>Loader Type:</div>
              <div style={{ color: '#666', fontFamily: 'monospace', backgroundColor: '#f8f9fa', padding: '2px 6px', borderRadius: '3px' }}>
                {fileType === 'application/pdf' ? 'PyPDFLoader' :
                 fileType?.includes('docx') ? 'Docx2txtLoader' :
                 fileType === 'text/csv' ? 'CSVLoader' :
                 fileType === 'text/plain' ? 'TextLoader' :
                 fileType === 'application/json' ? 'JSONLoader' :
                 fileType === 'text/html' ? 'UnstructuredHTMLLoader' :
                 'UnstructuredFileLoader'}
              </div>
            </div>
            
            <div>
              <div style={{ fontWeight: '500', color: '#333', marginBottom: '4px' }}>Embedding Model:</div>
              <div style={{ color: '#666', fontFamily: 'monospace', backgroundColor: '#f8f9fa', padding: '2px 6px', borderRadius: '3px' }}>
                {(() => {
                  try {
                    if (langchainSettingsService.isInitialized) {
                      const embeddingConfig = langchainSettingsService.getEmbeddingConfig();
                      return embeddingConfig.model || 'text-embedding-3-small';
                    }
                    return 'text-embedding-3-small';
                  } catch (error) {
                    return 'text-embedding-3-small';
                  }
                })()}
              </div>
            </div>
            
            <div>
              <div style={{ fontWeight: '500', color: '#333', marginBottom: '4px' }}>Text Splitting:</div>
              <div style={{ color: '#666' }}>
                {(() => {
                  try {
                    if (langchainSettingsService.isInitialized) {
                      const textConfig = langchainSettingsService.getTextSplittingConfig();
                      return `${textConfig.chunkSize || 1000} chars, ${textConfig.chunkOverlap || 200} overlap`;
                    }
                    return '1000 chars, 200 overlap';
                  } catch (error) {
                    return '1000 chars, 200 overlap';
                  }
                })()}
              </div>
            </div>
            
            <div>
              <div style={{ fontWeight: '500', color: '#333', marginBottom: '4px' }}>LLM Provider:</div>
              <div style={{ color: '#666' }}>
                {(() => {
                  try {
                    if (langchainSettingsService.isInitialized) {
                      const llmConfig = langchainSettingsService.getLLMConfig();
                      return `${llmConfig.provider || 'openai'} (${llmConfig.model || 'gpt-4o-mini'})`;
                    }
                    return 'openai (gpt-4o-mini)';
                  } catch (error) {
                    return 'openai (gpt-4o-mini)';
                  }
                })()}
              </div>
            </div>
          </div>
          
          {(() => {
            try {
              if (langchainSettingsService.isInitialized) {
                const langsmithConfig = langchainSettingsService.getLangSmithConfig();
                if (langsmithConfig.enabled) {
                  return (
                    <div style={{ 
                      marginTop: '12px', 
                      padding: '8px', 
                      backgroundColor: '#d4edda', 
                      border: '1px solid #c3e6cb', 
                      borderRadius: '4px',
                      fontSize: '0.8rem'
                    }}>
                      <div style={{ fontWeight: '500', color: '#155724', marginBottom: '2px' }}>
                        📊 LangSmith Tracing Enabled
                      </div>
                      <div style={{ color: '#155724' }}>
                        Project: {langsmithConfig.projectName || 'simandou-ai-bundle'}
                      </div>
                    </div>
                  );
                }
              }
              return null;
            } catch (error) {
              return null;
            }
          })()}
          
          <div style={{ 
            marginTop: '12px', 
            fontSize: '0.75rem', 
            color: '#6c757d',
            fontStyle: 'italic'
          }}>
            💡 Configure these settings in User Settings → LangChain tab
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessingOptions;
