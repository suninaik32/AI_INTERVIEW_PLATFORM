import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MockInterview from './pages/MockInterview';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import Aptitude from './pages/Aptitude';
import CodingRound from './pages/CodingRound';
import CareerGuidance from './pages/CareerGuidance';
import { mockDb } from './services/mockDb';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    // Check if user is already configured in localDB
    const user = mockDb.getUser();
    if (user) {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard setCurrentPage={setCurrentPage} />;
      case 'interview':
        return <MockInterview setCurrentPage={setCurrentPage} />;
      case 'resume':
        return <ResumeAnalyzer />;
      case 'aptitude':
        return <Aptitude setCurrentPage={setCurrentPage} />;
      case 'coding':
        return <CodingRound setCurrentPage={setCurrentPage} />;
      case 'career':
        return <CareerGuidance />;
      default:
        return <Dashboard setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isLoggedIn ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Login onLoginSuccess={handleLoginSuccess} />
        </div>
      ) : (
        <>
          <Header currentPage={currentPage} setCurrentPage={setCurrentPage} />
          
          <main style={{ flex: 1, paddingBottom: '40px' }}>
            {renderPage()}
          </main>

          <footer style={{
            padding: '20px',
            textAlign: 'center',
            fontSize: '11px',
            color: 'var(--text-muted)',
            borderTop: '1px solid var(--border-glass)',
            marginTop: 'auto',
            background: 'rgba(0, 0, 0, 0.2)'
          }}>
            PrepAI Placement Suite © 2026 | Powered by Google Gemini and Browser Speech Recognitions.
          </footer>
        </>
      )}
    </div>
  );
}
