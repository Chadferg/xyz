import React from 'react';

const PathPreview = ({ path, components }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(path);
  };

  return (
    <div className="path-preview">
      <div className="preview-header">
        <h4>Path Preview</h4>
        {path && (
          <button 
            className="copy-button"
            onClick={copyToClipboard}
            title="Copy path to clipboard"
          >
            📋 Copy
          </button>
        )}
      </div>

      <div className="preview-content">
        {path ? (
          <div className="generated-path">
            <div className="path-display">
              <code>{path}</code>
            </div>
            <div className="path-info">
              <span className="path-length">Length: {path.length} characters</span>
              <span className="component-count">{components.length} components</span>
            </div>
          </div>
        ) : (
          <div className="empty-preview">
            <div className="empty-icon">🔗</div>
            <p>Your generated path will appear here</p>
          </div>
        )}
      </div>

      {path && (
        <div className="preview-footer">
          <div className="usage-example">
            <strong>📁 Example usage:</strong>
            <code>{path}/document.pdf</code>
          </div>
        </div>
      )}
    </div>
  );
};

export default PathPreview;
