import React from 'react';

// 1. Circular Progress Chart
export function CircularProgress({ value, label, size = 120, strokeWidth = 8, color = 'var(--primary)' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div className="circular-progress" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <defs>
            <linearGradient id="circleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--secondary)" />
            </linearGradient>
          </defs>
          <circle
            className="circular-bg"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <circle
            className="circular-fg"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            stroke="url(#circleGrad)"
          />
        </svg>
        <div className="circular-val" style={{ color: 'var(--text-main)' }}>
          {value}%
        </div>
      </div>
      {label && <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>{label}</span>}
    </div>
  );
}

// 2. Line Chart for Weekly Progress
export function LineChart({ data = [65, 70, 78, 74, 85], labels = ['W1', 'W2', 'W3', 'W4', 'W5'], height = 150 }) {
  const padding = 30;
  const width = 450;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  
  const minVal = 0;
  const maxVal = 100;
  
  const points = data.map((val, idx) => {
    const x = padding + (idx / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((val - minVal) / (maxVal - minVal)) * chartHeight;
    return { x, y, value: val };
  });

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
  }, "");

  const fillD = points.length > 0 
    ? `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z` 
    : "";

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', display: 'block' }}>
        <defs>
          <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--secondary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0" />
          </linearGradient>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((gridVal, i) => {
          const y = padding + chartHeight - (gridVal / 100) * chartHeight;
          return (
            <g key={i}>
              <line 
                x1={padding} 
                y1={y} 
                x2={width - padding} 
                y2={y} 
                stroke="rgba(255, 255, 255, 0.05)" 
                strokeWidth="1"
              />
              <text 
                x={padding - 10} 
                y={y + 4} 
                fill="var(--text-muted)" 
                fontSize="9" 
                textAnchor="end"
                fontFamily="monospace"
              >
                {gridVal}
              </text>
            </g>
          );
        })}

        {/* Filled Area */}
        {fillD && <path d={fillD} fill="url(#lineGrad)" />}

        {/* Spark line */}
        {pathD && (
          <path 
            d={pathD} 
            fill="none" 
            stroke="var(--secondary)" 
            strokeWidth="3" 
            filter="url(#glow)"
          />
        )}

        {/* Data points */}
        {points.map((pt, idx) => (
          <g key={idx}>
            <circle 
              cx={pt.x} 
              cy={pt.y} 
              r="4" 
              fill="var(--bg-dark)" 
              stroke="var(--secondary)" 
              strokeWidth="2"
            />
            <text 
              x={pt.x} 
              y={pt.y - 8} 
              fill="#fff" 
              fontSize="9" 
              fontWeight="bold"
              textAnchor="middle"
              fontFamily="monospace"
            >
              {pt.value}
            </text>
            {/* Axis labels */}
            <text 
              x={pt.x} 
              y={height - 8} 
              fill="var(--text-muted)" 
              fontSize="10" 
              textAnchor="middle"
            >
              {labels[idx]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// 3. Radar Chart (5-Point)
export function RadarChart({ stats = { tech: 80, comm: 70, apt: 65, resume: 75, code: 85 }, size = 200 }) {
  const center = size / 2;
  const maxVal = 100;
  const radius = (size / 2) - 20;

  // 5 features: Tech, Comm, Aptitude, Resume, Coding
  const keys = ['Technical', 'Communication', 'Aptitude', 'Resume Score', 'Coding Skill'];
  const values = [stats.tech, stats.comm, stats.apt, stats.resume, stats.code];

  const pointsCoordinates = keys.map((_, i) => {
    const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return { x, y, angle };
  });

  // Calculate coordinates of candidate value polygon
  const valuePolygonPoints = values.map((val, i) => {
    const angle = pointsCoordinates[i].angle;
    const currentRadius = (val / maxVal) * radius;
    const x = center + currentRadius * Math.cos(angle);
    const y = center + currentRadius * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  // Standard background concentric polygons (e.g. 20%, 40%, 60%, 80%, 100%)
  const concentricPolygons = [0.2, 0.4, 0.6, 0.8, 1].map((scale) => {
    return pointsCoordinates.map((pt) => {
      const x = center + (radius * scale) * Math.cos(pt.angle);
      const y = center + (radius * scale) * Math.sin(pt.angle);
      return `${x},${y}`;
    }).join(' ');
  });

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="radarGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.7" />
            <stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.7" />
          </linearGradient>
        </defs>

        {/* Concentric grid lines */}
        {concentricPolygons.map((points, idx) => (
          <polygon
            key={idx}
            points={points}
            fill="none"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth="1"
          />
        ))}

        {/* Spoke lines */}
        {pointsCoordinates.map((pt, idx) => (
          <line
            key={idx}
            x1={center}
            y1={center}
            x2={pt.x}
            y2={pt.y}
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth="1"
          />
        ))}

        {/* Actual Candidate Skills Polygon */}
        <polygon
          points={valuePolygonPoints}
          fill="url(#radarGrad)"
          stroke="var(--primary)"
          strokeWidth="2"
        />

        {/* Feature Labels */}
        {pointsCoordinates.map((pt, idx) => {
          // Push labels out slightly
          const labelDist = radius + 15;
          const x = center + labelDist * Math.cos(pt.angle);
          const y = center + labelDist * Math.sin(pt.angle) + 4;
          
          let textAnchor = 'middle';
          if (Math.cos(pt.angle) > 0.3) textAnchor = 'start';
          if (Math.cos(pt.angle) < -0.3) textAnchor = 'end';

          return (
            <text
              key={idx}
              x={x}
              y={y}
              fill="var(--text-muted)"
              fontSize="9"
              fontWeight="600"
              textAnchor={textAnchor}
            >
              {keys[idx]}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
