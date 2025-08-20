import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';

/**
 * Chunked Message Renderer Component
 * Renders streaming messages chunk by chunk for real-time display
 */
const ChunkedMessageRenderer = ({ 
  messageId,
  initialContent = '',
  isStreaming = false,
  onComplete,
  className = '',
  style = {}
}) => {
  const [displayedContent, setDisplayedContent] = useState(initialContent);
  const [chunks, setChunks] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const contentRef = useRef(null);

  // Add new chunk to display
  const addChunk = (chunk) => {
    if (chunk && typeof chunk === 'string') {
      setChunks(prev => [...prev, chunk]);
    }
  };

  // Process chunks for display
  useEffect(() => {
    if (chunks.length === 0) return;

    const processChunks = () => {
      setDisplayedContent(prev => {
        const newContent = chunks.join('');
        return prev + newContent;
      });
      setChunks([]);
    };

    // Process chunks immediately or with slight delay for smooth streaming
    if (isStreaming) {
      const timer = setTimeout(processChunks, 10);
      return () => clearTimeout(timer);
    } else {
      processChunks();
    }
  }, [chunks, isStreaming]);

  // Auto-scroll to bottom when content updates
  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [displayedContent]);

  // Handle completion
  useEffect(() => {
    if (isComplete && onComplete) {
      onComplete(displayedContent);
    }
  }, [isComplete, displayedContent, onComplete]);

  // Public methods for parent components
  const rendererApi = {
    addChunk,
    complete: () => setIsComplete(true),
    clear: () => {
      setDisplayedContent('');
      setChunks([]);
      setIsComplete(false);
    },
    getContent: () => displayedContent
  };

  // Expose API to parent via ref
  useEffect(() => {
    // This would typically be handled via forwardRef, but for simplicity
    // we'll assume parent can access via a global registry or callback
  }, []);

  return (
    <div 
      className={`chunked-message-renderer ${className}`}
      style={{
        position: 'relative',
        ...style
      }}
    >
      <div 
        ref={contentRef}
        className="message-content-streaming"
        style={{
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          lineHeight: '1.5',
          padding: '8px 0'
        }}
      >
        {displayedContent}
        {isStreaming && (
          <span 
            className="streaming-cursor"
            style={{
              display: 'inline-block',
              width: '8px',
              height: '16px',
              backgroundColor: '#007bff',
              marginLeft: '2px',
              animation: 'blink 1s infinite',
              verticalAlign: 'middle'
            }}
          />
        )}
      </div>
      
      <style jsx>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        
        .message-content-streaming {
          transition: all 0.1s ease-in-out;
        }
      `}</style>
    </div>
  );
};

ChunkedMessageRenderer.propTypes = {
  messageId: PropTypes.string.isRequired,
  initialContent: PropTypes.string,
  isStreaming: PropTypes.bool,
  onComplete: PropTypes.func,
  className: PropTypes.string,
  style: PropTypes.object
};

export default ChunkedMessageRenderer;
