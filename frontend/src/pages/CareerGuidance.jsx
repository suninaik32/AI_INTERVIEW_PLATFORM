import React, { useState, useEffect, useRef } from 'react';
import { mockDb } from '../services/mockDb';
import { getCareerGuidanceWithGemini } from '../services/gemini';

export default function CareerGuidance() {
  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    const u = mockDb.getUser();
    setUser(u);
    
    // Seed initial message
    setMessages([
      {
        role: 'ai',
        text: `Hello ${u?.name || 'Student'}! I am your AI Career Advisor. Based on your target role (${u?.role || 'Developer'}), I can suggest custom project configurations, certifications, and structural learning paths. Ask me anything!`
      }
    ]);
  }, []);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || loading) return;

    const userMsg = { role: 'user', text: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setUserInput('');
    setLoading(true);

    try {
      const reply = await getCareerGuidanceWithGemini(user, updatedMessages);
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'ai', text: "I'm having trouble connecting to my knowledge base. Please check your network or try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const presets = [
    "What certificates do I need for this role?",
    "Suggest a 3-month preparation roadmap.",
    "What projects should I build to impress FAANG recruiters?",
    "How can I improve my communication skills for HR rounds?"
  ];

  return (
    <div style={{ padding: '20px 24px', maxWidth: '850px', margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <h2 className="text-gradient" style={{ fontSize: '28px' }}>AI Career Guidance Chat</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          Query your advisor for custom placement suggestions, career mappings, and resource recommendations.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        
        {/* Chat box container */}
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '480px', overflow: 'hidden' }}>
          
          {/* Header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-glass)',
            background: 'rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>🧭</span>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 'bold' }}>AI Career Guidance Bot</h3>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Tailoring answers for {user?.role}</p>
            </div>
          </div>

          {/* Message Thread */}
          <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {messages.map((msg, idx) => (
              <div 
                key={idx}
                style={{
                  alignSelf: msg.role === 'ai' ? 'flex-start' : 'flex-end',
                  maxWidth: '80%',
                  background: msg.role === 'ai' ? 'rgba(255,255,255,0.03)' : 'var(--secondary)',
                  borderRadius: msg.role === 'ai' ? '4px 14px 14px 14px' : '14px 4px 14px 14px',
                  padding: '12px 16px',
                  border: msg.role === 'ai' ? '1px solid var(--border-glass)' : 'none',
                  fontSize: '13.5px',
                  lineHeight: '1.5',
                  color: '#fff'
                }}
              >
                <p style={{ whiteSpace: 'pre-line' }}>{msg.text}</p>
                <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)', display: 'block', marginTop: '4px', textAlign: msg.role === 'ai' ? 'left' : 'right' }}>
                  {msg.role === 'ai' ? 'Placement Advisor' : 'You'}
                </span>
              </div>
            ))}
            {loading && (
              <div style={{
                alignSelf: 'flex-start',
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '4px 14px 14px 14px',
                padding: '12px 16px',
                border: '1px solid var(--border-glass)',
                fontSize: '13.5px',
                color: 'var(--text-muted)'
              }}>
                Typing suggestions...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick presets */}
          <div style={{
            padding: '10px 20px',
            background: 'rgba(0,0,0,0.1)',
            borderTop: '1px solid var(--border-glass)',
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap'
          }}>
            {presets.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p)}
                disabled={loading}
                style={{
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '16px',
                  padding: '4px 10px',
                  fontSize: '11px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
                className="btn-secondary"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Footer Input Area */}
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-glass)', background: 'rgba(0,0,0,0.2)' }}>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(userInput)}
                placeholder="Ask about roadmaps, certs, projects..."
                className="form-input"
                style={{ flex: 1 }}
                disabled={loading}
              />
              <button 
                onClick={() => handleSendMessage(userInput)}
                className="btn-primary"
                style={{ padding: '12px 18px' }}
                disabled={loading}
              >
                Ask Bot
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
