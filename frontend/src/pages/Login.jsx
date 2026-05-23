import React, { useState } from 'react';
import { mockDb } from '../services/mockDb';

export default function Login({ onLoginSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('Full Stack Software Engineer');
  const [avatarSeed, setAvatarSeed] = useState('prepai');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email) {
      alert("Please fill in all details.");
      return;
    }
    
    const user = {
      name,
      email,
      role,
      skills: ["React", "JavaScript", "HTML", "CSS", "Python", "SQL"],
      profilePic: `https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`
    };

    mockDb.updateUser(user);
    onLoginSuccess();
  };

  const roles = [
    "Full Stack Software Engineer",
    "Frontend Developer",
    "Backend Developer",
    "Data Scientist",
    "Python Developer",
    "HR Intern / Recruiter"
  ];

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '20px'
    }}>
      <div className="glass-panel scanner-grid" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '40px',
        position: 'relative'
      }}>
        <div className="scanner-line" style={{ animationDuration: '6s' }} />

        {/* Logo area */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <span style={{ fontSize: '50px' }}>🎓</span>
          <h1 className="brand-font text-gradient" style={{ fontSize: '32px', margin: '10px 0 5px' }}>PrepAI</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', letterSpacing: '1px', textTransform: 'uppercase' }}>
            Next-Gen Placement Suite
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Full Name
            </label>
            <input 
              type="text" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              placeholder="Enter your name" 
              className="form-input" 
              required
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Email Address
            </label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="you@college.edu" 
              className="form-input" 
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Target Career Role
            </label>
            <select 
              value={role} 
              onChange={(e) => setRole(e.target.value)} 
              className="form-input"
              style={{ background: '#090d16', color: 'var(--text-main)' }}
            >
              {roles.map((r, i) => (
                <option key={i} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Avatar Selector */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', marginBottom: '8px', fontWeight: '600', color: 'var(--text-muted)' }}>
              Select AI Avatar Seed
            </label>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
              <img 
                src={`https://api.dicebear.com/7.x/bottts/svg?seed=${avatarSeed}`} 
                alt="Avatar" 
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '2px solid var(--primary)',
                  padding: '4px'
                }}
              />
              <input 
                type="text" 
                value={avatarSeed} 
                onChange={(e) => setAvatarSeed(e.target.value || 'prepai')} 
                placeholder="Type anything (e.g. john, robo)" 
                className="form-input"
                style={{ flex: 1 }}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
          >
            Access Core Workspace →
          </button>
        </form>
      </div>
    </div>
  );
}
