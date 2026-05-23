import React, { useState, useEffect } from 'react';

export default function CodeEditor({ question, language, setLanguage, code, setCode }) {
  const [lineCount, setLineCount] = useState(1);

  // Set initial boilerplate when language or question changes
  useEffect(() => {
    if (question && question.boilerplates) {
      setCode(question.boilerplates[language] || '');
    }
  }, [question, language, setCode]);

  // Update line numbers count
  useEffect(() => {
    const lines = code.split('\n').length;
    setLineCount(Math.max(lines, 1));
  }, [code]);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset your code to the boilerplate?")) {
      setCode(question.boilerplates[language] || '');
    }
  };

  return (
    <div className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Editor top toolbar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '10px 16px',
        background: 'rgba(0,0,0,0.3)',
        borderBottom: '1px solid var(--border-glass)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '18px' }}>⚡</span>
          <span style={{ fontWeight: '600', fontSize: '14px', color: 'var(--text-main)' }}>Editor Workspace</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="form-input"
            style={{
              padding: '6px 12px',
              fontSize: '13px',
              borderRadius: '6px',
              width: 'auto',
              background: '#090d16',
              color: 'var(--secondary)'
            }}
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
          
          <button 
            onClick={handleReset}
            className="btn-secondary"
            style={{
              padding: '6px 12px',
              fontSize: '12px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            title="Reset code template"
          >
            🔄 Reset
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="code-container" style={{ borderRadius: 0, border: 'none' }}>
        {/* Line Numbers Gutter */}
        <div className="code-lines">
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i} style={{ height: '21px', fontSize: '14px', lineHeight: '21px' }}>
              {i + 1}
            </div>
          ))}
        </div>

        {/* Text Area */}
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="code-textarea"
          style={{
            height: '400px',
            fontSize: '14px',
            lineHeight: '21px',
            fontFamily: 'Consolas, Monaco, "Andale Mono", monospace',
            tabSize: 2,
            outline: 'none',
            border: 'none',
            background: 'transparent',
            color: '#a7f3d0' // soft green
          }}
          placeholder="// Type your implementation here..."
          spellCheck="false"
        />
      </div>

      {/* Footer statistics */}
      <div style={{
        padding: '6px 16px',
        background: 'rgba(0,0,0,0.2)',
        fontSize: '11px',
        color: 'var(--text-muted)',
        borderTop: '1px solid var(--border-glass)',
        textAlign: 'right'
      }}>
        Lines: {lineCount} | UTF-8 | Syntax: {language.toUpperCase()}
      </div>
    </div>
  );
}
