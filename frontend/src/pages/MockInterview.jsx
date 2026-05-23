import React, { useState, useEffect, useRef } from 'react';
import { mockDb } from '../services/mockDb';
import { speech } from '../services/speech';
import { evaluateInterviewWithGemini } from '../services/gemini';
import WebcamMock from '../components/WebcamMock';

export default function MockInterview({ setCurrentPage }) {
  const [step, setStep] = useState('setup'); // 'setup', 'active', 'grading'
  const [type, setType] = useState('General HR / Behavioral');
  const [company, setCompany] = useState('General Mock');
  const [mode, setMode] = useState('voice'); // 'voice' or 'text'
  
  const [questions, setQuestions] = useState([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  
  const [isRecording, setIsRecording] = useState(false);
  const [apiLoading, setApiLoading] = useState(false);
  const [gradingResult, setGradingResult] = useState(null);
  
  const chatEndRef = useRef(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Clean up voice synthesis on unmount
  useEffect(() => {
    return () => {
      speech.cancelSpeak();
      speech.stopListening();
    };
  }, []);

  const handleStartInterview = () => {
    const list = mockDb.getInterviewQuestions(type);
    setQuestions(list);
    setCurrentQIndex(0);
    setStep('active');
    
    // First AI question
    const firstMsg = { sender: 'ai', text: `Hello! I will be your interviewer today for the ${type} position. Let's begin. First question: ${list[0]}` };
    setMessages([firstMsg]);

    if (mode === 'voice') {
      setTimeout(() => {
        speech.speak(firstMsg.text);
      }, 500);
    }
  };

  const handleSendResponse = (textToSend) => {
    if (!textToSend.trim()) return;

    const userMsg = { sender: 'user', text: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setUserInput('');

    // Check if there are more questions
    const nextIndex = currentQIndex + 1;
    if (nextIndex < questions.length) {
      setCurrentQIndex(nextIndex);
      const nextQ = questions[nextIndex];
      const aiMsg = { sender: 'ai', text: nextQ };
      
      // Delay AI response for conversational feel
      setTimeout(() => {
        setMessages(prev => [...prev, aiMsg]);
        if (mode === 'voice') {
          speech.speak(aiMsg.text);
        }
      }, 1000);
    } else {
      // Last question completed, trigger evaluation
      setTimeout(() => {
        handleEndAndEvaluate(updatedMessages);
      }, 1000);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isRecording) {
      speech.stopListening();
      setIsRecording(false);
    } else {
      setIsRecording(true);
      speech.startListening(
        (transcript) => {
          setUserInput(prev => (prev ? prev + ' ' + transcript : transcript));
        },
        (error) => {
          console.error(error);
          setIsRecording(false);
        },
        () => {
          setIsRecording(false);
        }
      );
    }
  };

  const handleEndAndEvaluate = async (chatHistory) => {
    speech.cancelSpeak();
    speech.stopListening();
    setStep('grading');
    setApiLoading(true);
    
    try {
      const evaluation = await evaluateInterviewWithGemini(type, chatHistory);
      setGradingResult(evaluation);
      // Save to history
      mockDb.addInterview({
        type: `${type} Simulation`,
        company,
        score: evaluation.score,
        fluency: evaluation.fluency,
        feedback: evaluation.feedback
      });
    } catch (e) {
      console.error(e);
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* SECTION 1: SETUP SCREEN */}
      {step === 'setup' && (
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '600px', margin: '40px auto 0' }}>
          <h2 className="text-gradient" style={{ fontSize: '28px', marginBottom: '10px' }}>AI Mock Interview Settings</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
            Configure your focus domain, company mock patterns, and response mode.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>
                Interview Domain Category
              </label>
              <select 
                value={type} 
                onChange={(e) => setType(e.target.value)} 
                className="form-input"
                style={{ background: '#090d16', color: 'var(--text-main)' }}
              >
                <option value="General HR / Behavioral">General HR / Behavioral</option>
                <option value="Software Engineer Technical">Software Engineer Technical</option>
                <option value="Frontend Web Developer">Frontend Web Developer</option>
                <option value="Python DSA Specialist">Python DSA Specialist</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>
                Target Company Pattern
              </label>
              <select 
                value={company} 
                onChange={(e) => setCompany(e.target.value)} 
                className="form-input"
                style={{ background: '#090d16', color: 'var(--text-main)' }}
              >
                <option value="General Mock">General Standard Mock</option>
                <option value="Google Pattern">Google (Behavioral + Core Logic)</option>
                <option value="TCS Pattern">TCS (Standard Aptitude & HR)</option>
                <option value="Wipro Pattern">Wipro (Technical Interview Pattern)</option>
                <option value="Infosys Pattern">Infosys (Technical + Communication Matrix)</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '600' }}>
                Response Method
              </label>
              <div style={{ display: 'flex', gap: '16px' }}>
                <label className="glass-card-interactive" style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 16px',
                  background: mode === 'voice' ? 'rgba(139,92,246,0.1)' : 'var(--bg-card)',
                  borderColor: mode === 'voice' ? 'var(--primary)' : 'var(--border-glass)'
                }}>
                  <input 
                    type="radio" 
                    name="mode" 
                    checked={mode === 'voice'} 
                    onChange={() => setMode('voice')}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <div>
                    <span style={{ fontWeight: 'bold', display: 'block', fontSize: '13px' }}>🎤 Voice Mode</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Use microphone + speech readings</span>
                  </div>
                </label>

                <label className="glass-card-interactive" style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '12px 16px',
                  background: mode === 'text' ? 'rgba(6,182,212,0.1)' : 'var(--bg-card)',
                  borderColor: mode === 'text' ? 'var(--secondary)' : 'var(--border-glass)'
                }}>
                  <input 
                    type="radio" 
                    name="mode" 
                    checked={mode === 'text'} 
                    onChange={() => setMode('text')}
                    style={{ accentColor: 'var(--secondary)' }}
                  />
                  <div>
                    <span style={{ fontWeight: 'bold', display: 'block', fontSize: '13px' }}>⌨️ Text Mode</span>
                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Type answers manually</span>
                  </div>
                </label>
              </div>
            </div>

            <button 
              onClick={handleStartInterview} 
              className="btn-primary"
              style={{ padding: '14px', justifyContent: 'center', marginTop: '10px' }}
            >
              🚀 Initialize AI Interviewer
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2: ACTIVE SESSION INTERVIEW */}
      {step === 'active' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginTop: '20px' }}>
          
          {/* Left panel: Webcam scan framework */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', alignItems: 'center' }}>
            <WebcamMock />
            
            <div className="glass-panel" style={{ padding: '20px', width: '100%', maxWidth: '320px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '10px', color: 'var(--secondary)' }}>
                Session Telemetry
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                Question {currentQIndex + 1} of {questions.length}
              </p>
              <div style={{ width: '100%', background: 'rgba(255,255,255,0.05)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{
                  width: `${((currentQIndex + 1) / questions.length) * 100}%`,
                  height: '100%',
                  background: 'var(--secondary)',
                  transition: 'width 0.4s'
                }} />
              </div>
            </div>

            <button 
              onClick={() => handleEndAndEvaluate(messages)}
              className="btn-danger"
              style={{ width: '100%', maxWidth: '320px', justifyContent: 'center' }}
            >
              🛑 Terminate & Grade Early
            </button>
          </div>

          {/* Right panel: Active Chat Dialogue */}
          <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '520px', overflow: 'hidden' }}>
            <div style={{
              padding: '16px 20px',
              borderBottom: '1px solid var(--border-glass)',
              background: 'rgba(0,0,0,0.2)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 'bold' }}>AI Interviewer (Interlocutor)</h3>
                <span style={{ fontSize: '11px', color: 'var(--success)' }}>● System Online</span>
              </div>
              
              {mode === 'voice' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Voice Active</span>
                  <div className="voice-bars">
                    <div className="voice-bar" style={{ animationDelay: '0.1s' }} />
                    <div className="voice-bar" style={{ animationDelay: '0.3s' }} />
                    <div className="voice-bar" style={{ animationDelay: '0.5s' }} />
                  </div>
                </div>
              )}
            </div>

            {/* Conversation Log */}
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {messages.map((msg, idx) => (
                <div 
                  key={idx}
                  style={{
                    alignSelf: msg.sender === 'ai' ? 'flex-start' : 'flex-end',
                    maxWidth: '80%',
                    background: msg.sender === 'ai' ? 'rgba(255,255,255,0.05)' : 'var(--primary)',
                    borderRadius: msg.sender === 'ai' ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                    padding: '12px 18px',
                    border: msg.sender === 'ai' ? '1px solid var(--border-glass)' : 'none',
                    boxShadow: msg.sender === 'user' ? '0 4px 12px rgba(139,92,246,0.2)' : 'none'
                  }}
                >
                  <p style={{ fontSize: '14px', lineHeight: '1.5' }}>{msg.text}</p>
                  <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', display: 'block', marginTop: '4px', textAlign: msg.sender === 'ai' ? 'left' : 'right' }}>
                    {msg.sender === 'ai' ? 'Interviewer' : 'You'}
                  </span>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            {/* Input Controller Area */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.3)' }}>
              <div style={{ display: 'flex', gap: '10px' }}>
                {mode === 'voice' && (
                  <button 
                    onClick={handleToggleVoiceInput}
                    className="btn-secondary"
                    style={{
                      padding: '12px',
                      borderRadius: '10px',
                      background: isRecording ? 'var(--danger)' : 'rgba(255,255,255,0.05)',
                      borderColor: isRecording ? 'var(--danger)' : 'var(--border-glass)',
                      boxShadow: isRecording ? '0 0 15px rgba(239,68,68,0.4)' : 'none'
                    }}
                    title={isRecording ? "Stop recording voice" : "Speak your answer"}
                  >
                    {isRecording ? '🎙️ Recording...' : '🎤 Speak Answer'}
                  </button>
                )}
                
                <input 
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendResponse(userInput)}
                  placeholder={mode === 'voice' ? "Speak or type your answer here..." : "Type your answer here..."}
                  className="form-input"
                  style={{ flex: 1 }}
                />

                <button 
                  onClick={() => handleSendResponse(userInput)}
                  className="btn-primary"
                  style={{ padding: '12px 18px', borderRadius: '10px' }}
                >
                  Send
                </button>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SECTION 3: GRADING & FEEDBACK GRAPH */}
      {step === 'grading' && (
        <div className="glass-panel" style={{ padding: '36px', marginTop: '20px' }}>
          {apiLoading ? (
            <div style={{ textAlign: 'center', padding: '60px 0' }}>
              <div className="voice-bar" style={{ width: '40px', height: '40px', margin: '0 auto 20px', animation: 'bounce-bar 1s infinite' }} />
              <h2 className="text-gradient" style={{ fontSize: '24px' }}>Compiling AI Feedback Matrix...</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '6px' }}>
                Analyzing transcripts, speech fluency, and subject matter delivery.
              </p>
            </div>
          ) : gradingResult ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '24px', marginBottom: '24px' }}>
                <div>
                  <h2 className="text-gradient" style={{ fontSize: '32px' }}>Interview Evaluation Report</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
                    Results for <strong>{type}</strong> Mock Interview
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <button onClick={() => setStep('setup')} className="btn-secondary">
                    🔄 Practice Again
                  </button>
                  <button onClick={() => setCurrentPage('dashboard')} className="btn-primary">
                    📊 Go to Dashboard
                  </button>
                </div>
              </div>

              {/* Performance Cards */}
              <div className="dashboard-grid" style={{ marginBottom: '30px' }}>
                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>INTERVIEW GRADE</h3>
                  <p style={{ fontSize: '44px', fontWeight: '800', color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                    {gradingResult.score}<span style={{ fontSize: '20px', color: 'var(--text-muted)' }}>/100</span>
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Subject accuracy & structural flow</span>
                </div>

                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>SPEECH FLUENCY</h3>
                  <p style={{ fontSize: '44px', fontWeight: '800', color: 'var(--secondary)', fontFamily: 'var(--font-display)' }}>
                    {gradingResult.fluency}<span style={{ fontSize: '20px', color: 'var(--text-muted)' }}>%</span>
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Fluency pauses and filler tracker</span>
                </div>

                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>SPEAKING PACE</h3>
                  <p style={{ fontSize: '44px', fontWeight: '800', color: 'var(--accent)', fontFamily: 'var(--font-display)' }}>
                    {gradingResult.wpm} <span style={{ fontSize: '18px', color: 'var(--text-muted)' }}>wpm</span>
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Optimal: 120-150 words per min</span>
                </div>

                <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
                  <h3 style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>FILLER WORDS</h3>
                  <p style={{ fontSize: '44px', fontWeight: '800', color: 'var(--danger)', fontFamily: 'var(--font-display)' }}>
                    {gradingResult.fillerCount} <span style={{ fontSize: '16px', color: 'var(--text-muted)' }}>counts</span>
                  </p>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>"like", "um", "uh", "actually"</span>
                </div>
              </div>

              {/* Feedbacks breakdown */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '30px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '18px', marginBottom: '14px', color: 'var(--primary)' }}>🧠 Recruiter Analysis</h3>
                  <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--text-main)' }}>{gradingResult.feedback}</p>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: '18px', marginBottom: '14px', color: 'var(--secondary)' }}>🎯 Strengths & Improvements</h3>
                  
                  <h4 style={{ fontSize: '13px', color: 'var(--success)', marginBottom: '6px' }}>Strengths</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '13px', marginBottom: '14px', lineHeight: '1.6' }}>
                    {gradingResult.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
                  </ul>

                  <h4 style={{ fontSize: '13px', color: 'var(--warning)', marginBottom: '6px' }}>Areas to Improve</h4>
                  <ul style={{ paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                    {gradingResult.improvements.map((imp, idx) => <li key={idx}>{imp}</li>)}
                  </ul>
                </div>
              </div>

              {/* Model answers comparison */}
              {gradingResult.modelAnswers.length > 0 && (
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 className="text-gradient" style={{ fontSize: '18px', marginBottom: '16px' }}>💡 Recommended Response Models</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {gradingResult.modelAnswers.map((ma, idx) => (
                      <div key={idx} style={{
                        padding: '16px',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border-glass)',
                        borderRadius: '10px'
                      }}>
                        <p style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--secondary)', marginBottom: '6px' }}>
                          Q: {ma.question}
                        </p>
                        <p style={{ fontSize: '13px', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: '1.5' }}>
                          {ma.modelAnswer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            <p style={{ textAlign: 'center' }}>Grading error. Try again.</p>
          )}
        </div>
      )}

    </div>
  );
}
