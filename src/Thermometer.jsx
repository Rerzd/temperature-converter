import { useRef } from "react"

function hexToRgb(hex) {
  return [parseInt(hex.slice(1,3),16), parseInt(hex.slice(3,5),16), parseInt(hex.slice(5,7),16)]
}

function interpolateColor(celsius) {
  const stops = [
    { temp: -50, color: '#1d4ed8' },
    { temp: -10, color: '#60a5fa' },
    { temp:   0, color: '#06b6d4' },
    { temp:  20, color: '#34d399' },
    { temp:  50, color: '#fbbf24' },
    { temp:  75, color: '#f97316' },
    { temp: 100, color: '#ef4444' },
  ]
  const c = Math.min(Math.max(celsius, -50), 100)
  for (let i = 0; i < stops.length - 1; i++) {
    if (c >= stops[i].temp && c <= stops[i+1].temp) {
      const t = (c - stops[i].temp) / (stops[i+1].temp - stops[i].temp)
      const [r1,g1,b1] = hexToRgb(stops[i].color)
      const [r2,g2,b2] = hexToRgb(stops[i+1].color)
      return '#' + [r1+(r2-r1)*t, g1+(g2-g1)*t, b1+(b2-b1)*t]
        .map(v => Math.round(v).toString(16).padStart(2,'0')).join('')
    }
  }
  return c <= -50 ? stops[0].color : stops[stops.length-1].color
}

function Thermometer({ celsius, onSelect }) {
  const svgRef = useRef(null)
  const dragging = useRef(false)

  const min = -50
  const max = 100
  const barX = 20
  const barW = 16
  const barTop = 15       // y coordinate of 100°C
  const barBottom = 225   // y coordinate of -50°C
  const barTotalH = barBottom - barTop   // 210px
  const pixPerDeg = barTotalH / (max - min)  // 1.4px per degree
  const zeroY = barTop + max * pixPerDeg     // y coordinate of 0°C = 155

  const bulbCx = barX + barW / 2   // 28
  const bulbCy = barBottom + 20    // 245
  const bulbR = 18
  const svgH = bulbCy + bulbR + 8  // 271

  const clamp = (v) => Math.min(Math.max(v, min), max)
  const clamped = clamp(celsius)
  const currentColor = interpolateColor(celsius)

  const fillPixels = Math.abs(clamped) * pixPerDeg
  const isPositive = clamped > 0
  const clipY = isPositive ? zeroY - fillPixels : zeroY
  const clipH = fillPixels

  // Handle sits at the active fill edge
  const handleY = isPositive ? clipY : clipY + clipH

  const ticks = [100, 75, 50, 25, 0, -25, -50]

  const tempFromClientY = (clientY) => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    const svgY = ((clientY - rect.top) / rect.height) * svgH
    return Math.round(clamp((zeroY - svgY) / pixPerDeg))
  }

  const handlePointerDown = (e) => {
    if (!onSelect) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragging.current = true
    const t = tempFromClientY(e.clientY)
    if (t !== null) onSelect(t)
  }

  const handlePointerMove = (e) => {
    if (!dragging.current || !onSelect) return
    const t = tempFromClientY(e.clientY)
    if (t !== null) onSelect(t)
  }

  const handlePointerUp = () => { dragging.current = false }

  return (
    <svg
      ref={svgRef}
      width="90" height={svgH} viewBox={`0 0 90 ${svgH}`}
      style={{ userSelect: 'none' }}
    >
      <defs>
        {/* Gradient runs bottom→top matching the temperature scale */}
        <linearGradient id="tempGrad" x1="0" y1={barBottom} x2="0" y2={barTop} gradientUnits="userSpaceOnUse">
          <stop offset="0%"     stopColor="#1d4ed8" /> {/* -50°C */}
          <stop offset="26.7%" stopColor="#60a5fa" /> {/* -10°C */}
          <stop offset="33.3%" stopColor="#06b6d4" /> {/*   0°C */}
          <stop offset="46.7%" stopColor="#34d399" /> {/*  20°C */}
          <stop offset="66.7%" stopColor="#fbbf24" /> {/*  50°C */}
          <stop offset="83.3%" stopColor="#f97316" /> {/*  75°C */}
          <stop offset="100%"  stopColor="#ef4444" /> {/* 100°C */}
        </linearGradient>

        {/* Clips fill to the rounded bar shape */}
        <clipPath id="barClip">
          <rect x={barX} y={barTop} width={barW} height={barTotalH} rx="8" />
        </clipPath>
      </defs>

      {/* Background bar */}
      <rect x={barX} y={barTop} width={barW} height={barTotalH} rx="8" fill="#e5e7eb" />

      {/* Gradient fill clipped to bar shape */}
      {clipH > 0.5 && (
        <rect
          x={barX} y={clipY} width={barW} height={clipH}
          fill="url(#tempGrad)"
          clipPath="url(#barClip)"
        />
      )}

      {/* Zero axis line */}
      <rect x={barX - 3} y={zeroY - 1.5} width={barW + 6} height={3} fill="#374151" rx="1.5" />

      {/* Drag handle at the fill edge */}
      {clipH > 6 && (
        <rect
          x={barX - 6} y={handleY - 5} width={barW + 12} height={10}
          rx="5" fill={currentColor} stroke="white" strokeWidth="2"
        />
      )}

      {/* Invisible wider hit area for easy interaction */}
      <rect
        x={barX - 12} y={barTop} width={barW + 24} height={barTotalH}
        fill="transparent"
        style={{ cursor: onSelect ? 'ns-resize' : 'default' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />

      {/* Tick marks */}
      {ticks.map(t => {
        const y = zeroY - t * pixPerDeg
        const isZero = t === 0
        return (
          <g key={t}>
            <line
              x1={barX + barW} y1={y}
              x2={barX + barW + (isZero ? 10 : 7)} y2={y}
              stroke={isZero ? '#374151' : '#9ca3af'}
              strokeWidth={isZero ? 2 : 1}
            />
            <text
              x={barX + barW + 13} y={y + 4}
              fontSize={isZero ? "10" : "9"}
              fontWeight={isZero ? "bold" : "normal"}
              fill={isZero ? '#374151' : '#6b7280'}
            >
              {t}°
            </text>
          </g>
        )
      })}

      {/* Connector from bar bottom to bulb */}
      <rect
        x={barX + 3} y={barBottom - 5} width={barW - 6} height={14}
        fill={currentColor} style={{ transition: 'fill 0.2s' }}
      />

      {/* Bulb */}
      <circle cx={bulbCx} cy={bulbCy} r={bulbR} fill={currentColor} style={{ transition: 'fill 0.2s' }} />
      <circle cx={bulbCx} cy={bulbCy} r={bulbR - 6} fill="white" fillOpacity="0.3" />
    </svg>
  )
}

export default Thermometer
