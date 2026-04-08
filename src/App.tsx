import { useEffect, useRef, useState, useCallback } from 'react';
import type { GameStateData } from './types/game';
import { GameEngine } from './game/GameEngine';
import GameHUD from './components/GameHUD';

const INITIAL_STATE: GameStateData = {
  vibe: 50,
  socialPoints: 40,
  score: 0,
  currentMission: null,
  completedMissions: [],
  neonMode: false,
  neonModeCooldown: 0,
  nearbyNPCId: null,
  nearbyNPCName: null,
  nearbyNPCMood: null,
  nearbyNPCType: null,
  interactionOpen: false,
  message: null,
  messageTimer: 0,
  gameTime: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [gameState, setGameState] = useState<GameStateData>(INITIAL_STATE);
  const [started, setStarted] = useState(false);

  const handleStateUpdate = useCallback((state: GameStateData) => {
    setGameState(state);
  }, []);

  useEffect(() => {
    if (!started || !mountRef.current) return;

    const engine = new GameEngine(mountRef.current, handleStateUpdate);
    engineRef.current = engine;
    engine.start();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [started, handleStateUpdate]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  if (!started) {
    return (
      <div style={{
        width: '100vw', height: '100vh',
        background: '#020208',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Courier New', monospace",
        overflow: 'hidden',
        position: 'relative',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, #0a0a22 0%, #020208 70%)',
        }} />

        <div style={{ position: 'relative', textAlign: 'center', zIndex: 1 }}>
          <div style={{
            color: '#FF44BB',
            fontSize: 11,
            letterSpacing: 8,
            textTransform: 'uppercase',
            textShadow: '0 0 12px #FF44BB',
            marginBottom: 12,
            animation: 'flicker 3s ease-in-out infinite',
          }}>
            GAME JAM 2024 &bull; SOCIAL SIMULATION
          </div>

          <h1 style={{ fontSize: 'clamp(48px, 8vw, 80px)', fontWeight: 900, letterSpacing: 6, margin: 0, lineHeight: 1.1 }}>
            <span style={{ color: '#00FFFF', textShadow: '0 0 20px #00FFFF, 0 0 60px #00FFFF88', display: 'block' }}>
              NANA
            </span>
            <span style={{ color: '#FF44BB', textShadow: '0 0 20px #FF44BB, 0 0 60px #FF44BB88', display: 'block' }}>
              NIGHT-SHIFT
            </span>
          </h1>

          <div style={{ color: '#aaaacc', fontSize: 13, marginTop: 20, marginBottom: 40, lineHeight: 1.8, maxWidth: 440 }}>
            You are the Fixer. Keep the vibe alive in Nana Plaza.<br />
            Talk to people, solve crises, and unleash the neon.
          </div>

          <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginBottom: 48 }}>
            {[
              { icon: '🎯', label: 'Matchmaker', desc: 'Guide lost tourists' },
              { icon: '✌️', label: 'Peacekeeper', desc: 'Calm the chaos' },
              { icon: '⚡', label: 'Hype-Man', desc: 'Ignite Neon Mode' },
            ].map(m => (
              <div key={m.label} style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 10,
                padding: '14px 18px',
                textAlign: 'center',
                minWidth: 110,
              }}>
                <div style={{ fontSize: 24, marginBottom: 6 }}>{m.icon}</div>
                <div style={{ color: '#00FFCC', fontSize: 11, fontWeight: 'bold', marginBottom: 3 }}>{m.label}</div>
                <div style={{ color: '#555', fontSize: 10 }}>{m.desc}</div>
              </div>
            ))}
          </div>

          <button
            onClick={() => setStarted(true)}
            style={{
              background: 'transparent',
              border: '2px solid #00FFFF',
              color: '#00FFFF',
              fontSize: 14,
              fontWeight: 'bold',
              letterSpacing: 6,
              padding: '14px 48px',
              borderRadius: 4,
              cursor: 'pointer',
              textTransform: 'uppercase',
              fontFamily: "'Courier New', monospace",
              textShadow: '0 0 10px #00FFFF',
              boxShadow: '0 0 20px #00FFFF33, inset 0 0 20px #00FFFF11',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.background = '#00FFFF22';
              el.style.boxShadow = '0 0 40px #00FFFF55, inset 0 0 30px #00FFFF22';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.background = 'transparent';
              el.style.boxShadow = '0 0 20px #00FFFF33, inset 0 0 20px #00FFFF11';
            }}
          >
            START SHIFT
          </button>

          <div style={{ color: '#333', fontSize: 10, marginTop: 24, letterSpacing: 2 }}>
            WASD TO MOVE &bull; E TO INTERACT &bull; ESC TO CLOSE PANELS
          </div>
        </div>

        <style>{`
          @keyframes flicker {
            0%, 100% { opacity: 1; }
            92% { opacity: 1; }
            93% { opacity: 0.4; }
            94% { opacity: 1; }
            96% { opacity: 0.6; }
            97% { opacity: 1; }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: '#020208' }}>
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />
      <GameHUD state={gameState} engine={engineRef.current} />
      <div style={{
        position: 'absolute', top: 4, right: 4,
        color: '#333', fontSize: 9,
        fontFamily: "'Courier New', monospace",
        letterSpacing: 1,
      }}>
        {formatTime(gameState.gameTime)}
      </div>
    </div>
  );
}
