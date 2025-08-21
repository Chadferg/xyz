import React from 'react';
import PropTypes from 'prop-types';

/**
 * Simple Markdown Renderer Component
 * Focuses on rendering common markdown elements, especially tables for meeting minutes
 */
const MarkdownRenderer = ({ content, className = '' }) => {
  if (!content) return null;

  // Parse markdown content and convert to HTML elements
  const parseMarkdown = (text) => {
    const elements = [];
    const lines = text.split('\n');
    let currentIndex = 0;

    while (currentIndex < lines.length) {
      const line = lines[currentIndex];
      
      // Skip empty lines
      if (!line.trim()) {
        currentIndex++;
        continue;
      }

      // Headers (# ## ### etc.)
      if (line.startsWith('#')) {
        const level = (line.match(/^#+/) || [''])[0].length;
        const headerText = line.substring(level).trim();
        const HeaderTag = `h${Math.min(level, 6)}`;
        elements.push(
          <HeaderTag key={currentIndex} style={{ 
            color: '#2c3e50', 
            marginTop: level === 1 ? '20px' : '15px',
            marginBottom: '10px',
            borderBottom: level <= 2 ? '2px solid #3498db' : 'none',
            paddingBottom: level <= 2 ? '5px' : '0'
          }}>
            {headerText}
          </HeaderTag>
        );
        currentIndex++;
        continue;
      }

      // Tables (look for table structure)
      if (line.includes('|') && lines[currentIndex + 1] && lines[currentIndex + 1].includes('|')) {
        const tableResult = parseTable(lines, currentIndex);
        if (tableResult.table) {
          elements.push(tableResult.table);
          currentIndex = tableResult.nextIndex;
          continue;
        }
      }

      // Bold text (**text**)
      if (line.includes('**')) {
        const processedLine = processBoldText(line);
        elements.push(
          <p key={currentIndex} style={{ margin: '8px 0', lineHeight: '1.6' }}>
            {processedLine}
          </p>
        );
        currentIndex++;
        continue;
      }

      // Bullet points
      if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
        const listItems = [];
        let listIndex = currentIndex;
        
        while (listIndex < lines.length && 
               (lines[listIndex].trim().startsWith('•') || lines[listIndex].trim().startsWith('-'))) {
          const itemText = lines[listIndex].trim().substring(1).trim();
          listItems.push(
            <li key={listIndex} style={{ margin: '4px 0' }}>
              {processBoldText(itemText)}
            </li>
          );
          listIndex++;
        }
        
        if (listItems.length > 0) {
          elements.push(
            <ul key={currentIndex} style={{ 
              marginLeft: '20px', 
              marginBottom: '12px',
              listStyleType: 'disc'
            }}>
              {listItems}
            </ul>
          );
          currentIndex = listIndex;
          continue;
        }
      }

      // Regular paragraphs
      elements.push(
        <p key={currentIndex} style={{ margin: '8px 0', lineHeight: '1.6' }}>
          {processBoldText(line)}
        </p>
      );
      currentIndex++;
    }

    return elements;
  };

  // Parse markdown table
  const parseTable = (lines, startIndex) => {
    const tableLines = [];
    let index = startIndex;

    // Collect all table lines
    while (index < lines.length && lines[index].includes('|')) {
      const line = lines[index].trim();
      if (line) {
        tableLines.push(line);
      }
      index++;
    }

    if (tableLines.length < 2) {
      return { table: null, nextIndex: startIndex + 1 };
    }

    // Parse header row
    const headerRow = tableLines[0];
    const headers = headerRow.split('|').map(cell => cell.trim()).filter(cell => cell);

    // Skip separator row (usually second row with dashes)
    let dataStartIndex = 1;
    if (tableLines[1] && tableLines[1].includes('-')) {
      dataStartIndex = 2;
    }

    // Parse data rows
    const dataRows = [];
    for (let i = dataStartIndex; i < tableLines.length; i++) {
      const row = tableLines[i];
      const cells = row.split('|').map(cell => cell.trim()).filter(cell => cell);
      if (cells.length > 0) {
        dataRows.push(cells);
      }
    }

    // Create table element
    const table = (
      <div key={startIndex} style={{ margin: '15px 0', overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          border: '1px solid #ddd',
          backgroundColor: '#fff',
          fontSize: '14px'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              {headers.map((header, idx) => (
                <th key={idx} style={{
                  padding: '12px 8px',
                  textAlign: 'left',
                  borderBottom: '2px solid #3498db',
                  border: '1px solid #ddd',
                  fontWeight: 'bold',
                  color: '#2c3e50'
                }}>
                  {processBoldText(header)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, rowIdx) => (
              <tr key={rowIdx} style={{
                backgroundColor: rowIdx % 2 === 0 ? '#ffffff' : '#f8f9fa'
              }}>
                {row.map((cell, cellIdx) => (
                  <td key={cellIdx} style={{
                    padding: '10px 8px',
                    border: '1px solid #ddd',
                    verticalAlign: 'top',
                    lineHeight: '1.4'
                  }}>
                    {processBoldText(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

    return { table, nextIndex: index };
  };

  // Process bold text (**text**)
  const processBoldText = (text) => {
    if (!text || typeof text !== 'string') return text;
    
    const parts = text.split(/(\*\*[^*]+\*\*)/);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const boldText = part.slice(2, -2);
        return <strong key={index} style={{ fontWeight: 'bold' }}>{boldText}</strong>;
      }
      return part;
    });
  };

  return (
    <div className={`markdown-content ${className}`} style={{ 
      lineHeight: '1.6',
      color: '#333'
    }}>
      {parseMarkdown(content)}
    </div>
  );
};

MarkdownRenderer.propTypes = {
  content: PropTypes.string.isRequired,
  className: PropTypes.string
};

export default MarkdownRenderer;
