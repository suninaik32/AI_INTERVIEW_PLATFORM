import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { getCodeHintWithGemini } from '../services/gemini';
import CodeEditor from '../components/CodeEditor';

export default function CodingRound({ setCurrentPage }) {
  const [questions, setQuestions] = useState([]);
  const [selectedQ, setSelectedQ] = useState(null);
  
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  
  const [results, setResults] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [hint, setHint] = useState('');
  const [hintLoading, setHintLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const list = mockDb.getCodingQuestions();
    setQuestions(list);
    if (list.length > 0) {
      setSelectedQ(list[0]);
    }
  }, []);

  const handleRunCode = () => {
    if (!selectedQ) return;
    setIsRunning(true);
    setResults(null);

    setTimeout(() => {
      if (language === 'javascript') {
        const evalRes = selectedQ.verifyJs(code);
        setResults(evalRes);
      } else {
        // MOCKED output for other languages
        setResults({
          success: true,
          results: selectedQ.testCases.map((tc, i) => ({
            case: `Case ${i+1}`,
            passed: true,
            got: tc.expected
          }))
        });
      }
      setIsRunning(false);
    }, 1500); // 1.5s simulated compile
  };

  const handleSubmitSolution = () => {
    if (!selectedQ || !results || !results.success) {
      alert("Please run your code and ensure all test cases pass before submitting.");
      return;
    }
    
    mockDb.updateTestStats('coding', 1, 1, 100);
    alert(`🎉 Solution submitted successfully! +100 points added to coding metrics.`);
    setResults(null);
  };

  const handleGetHint = async () => {
    if (!selectedQ) return;
    setShowHint(true);
    setHintLoading(true);
    try {
      const guidance = await getCodeHintWithGemini(selectedQ.title, selectedQ.description, code);
      setHint(guidance);
    } catch (e) {
      console.error(e);
    } finally {
      setHintLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Upper header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h2 className="text-gradient" style={{ fontSize: '28px' }}>DSA Coding Round</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Choose a question, write logic, and run test suites.</p>
        </div>

        {/* Task selections */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {questions.map(q => (
            <button
              key={q.id}
              onClick={() => {
                setSelectedQ(q);
                setResults(null);
                setShowHint(false);
              }}
              className="btn-secondary"
              style={{
                padding: '8px 16px',
                fontSize: '13px',
                background: selectedQ?.id === q.id ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                borderColor: selectedQ?.id === q.id ? 'var(--primary)' : 'var(--border-glass)',
                color: selectedQ?.id === q.id ? '#fff' : 'var(--text-main)'
              }}
            >
              {q.title}
            </button>
          ))}
        </div>
      </div>

      {selectedQ && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', alignItems: 'start' }}>
          
          {/* Left panel: DSA description & outputs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Description */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 className="brand-font" style={{ fontSize: '20px' }}>{selectedQ.title}</h3>
                <span style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: 'var(--success)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 'bold'
                }}>
                  {selectedQ.difficulty}
                </span>
              </div>

              <p style={{
                fontSize: '14px',
                lineHeight: '1.6',
                color: 'var(--text-main)',
                whiteSpace: 'pre-line',
                fontFamily: 'var(--font-sans)',
                background: 'rgba(0,0,0,0.15)',
                padding: '16px',
                borderRadius: '8px',
                border: '1px solid var(--border-glass)',
                marginBottom: '20px'
              }}>
                {selectedQ.description}
              </p>

              <h4 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>Test Case Alignment:</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedQ.testCases.map((tc, idx) => (
                  <div key={idx} style={{
                    padding: '8px 12px',
                    background: 'rgba(255, 255, 255, 0.01)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}>
                    <span style={{ color: 'var(--secondary)' }}>Input:</span> {tc.input} | <span style={{ color: 'var(--success)' }}>Expected:</span> {tc.expected}
                  </div>
                ))}
              </div>
            </div>

            {/* Test results terminal panel */}
            <div className="glass-panel" style={{ padding: '20px', background: '#070911' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px', color: 'var(--secondary)' }}>
                Console Output & Compilations
              </h3>

              {isRunning ? (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  $ compiling sandbox... executing test cases...
                </div>
              ) : results ? (
                <div>
                  {results.error ? (
                    <div style={{ color: 'var(--danger)', fontSize: '13px', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
                      Compilation Error: {results.error}
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {results.results.map((res, i) => (
                        <div key={i} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '13px',
                          fontFamily: 'monospace',
                          color: res.passed ? 'var(--success)' : 'var(--danger)'
                        }}>
                          <span>{res.case}: {res.passed ? '✓ Passed' : '✗ Failed'}</span>
                          <span style={{ color: 'var(--text-muted)' }}>Received: {res.got}</span>
                        </div>
                      ))}
                      
                      <div style={{
                        marginTop: '10px',
                        borderTop: '1px solid var(--border-glass)',
                        paddingTop: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}>
                        <span style={{
                          fontWeight: 'bold',
                          color: results.success ? 'var(--success)' : 'var(--danger)'
                        }}>
                          {results.success ? 'All Tests Passed' : 'Tests Failed'}
                        </span>
                        
                        {results.success && (
                          <button onClick={handleSubmitSolution} className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                            Submit Solution ✓
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                  $ run code to test compiler logic.
                </div>
              )}
            </div>

          </div>

          {/* Right panel: Editor & hints */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <CodeEditor
              question={selectedQ}
              language={language}
              setLanguage={setLanguage}
              code={code}
              setCode={setCode}
            />

            {/* Run Actions */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                onClick={handleGetHint} 
                className="btn-secondary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                💡 Get AI Coding Hint
              </button>
              
              <button 
                onClick={handleRunCode} 
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                ⚡ Run Test Cases
              </button>
            </div>

            {/* AI Hint Sliding drawer */}
            {showHint && (
              <div className="glass-panel" style={{
                padding: '20px',
                background: 'rgba(139, 92, 246, 0.05)',
                borderColor: 'rgba(139, 92, 246, 0.3)',
                animation: 'slideIn 0.3s forwards'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <h4 style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: 'bold' }}>💡 Mentor Coding Hint</h4>
                  <button 
                    onClick={() => setShowHint(false)} 
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '14px' }}
                  >
                    ✕
                  </button>
                </div>
                {hintLoading ? (
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontStyle: 'italic' }}>Generating hint...</p>
                ) : (
                  <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-main)' }}>
                    {hint}
                  </p>
                )}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
