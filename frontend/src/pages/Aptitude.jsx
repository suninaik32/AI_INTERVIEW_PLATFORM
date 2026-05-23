import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';

export default function Aptitude() {
  const [step, setStep] = useState('categories'); // 'categories', 'quiz', 'results'
  const [category, setCategory] = useState('all');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  // Leaderboard mock data
  const leaderboard = [
    { rank: 1, name: "Pranav M.", score: 980, accuracy: 95 },
    { rank: 2, name: "Nisha Sen", score: 870, accuracy: 89 },
    { rank: 3, name: "Varun Raj", score: 790, accuracy: 84 },
    { rank: 4, name: "Aditi Roy", score: 680, accuracy: 80 }
  ];

  // Timer logic
  useEffect(() => {
    if (step !== 'quiz') return;
    if (timeLeft <= 0) {
      handleCompleteQuiz();
      return;
    }
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, step]);

  const handleStartQuiz = (cat) => {
    const list = mockDb.getAptitudeQuestions(cat);
    setCategory(cat);
    setQuestions(list);
    setCurrentIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setTimeLeft(300);
    setScore(0);
    setCorrectCount(0);
    setStep('quiz');
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswered) return;
    setIsAnswered(true);
    const q = questions[currentIdx];
    if (selectedOption === q.correct) {
      setScore(prev => prev + 50);
      setCorrectCount(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      handleCompleteQuiz();
    }
  };

  const handleCompleteQuiz = () => {
    // Update local database statistics
    mockDb.updateTestStats('aptitude', questions.length, correctCount, score);
    setStep('results');
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const currentQ = questions[currentIdx];

  return (
    <div style={{ padding: '20px 24px', maxWidth: '1000px', margin: '0 auto' }}>
      
      {/* CATEGORIES SELECTION STEP */}
      {step === 'categories' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginTop: '20px' }}>
          
          {/* Left panel: Test categories list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', gridColumn: 'span 2' }}>
            <h2 className="text-gradient" style={{ fontSize: '28px' }}>Placement Aptitude Arena</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '10px' }}>
              Practice standard multiple choice questions compiled from TCS, Wipro, and Infosys patterns.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div onClick={() => handleStartQuiz('quantitative')} className="glass-card-interactive">
                <span style={{ fontSize: '24px' }}>📐</span>
                <h3 style={{ marginTop: '10px', fontSize: '16px' }}>Quantitative Aptitude</h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Math, Time & Work, Speed, Ratios, Probability.</p>
              </div>

              <div onClick={() => handleStartQuiz('logical')} className="glass-card-interactive">
                <span style={{ fontSize: '24px' }}>🧠</span>
                <h3 style={{ marginTop: '10px', fontSize: '16px' }}>Logical Reasoning</h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Patterns, Syllogisms, Directions, Code series.</p>
              </div>

              <div onClick={() => handleStartQuiz('verbal')} className="glass-card-interactive">
                <span style={{ fontSize: '24px' }}>✍️</span>
                <h3 style={{ marginTop: '10px', fontSize: '16px' }}>Verbal Ability</h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Grammar correction, synonyms, sentence builder.</p>
              </div>

              <div onClick={() => handleStartQuiz('coding')} className="glass-card-interactive">
                <span style={{ fontSize: '24px' }}>💻</span>
                <h3 style={{ marginTop: '10px', fontSize: '16px' }}>Coding MCQs</h3>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>DSA complexity, compiler output, debugging logic.</p>
              </div>
            </div>

            <button 
              onClick={() => handleStartQuiz('all')}
              className="btn-primary"
              style={{ padding: '14px', justifyContent: 'center' }}
            >
              🚀 Start Full Mock Aptitude Test (All Subjects)
            </button>
          </div>

          {/* Right panel: Leaderboard */}
          <div className="glass-panel" style={{ padding: '24px' }}>
            <h3 className="text-gradient" style={{ fontSize: '18px', marginBottom: '16px' }}>🏆 Leaderboard</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {leaderboard.map((user, idx) => (
                <div key={idx} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid var(--border-glass)',
                  borderRadius: '8px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: idx === 0 ? 'var(--accent)' : 'var(--text-muted)' }}>
                      #{user.rank}
                    </span>
                    <span style={{ fontSize: '13px' }}>{user.name}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ display: 'block', fontSize: '12px', fontWeight: 'bold', color: 'var(--secondary)' }}>{user.score} pts</span>
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Acc: {user.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* QUIZ ACTIVE VIEW */}
      {step === 'quiz' && currentQ && (
        <div className="glass-panel" style={{ padding: '30px', marginTop: '20px' }}>
          {/* Quiz Sub-header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid var(--border-glass)',
            paddingBottom: '16px',
            marginBottom: '20px'
          }}>
            <div>
              <span style={{
                background: 'var(--primary)',
                color: '#fff',
                padding: '2px 8px',
                borderRadius: '4px',
                fontSize: '11px',
                textTransform: 'uppercase',
                fontWeight: 'bold'
              }}>
                {category.toUpperCase()}
              </span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginLeft: '12px' }}>
                Question {currentIdx + 1} of {questions.length}
              </span>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: 'monospace',
              fontSize: '16px',
              fontWeight: 'bold',
              color: timeLeft < 60 ? 'var(--danger)' : 'var(--secondary)'
            }}>
              ⏱️ {formatTime(timeLeft)}
            </div>
          </div>

          {/* Question Text */}
          <div style={{ fontSize: '16px', fontWeight: '600', marginBottom: '24px', lineHeight: '1.6' }}>
            {currentQ.question}
          </div>

          {/* MCQ Options list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '30px' }}>
            {currentQ.options.map((opt, i) => {
              // Determine styles based on selection and answer status
              let bg = 'var(--bg-card)';
              let border = 'var(--border-glass)';
              
              if (selectedOption === i) {
                bg = 'rgba(139, 92, 246, 0.1)';
                border = 'var(--primary)';
              }

              if (isAnswered) {
                if (i === currentQ.correct) {
                  bg = 'rgba(16, 185, 129, 0.15)';
                  border = 'var(--success)';
                } else if (selectedOption === i) {
                  bg = 'rgba(239, 68, 68, 0.15)';
                  border = 'var(--danger)';
                }
              }

              return (
                <button
                  key={i}
                  disabled={isAnswered}
                  onClick={() => setSelectedOption(i)}
                  style={{
                    textAlign: 'left',
                    padding: '16px',
                    borderRadius: '10px',
                    background: bg,
                    border: '1px solid',
                    borderColor: border,
                    color: 'var(--text-main)',
                    cursor: isAnswered ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.2s',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '14px'
                  }}
                >
                  <span style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    border: '1px solid var(--border-glass)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    background: selectedOption === i ? 'var(--primary)' : 'rgba(0,0,0,0.2)'
                  }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            {!isAnswered ? (
              <button 
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null}
                className="btn-primary"
                style={{ opacity: selectedOption === null ? 0.5 : 1 }}
              >
                Submit Answer ✓
              </button>
            ) : (
              <button onClick={handleNextQuestion} className="btn-primary">
                {currentIdx + 1 < questions.length ? 'Next Question →' : 'Complete Quiz 🏁'}
              </button>
            )}
          </div>

          {/* Detailed explanation box */}
          {isAnswered && (
            <div className="glass-panel" style={{
              marginTop: '30px',
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderColor: 'rgba(6, 182, 212, 0.2)',
              animation: 'slideIn 0.3s forwards'
            }}>
              <h4 style={{ color: 'var(--secondary)', fontSize: '14px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                💡 Detailed Explanation
              </h4>
              <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-main)', whiteSpace: 'pre-line' }}>
                {currentQ.explanation}
              </p>
            </div>
          )}
        </div>
      )}

      {/* QUIZ RESULTS VIEWER */}
      {step === 'results' && (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', marginTop: '20px' }}>
          <span style={{ fontSize: '56px' }}>🏁</span>
          <h2 className="text-gradient" style={{ fontSize: '28px', marginTop: '10px' }}>Test Completed</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Aptitude scores has been logged to your dashboard database.
          </p>

          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '24px',
            margin: '30px 0'
          }}>
            <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
              <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>TOTAL SCORE</span>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--primary)' }}>+{score} pts</span>
            </div>

            <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
              <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>CORRECT RESPONSES</span>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--success)' }}>
                {correctCount} <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>/ {questions.length}</span>
              </span>
            </div>

            <div style={{ padding: '16px 24px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid var(--border-glass)' }}>
              <span style={{ display: 'block', fontSize: '12px', color: 'var(--text-muted)' }}>ACCURACY LEVEL</span>
              <span style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--secondary)' }}>
                {Math.round((correctCount / questions.length) * 100)}%
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
            <button onClick={() => setStep('categories')} className="btn-secondary">
              🔄 Try Other Topics
            </button>
            <button onClick={() => setCurrentPage('dashboard')} className="btn-primary">
              📊 View Dashboard
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
