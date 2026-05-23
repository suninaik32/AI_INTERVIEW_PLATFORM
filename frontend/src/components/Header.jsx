import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';

export default function Header({ currentPage, setCurrentPage }) {
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    setApiKey(mockDb.getApiKey());
    setUser(mockDb.getUser());
  }, [showSettings]);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    mockDb.setApiKey(apiKey);
    setShowSettings(false);
    alert("Gemini API Key saved successfully!");
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'interview', label: 'AI Interview', icon: '🤖' },
    { id: 'resume', label: 'Resume Analyzer', icon: '📄' },
    { id: 'aptitude', label: 'Aptitude', icon: '✏️' },
    { id: 'coding', label: 'Coding Round', icon: '💻' },
    { id: 'career', label: 'Career Guidance', icon: '🧭' }
  ];

  return (
    <>
      <header className="glass-panel" style={{
        margin: '16px 20px',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: '16px',
        zIndex: 100
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => setCurrentPage('dashboard')}>
          <span style={{ fontSize: '28px' }}>🎓</span>
          <div>
            <h1 className="brand-font text-gradient" style={{ fontSize: '20px', margin: 0 }}>PrepAI</h1>
            <p style={{ fontSize: '10px', color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>AI Placement Suite</p>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', gap: '8px' }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              className="btn-secondary"
              style={{
                padding: '8px 16px',
                fontSize: '14px',
                borderRadius: '8px',
                background: currentPage === item.id ? 'var(--primary)' : 'transparent',
                borderColor: currentPage === item.id ? 'var(--primary)' : 'transparent',
                color: currentPage === item.id ? '#fff' : 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Settings & Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            onClick={() => setShowSettings(true)}
            className="btn-secondary"
            style={{ padding: '8px 12px', fontSize: '16px', borderRadius: '8px' }}
            title="API Key Configuration"
          >
            ⚙️
          </button>
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img 
                src={user.profilePic} 
                alt="Profile" 
                style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--primary)' }}
              />
              <span style={{ fontSize: '14px', fontWeight: '500' }}>{user.name}</span>
            </div>
          )}
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-panel" style={{
            width: '100%',
            maxWidth: '480px',
            padding: '30px',
            position: 'relative'
          }}>
            <button 
              onClick={() => setShowSettings(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '20px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>

            <h2 className="text-gradient" style={{ marginBottom: '16px' }}>API Configurations</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
              Provide your Google Gemini API Key to enable <strong>live AI feedback</strong>. 
              Leave it blank to run in simulated mode.
            </p>

            <form onSubmit={handleSaveSettings}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', fontWeight: '500' }}>
                  Gemini API Key
                </label>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button 
                  type="button" 
                  onClick={() => setShowSettings(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="btn-primary"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
