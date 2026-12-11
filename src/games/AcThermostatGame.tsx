import React, { useEffect, useRef, useState } from 'react';
import { MicroGameProps } from '../types';
import { sfx } from '../audio/sfx';

export const AcThermostatGame: React.FC<MicroGameProps> = ({
  onWin,
}) => {
  const initialTemp = useRef(16 + Math.floor(Math.random() * 3)).current; // 16, 17, or 18
  const [temp, setTemp] = useState(initialTemp);
  const [fanOn, setFanOn] = useState(false);

  const tempRef = useRef(initialTemp);
  const fanOnRef = useRef(false);
  const doneRef = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const checkWin = () => {
    if (tempRef.current === 24 && fanOnRef.current && !doneRef.current) {
      doneRef.current = true;
      onWinRef.current('24°C + Ceiling Fan ON! Papa’s Bijli Bill is officially safe! ❄️');
    }
  };

  const changeTemp = (delta: number) => {
    if (doneRef.current) return;
    const next = Math.max(16, Math.min(30, tempRef.current + delta));
    if (next === tempRef.current) return;
    tempRef.current = next;
    setTemp(next);
    sfx.playBeep(delta > 0 ? 920 : 620, 0.055);
    checkWin();
  };

  const toggleFan = () => {
    if (doneRef.current) return;
    const next = !fanOnRef.current;
    fanOnRef.current = next;
    setFanOn(next);
    sfx.playPop(740);
    checkWin();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
        e.preventDefault();
        changeTemp(1);
      } else if (e.key === 'ArrowDown' || e.key === '-') {
        e.preventDefault();
        changeTemp(-1);
      } else if (e.key === 'f' || e.key === 'F' || e.code === 'Space') {
        if (e.repeat) return;
        e.preventDefault();
        toggleFan();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const tempExact = temp === 24;

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '15px 18px 18px',
        background: '#ECFEFF',
      }}
    >
      {/* Papa Quote */}
      <div
        style={{
          background: '#FFFFFF',
          border: '2.5px solid #18181B',
          borderRadius: 14,
          padding: '8px 14px',
          boxShadow: '0 3px 0 #18181B',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '0.88rem',
          textAlign: 'center',
        }}
      >
        👨🏽‍🦱 “Bijli ka bill tera baap bharega?! Set <span style={{ color: '#0284C7' }}>24°C</span> +{' '}
        <span style={{ color: '#10B981' }}>FAN ON</span>!”
      </div>

      {/* Split AC Digital Remote */}
      <div
        style={{
          width: 245,
          background: '#F4F4F5',
          border: '3px solid #18181B',
          borderRadius: 24,
          padding: 16,
          boxShadow: '0 6px 0 #18181B',
        }}
      >
        {/* LCD Screen */}
        <div
          style={{
            background: tempExact && fanOn ? '#D1FAE5' : '#D9F99D',
            border: '2.5px solid #18181B',
            borderRadius: 12,
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            fontFamily: 'var(--font-mono)',
          }}
        >
          <div>
            <div style={{ fontSize: '0.66rem', fontWeight: 700, opacity: 0.7 }}>VOLTAS COOL</div>
            <div
              style={{
                fontSize: '2.3rem',
                fontWeight: 700,
                lineHeight: 1.05,
                color: tempExact ? '#047857' : temp > 24 ? '#DC2626' : '#18181B',
              }}
            >
              {temp}°C
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700 }}>
              {tempExact ? '✅ 24°C OK' : temp < 24 ? '❄️ TOO COLD' : '🥵 TOO WARM'}
            </div>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 6 }}>
              FAN: {fanOn ? '🌀 ON' : '❌ OFF'}
            </div>
          </div>
        </div>

        {/* - and + Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <button
            className="toy-btn"
            aria-label="Decrease AC temperature"
            onClick={() => changeTemp(-1)}
            style={{ padding: '12px', fontSize: '1.35rem' }}
          >
            −
          </button>
          <button
            className="toy-btn toy-btn-primary"
            aria-label="Increase AC temperature"
            onClick={() => changeTemp(1)}
            style={{ padding: '12px', fontSize: '1.35rem' }}
          >
            +
          </button>
        </div>

        {/* Ceiling Fan Toggle */}
        <button
          className={`toy-btn ${fanOn ? 'toy-btn-success' : 'toy-btn-dark'}`}
          onClick={toggleFan}
          style={{ width: '100%', padding: '11px', fontSize: '0.92rem' }}
        >
          {fanOn ? '🌀 CEILING FAN: ON ✓' : '🌀 TURN ON CEILING FAN'}
        </button>
      </div>

      {/* Checklist Chips */}
      <div style={{ display: 'flex', gap: 10, fontSize: '0.8rem', fontWeight: 800 }}>
        <span
          style={{
            background: tempExact ? '#10B981' : '#FFFFFF',
            color: tempExact ? '#FFFFFF' : '#18181B',
            border: '2px solid #18181B',
            borderRadius: 999,
            padding: '4px 12px',
          }}
        >
          {tempExact ? '✓' : '○'} Exact 24°C
        </span>
        <span
          style={{
            background: fanOn ? '#10B981' : '#FFFFFF',
            color: fanOn ? '#FFFFFF' : '#18181B',
            border: '2px solid #18181B',
            borderRadius: 999,
            padding: '4px 12px',
          }}
        >
          {fanOn ? '✓' : '○'} Ceiling Fan ON
        </span>
      </div>
    </div>
  );
};
