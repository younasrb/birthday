import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, Flame, Orbit, RotateCcw, Sparkles } from 'lucide-react';
import { setCatMood } from '../utils/catMood';
import {
  playFireworksFizzleSound,
  playPopSound,
  triggerConfetti,
  triggerFireworksShow,
} from '../utils/confetti';
import { BirthdayCake3D, type CakeCameraPreset } from './BirthdayCake3D';

const CANDLE_COUNT = 5;

interface CakeSectionProps {
  onComplete?: () => void;
  isStepCompleted?: boolean;
}

export const CakeSection: React.FC<CakeSectionProps> = ({
  onComplete,
}) => {
  const [lit, setLit] = useState<boolean[]>([true, true, true, true, true]);
  const [wishRevealed, setWishRevealed] = useState(false);
  const [autoSpin, setAutoSpin] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<CakeCameraPreset>('front');
  const [presetTick, setPresetTick] = useState(0);

  const litRef = useRef<boolean[]>([true, true, true, true, true]);
  const wishRevealedRef = useRef<boolean>(false);
  const blowTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      blowTimersRef.current.forEach((id) => window.clearTimeout(id));
      blowTimersRef.current = [];
    };
  }, []);

  const replayCakeFireworks = () => {
    playFireworksFizzleSound();
    triggerFireworksShow('grand');
    const confettiTimer = window.setTimeout(() => {
      triggerConfetti(window.innerWidth * 0.5, window.innerHeight * 0.28, 110);
    }, 2650);
    blowTimersRef.current.push(confettiTimer);
    setCatMood('happy', {
      line: 'Ek aur dafa aasman bhare Birthday Fireworks Hani ke liye!',
      durationMs: 4800,
    });
  };

  const checkAllOut = useCallback(
    (nextLit: boolean[]) => {
      const remaining = nextLit.filter(Boolean).length;
      if (remaining > 0) {
        setCatMood('surprised', {
          line: `Whoosh! Bas ${remaining} aur candle${remaining > 1 ? 's' : ''} bachi hain!`,
          durationMs: 2800,
        });
        return;
      }

      if (!wishRevealedRef.current) {
        wishRevealedRef.current = true;
        setWishRevealed(true);
        playFireworksFizzleSound();
        triggerFireworksShow('grand');
        const confettiTimer = window.setTimeout(() => {
          triggerConfetti(window.innerWidth * 0.5, window.innerHeight * 0.28, 110);
        }, 2650);
        blowTimersRef.current.push(confettiTimer);
        setCatMood('happy', {
          line: 'Happy Birthday Hani! Fireworks aur saari wishes poori hon!',
          durationMs: 5600,
        });
        onComplete?.();
      }
    },
    [onComplete]
  );

  const extinguishOne = useCallback(
    (index: number, cx?: number, cy?: number) => {
      if (!litRef.current[index]) return;
      const next = [...litRef.current];
      next[index] = false;
      litRef.current = next;
      setLit(next);

      playPopSound();
      if (cx !== undefined && cy !== undefined) {
        triggerConfetti(cx, cy, 24);
      }
      checkAllOut(next);
    },
    [checkAllOut]
  );

  const blowAll = () => {
    blowTimersRef.current.forEach((id) => window.clearTimeout(id));
    blowTimersRef.current = [];
    for (let idx = 0; idx < CANDLE_COUNT; idx += 1) {
      const timerId = window.setTimeout(() => {
        extinguishOne(idx);
      }, idx * 200);
      blowTimersRef.current.push(timerId);
    }
  };

  const relightAll = () => {
    blowTimersRef.current.forEach((id) => window.clearTimeout(id));
    blowTimersRef.current = [];
    const freshLit = [true, true, true, true, true];
    litRef.current = freshLit;
    wishRevealedRef.current = false;
    setLit(freshLit);
    setWishRevealed(false);
    setCatMood('curious', {
      line: 'Phir se candles jal gayi! Ek aur wish maango!',
      durationMs: 3200,
    });
  };

  const selectView = (preset: CakeCameraPreset) => {
    setCameraPreset(preset);
    setPresetTick((t) => t + 1);
  };

  const allOut = lit.every((v) => !v);
  const litCount = lit.filter(Boolean).length;

  return (
    <section
      id="cake"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Make a wish
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center text-balance">
        3D Birthday Cake
      </h2>
      <p
        className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed"
        style={{ color: 'var(--muted)' }}
      >
        3D cake ko drag karke ghuma kar dekho, har candle par tap karke bujhao — saari candles
        bujhte hi aasman mein khaas fireworks chalenge!
      </p>

      {/* Interactive 3D Cake Stage (Unobstructed WebGL Viewport + Compact Bottom Control Strip) */}
      <div className="photo-frame relative max-w-[700px] mx-auto mt-10 p-3 sm:p-4 rounded-2xl">
        <div
          className="relative w-full h-[360px] sm:h-[460px] rounded-xl overflow-hidden"
          style={{ background: '#1d1020' }}
        >
          <BirthdayCake3D
            lit={lit}
            autoSpin={autoSpin}
            cameraPreset={cameraPreset}
            presetTick={presetTick}
            onCandleTap={extinguishOne}
          />
        </div>

        {/* Unified Bottom Dock Controls (Outside WebGL canvas — zero occlusion, zero backdrop-filter) */}
        <div className="mt-3.5 px-1 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'front', label: 'Front' },
                { id: 'top', label: 'Top Icing' },
                { id: 'angle', label: '3/4 View' },
              ] as const
            ).map((view) => {
              const active = cameraPreset === view.id;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => selectView(view.id)}
                  className="rounded-full px-3 py-1 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  style={
                    active
                      ? {
                          background: 'var(--rose)',
                          color: '#ffffff',
                          border: '1px solid transparent',
                        }
                      : {
                          background: 'var(--surface)',
                          color: 'var(--ink)',
                          border: '1px solid var(--line)',
                        }
                  }
                >
                  <Camera className="w-3 h-3" />
                  {view.label}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setAutoSpin((s) => !s)}
              className="rounded-full px-3 py-1 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
              style={
                autoSpin
                  ? {
                      background: 'var(--gold)',
                      color: '#221218',
                      border: '1px solid transparent',
                    }
                  : {
                      background: 'var(--surface)',
                      color: 'var(--muted)',
                      border: '1px solid var(--line)',
                    }
              }
            >
              <Orbit className="w-3 h-3" />
              {autoSpin ? 'Spin ON' : 'Spin OFF'}
            </button>
          </div>

          <span className="tabular-nums font-medium" style={{ color: 'var(--muted)' }}>
            {allOut ? 'All 5 candles blown out' : `${litCount} of ${CANDLE_COUNT} candles lit`}
          </span>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {!allOut ? (
          <button
            type="button"
            onClick={blowAll}
            className="btn-primary rounded-full px-8 py-3.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-4 h-4" />
            Blow the candles
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={replayCakeFireworks}
              className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              Fireworks Dobara Chalao
            </button>
            <button
              type="button"
              onClick={relightAll}
              className="btn-ghost rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Dobara candles jalao
            </button>
          </>
        )}
      </div>

      <p
        className="mt-4 min-h-[26px] text-sm sm:text-base font-medium transition-opacity duration-500"
        style={{ color: 'var(--gold)' }}
      >
        {wishRevealed ? 'Wish poori ho, Hani! Ab agla page — Hani in Living Code — khul raha hai!' : ''}
      </p>
    </section>
  );
};
