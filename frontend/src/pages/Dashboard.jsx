import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { CircularProgress, LineChart, RadarChart } from '../components/AnalyticsChart';

export default function Dashboard({ setCurrentPage }) {
  const [user, setUser] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [testStats, setTestStats] = useState(null);
  const [roadmap, setRoadmap] = useState([]);

  useEffect(() => {
    const u = mockDb.getUser();
    const ints = mockDb.getInterviews();
    const res = mockDb.getResumes();
    const stats = mockDb.getTestStats();
    
    setUser(u);
    setInterviews(ints);
    setResumes(res);
    setTestStats(stats);

    // Calculate dynamic milestones based on performance
    const milestones = [];
    
    if (res.length === 0 || (res[0] && res[0].atsScore < 75)) {
      milestones.push({ id: 'ms-resume', text: '📄 Optimize resume keywords & re-analyze', done: false });
    } else {
      milestones.push({ id: 'ms-resume-done', text: '✅ Keep resume updated with recent projects', done: true });
    }

    if (ints.length === 0) {
      milestones.push({ id: 'ms-interview', text: '🤖 Complete your first AI Mock HR Interview', done: false });
    } else if (ints[0] && ints[0].score < 80) {
      milestones.push({ id: 'ms-interview-rev', text: '🤖 Record another Mock Interview to improve communication speed', done: false });
    } else {
      milestones.push({ id: 'ms-interview-done', text: '🎉 Maintain >80% score in technical interviews', done: true });
    }

    if (stats.aptitude.accuracy < 75) {
      milestones.push({ id: 'ms-apt', text: '✏️ Practice 10 Logical Reasoning aptitude problems', done: false });
    } else {
      milestones.push({ id: 'ms-apt-done', text: '✏️ Complete a Timed Quantitative aptitude test', done: true });
    }

    if (stats.coding.solved < 5) {
      milestones.push({ id: 'ms-code', text: '💻 Complete the "Two Sum" challenge in JavaScript', done: false });
    } else {
      milestones.push({ id: 'ms-code-done', text: '💻 Tackle the "Valid Parentheses" problem without using hints', done: false });
    }

    setRoadmap(milestones);
  }, []);

  const toggleMilestone = (id) => {
    setRoadmap(roadmap.map(m => m.id === id ? { ...m, done: !m.done } : m));
  };

  if (!user || !testStats) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading Workspace Analytics...</div>;
  }

  // Calculate aggregated values
  const avgIntScore = interviews.length > 0 
    ? Math.round(interviews.reduce((acc, curr) => acc + curr.score, 0) / interviews.length)
    : 0;

  const latestAtsScore = resumes.length > 0 ? resumes[0].atsScore : 0;
  
  const totalSolved = testStats.aptitude.solved + testStats.coding.solved;

  // Radar metrics
  const radarStats = {
    tech: interviews[0]?.score || 60,
    comm: interviews[0]?.fluency || 65,
    apt: testStats.aptitude.accuracy,
    resume: latestAtsScore || 50,
    code: testStats.coding.accuracy
  };

  // Line chart data
  const lineScores = interviews.length > 0 
    ? [...interviews].reverse().map(i => i.score) 
    : [60, 65, 70];
  const lineLabels = interviews.length > 0
    ? [...interviews].reverse().map((_, idx) => `Session ${idx+1}`)
    : ['Setup', 'Run 1', 'Run 2'];

  return (
    <div style={{ padding: '20px 24px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Top Welcome Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: '800' }}>
            Welcome back, <span className="text-gradient">{user.name}</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Here is your personalized placement preparation status for: <strong>{user.role}</strong>
          </p>
        </div>
        <button 
          onClick={() => setCurrentPage('interview')}
          className="btn-primary"
        >
          🚀 Start Mock Interview
        </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="dashboard-grid">
        {/* KPI 1 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <CircularProgress value={avgIntScore} label="Interview Avg" size={90} />
          <div>
            <h3 style={{ fontSize: '14px', color: 'var(--text-muted)' }}>AI Mock Interviews</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0' }}>{interviews.length} Sessions</p>
            <span style={{ fontSize: '11px', color: 'var(--success)' }}>⚡ Live feedback active</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <CircularProgress value={latestAtsScore} label="Latest ATS" size={90} />
          <div>
            <h3 style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Resume Analytics</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0' }}>{resumes.length} Uploads</p>
            <span style={{ fontSize: '11px', color: 'var(--secondary)' }}>📋 Skill parsing active</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <CircularProgress value={testStats.aptitude.accuracy} label="Aptitude Acc." size={90} />
          <div>
            <h3 style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Aptitude Practice</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0' }}>{testStats.aptitude.solved} Solved</p>
            <span style={{ fontSize: '11px', color: 'var(--accent)' }}>⏱️ Timed tests calibrated</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <CircularProgress value={testStats.coding.accuracy} label="Coding Acc." size={90} />
          <div>
            <h3 style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Coding Practice</h3>
            <p style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0' }}>{testStats.coding.solved} Solved</p>
            <span style={{ fontSize: '11px', color: 'var(--primary)' }}>💻 Compiler online</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Roadmap Block */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '24px', marginBottom: '32px' }}>
        
        {/* Left Column: Progress Graphs */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 className="text-gradient" style={{ fontSize: '18px', marginBottom: '20px' }}>Performance Analytics</h3>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', gap: '20px', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '10px', textTransform: 'uppercase' }}>
                Skills Balance Chart
              </h4>
              <RadarChart stats={radarStats} size={190} />
            </div>
            
            <div style={{ flex: 1, minWidth: '220px' }}>
              <h4 style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px', textTransform: 'uppercase' }}>
                Interview Score Trend
              </h4>
              <LineChart data={lineScores} labels={lineLabels} height={150} />
            </div>
          </div>
        </div>

        {/* Right Column: Custom Interactive Roadmap */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 className="text-gradient" style={{ fontSize: '18px', marginBottom: '12px' }}>🎯 Daily Prep Roadmap</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
            Custom milestones generated dynamically based on your weak features.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {roadmap.map(m => (
              <div 
                key={m.id}
                onClick={() => toggleMilestone(m.id)}
                className="glass-card-interactive"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px 18px',
                  background: m.done ? 'rgba(16, 185, 129, 0.05)' : 'var(--bg-card)',
                  borderColor: m.done ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-glass)'
                }}
              >
                <div style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '6px',
                  border: '2px solid',
                  borderColor: m.done ? 'var(--success)' : 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: m.done ? 'var(--success)' : 'transparent',
                  color: '#fff',
                  fontSize: '11px',
                  transition: 'all 0.2s'
                }}>
                  {m.done && '✓'}
                </div>
                <span style={{ 
                  fontSize: '14px', 
                  color: m.done ? 'var(--text-muted)' : 'var(--text-main)',
                  textDecoration: m.done ? 'line-through' : 'none'
                }}>
                  {m.text}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* History and Activity Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 className="text-gradient" style={{ fontSize: '18px', marginBottom: '16px' }}>🕒 Recent Activity</h3>
        
        {interviews.length === 0 && resumes.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>No activity yet. Start with a mock interview or upload a resume!</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px 8px' }}>Date</th>
                  <th style={{ padding: '12px 8px' }}>Module / Action</th>
                  <th style={{ padding: '12px 8px' }}>Details / Target</th>
                  <th style={{ padding: '12px 8px' }}>Score</th>
                  <th style={{ padding: '12px 8px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {interviews.map(i => (
                  <tr key={i.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 8px', color: 'var(--text-muted)' }}>{i.date}</td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>🗣️ Mock Interview</td>
                    <td style={{ padding: '12px 8px' }}>{i.type} ({i.company})</td>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold', color: 'var(--primary)' }}>{i.score}%</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--primary)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>Graded</span>
                    </td>
                  </tr>
                ))}
                {resumes.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '12px 8px', color: 'var(--text-muted)' }}>{r.date}</td>
                    <td style={{ padding: '12px 8px', fontWeight: '600' }}>📄 Resume Analysis</td>
                    <td style={{ padding: '12px 8px', fontFamily: 'monospace' }}>{r.fileName}</td>
                    <td style={{ padding: '12px 8px', fontWeight: 'bold', color: 'var(--secondary)' }}>{r.atsScore}%</td>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ background: 'rgba(6, 182, 212, 0.1)', color: 'var(--secondary)', padding: '2px 8px', borderRadius: '4px', fontSize: '11px' }}>Parsed</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
