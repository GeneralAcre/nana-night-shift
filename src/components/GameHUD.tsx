import { useEffect, useRef } from 'react';
import type { GameStateData, NPCMood } from '../types/game';
import type { GameEngine } from '../game/GameEngine';

interface Props {
  state: GameStateData;
  engine: GameEngine | null;
}

const MOOD_EMOJIS: Record<NPCMood, string> = {
  happy: '😊',
  excited: '🤩',
  neutral: '😐',
  sad: '😔',
  angry: '😡',
};

const MOOD_COLORS: Record<NPCMood, string> = {
  happy:   '#00FF44',
  excited: '#FFD700',
  neutral: '#888888',
  sad:     '#4488FF',
  angry:   '#FF2200',
};

const VIBE_COLOR = (v: number) =>
  v > 70 ? '#00FFB2' : v > 40 ? '#FFD700' : '#FF3333';

export default function GameHUD({ state, engine }: Props) {
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.message && toastRef.current) {
      toastRef.current.classList.remove('opacity-0', 'translate-y-2');
      toastRef.current.classList.add('opacity-100', 'translate-y-0');
    } else if (!state.message && toastRef.current) {
      toastRef.current.classList.add('opacity-0', 'translate-y-2');
      toastRef.current.classList.remove('opacity-100', 'translate-y-0');
    }
  }, [state.message]);

  const vibeColor = VIBE_COLOR(state.vibe);
  const moodColor = state.nearbyNPCMood ? MOOD_COLORS[state.nearbyNPCMood] : '#888';
  const moodEmoji = state.nearbyNPCMood ? MOOD_EMOJIS[state.nearbyNPCMood] : '';

  return (
    <div className="absolute inset-0 pointer-events-none" style={{ fontFamily: "'Courier New', monospace" }}>

      {/* Top Left - Vibe Meter */}
      <div className="absolute top-4 left-4 pointer-events-none" style={{ minWidth: 220 }}>
        <div className="flex items-center gap-2 mb-1">
          <span style={{ color: '#FF44BB', fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', textShadow: '0 0 8px #FF44BB' }}>
            VIBE METER
          </span>
          <span style={{ color: vibeColor, fontSize: 13, fontWeight: 'bold', textShadow: `0 0 10px ${vibeColor}` }}>
            {Math.round(state.vibe)}%
          </span>
        </div>
        <div style={{
          width: 220, height: 8, background: 'rgba(0,0,0,0.7)',
          border: '1px solid rgba(255,68,187,0.4)', borderRadius: 4, overflow: 'hidden',
        }}>
          <div style={{
            width: `${state.vibe}%`, height: '100%',
            background: `linear-gradient(90deg, ${vibeColor}88, ${vibeColor})`,
            boxShadow: `0 0 8px ${vibeColor}`,
            transition: 'width 0.3s ease',
            borderRadius: 4,
          }} />
        </div>
      </div>

      {/* Top Right - Score & Social */}
      <div className="absolute top-4 right-4 text-right">
        <div style={{
          background: 'rgba(0,0,0,0.75)', border: '1px solid rgba(0,255,255,0.25)',
          borderRadius: 8, padding: '10px 16px', backdropFilter: 'blur(8px)',
        }}>
          <div style={{ color: '#00FFFF', fontSize: 9, letterSpacing: 2, marginBottom: 4, textShadow: '0 0 8px #00FFFF' }}>
            SCORE
          </div>
          <div style={{ color: '#ffffff', fontSize: 22, fontWeight: 'bold', textShadow: '0 0 10px #00FFFF' }}>
            {state.score.toLocaleString()}
          </div>
          <div style={{ color: '#aaa', fontSize: 9, letterSpacing: 2, marginTop: 8, marginBottom: 3 }}>
            SOCIAL POINTS
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 90, height: 5, background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,200,0,0.3)', borderRadius: 3, overflow: 'hidden',
            }}>
              <div style={{
                width: `${state.socialPoints}%`, height: '100%',
                background: 'linear-gradient(90deg, #FF880088, #FFD700)',
                boxShadow: '0 0 6px #FFD700',
              }} />
            </div>
            <span style={{ color: '#FFD700', fontSize: 11, textShadow: '0 0 6px #FFD700' }}>
              {Math.floor(state.socialPoints)}
            </span>
          </div>
        </div>
      </div>

      {/* Neon Mode Active Banner */}
      {state.neonMode && (
        <div className="absolute top-1/2 left-1/2" style={{
          transform: 'translate(-50%, -120px)',
          textAlign: 'center',
          animation: 'pulse 0.5s ease-in-out infinite alternate',
        }}>
          <div style={{
            color: '#00FFFF',
            fontSize: 28,
            fontWeight: 'bold',
            letterSpacing: 6,
            textShadow: '0 0 20px #00FFFF, 0 0 40px #00FFFF, 0 0 80px #00FFFF',
            textTransform: 'uppercase',
          }}>
            NEON MODE
          </div>
          <div style={{ color: '#FF44BB', fontSize: 11, letterSpacing: 4, textShadow: '0 0 8px #FF44BB' }}>
            THE VIBE IS EVERYTHING
          </div>
        </div>
      )}

      {/* Current Mission */}
      {state.currentMission && (
        <div className="absolute" style={{ top: 16, left: '50%', transform: 'translateX(-50%)' }}>
          <div style={{
            background: 'rgba(0,0,0,0.82)', border: '1px solid rgba(255,200,0,0.35)',
            borderRadius: 10, padding: '10px 20px', backdropFilter: 'blur(10px)',
            minWidth: 300, textAlign: 'center',
            boxShadow: '0 0 20px rgba(255,200,0,0.1)',
          }}>
            <div style={{ color: '#FFD700', fontSize: 9, letterSpacing: 3, textShadow: '0 0 6px #FFD700', marginBottom: 4 }}>
              ACTIVE MISSION
            </div>
            <div style={{ color: '#ffffff', fontSize: 13, fontWeight: 'bold', marginBottom: 4 }}>
              {state.currentMission.title}
            </div>
            <div style={{ color: '#aaaacc', fontSize: 11 }}>
              {state.currentMission.description}
            </div>
            {state.currentMission.hint && (
              <div style={{ color: '#00FFCC', fontSize: 10, marginTop: 4, fontStyle: 'italic' }}>
                {state.currentMission.hint}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 8 }}>
              <div style={{
                width: 120, height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden',
              }}>
                <div style={{
                  width: `${(state.currentMission.timeRemaining / 60) * 100}%`,
                  height: '100%',
                  background: state.currentMission.timeRemaining > 15 ? '#FFD700' : '#FF3333',
                  transition: 'width 1s linear',
                }} />
              </div>
              <span style={{ color: '#888', fontSize: 10 }}>
                {Math.ceil(state.currentMission.timeRemaining)}s
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Nearby NPC + Interaction */}
      {state.nearbyNPCId && !state.interactionOpen && (
        <div className="absolute bottom-24 left-1/2" style={{ transform: 'translateX(-50%)' }}>
          <div style={{
            background: 'rgba(0,0,0,0.8)', border: `1px solid ${moodColor}44`,
            borderRadius: 10, padding: '8px 20px', backdropFilter: 'blur(8px)',
            textAlign: 'center',
            boxShadow: `0 0 15px ${moodColor}22`,
          }}>
            <span style={{ color: moodColor, marginRight: 6 }}>{moodEmoji}</span>
            <span style={{ color: '#ffffff', fontSize: 13, fontWeight: 'bold' }}>{state.nearbyNPCName}</span>
            <span style={{ color: moodColor, fontSize: 11, marginLeft: 6 }}>({state.nearbyNPCMood})</span>
            <div style={{ color: '#888', fontSize: 10, marginTop: 3 }}>
              Press <span style={{ color: '#00FFFF', fontWeight: 'bold' }}>[E]</span> to interact
            </div>
          </div>
        </div>
      )}

      {/* Interaction Panel */}
      {state.interactionOpen && state.nearbyNPCId && (
        <div
          className="absolute bottom-20 left-1/2 pointer-events-auto"
          style={{ transform: 'translateX(-50%)' }}
        >
          <div style={{
            background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(0,255,255,0.3)',
            borderRadius: 14, padding: '16px 24px', backdropFilter: 'blur(12px)',
            textAlign: 'center', minWidth: 340,
            boxShadow: '0 0 30px rgba(0,255,255,0.15)',
          }}>
            <div style={{ color: '#00FFFF', fontSize: 10, letterSpacing: 3, marginBottom: 12, textShadow: '0 0 8px #00FFFF' }}>
              INTERACT WITH {state.nearbyNPCName?.toUpperCase()}
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { action: 'drink', label: 'Give Drink', icon: '🍹', cost: 10, color: '#FF44BB' },
                { action: 'joke', label: 'Tell Joke', icon: '😄', cost: 0, color: '#FFD700' },
                { action: 'taxi', label: 'Call Taxi', icon: '🚕', cost: 5, color: '#00FFCC' },
                { action: 'hype', label: 'High Five', icon: '✋', cost: 0, color: '#FF8800' },
              ].map(btn => (
                <button
                  key={btn.action}
                  onClick={() => engine?.handleInteraction(btn.action as 'drink' | 'joke' | 'taxi' | 'hype')}
                  style={{
                    background: `${btn.color}15`,
                    border: `1px solid ${btn.color}55`,
                    borderRadius: 10,
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    minWidth: 80,
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = `${btn.color}30`;
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 0 12px ${btn.color}44`;
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = `${btn.color}15`;
                    (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
                  }}
                >
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{btn.icon}</div>
                  <div style={{ color: btn.color, fontSize: 10, fontWeight: 'bold', textShadow: `0 0 6px ${btn.color}` }}>
                    {btn.label}
                  </div>
                  {btn.cost > 0 && (
                    <div style={{ color: '#FFD70099', fontSize: 9, marginTop: 2 }}>-{btn.cost} SP</div>
                  )}
                </button>
              ))}
            </div>
            <div style={{ color: '#555', fontSize: 10, marginTop: 10 }}>
              Press <span style={{ color: '#aaa' }}>[ESC]</span> to close
            </div>
          </div>
        </div>
      )}

      {/* Neon Mode button hint when on stage */}
      {!state.neonMode && state.neonModeCooldown === 0 && !state.interactionOpen && !state.nearbyNPCId && (
        <div className="absolute bottom-24 left-1/2" style={{
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.7)',
          border: '1px solid rgba(0,255,255,0.2)',
          borderRadius: 8, padding: '6px 16px',
          textAlign: 'center',
          opacity: 0.5,
        }}>
          <span style={{ color: '#00FFCC', fontSize: 11 }}>
            Walk to the center stage & press <strong>[E]</strong> for NEON MODE
          </span>
        </div>
      )}

      {state.neonModeCooldown > 0 && (
        <div className="absolute bottom-20 right-4" style={{
          background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(0,255,255,0.2)',
          borderRadius: 8, padding: '6px 12px',
        }}>
          <span style={{ color: '#555', fontSize: 10 }}>
            NEON MODE cooldown: {Math.ceil(state.neonModeCooldown)}s
          </span>
        </div>
      )}

      {/* Message Toast */}
      <div
        ref={toastRef}
        className="absolute opacity-0 translate-y-2 transition-all duration-300"
        style={{
          top: '42%', left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.85)',
          border: '1px solid rgba(0,255,200,0.4)',
          borderRadius: 10, padding: '10px 24px',
          textAlign: 'center',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 0 20px rgba(0,255,200,0.2)',
          pointerEvents: 'none',
        }}
      >
        <span style={{ color: '#00FFC8', fontSize: 14, fontWeight: 'bold', textShadow: '0 0 8px #00FFC8' }}>
          {state.message}
        </span>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-4 left-4" style={{
        background: 'rgba(0,0,0,0.55)', borderRadius: 8, padding: '8px 12px',
      }}>
        <div style={{ color: '#444', fontSize: 9, letterSpacing: 2, marginBottom: 4 }}>CONTROLS</div>
        {[
          ['W A S D', 'Move & Turn'],
          ['E / Space', 'Interact / Neon Mode'],
          ['ESC', 'Close Panel'],
        ].map(([key, desc]) => (
          <div key={key} style={{ display: 'flex', gap: 8, marginBottom: 2 }}>
            <span style={{ color: '#00FFCC', fontSize: 9, minWidth: 60 }}>{key}</span>
            <span style={{ color: '#555', fontSize: 9 }}>{desc}</span>
          </div>
        ))}
      </div>

      {/* Completed Missions */}
      {state.completedMissions.length > 0 && (
        <div className="absolute bottom-4 right-4" style={{
          background: 'rgba(0,0,0,0.55)', borderRadius: 8, padding: '8px 12px',
        }}>
          <div style={{ color: '#444', fontSize: 9, letterSpacing: 2, marginBottom: 4 }}>COMPLETED</div>
          {state.completedMissions.map(m => (
            <div key={m} style={{ color: '#00FF44', fontSize: 9 }}>✓ {m}</div>
          ))}
        </div>
      )}

      <style>{`
        @keyframes pulse {
          from { opacity: 0.8; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
