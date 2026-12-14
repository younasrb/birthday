import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Clock, Download, Eraser, Heart, PenTool, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { BIRTHDAY_NAME } from '../data/birthdayData';
import { setCatMood } from '../utils/catMood';
import {
  playFireworksFizzleSound,
  playPopSound,
  triggerConfetti,
  triggerFireworksShow,
} from '../utils/confetti';
import { CAT_SVG_STRING_FOR_CARD, CatIllustration } from './CatSvg';
import { CuteBuntingGarland, CuteRibbonBow } from './CuteDecor';

const CAPSULE_KEY = 'hani_capsule_v1';
const SIGNATURE_KEY = 'hani_signature_v1';

interface CapsuleData {
  m: string;
  t: number;
}

interface StrokePoint {
  x: number;
  y: number;
}

interface SignatureStroke {
  color: string;
  points: StrokePoint[];
}

const INK_COLORS = [
  { id: 'rose', label: 'Rose Pink', hex: '#e8467c' },
  { id: 'plum', label: 'Midnight Plum', hex: '#3b1f3f' },
  { id: 'gold', label: 'Champagne Gold', hex: '#c28828' },
  { id: 'violet', label: 'Royal Violet', hex: '#7b5cff' },
];

interface KeepsakeAndReplyProps {
  onShowCountdown: () => void;
  onRestartJourney?: () => void;
}

export const DuaAndPromisePage: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => (
  <>
    <DuaSection />
    <PinkyPromiseSection onComplete={onComplete} />
  </>
);

export const FinaleKeepsakePage: React.FC<KeepsakeAndReplyProps> = ({
  onShowCountdown,
  onRestartJourney,
}) => (
  <>
    <KeepSection includePromise={false} />
    <ReplySection />
    <FooterSection onShowCountdown={onShowCountdown} onRestartJourney={onRestartJourney} />
  </>
);

export const KeepsakeAndReply: React.FC<KeepsakeAndReplyProps> = ({
  onShowCountdown,
  onRestartJourney,
}) => {
  return (
    <>
      <DuaSection />
      <KeepSection includePromise />
      <ReplySection />
      <FooterSection onShowCountdown={onShowCountdown} onRestartJourney={onRestartJourney} />
    </>
  );
};

/* ---------- 1. Meri Dua ---------- */
const DuaSection: React.FC = () => {
  const [ameenSaid, setAmeenSaid] = useState(false);

  const handleAmeen = (e: React.MouseEvent<HTMLButtonElement>) => {
    playPopSound();
    triggerConfetti(e.clientX, e.clientY, 85);
    setAmeenSaid(true);
    setCatMood('happy', {
      line: 'Ameen summa Ameen! Allah Hani ko hamesha salamat rakhe!',
      durationMs: 4600,
    });
  };

  return (
    <section
      id="dua"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Dil ki baat
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Meri Dua
      </h2>

      <div className="editorial-stationery max-w-[680px] mx-auto mt-10 rounded-[30px] px-7 py-10 sm:px-12 sm:py-14">
        <div className="flex justify-center mb-4">
          <CuteRibbonBow size="md" />
        </div>
        <p className="font-display italic font-normal text-xl sm:text-[25px] leading-[1.88]">
          Ya Allah, meri choti behna Hani ko hamesha khush, healthy aur kamyab rakh. Uski zindagi
          mein sukoon, pyaar aur barkat ata farma. Ameen.
        </p>

        <div className="mt-7 flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={handleAmeen}
            className={`${ameenSaid ? 'btn-ghost' : 'btn-primary'} rounded-full px-7 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap`}
            style={ameenSaid ? { color: 'var(--gold)' } : undefined}
          >
            <Heart className={`w-4 h-4 ${ameenSaid ? 'fill-current' : ''}`} />
            {ameenSaid ? 'Ameen Summa Ameen' : 'Ameen Kaho'}
          </button>
          {ameenSaid && (
            <span className="animate-pop-in text-xs font-medium" style={{ color: 'var(--muted)' }}>
              Har dua tumhare naam, Hani.
            </span>
          )}
        </div>
      </div>
    </section>
  );
};

/* ---------- Helper: Rounded Rect Path for Canvas ---------- */
function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/* ---------- Digital Signature Pad Sub-Component ---------- */
const CANVAS_W = 540;
const CANVAS_H = 190;

const DigitalSignatureCard: React.FC<{
  savedSignature: string | null;
  onConfirmSignature: (dataUrl: string) => void;
}> = ({ savedSignature, onConfirmSignature }) => {
  const padRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<SignatureStroke[]>([]);
  const activeStrokeRef = useRef<SignatureStroke | null>(null);
  const isDrawingRef = useRef(false);

  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].hex);
  const [strokeCount, setStrokeCount] = useState(0);
  const [isRedrawing, setIsRedrawing] = useState(!savedSignature);
  const [signNotice, setSignNotice] = useState('');

  const redrawAllStrokes = useCallback(() => {
    const canvas = padRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== CANVAS_W * dpr || canvas.height !== CANVAS_H * dpr) {
      canvas.width = CANVAS_W * dpr;
      canvas.height = CANVAS_H * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const drawStroke = (stroke: SignatureStroke) => {
      const pts = stroke.points;
      if (pts.length === 0) return;

      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    };

    strokesRef.current.forEach(drawStroke);
    if (activeStrokeRef.current) {
      drawStroke(activeStrokeRef.current);
    }
  }, []);

  useEffect(() => {
    if (isRedrawing) {
      redrawAllStrokes();
    }
  }, [isRedrawing, redrawAllStrokes]);

  const getLogicalPoint = (e: React.PointerEvent<HTMLCanvasElement>): StrokePoint => {
    const canvas = padRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = padRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setSignNotice('');

    const pt = getLogicalPoint(e);
    activeStrokeRef.current = { color: inkColor, points: [pt] };
    redrawAllStrokes();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return;
    e.preventDefault();

    const pt = getLogicalPoint(e);
    const pts = activeStrokeRef.current.points;
    const prev = pts[pts.length - 1];
    const dist = Math.hypot(pt.x - prev.x, pt.y - prev.y);
    if (dist < 1.2) return;

    pts.push(pt);
    redrawAllStrokes();
  };

  const finishPointerStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    try {
      padRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    if (activeStrokeRef.current && activeStrokeRef.current.points.length > 0) {
      strokesRef.current.push(activeStrokeRef.current);
      setStrokeCount(strokesRef.current.length);
    }
    activeStrokeRef.current = null;
    redrawAllStrokes();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    setSignNotice('');
    redrawAllStrokes();
  };

  const handleClear = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    setSignNotice('');
    redrawAllStrokes();
  };

  const handleSaveSignature = () => {
    const canvas = padRef.current;
    if (!canvas || strokesRef.current.length === 0) {
      setSignNotice('Pehle box mein apna pyara sa signature draw karo, Hani!');
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    onConfirmSignature(dataUrl);
    setIsRedrawing(false);
    setSignNotice('Signature save ho gaya! Ab neeche apna signed Keepsake Card banao.');
  };

  const startRedraw = () => {
    strokesRef.current = [];
    activeStrokeRef.current = null;
    setStrokeCount(0);
    setSignNotice('');
    setIsRedrawing(true);
  };

  return (
    <div
      id="digital-signature"
      className="animate-pop-in paper-card rounded-2xl max-w-[600px] mx-auto px-5 sm:px-7 py-8"
    >
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] mb-2" style={{ color: 'var(--gold)' }}>
        <PenTool className="w-3.5 h-3.5" />
        <span>Birthday Card Autograph</span>
      </div>
      <h3 className="font-display text-2xl font-semibold mb-2">Digital Signature</h3>
      <p className="text-sm sm:text-base leading-relaxed mb-5" style={{ color: 'var(--muted)' }}>
        Apna birthday card save karne se pehle neeche apna signature draw karo — ye tumhare
        Keepsake Card par print hoga!
      </p>

      {!isRedrawing && savedSignature ? (
        <div className="space-y-4">
          <div
            className="rounded-xl p-5 flex flex-col items-center justify-center relative overflow-hidden"
            style={{
              background: '#fffaf5',
              border: '1.5px solid var(--gold)',
              boxShadow: 'inset 0 2px 10px rgba(59, 31, 63, 0.05)',
            }}
          >
            <img
              src={savedSignature}
              alt="Hani's digital signature"
              className="max-h-[130px] w-auto object-contain"
            />
            <div
              className="w-4/5 mt-2 pt-2 text-[11px] font-semibold tracking-[0.22em] uppercase"
              style={{ borderTop: '1px dashed rgba(194, 136, 40, 0.45)', color: '#8a6230' }}
            >
              Signed by {BIRTHDAY_NAME}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold px-4 py-2 rounded-full"
              style={{ background: 'var(--surface)', color: 'var(--rose)' }}
            >
              <Check className="w-4 h-4" />
              Card ke liye signature ready hai
            </span>
            <button
              type="button"
              onClick={startRedraw}
              className="btn-ghost rounded-full px-5 py-2 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PenTool className="w-3.5 h-3.5" />
              Dobara Sign Karo
            </button>
          </div>
        </div>
      ) : (
        <div>
          {/* Ink Color Swatches */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
            <span className="text-xs font-medium" style={{ color: 'var(--muted)' }}>
              Ink color chuno:
            </span>
            <div className="flex items-center gap-2">
              {INK_COLORS.map((swatch) => {
                const active = inkColor === swatch.hex;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setInkColor(swatch.hex)}
                    aria-label={`Select ${swatch.label} ink`}
                    title={swatch.label}
                    className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                      active ? 'scale-110 ring-2 ring-offset-2 ring-pink-500' : 'hover:scale-105'
                    }`}
                    style={{
                      background: swatch.hex,
                      border: '2px solid #ffffff',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Interactive Signature Canvas Frame */}
          <div
            className="relative rounded-xl overflow-hidden select-none"
            style={{
              background: '#fffaf5',
              border: '1.5px solid var(--line)',
              boxShadow: 'inset 0 2px 12px rgba(59, 31, 63, 0.06)',
            }}
          >
            {/* Subtle guiding baseline inside paper */}
            <div
              className="pointer-events-none absolute left-6 right-6 bottom-9 border-b border-dashed"
              style={{ borderColor: 'rgba(194, 136, 40, 0.4)' }}
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute left-6 bottom-3 text-[10px] font-semibold tracking-[0.2em] uppercase"
              style={{ color: 'rgba(138, 98, 48, 0.65)' }}
              aria-hidden="true"
            >
              × {BIRTHDAY_NAME}
            </span>

            {strokeCount === 0 && (
              <div
                className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center"
                aria-hidden="true"
              >
                <span
                  className="font-display italic text-base sm:text-lg"
                  style={{ color: 'rgba(122, 92, 108, 0.5)' }}
                >
                  Yahan finger ya mouse se apna signature draw karo...
                </span>
              </div>
            )}

            <canvas
              ref={padRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointerStroke}
              onPointerCancel={finishPointerStroke}
              aria-label="Signature drawing canvas"
              className="w-full h-[175px] sm:h-[190px] block touch-none cursor-crosshair relative z-[1]"
            />
          </div>

          {/* Canvas Action Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={strokeCount === 0}
              className="btn-ghost rounded-full px-4 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={strokeCount === 0}
              className="btn-ghost rounded-full px-4 py-2.5 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Eraser className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleSaveSignature}
              className="btn-primary rounded-full px-7 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              Sign Confirm Karo
            </button>
          </div>
        </div>
      )}

      {signNotice && (
        <p className="mt-3 text-xs sm:text-sm font-medium" style={{ color: 'var(--rose)' }}>
          {signNotice}
        </p>
      )}
    </div>
  );
};

/* ---------- Standalone Pinky Promise Section (for Dua & Promise Page) ---------- */
const PinkyPromiseSection: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  const [promisePct, setPromisePct] = useState(0);
  const [promiseDone, setPromiseDone] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const stopHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setPromisePct((curr) => (curr < 100 ? 0 : 100));
  };

  const startHold = (e: React.PointerEvent) => {
    e.preventDefault();
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    setPromiseDone(false);
    setPromisePct(0);
    let val = 0;
    holdTimerRef.current = window.setInterval(() => {
      val += 2.5;
      setPromisePct(Math.min(val, 100));
      if (val >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setPromiseDone(true);
        playFireworksFizzleSound();
        triggerFireworksShow('standard');
        triggerConfetti(undefined, undefined, 130);
        setCatMood('happy', {
          line: 'Pinky Promise pakki ho gayi! Bhai-behna forever!',
          durationMs: 4600,
        });
        onCompleteRef.current?.();
      }
    }, 50);
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  return (
    <section className="relative z-[2] max-w-[1040px] mx-auto px-5 pb-16 pt-2 text-center">
      <div id="pinky-promise" className="editorial-stationery rounded-[30px] max-w-[640px] mx-auto px-6 sm:px-10 py-9">
        <div className="flex justify-center mb-3">
          <CuteRibbonBow size="md" />
        </div>
        <p
          className="text-xs font-semibold tracking-[0.22em] uppercase mb-2"
          style={{ color: 'var(--gold)' }}
        >
          Forever Pact
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold mb-3">Pinky Promise</h3>
        <p className="text-sm sm:text-base leading-relaxed mb-5 max-w-md mx-auto" style={{ color: 'var(--muted)' }}>
          Bhai ka waada: hamesha tumhare saath rahunga. Hani ka waada: bhai ke message ka jawab 3
          din ke andar dungi!
        </p>
        <div className="h-3 rounded-full overflow-hidden my-5" style={{ background: 'var(--surface)' }}>
          <div
            className="h-full transition-[width] duration-75 rounded-full"
            style={{ width: `${promisePct}%`, background: 'linear-gradient(90deg, var(--rose), var(--gold))' }}
          />
        </div>
        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onContextMenu={(e) => e.preventDefault()}
          className="btn-primary rounded-full px-8 py-3.5 text-sm font-semibold cursor-pointer touch-none select-none whitespace-nowrap"
        >
          {promiseDone ? 'Pinky Promise Sealed!' : 'Dabake rakho (2 sec)'}
        </button>
        <p className="mt-4 min-h-[26px] text-sm sm:text-base font-medium" style={{ color: 'var(--gold)' }}>
          {promiseDone
            ? 'Pinky Promise ho gayi! Hum hamesha ek dusre ke saath rahenge.'
            : ''}
        </p>
      </div>
    </section>
  );
};

/* ---------- 2. Yaadgar Lamhe (Time Capsule, Digital Signature & Keepsake Card) ---------- */
const KeepSection: React.FC<{ includePromise?: boolean }> = ({ includePromise = true }) => {
  const [promisePct, setPromisePct] = useState(0);
  const [promiseDone, setPromiseDone] = useState(false);
  const holdTimerRef = useRef<number | null>(null);

  const stopHold = () => {
    if (holdTimerRef.current) {
      window.clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setPromisePct((curr) => (curr < 100 ? 0 : 100));
  };

  const startHold = (e: React.PointerEvent) => {
    e.preventDefault();
    if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    setPromiseDone(false);
    setPromisePct(0);
    let val = 0;
    holdTimerRef.current = window.setInterval(() => {
      val += 2.5;
      setPromisePct(Math.min(val, 100));
      if (val >= 100) {
        if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
        setPromiseDone(true);
        playFireworksFizzleSound();
        triggerFireworksShow('standard');
        triggerConfetti(undefined, undefined, 130);
        setCatMood('happy', {
          line: 'Pinky Promise pakki ho gayi! Bhai-behna forever!',
          durationMs: 4600,
        });
      }
    }, 50);
  };

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) window.clearInterval(holdTimerRef.current);
    };
  }, []);

  const [capsuleInput, setCapsuleInput] = useState('');
  const [capsule, setCapsule] = useState<CapsuleData | null>(() => {
    try {
      const raw = localStorage.getItem(CAPSULE_KEY);
      return raw ? (JSON.parse(raw) as CapsuleData) : null;
    } catch {
      return null;
    }
  });
  const [capsuleErr, setCapsuleErr] = useState('');

  // Persisted Digital Signature PNG
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SIGNATURE_KEY);
    } catch {
      return null;
    }
  });

  const sealCapsule = () => {
    const trimmed = capsuleInput.trim();
    if (!trimmed) return;
    const data: CapsuleData = { m: trimmed, t: Date.now() };
    try {
      localStorage.setItem(CAPSULE_KEY, JSON.stringify(data));
      setCapsule(data);
      setCapsuleErr('');
      triggerConfetti(undefined, undefined, 100);
    } catch {
      setCapsuleErr('Is browser mein save nahi ho paya.');
    }
  };

  const daysLeftForCapsule = capsule
    ? Math.ceil((capsule.t + 365 * 86400000 - Date.now()) / 86400000)
    : 0;

  // Luxury Festive Keepsake Card Generator (with Hani's Digital Signature)
  const [cardDataUrl, setCardDataUrl] = useState<string | null>(null);
  const [cardNotice, setCardNotice] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleConfirmSignature = (dataUrl: string) => {
    setSignatureDataUrl(dataUrl);
    try {
      localStorage.setItem(SIGNATURE_KEY, dataUrl);
    } catch {
      // ignore storage quota errors
    }
    if (cardDataUrl) {
      setCardDataUrl(null);
      setCardNotice('Naya signature update ho gaya! Ab "Signed Card banao" dabao taa ke updated signed card ban jaye.');
    }
    triggerConfetti(undefined, undefined, 90);
    setCatMood('happy', {
      line: 'Wah Hani! Kitna pyara signature hai!',
      durationMs: 4200,
    });
  };

  const loadImage = (src: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  const generateKeepsakeCard = async () => {
    try {
      if (document.fonts && document.fonts.load) {
        await Promise.all([
          document.fonts.load('600 102px "Fraunces"'),
          document.fonts.load('italic 600 172px "Fraunces"'),
          document.fonts.load('600 30px "Quicksand"'),
        ]);
      }
    } catch {
      // proceed
    }

    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dreamy Cotton-Candy Strawberry-to-Lilac Gradient Backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#ff88b8');
    bgGrad.addColorStop(0.5, '#d97de6');
    bgGrad.addColorStop(1, '#987cff');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft celebratory radial glow in center
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 580);
    glow.addColorStop(0, 'rgba(255, 240, 185, 0.34)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Cute buttercream sparkle dots & pastel hearts
    const sparkleCoords = [
      [140, 200, 6],
      [920, 220, 7],
      [180, 910, 5],
      [900, 895, 6],
      [230, 500, 4],
      [855, 535, 5],
      [155, 1180, 5],
      [925, 1165, 6],
    ];
    sparkleCoords.forEach(([sx, sy, sr]) => {
      ctx.fillStyle = 'rgba(255, 230, 145, 0.9)';
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Double golden hairline frame
    ctx.strokeStyle = 'rgba(255, 228, 140, 0.88)';
    ctx.lineWidth = 4;
    ctx.strokeRect(56, 56, W - 112, H - 112);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(76, 76, W - 152, H - 152);

    // Header date & kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff0b3';
    ctx.font = '700 26px "Quicksand", sans-serif';
    ctx.fillText('15 DECEMBER  ·  BIRTHDAY KEEPSAKE', W / 2, 162);

    // Cute Storybook Serif Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 96px "Fraunces", Georgia, serif';
    ctx.fillText('Happy Birthday', W / 2, 290);

    ctx.fillStyle = '#ffe999';
    ctx.font = 'italic 600 166px "Fraunces", Georgia, serif';
    ctx.fillText(BIRTHDAY_NAME, W / 2, 460);

    // Subtle golden divider line
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 80, 510);
    ctx.lineTo(W / 2 + 80, 510);
    ctx.stroke();

    // Load cat SVG and Hani's signature PNG in parallel
    const catSrc = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(CAT_SVG_STRING_FOR_CARD)}`;
    const [catImg, sigImg] = await Promise.all([
      loadImage(catSrc),
      signatureDataUrl ? loadImage(signatureDataUrl) : Promise.resolve(null),
    ]);

    if (catImg) {
      ctx.drawImage(catImg, W / 2 - 138, 542, 276, 300);
    }

    // Heartfelt Dedication Quote
    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 500 40px "Fraunces", Georgia, serif';
    ctx.fillText('Sis from another mother, meri choti behna', W / 2, 916);

    ctx.fillStyle = 'rgba(255, 244, 248, 0.94)';
    ctx.font = '600 29px "Quicksand", sans-serif';
    ctx.fillText('Door rehte hain, magar dil se hamesha qareeb.', W / 2, 970);

    // Frosted Ivory & Gold Signature Plaque
    if (sigImg) {
      const plaqueW = 430;
      const plaqueH = 160;
      const plaqueX = (W - plaqueW) / 2;
      const plaqueY = 1014;

      ctx.save();
      drawRoundedRectPath(ctx, plaqueX, plaqueY, plaqueW, plaqueH, 26);
      ctx.fillStyle = 'rgba(255, 250, 252, 0.95)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255, 224, 138, 0.94)';
      ctx.stroke();

      // Fit signature cleanly inside plaque preserving aspect ratio
      const maxSigW = plaqueW - 56;
      const maxSigH = 102;
      const scale = Math.min(maxSigW / sigImg.width, maxSigH / sigImg.height);
      const drawW = sigImg.width * scale;
      const drawH = sigImg.height * scale;
      const drawX = plaqueX + (plaqueW - drawW) / 2;
      const drawY = plaqueY + 12 + (maxSigH - drawH) / 2;
      ctx.drawImage(sigImg, drawX, drawY, drawW, drawH);

      // Subtle dashed signature line
      ctx.strokeStyle = 'rgba(241, 82, 139, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(plaqueX + 46, plaqueY + 122);
      ctx.lineTo(plaqueX + plaqueW - 46, plaqueY + 122);
      ctx.stroke();
      ctx.setLineDash([]);

      // Plaque Caption
      ctx.fillStyle = '#8f4c68';
      ctx.font = '700 18px "Quicksand", sans-serif';
      ctx.fillText(`SIGNED BY ${BIRTHDAY_NAME.toUpperCase()}`, W / 2, plaqueY + 146);
      ctx.restore();
    }

    // Footer Credit
    ctx.fillStyle = '#ffe999';
    ctx.font = '700 25px "Quicksand", sans-serif';
    ctx.fillText(`WITH LOVE FROM BHAI  ·  ${new Date().getFullYear()}`, W / 2, 1244);

    canvasRef.current = canvas;
    setCardDataUrl(canvas.toDataURL('image/png'));
    setCardNotice('Tumhara signed keepsake card ready hai — download karo ya share dabao!');
    triggerConfetti(undefined, undefined, 110);
    setCatMood('happy', {
      line: 'Signed keepsake card ready! Sambhal ke rakhna!',
      durationMs: 4200,
    });
  };

  const downloadCard = () => {
    if (!cardDataUrl) return;
    const link = document.createElement('a');
    link.href = cardDataUrl;
    link.download = 'hani-signed-birthday-keepsake.png';
    link.click();
  };

  const shareCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      try {
        const file = new File([blob], 'hani-birthday.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          void navigator.share({ files: [file], title: 'Happy Birthday Hani' });
        } else {
          downloadCard();
          setCardNotice('Card download ho gaya! Gallery se share kar sakti ho.');
        }
      } catch {
        downloadCard();
        setCardNotice('Card download ho gaya! Gallery se share kar sakti ho.');
      }
    });
  };

  return (
    <section
      id="keep"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Hamesha ke liye
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Yaadgar Lamhe
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Aaj ke din ko hamesha ke liye sambhal lo.
      </p>

      <div className="space-y-7 mt-10">
        {/* Step 1: Pinky Promise (only rendered inline when not on separate page) */}
        {includePromise && (
          <div id="pinky-promise" className="paper-card rounded-2xl max-w-[600px] mx-auto px-6 py-8">
            <h3 className="font-display text-2xl font-semibold mb-2">Pinky Promise</h3>
            <p className="text-sm sm:text-base leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>
              Bhai ka waada: hamesha tumhare saath rahunga. Hani ka waada: bhai ke message ka jawab 3
              din ke andar dungi!
            </p>
            <div className="h-3 rounded-full overflow-hidden my-4" style={{ background: 'var(--surface)' }}>
              <div
                className="h-full transition-[width] duration-75 rounded-full"
                style={{ width: `${promisePct}%`, background: 'linear-gradient(90deg, var(--rose), var(--gold))' }}
              />
            </div>
            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={stopHold}
              onPointerLeave={stopHold}
              onPointerCancel={stopHold}
              onContextMenu={(e) => e.preventDefault()}
              className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer touch-none select-none whitespace-nowrap"
            >
              Dabake rakho (2 sec)
            </button>
            <p className="mt-3 min-h-[26px] text-sm sm:text-base font-medium" style={{ color: 'var(--gold)' }}>
              {promiseDone
                ? 'Pinky Promise ho gayi! Hum hamesha ek dusre ke saath rahenge.'
                : ''}
            </p>
          </div>
        )}

        {/* Time Capsule */}
        <div id="time-capsule" className="paper-card rounded-2xl max-w-[600px] mx-auto px-6 py-8">
          <h3 className="font-display text-2xl font-semibold mb-2">Time Capsule</h3>
          <p className="text-sm sm:text-base leading-relaxed mb-5" style={{ color: 'var(--muted)' }}>
            Agle birthday ke liye khud ko ek message likho. Ye ek saal baad hi khulega.
          </p>

          {!capsule ? (
            <>
              <textarea
                rows={3}
                maxLength={400}
                value={capsuleInput}
                onChange={(e) => setCapsuleInput(e.target.value)}
                placeholder="Agle birthday ke liye apne aap ko message likho..."
                className="w-full rounded-xl p-3.5 text-sm sm:text-[15px] leading-relaxed resize-none mb-4 focus:outline-none focus:ring-2 focus:ring-rose-700/40"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  border: '1px solid var(--line)',
                }}
              />
              <button
                type="button"
                onClick={sealCapsule}
                className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
              >
                Capsule seal karo
              </button>
              {capsuleErr && (
                <p className="mt-3 text-xs" style={{ color: 'var(--rose)' }}>
                  {capsuleErr}
                </p>
              )}
            </>
          ) : daysLeftForCapsule > 0 ? (
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
              Capsule seal ho gaya. Khulne mein{' '}
              <strong style={{ color: 'var(--rose)' }} className="tabular-nums">
                {daysLeftForCapsule}
              </strong>{' '}
              din baqi hain.
            </p>
          ) : (
            <div>
              <p className="text-sm sm:text-base mb-3" style={{ color: 'var(--muted)' }}>
                Capsule khul gaya! Tumne likha tha:
              </p>
              <div className="paper-card rounded-xl p-5 font-display italic text-lg">{capsule.m}</div>
            </div>
          )}
        </div>

        {/* Digital Signature */}
        <DigitalSignatureCard
          savedSignature={signatureDataUrl}
          onConfirmSignature={handleConfirmSignature}
        />

        {/* Keepsake Card */}
        <div id="keepsake-card" className="paper-card rounded-2xl max-w-[600px] mx-auto px-6 py-8">
          <h3 className="font-display text-2xl font-semibold mb-2">Keepsake Card</h3>
          <p className="text-sm sm:text-base leading-relaxed mb-4" style={{ color: 'var(--muted)' }}>
            Aaj ki yaad tumhare apne signature ke saath ek printed keepsake card mein.
          </p>

          {signatureDataUrl && !cardDataUrl && (
            <div
              className="max-w-[260px] mx-auto mb-5 rounded-xl px-4 py-2.5 flex items-center justify-center gap-3"
              style={{ background: '#fffaf5', border: '1px solid var(--line)' }}
            >
              <img
                src={signatureDataUrl}
                alt="Attached signature preview"
                className="h-9 max-w-[120px] object-contain"
              />
              <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#8a6230' }}>
                Signature Attached
              </span>
            </div>
          )}

          {cardDataUrl && (
            <div className="mb-5">
              <img
                src={cardDataUrl}
                alt="Happy Birthday Hani signed keepsake card"
                className="photo-frame w-full max-w-[330px] mx-auto rounded-lg"
              />
            </div>
          )}

          {cardNotice && (
            <p className="text-xs sm:text-sm mb-4" style={{ color: 'var(--muted)' }}>
              {cardNotice}
            </p>
          )}

          {!cardDataUrl ? (
            <button
              type="button"
              onClick={generateKeepsakeCard}
              className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              Signed Card banao
            </button>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={downloadCard}
                className="btn-primary rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                Download Card
              </button>
              <button
                type="button"
                onClick={shareCard}
                className="btn-ghost rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                Share karo
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/* ---------- 3. Bhai ko Jawab Do ---------- */
const ReplySection: React.FC = () => {
  const [replyText, setReplyText] = useState('Thank you bhai, tumne mujhe khush kar diya! Love you');
  const [status, setStatus] = useState('');

  const handleSend = async () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;

    const done = (msg: string) => {
      setStatus(msg);
      triggerConfetti(undefined, undefined, 90);
    };

    if (navigator.share) {
      try {
        await navigator.share({ text: trimmed });
        done('Bhej diya!');
        return;
      } catch {
        // fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(trimmed);
      done('Copy ho gaya! Ab bhai ko WhatsApp pe paste kar do.');
    } catch {
      done('Message copy karke bhai ko bhej do.');
    }
  };

  return (
    <section
      id="reply"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-20 sm:py-28 text-center"
    >
      <p
        className="text-xs font-medium tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Ab tumhari baari
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center">
        Bhai ko Jawab Do
      </h2>
      <p className="mt-4 max-w-lg mx-auto text-sm sm:text-base leading-relaxed" style={{ color: 'var(--muted)' }}>
        Kuch kehna hai? Likho aur seedha bhai ko bhej do.
      </p>

      <div className="paper-card rounded-2xl max-w-[600px] mx-auto mt-9 px-6 py-8">
        <textarea
          rows={3}
          maxLength={300}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          className="w-full rounded-xl p-3.5 text-sm sm:text-[15px] leading-relaxed resize-none mb-4 focus:outline-none focus:ring-2 focus:ring-rose-700/40"
          style={{
            background: 'var(--surface)',
            color: 'var(--ink)',
            border: '1px solid var(--line)',
          }}
        />
        <button
          type="button"
          onClick={handleSend}
          className="btn-primary rounded-full px-8 py-3 text-sm font-medium cursor-pointer whitespace-nowrap"
        >
          Bhai ko bhejo
        </button>
        <p className="mt-3 min-h-[26px] text-sm sm:text-base font-medium" style={{ color: 'var(--gold)' }}>
          {status}
        </p>
      </div>
    </section>
  );
};

/* ---------- 4. Quiet Editorial Footer ---------- */
const FooterSection: React.FC<{
  onShowCountdown: () => void;
  onRestartJourney?: () => void;
}> = ({ onShowCountdown, onRestartJourney }) => {
  const triggerFinale = () => {
    playFireworksFizzleSound();
    triggerFireworksShow('grand');
    window.setTimeout(() => {
      triggerConfetti(window.innerWidth * 0.35, window.innerHeight * 0.4, 120);
      triggerConfetti(window.innerWidth * 0.65, window.innerHeight * 0.35, 120);
    }, 2400);
    setCatMood('happy', {
      line: 'Grand Birthday Fireworks Finale! Love you lots, Hani!',
      durationMs: 5200,
    });
  };

  return (
    <footer
      className="relative z-[2] text-center px-5 pt-14 pb-12"
      style={{ borderTop: '1.5px solid var(--line)', color: 'var(--muted)' }}
    >
      <div className="flex justify-center mb-3">
        <CuteBuntingGarland />
      </div>
      <div className="animate-cat-bob w-20 mx-auto mb-3 drop-shadow-[0_10px_18px_rgba(241,82,139,0.28)]">
        <CatIllustration color="#c4a3ff" mood="happy" withHat />
      </div>
      <h2
        className="font-display text-3xl sm:text-4xl font-semibold heading-accent-center"
        style={{ color: 'var(--ink)' }}
      >
        Love you lots, Hani
      </h2>
      <p className="mt-4 mb-7 text-sm sm:text-base">Once again, Happy Birthday!</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={triggerFinale}
          className="btn-primary rounded-full px-8 py-3 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          Grand Fireworks Finale
        </button>
        {onRestartJourney && (
          <button
            type="button"
            onClick={onRestartJourney}
            className="btn-ghost rounded-full px-7 py-3 text-sm font-medium inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Page 1 se Dobara Dekho
          </button>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
        <span>Made with love by your bhai</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onShowCountdown}
          className="inline-flex items-center gap-1.5 font-medium bg-transparent border-0 cursor-pointer hover:underline"
          style={{ color: 'var(--muted)' }}
        >
          <Clock className="w-3.5 h-3.5" />
          15 December Countdown
        </button>
      </div>
    </footer>
  );
};
