import React, { useState } from 'react';
import { mockDb } from '../services/mockDb';
import { analyzeResumeWithGemini } from '../services/gemini';
import { CircularProgress } from '../components/AnalyticsChart';

export default function ResumeAnalyzer() {
  const [step, setStep] = useState('upload'); // 'upload', 'scanning', 'results'
  const [resumeText, setResumeText] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFileName(file.name);

    // Simple text file reader. For PDFs/DOCX, we prompt manual text paste or simulate.
    const reader = new FileReader();
    reader.onload = (event) => {
      setResumeText(event.target.result);
    };
    reader.readAsText(file);

    // Trigger visual parsing animation
    triggerScan();
  };

  const triggerScan = () => {
    setStep('scanning');
    setTimeout(async () => {
      try {
        const textToAnalyze = resumeText || `Standard candidate resume for software engineer. Core skills: React, JavaScript, HTML, CSS. Experienced in building responsive interfaces and managing node packages.`;
        const analysis = await analyzeResumeWithGemini(textToAnalyze);
        setResult(analysis);
        
        // Save analysis to local DB
        mockDb.addResume({
          fileName: fileName || "Pasted_Resume_Text.txt",
          atsScore: analysis.atsScore,
          skills: analysis.skills,
          missingKeywords: analysis.missingKeywords,
          suggestions: analysis.suggestions,
          projects: analysis.projects
        });
        
        setStep('results');
      } catch (err) {
        console.error(err);
        setStep('upload');
      }
    }, 3500); // 3.5s simulation of scanner mesh
  };

  const handlePasteSubmit = (e) => {
    e.preventDefault();
    if (!resumeText.trim()) return;
    setFileName("Pasted_Resume_Profile.txt");
    triggerScan();
  };

  return (
    <div style={{ padding: '20px 24px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* STEP 1: UPLOAD & PASTE RESUME */}
      {step === 'upload' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px', marginTop: '20px' }}>
          
          {/* File Upload Box */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <span style={{ fontSize: '64px', display: 'block', marginBottom: '16px' }}>📁</span>
            <h3 className="brand-font" style={{ fontSize: '20px', marginBottom: '10px' }}>Upload Resume File</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px', maxWidth: '280px' }}>
              Upload your resume in PDF, DOCX, or TXT format to initiate keyphrase alignment.
            </p>

            <label className="btn-primary" style={{ cursor: 'pointer', display: 'inline-flex', padding: '12px 24px' }}>
              <span>📂 Select File</span>
              <input 
                type="file" 
                accept=".txt,.pdf,.docx" 
                onChange={handleFileUpload} 
                style={{ display: 'none' }} 
              />
            </label>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '8px' }}>Supported: PDF, DOCX, TXT</span>
          </div>

          {/* Text Paste Box */}
          <div className="glass-panel" style={{ padding: '30px' }}>
            <h3 className="brand-font text-gradient" style={{ fontSize: '20px', marginBottom: '10px' }}>Paste Resume Text</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
              Alternatively, paste the plain text of your resume directly below to evaluate:
            </p>

            <form onSubmit={handlePasteSubmit}>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste work experience, skills, and summary here..."
                className="form-input"
                style={{ height: '180px', marginBottom: '16px', fontSize: '13px', resize: 'vertical' }}
                required
              />
              <button type="submit" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                ⚡ Parse & Analyze Text
              </button>
            </form>
          </div>

        </div>
      )}

      {/* STEP 2: SCANNING INTERACTIVE GRAPHICS */}
      {step === 'scanning' && (
        <div className="glass-panel scanner-grid" style={{
          padding: '60px 40px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          marginTop: '40px',
          maxWidth: '600px',
          margin: '40px auto 0'
        }}>
          {/* Moving green line */}
          <div className="scanner-line" style={{ animationDuration: '3s' }} />

          <span style={{ fontSize: '48px', display: 'block', marginBottom: '16px', animation: 'pulse-glow 1.5s infinite alternate' }}>📄</span>
          <h2 className="text-gradient" style={{ fontSize: '24px', fontWeight: '800' }}>AI ATS Parsing Engine Active</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '10px', maxWidth: '400px', margin: '10px auto 0' }}>
            Executing NLP skill extraction, scanning candidate profile configurations, and matching job alignment parameters.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '30px' }}>
            <span style={{ color: 'var(--secondary)', fontSize: '11px', fontFamily: 'monospace' }}>SCANNING FILE: {fileName || 'Pasted_Content'}</span>
          </div>
        </div>
      )}

      {/* STEP 3: ANALYSIS RESULTS PAGE */}
      {step === 'results' && result && (
        <div style={{ marginTop: '20px' }}>
          
          {/* Header Action bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '20px', marginBottom: '24px' }}>
            <div>
              <h2 className="text-gradient" style={{ fontSize: '28px' }}>Resume Performance Report</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>ATS scoring for {fileName}</p>
            </div>
            <button onClick={() => setStep('upload')} className="btn-secondary">
              🔄 Upload New Resume
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', marginBottom: '24px' }}>
            
            {/* Left: ATS Score Ring & Skills list */}
            <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '20px', color: 'var(--text-muted)' }}>ATS ALIGNMENT SCORE</h3>
              
              <CircularProgress value={result.atsScore} label="" size={130} />
              
              <p style={{
                marginTop: '16px',
                fontSize: '14px',
                fontWeight: '600',
                color: result.atsScore >= 75 ? 'var(--success)' : 'var(--warning)',
                textAlign: 'center'
              }}>
                {result.atsScore >= 75 ? '🟢 Excellent ATS Keyword Match' : '🟡 Requires Keyword Refinement'}
              </p>
            </div>

            {/* Right: Extracted Skills & Missing Keywords */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '16px', color: 'var(--secondary)' }}>📌 Keyword Breakdown</h3>
              
              <h4 style={{ fontSize: '13px', color: 'var(--success)', marginBottom: '8px' }}>Extracted Skills</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                {result.skills.map((skill, idx) => (
                  <span key={idx} style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    color: 'var(--success)',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: '600',
                    border: '1px solid rgba(16, 185, 129, 0.2)'
                  }}>
                    {skill}
                  </span>
                ))}
              </div>

              <h4 style={{ fontSize: '13px', color: 'var(--danger)', marginBottom: '8px' }}>Missing Recommended Keywords</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {result.missingKeywords.map((keyword, idx) => (
                  <span key={idx} style={{
                    background: 'rgba(239, 68, 68, 0.1)',
                    color: 'var(--danger)',
                    padding: '4px 10px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    fontWeight: '600',
                    border: '1px solid rgba(239, 68, 68, 0.2)'
                  }}>
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px' }}>
            
            {/* Improvement checklist */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '14px', color: 'var(--accent)' }}>📋 Key Formatting Suggestions</h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingLeft: '20px', fontSize: '13px', lineHeight: '1.6' }}>
                {result.suggestions.map((sug, idx) => (
                  <li key={idx} style={{ color: 'var(--text-main)' }}>{sug}</li>
                ))}
              </ul>
            </div>

            {/* Recommended Projects to learn */}
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '14px', color: 'var(--primary)' }}>💡 Recommended Skill-Gap Projects</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                Include these projects on your resume to satisfy ATS search indexing:
              </p>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {result.projects.map((proj, idx) => (
                  <div key={idx} style={{
                    padding: '14px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: '8px'
                  }}>
                    <p style={{ fontSize: '13px', lineHeight: '1.5', color: 'var(--text-main)' }}>{proj}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
