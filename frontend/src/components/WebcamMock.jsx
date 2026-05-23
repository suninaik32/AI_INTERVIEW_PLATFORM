import React, { useRef, useEffect, useState } from 'react';

export default function WebcamMock() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [streamActive, setStreamActive] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [analytics, setAnalytics] = useState({
    gaze: 'Focused',
    anxiety: 'Low',
    pulse: 72,
    emotion: 'Engaged'
  });

  // Start webcam
  useEffect(() => {
    let currentStream = null;
    navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          currentStream = stream;
          setStreamActive(true);
        }
      })
      .catch(err => {
        console.warn("Webcam access denied or unavailable. Running in silhouette simulation mode.", err);
        setPermissionError(true);
      });

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Update facial analysis overlay simulator
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;

    const drawGrid = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const time = Date.now() * 0.003;
      
      // Draw futuristic reticle & tracking boxes
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 1;
      
      // Draw grid bounding boundaries
      ctx.strokeRect(30, 20, canvas.width - 60, canvas.height - 40);
      
      // Draw corner brackets
      const drawBracket = (x, y, dx, dy) => {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + dx, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy);
        ctx.stroke();
      };
      
      drawBracket(30, 20, 15, 15);
      drawBracket(canvas.width - 30, 20, -15, 15);
      drawBracket(30, canvas.height - 20, 15, -15);
      drawBracket(canvas.width - 30, canvas.height - 20, -15, -15);

      // Draw center targeting reticle
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 30 + Math.sin(time) * 3, 0, Math.PI * 2);
      ctx.moveTo(cx - 50, cy);
      ctx.lineTo(cx - 10, cy);
      ctx.moveTo(cx + 10, cy);
      ctx.lineTo(cx + 50, cy);
      ctx.moveTo(cx, cy - 50);
      ctx.lineTo(cx, cy - 10);
      ctx.moveTo(cx, cy + 10);
      ctx.lineTo(cx, cy + 50);
      ctx.stroke();

      // Simulated facial tracking mesh dots
      ctx.fillStyle = 'rgba(139, 92, 246, 0.6)';
      const points = [
        { x: cx, y: cy - 25 }, // Nose bridge
        { x: cx - 25, y: cy - 35 }, // Left eye
        { x: cx + 25, y: cy - 35 }, // Right eye
        { x: cx - 35, y: cy - 10 }, // Left cheek
        { x: cx + 35, y: cy - 10 }, // Right cheek
        { x: cx, y: cy + 10 }, // Nose tip
        { x: cx, y: cy + 30 }, // Mouth
        { x: cx - 20, y: cy + 25 }, // Chin left
        { x: cx + 20, y: cy + 25 } // Chin right
      ];
      
      points.forEach((pt, index) => {
        // Subtle drift movement
        const dx = Math.sin(time + index) * 2;
        const dy = Math.cos(time * 0.8 + index) * 2;
        ctx.beginPath();
        ctx.arc(pt.x + dx, pt.y + dy, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Face mesh line connections
        if (index > 0) {
          ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)';
          ctx.beginPath();
          ctx.moveTo(points[0].x + Math.sin(time) * 2, points[0].y + Math.cos(time * 0.8) * 2);
          ctx.lineTo(pt.x + dx, pt.y + dy);
          ctx.stroke();
        }
      });

      // Scanning text indicators
      ctx.fillStyle = '#06b6d4';
      ctx.font = '9px monospace';
      ctx.fillText("FACIAL SCAN ACTIVE", 40, 40);
      ctx.fillText(`ANX: ${analytics.anxiety.toUpperCase()}`, 40, 52);
      ctx.fillText(`GAZE: ${analytics.gaze.toUpperCase()}`, 40, 64);
      
      // Floating data lines
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.1)';
      ctx.beginPath();
      const wave = Math.sin(time * 2) * 10;
      ctx.moveTo(35, cy + 60 + wave);
      ctx.lineTo(80, cy + 60 + wave);
      ctx.stroke();
      
      animationId = requestAnimationFrame(drawGrid);
    };

    drawGrid();

    // Randomize telemetry slightly
    const intervalId = setInterval(() => {
      const gazes = ['Focused', 'Focused', 'Right Distraction', 'Focused', 'Left Distraction'];
      const emotions = ['Engaged', 'Thoughtful', 'Focused', 'Answering'];
      const anxieties = ['Low', 'Low', 'Moderate', 'Low'];
      
      setAnalytics({
        gaze: gazes[Math.floor(Math.random() * gazes.length)],
        anxiety: anxieties[Math.floor(Math.random() * anxieties.length)],
        pulse: Math.floor(68 + Math.random() * 12),
        emotion: emotions[Math.floor(Math.random() * emotions.length)]
      });
    }, 3000);

    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(intervalId);
    };
  }, [analytics]);

  return (
    <div className="glass-panel" style={{
      position: 'relative',
      width: '100%',
      maxWidth: '320px',
      aspectRatio: '4/3',
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backgroundColor: '#0a0d18',
      boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
    }}>
      {/* Video stream */}
      {streamActive ? (
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)' // Mirror video
          }}
        />
      ) : (
        <div style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'radial-gradient(circle, #101426 0%, #060913 100%)',
          color: 'var(--text-muted)'
        }}>
          {permissionError ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <span style={{ fontSize: '36px', display: 'block', marginBottom: '8px' }}>📷</span>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Camera Offline</p>
              <p style={{ fontSize: '10px', color: '#6b7280', marginTop: '4px' }}>Running Simulated Scan</p>
            </div>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div className="voice-bar" style={{ margin: '0 auto 10px', height: '24px', animation: 'bounce-bar 1s infinite' }} />
              <p style={{ fontSize: '12px' }}>Requesting Camera Access...</p>
            </div>
          )}
        </div>
      )}

      {/* Cyber overlay canvas */}
      <canvas 
        ref={canvasRef} 
        width={320} 
        height={240}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 5
        }}
      />

      {/* Pulsing red REC dot */}
      <div style={{
        position: 'absolute',
        top: '12px',
        right: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        background: 'rgba(0,0,0,0.6)',
        padding: '4px 8px',
        borderRadius: '6px',
        fontSize: '9px',
        fontWeight: 'bold',
        fontFamily: 'monospace',
        zIndex: 10,
        color: '#ff4b4b'
      }}>
        <span style={{
          width: '6px',
          height: '6px',
          background: '#ff4b4b',
          borderRadius: '50%',
          display: 'inline-block',
          animation: 'pulse-glow 1s infinite alternate'
        }} />
        REC FEED
      </div>

      {/* Telemetry panel */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'linear-gradient(to top, rgba(0,0,0,0.85) 70%, transparent 100%)',
        padding: '12px 14px 10px',
        fontSize: '11px',
        fontFamily: 'monospace',
        zIndex: 10,
        color: '#fff',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '4px'
      }}>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Focus:</span> <span style={{ color: analytics.gaze === 'Focused' ? 'var(--success)' : 'var(--danger)' }}>{analytics.gaze}</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Pulse:</span> <span style={{ color: 'var(--secondary)' }}>{analytics.pulse} bpm</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Anxiety:</span> <span style={{ color: analytics.anxiety === 'Low' ? 'var(--success)' : 'var(--warning)' }}>{analytics.anxiety}</span>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>State:</span> <span style={{ color: 'var(--primary)' }}>{analytics.emotion}</span>
        </div>
      </div>
    </div>
  );
}
