/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Gift,
  Heart,
  Lock,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playBoing,
  playFailSlide,
  playKeyTick,
  playLieBuzzer,
  playTruthChime,
  setSoundMuted,
} from './utils/funnySounds';

type PrankStep =
  | 'BAIT'
  | 'QUESTION'
  | 'TYPING_TRAP'
  | 'TERMS_TRAP'
  | 'TAP_BOX'
  | 'LOADING'
  | 'CRASHED'
  | 'REVEAL';

const NO_TAUNTS = [
  'Aray ruko, galat button daba rahi ho!',
  'Rs. 5,000 chahiye ya nahi?! Seedha Haan dabao!',
  'Haath nahi aane wala yeh button!',
  'Nice try sis, abhi bhi waqt hai sach maan lo.',
  'Bas karo, chup chaap "Haan" par click karo!',
];

const HIJACK_PRAISE = 'Bhai sab se handsome aur genius hai, main unki sab se badi fan hoon!';

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rot: number;
  vrot: number;
}

export default function App() {
  const [step, setStep] = useState<PrankStep>('BAIT');
  const [muted, setMuted] = useState(false);

  // Step 2: Runaway "No" button
  const [noAttempts, setNoAttempts] = useState(0);
  const [noPos, setNoPos] = useState<{ x: number; y: number } | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  // Step 3: Hijacked compliment input (even Backspace types more praise!)
  const [praiseLen, setPraiseLen] = useState(0);
  const [backspaceTries, setBackspaceTries] = useState(0);

  // Step 4: Mandatory Terms + Dodging Continue button
  const [dramaChecked, setDramaChecked] = useState(false);
  const [lockedShake, setLockedShake] = useState(false);
  const [lockedNote, setLockedNote] = useState('');
  const [continueDodges, setContinueDodges] = useState(0);
  const [continueOffset, setContinueOffset] = useState(0);

  // Step 5: Endless Gift Box Taps (5 -> suddenly becomes 10!)
  const [boxTaps, setBoxTaps] = useState(0);
  const [boxGoal, setBoxGoal] = useState(5);
  const [boxBounce, setBoxBounce] = useState(false);

  // Step 6: Fake Rs. 5,000 loading bar
  const [loadPct, setLoadPct] = useState(0);
  const [loadStatus, setLoadStatus] = useState('Bhai ka bank account verify ho raha hai...');

  // Step 7: Confetti canvas
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) playKeyTick(740);
  };

  // Step 2: Dodge "No" button
  const dodgeNoButton = () => {
    playBoing();
    setNoAttempts((prev) => prev + 1);
    const box = arenaRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const btnW = 165;
    const btnH = 44;
    const maxX = Math.max(12, rect.width - btnW - 12);
    const maxY = Math.max(12, rect.height - btnH - 12);
    setNoPos({
      x: 12 + Math.random() * (maxX - 12),
      y: 12 + Math.random() * (maxY - 12),
    });
  };

  // Step 3: Hijacked typing — every key OR backspace adds the next letter of brother praise!
  const handlePraiseChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = e.target.value;
    if (incoming.length < praiseLen) {
      setBackspaceTries((b) => b + 1);
      playBoing();
    } else {
      playKeyTick(520 + Math.min(340, praiseLen * 8));
    }
    setPraiseLen((prev) => Math.min(HIJACK_PRAISE.length, prev + 2));
  };

  // Step 4: Locked checkbox tease
  const handleLockedBoxClick = () => {
    playBoing();
    setLockedShake(true);
    setLockedNote('Sorry sis, yeh wala uncheck nahi ho sakta — mandatory hai!');
    window.setTimeout(() => setLockedShake(false), 340);
  };

  // Step 4: Dodging Continue button (dodges twice before allowing!)
  const handleTermsContinue = () => {
    if (!dramaChecked) return;
    if (continueDodges < 2) {
      const next = continueDodges + 1;
      setContinueDodges(next);
      setContinueOffset(next === 1 ? 58 : -58);
      playBoing();
      return;
    }
    playTruthChime();
    setStep('TAP_BOX');
  };

  // Step 5: Gift Box Tap Fakeout (5 taps -> jumps goal to 10!)
  const handleBoxTap = () => {
    setBoxBounce(true);
    window.setTimeout(() => setBoxBounce(false), 140);

    const nextTaps = boxTaps + 1;
    setBoxTaps(nextTaps);

    if (nextTaps === 5 && boxGoal === 5) {
      playBoing();
      setBoxGoal(10);
      return;
    }

    if (nextTaps >= 10) {
      playTruthChime();
      setStep('LOADING');
      return;
    }

    playKeyTick(480 + nextTaps * 45);
  };

  // Step 6: Suspenseful 0% -> 99% loading -> Sudden Insufficient Balance crash!
  useEffect(() => {
    if (step !== 'LOADING') return;
    setLoadPct(0);
    setLoadStatus('Bhai ka bank account verify ho raha hai...');

    const timeline = [
      { ms: 350, pct: 24, text: 'Bhai ka bank account verify ho raha hai...' },
      { ms: 1050, pct: 58, text: 'Rs. 5,000 shopping voucher unlock ho raha hai...' },
      { ms: 1800, pct: 86, text: 'Almost done! Shopping list ready rakho...' },
      { ms: 2550, pct: 99, text: 'Final bank balance check ho raha hai...' },
    ];

    const timers: number[] = timeline.map((t, idx) =>
      window.setTimeout(() => {
        setLoadPct(t.pct);
        setLoadStatus(t.text);
        playKeyTick(520 + idx * 75);
      }, t.ms)
    );

    const crashTimer = window.setTimeout(() => {
      playLieBuzzer();
      setStep('CRASHED');
    }, 3450);
    timers.push(crashTimer);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [step]);

  // Step 7: Confetti burst on Reveal
  useEffect(() => {
    if (step !== 'REVEAL') return;
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#e11d48', '#f59e0b', '#10b981', '#3b82f6', '#a855f7'];
    const pieces: ConfettiPiece[] = Array.from({ length: 76 }, () => ({
      x: window.innerWidth * (0.15 + Math.random() * 0.7),
      y: window.innerHeight * 0.25 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 9,
      vy: -6 - Math.random() * 8,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.24,
    }));

    let raf = 0;
    let frames = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frames += 1;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (frames < 170) {
        raf = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [step]);

  const restartPrank = () => {
    setNoAttempts(0);
    setNoPos(null);
    setPraiseLen(0);
    setBackspaceTries(0);
    setDramaChecked(false);
    setLockedNote('');
    setContinueDodges(0);
    setContinueOffset(0);
    setBoxTaps(0);
    setBoxGoal(5);
    setLoadPct(0);
    setStep('BAIT');
    playKeyTick(640);
  };

  const yesScale = Math.min(1.18, 1 + noAttempts * 0.045);

  const praiseHint =
    backspaceTries > 0
      ? 'Delete dabane se bhi tareef aur lambi hoti jayegi!'
      : praiseLen >= 28
        ? 'Aww, itni pyaari tareef khud likh rahi ho? Screenshot save ho gaya!'
        : praiseLen >= 10
          ? 'Waah, dil se sach nikal raha hai!'
          : 'Apne words mein kuch bhi likho...';

  const boxHint =
    boxTaps === 0
      ? 'Gift box par tap karo kholne ke liye!'
      : boxTaps < 5
        ? `Shabash! Bas ${5 - boxTaps} baar aur tap karo...`
        : boxTaps === 5
          ? 'Oho! Tape bohat tight laga hua hai — 5 baar aur zor se tap karo!'
          : boxTaps < 9
            ? `Thora aur zor lagao sis! (${boxTaps} / 10)`
            : 'Bas 1 LAST tap! Pakka khul jayega!';

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2] text-zinc-900 relative">
      {/* Confetti overlay strictly on reveal */}
      {step === 'REVEAL' && (
        <canvas
          ref={confettiRef}
          className="fixed inset-0 pointer-events-none z-50"
          aria-hidden="true"
        />
      )}

      {/* Minimal, Spoiler-Free Top Utility Bar */}
      <header className="w-full max-w-[680px] mx-auto px-5 pt-5 flex items-center justify-between">
        <span className="font-display text-sm font-bold tracking-tight text-stone-500">
          Special Gift
        </span>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          className="text-xs font-medium text-stone-600 hover:text-zinc-900 bg-white border border-[#e8e1d6] rounded-lg px-3 py-1.5 inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-rose-600" />
          )}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </header>

      {/* Main Centered Gift Card Stage */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-[520px]">
          {/* STEP 1: SWEET BAIT */}
          {step === 'BAIT' && (
            <div className="gift-card rounded-3xl p-7 sm:p-10 text-center animate-card-enter">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 animate-gentle-float">
                <Gift className="w-10 h-10" strokeWidth={1.75} />
              </div>

              <p className="text-xs font-semibold text-rose-600 mt-6">
                From Bhai · Personal Surprise
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 mt-2 text-balance">
                Tumhare Liye Ek Chota Sa Gift Hai
              </h1>
              <p className="text-sm sm:text-base text-stone-600 mt-3 leading-relaxed">
                Bhai ne tumhare liye <strong className="text-zinc-900">Rs. 5,000</strong> ka
                special shopping voucher bheja hai. Neeche click karke claim kar lo!
              </p>

              <button
                type="button"
                onClick={() => {
                  playTruthChime();
                  setStep('QUESTION');
                }}
                className="mt-7 w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-base py-3.5 px-6 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Claim Rs. 5,000 Gift</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 2: RUNAWAY "NO" BUTTON TRAP */}
          {step === 'QUESTION' && (
            <div className="gift-card rounded-3xl p-6 sm:p-9 text-center animate-card-enter">
              <p className="text-xs font-semibold text-stone-500">Verification · Step 1 of 4</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 mt-2 text-balance">
                Kya tum maan ti ho ke tumhara Bhai duniya ka sab se best aur smart bhai hai?
              </h2>
              <p className="text-sm text-rose-600 font-medium mt-2.5 min-h-[20px]">
                {noAttempts === 0
                  ? 'Gift unlock karne ke liye sach jawab do.'
                  : NO_TAUNTS[(noAttempts - 1) % NO_TAUNTS.length]}
              </p>

              <div
                ref={arenaRef}
                className="relative mt-5 h-[210px] rounded-2xl bg-[#faf7f2] border border-[#e8e1d6] flex flex-col items-center justify-center gap-3 overflow-hidden p-4"
              >
                <button
                  type="button"
                  onClick={() => {
                    playTruthChime();
                    setStep('TYPING_TRAP');
                  }}
                  style={{
                    transform: `scale(${yesScale})`,
                    transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-xl cursor-pointer shadow-sm z-10 whitespace-nowrap"
                >
                  Haan, 100% Best Bhai Hai
                </button>

                <button
                  type="button"
                  onMouseEnter={dodgeNoButton}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    dodgeNoButton();
                  }}
                  style={
                    noPos
                      ? {
                          position: 'absolute',
                          left: `${noPos.x}px`,
                          top: `${noPos.y}px`,
                          transition:
                            'left 140ms cubic-bezier(0.16, 1, 0.3, 1), top 140ms cubic-bezier(0.16, 1, 0.3, 1)',
                        }
                      : undefined
                  }
                  className="bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 font-medium text-xs sm:text-sm px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap select-none"
                >
                  Nahi, Bilkul Bhi Nahi
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: HIJACKED KEYBOARD COMPLIMENT TRAP */}
          {step === 'TYPING_TRAP' && (
            <div className="gift-card rounded-3xl p-6 sm:p-9 text-center animate-card-enter">
              <p className="text-xs font-semibold text-stone-500">Verification · Step 2 of 4</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 mt-2 text-balance">
                Bhai ke baare mein dil se ek line likho
              </h2>
              <p className="text-sm text-stone-500 mt-2">
                Jo dil mein aaye type karo (kam az kam 10 letters) phir Rs. 5,000 aage jayega!
              </p>

              <div className="mt-6 text-left">
                <input
                  type="text"
                  value={HIJACK_PRAISE.slice(0, praiseLen)}
                  onChange={handlePraiseChange}
                  placeholder="Yahan kuch bhi type karo..."
                  autoFocus
                  className="w-full bg-[#faf7f2] border border-[#d6cec2] focus:border-rose-600 rounded-xl px-4 py-3.5 text-sm sm:text-base font-medium text-zinc-900 placeholder:text-stone-400 focus:outline-none"
                />
                <p
                  className={`mt-2.5 text-xs font-medium min-h-[18px] ${
                    backspaceTries > 0 || praiseLen >= 20 ? 'text-rose-600' : 'text-stone-500'
                  }`}
                >
                  {praiseHint}
                </p>
              </div>

              <button
                type="button"
                disabled={praiseLen < 16}
                onClick={() => {
                  playTruthChime();
                  setStep('TERMS_TRAP');
                }}
                className="mt-6 w-full bg-rose-600 disabled:opacity-40 hover:bg-rose-700 text-white font-semibold text-sm sm:text-base py-3.5 px-6 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <span>Submit Meri Tareef</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 4: MANDATORY SISTER TERMS + DODGING CONTINUE BUTTON */}
          {step === 'TERMS_TRAP' && (
            <div className="gift-card rounded-3xl p-6 sm:p-9 text-center animate-card-enter">
              <p className="text-xs font-semibold text-stone-500">Verification · Step 3 of 4</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 mt-2 text-balance">
                Gift Terms &amp; Conditions
              </h2>
              <p className="text-sm text-stone-500 mt-1.5">
                Dono shartein accept karo taake transfer start ho sake.
              </p>

              <div className="mt-6 space-y-3 text-left">
                {/* Locked Mandatory Checkbox */}
                <button
                  type="button"
                  onClick={handleLockedBoxClick}
                  className={`w-full bg-[#faf7f2] border border-[#e8e1d6] rounded-xl p-4 flex items-start gap-3.5 cursor-pointer text-left ${
                    lockedShake ? 'animate-error-shake border-rose-400' : ''
                  }`}
                >
                  <span className="w-5 h-5 mt-0.5 rounded-md bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  <div className="flex-1">
                    <span className="text-sm font-medium text-zinc-900 block">
                      Main jab bhi Bhai bolay ga, bina nakhray kiye thanda paani aur chai laa kar
                      doongi.
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 mt-1">
                      <Lock className="w-3 h-3" />
                      <span>Pre-approved by Bhai</span>
                    </span>
                  </div>
                </button>

                {lockedNote && (
                  <p className="text-xs font-medium text-rose-600 px-1">{lockedNote}</p>
                )}

                {/* Drama Queen Checkbox */}
                <button
                  type="button"
                  onClick={() => {
                    playKeyTick(720);
                    setDramaChecked((c) => !c);
                  }}
                  className="w-full bg-white hover:bg-[#faf7f2] border border-[#d6cec2] rounded-xl p-4 flex items-start gap-3.5 cursor-pointer text-left transition-colors"
                >
                  <span
                    className={`w-5 h-5 mt-0.5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      dramaChecked
                        ? 'bg-rose-600 border-rose-600 text-white'
                        : 'border-stone-400 bg-white'
                    }`}
                  >
                    {dramaChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span className="text-sm font-medium text-zinc-900">
                    Main sach maan ti hoon ke main ghar ki sab se badi drama queen hoon (aur Rs.
                    5,000 chahiye).
                  </span>
                </button>
              </div>

              {continueDodges > 0 && (
                <p className="mt-4 text-xs font-semibold text-rose-600">
                  {continueDodges === 1
                    ? 'Aray itni jaldi kya hai?! Ek baar phir pakar ke dikhao!'
                    : 'Haha! Bas ab pakka click ho jayega, try karo!'}
                </p>
              )}

              <div className="mt-6 flex justify-center overflow-hidden py-1">
                <button
                  type="button"
                  disabled={!dramaChecked}
                  onClick={handleTermsContinue}
                  style={{
                    transform: `translateX(${continueOffset}px)`,
                    transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="bg-rose-600 disabled:opacity-40 hover:bg-rose-700 text-white font-semibold text-sm sm:text-base py-3 px-7 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <span>Accept &amp; Unlock Gift</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: ENDLESS GIFT BOX TAP FAKEOUT */}
          {step === 'TAP_BOX' && (
            <div className="gift-card rounded-3xl p-7 sm:p-10 text-center animate-card-enter">
              <p className="text-xs font-semibold text-stone-500">Final Step · Step 4 of 4</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 mt-2">
                Gift Box Kholne Ke Liye Tap Karo!
              </h2>
              <p className="text-sm text-rose-600 font-medium mt-2 min-h-[20px]">{boxHint}</p>

              <div className="my-7 flex flex-col items-center">
                <button
                  type="button"
                  onClick={handleBoxTap}
                  style={{
                    transform: boxBounce ? 'scale(0.88) rotate(-4deg)' : 'scale(1)',
                    transition: 'transform 120ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  aria-label="Tap gift box to open"
                  className="w-36 h-36 rounded-3xl bg-rose-50 hover:bg-rose-100 border-2 border-rose-300 flex flex-col items-center justify-center text-rose-600 cursor-pointer select-none shadow-sm"
                >
                  <Gift className="w-16 h-16" strokeWidth={1.7} />
                  <span className="mt-2 font-mono-num text-xs font-bold text-rose-700">
                    TAP ME!
                  </span>
                </button>

                <div className="mt-5 font-mono-num text-sm font-bold text-zinc-900">
                  {boxTaps} / {boxGoal} Taps
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: FAKE 99% LOADING */}
          {step === 'LOADING' && (
            <div className="gift-card rounded-3xl p-7 sm:p-10 text-center animate-card-enter">
              <p className="text-xs font-semibold text-emerald-700">
                All Steps Verified · Good Sister Detected
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 mt-2">
                Unlocking Rs. 5,000...
              </h2>
              <p className="text-sm text-stone-600 mt-2">{loadStatus}</p>

              <div className="mt-7 mb-2 flex items-center justify-between text-xs font-mono-num text-stone-500">
                <span>Transfer Progress</span>
                <strong className="text-zinc-900 text-sm">{loadPct}%</strong>
              </div>

              <div className="h-3 w-full bg-stone-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-500 ease-out"
                  style={{ width: `${loadPct}%` }}
                />
              </div>
            </div>
          )}

          {/* STEP 6.5: SUDDEN BANK CRASH PLOT TWIST */}
          {step === 'CRASHED' && (
            <div className="gift-card rounded-3xl p-7 sm:p-10 text-center border-rose-300 animate-error-shake">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <AlertCircle className="w-8 h-8" />
              </div>

              <p className="text-xs font-bold text-rose-600 mt-5">
                Transfer Failed at 99% · Bank Error
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 mt-1.5">
                Insufficient Balance!
              </h2>
              <p className="text-sm sm:text-base text-stone-600 mt-3 leading-relaxed">
                Itni mehnat ke baad Bhai ke account mein sirf{' '}
                <strong className="font-mono-num text-rose-600">Rs. 14.50</strong> niklay hain.
                Bank ne message bheja hai:{' '}
                <span className="italic text-zinc-800">
                  &ldquo;Bhai pehle khud ke liye chai le lo.&rdquo;
                </span>
              </p>

              <button
                type="button"
                onClick={() => {
                  playFailSlide();
                  window.setTimeout(() => playTruthChime(), 280);
                  setStep('REVEAL');
                }}
                className="mt-7 w-full bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm sm:text-base py-3.5 px-6 rounded-xl inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Wait... Phir Mera Gift Kahan Hai?</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 7: CUTE + HILARIOUS REVEAL WITH PROOF SUMMARY */}
          {step === 'REVEAL' && (
            <div className="gift-card rounded-3xl p-7 sm:p-10 text-center animate-card-enter">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600">
                <Sparkles className="w-4 h-4" />
                <span>PRANK THA! FULL TANG KAR DIYA NA!</span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 mt-2 text-balance">
                Rs. 5,000 Ke Chakkar Mein Sab Maan Gayi!
              </h2>

              {/* Hilarious Proof Summary of everything she endured */}
              <div className="mt-5 grid grid-cols-3 gap-2 py-3.5 border-y border-[#e8e1d6] font-mono-num">
                <div>
                  <span className="block text-[11px] text-stone-500">Nahi Tries</span>
                  <strong className="text-lg font-bold text-zinc-900">{noAttempts}</strong>
                </div>
                <div>
                  <span className="block text-[11px] text-stone-500">Box Taps</span>
                  <strong className="text-lg font-bold text-zinc-900">{boxTaps}</strong>
                </div>
                <div>
                  <span className="block text-[11px] text-stone-500">Drama Queen</span>
                  <strong className="text-lg font-bold text-rose-600">Confirmed</strong>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-stone-600 mt-4 leading-relaxed">
                Aur haan, tumne khud type kiya:{' '}
                <span className="italic font-medium text-zinc-900">
                  &ldquo;{HIJACK_PRAISE.slice(0, Math.max(24, praiseLen))}&rdquo;
                </span>
              </p>

              {/* Cute Official Real Sister Voucher */}
              <div className="mt-5 rounded-2xl bg-[#faf7f2] border border-[#e8e1d6] p-5 text-left">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#e8e1d6]">
                  <span className="font-display text-sm font-bold text-zinc-900">
                    Asli Sister Voucher
                  </span>
                  <span className="font-mono-num text-xs font-semibold text-stone-500">
                    Cash: Rs. 0.00
                  </span>
                </div>

                <div className="pt-3.5 space-y-2">
                  <div className="font-display text-lg font-extrabold text-rose-600">
                    1 Free Ice Cream ya Chai Treat
                  </div>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    <strong className="text-zinc-900">Condition:</strong> Pehle Bhai ko ek glass
                    thanda paani laa kar do aur is screen ka screenshot bhejo — warna yeh treat bhi
                    cancel!
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-stone-500">
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>Gussa mat hona sis, bas thora zyada tang karna tha!</span>
              </div>

              <button
                type="button"
                onClick={restartPrank}
                className="mt-4 bg-white hover:bg-stone-100 text-stone-700 border border-[#e8e1d6] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Prank</span>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
