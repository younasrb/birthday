import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Download,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { setCatMood } from '../utils/catMood';
import { playPopSound, triggerConfetti } from '../utils/confetti';

const HANI_DEFAULT_PHOTO = '/assets/aistudio/WhatsApp_Image_2026-12-11_at_9.04.54_PM_17a84258.jpeg';

type CharsetMode = 'classic' | 'hani' | 'binary' | 'dense';
type PaletteMode = 'true' | 'rosegold' | 'matrix' | 'cyber';
type FramingMode = 'closeup' | 'full';

interface NormalizedPoint {
  x: number;
  y: number;
}

interface SampleCell {
  r: number;
  g: number;
  b: number;
  lum: number;
  focus: number; // 0..1 subject emphasis
  phase: number;
}

interface CalibrationPoints {
  leftEye: NormalizedPoint;
  rightEye: NormalizedPoint;
}

// Pre-calibrated eye coordinates in the raw photo (0..1)
const DEFAULT_HANI_EYES: CalibrationPoints = {
  leftEye: { x: 0.478, y: 0.254 },
  rightEye: { x: 0.544, y: 0.252 },
};

const CROP_PRESETS: Record<FramingMode, { sx: number; sy: number; sw: number; sh: number }> = {
  closeup: { sx: 0.16, sy: 0.08, sw: 0.68, sh: 0.68 },
  full: { sx: 0.0, sy: 0.0, sw: 1.0, sh: 1.0 },
};

const CHARSETS: Record<CharsetMode, { label: string; chars: string }> = {
  classic: { label: 'Code Classic', chars: ' .:-=+*?!708#@' },
  hani: { label: 'H A N I', chars: ' .·:iInNaAhH' },
  binary: { label: 'Binary 01', chars: ' .,:;01' },
  dense: { label: 'High Detail', chars: ' .\'`^",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$' },
};

const PALETTES: Record<PaletteMode, { label: string; swatch: string }> = {
  true: { label: 'Original Color', swatch: '#c94c7a' },
  rosegold: { label: 'Rose & Gold', swatch: '#f0b86e' },
  matrix: { label: 'Matrix Green', swatch: '#34d399' },
  cyber: { label: 'Cyber Glow', swatch: '#818cf8' },
};

const SCRAMBLE_POOL = '01?!*+78#@HANI';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function mapRawToCrop(pt: NormalizedPoint, crop: { sx: number; sy: number; sw: number; sh: number }): NormalizedPoint {
  return {
    x: (pt.x - crop.sx) / crop.sw,
    y: (pt.y - crop.sy) / crop.sh,
  };
}

function mapCropToRaw(pt: NormalizedPoint, crop: { sx: number; sy: number; sw: number; sh: number }): NormalizedPoint {
  return {
    x: crop.sx + pt.x * crop.sw,
    y: crop.sy + pt.y * crop.sh,
  };
}

interface CodePortraitPageProps {
  onComplete?: () => void;
}

export const CodePortraitPage: React.FC<CodePortraitPageProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [photoSrc, setPhotoSrc] = useState<string>(HANI_DEFAULT_PHOTO);
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);
  const [charsetMode, setCharsetMode] = useState<CharsetMode>('classic');
  const [paletteMode, setPaletteMode] = useState<PaletteMode>('true');
  const [framing, setFraming] = useState<FramingMode>('closeup');
  const [eyeFxEnabled, setEyeFxEnabled] = useState(true);
  const [calibratingStep, setCalibratingStep] = useState<0 | 1 | 2>(0); // 0=off, 1=leftEye, 2=rightEye
  const [eyesRaw, setEyesRaw] = useState<CalibrationPoints>(DEFAULT_HANI_EYES);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [revealSeed, setRevealSeed] = useState(1);
  const [downloadMsg, setDownloadMsg] = useState('');

  // Mutable animation refs for 60fps zero-re-render canvas loop
  const gridRef = useRef<{ cols: number; rows: number; cells: SampleCell[] }>({
    cols: 0,
    rows: 0,
    cells: [],
  });
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.4,
    active: false,
  });
  const revealStartRef = useRef<number>(performance.now());
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedOnceRef = useRef(false);

  const charsetRef = useRef<CharsetMode>(charsetMode);
  charsetRef.current = charsetMode;
  const paletteRef = useRef<PaletteMode>(paletteMode);
  paletteRef.current = paletteMode;
  const framingRef = useRef<FramingMode>(framing);
  framingRef.current = framing;
  const eyeFxRef = useRef<boolean>(eyeFxEnabled);
  eyeFxRef.current = eyeFxEnabled;
  const eyesRawRef = useRef<CalibrationPoints>(eyesRaw);
  eyesRawRef.current = eyesRaw;
  const customPhotoRef = useRef<boolean>(isCustomPhoto);
  customPhotoRef.current = isCustomPhoto;

  // Sample loaded image into an ASCII luminance + RGB grid
  const rebuildGrid = useCallback((img: HTMLImageElement, mode: FramingMode, custom: boolean) => {
    const cols = 104;
    const rows = 78;
    const offscreen = document.createElement('canvas');
    offscreen.width = cols;
    offscreen.height = rows;
    const octx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!octx) return;

    const crop = custom ? CROP_PRESETS.full : CROP_PRESETS[mode];
    const sx = Math.floor(img.naturalWidth * crop.sx);
    const sy = Math.floor(img.naturalHeight * crop.sy);
    const sw = Math.max(1, Math.floor(img.naturalWidth * crop.sw));
    const sh = Math.max(1, Math.floor(img.naturalHeight * crop.sh));

    octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
    const { data } = octx.getImageData(0, 0, cols, rows);

    const cells: SampleCell[] = new Array(cols * rows);
    for (let y = 0; y < rows; y++) {
      const ny = y / (rows - 1);
      for (let x = 0; x < cols; x++) {
        const nx = x / (cols - 1);
        const idx = (y * cols + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];

        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Smart portrait subject focus weighting (isolates Hani crisply against obsidian studio bg)
        let focus = 1.0;
        if (!custom) {
          // Center of portrait silhouette in cropped space
          const headCx = mode === 'closeup' ? 0.50 : 0.50;
          const headCy = mode === 'closeup' ? 0.34 : 0.28;
          const headDist = Math.hypot((nx - headCx) / 0.25, (ny - headCy) / 0.28);

          const bodyCx = 0.51;
          const bodyCy = mode === 'closeup' ? 0.84 : 0.68;
          const bodyDist = Math.hypot((nx - bodyCx) / 0.42, (ny - bodyCy) / 0.46);

          const shapeMask = Math.max(
            clamp(1.22 - headDist * 0.72, 0, 1),
            clamp(1.18 - bodyDist * 0.68, 0, 1)
          );

          // Boost rose/plum hijab tones & warm skin & dark mask inside silhouette; suppress blurry garden greens
          const isGardenGreen = g > r * 1.08 && g > b * 1.05;
          const isHijabRose = r > g * 1.18 && r > 75;
          const isSkinWarm = r > 125 && g > 85 && r > b * 1.12 && !isGardenGreen;
          const isFaceMask = headDist < 0.75 && lum < 0.28;

          if (isHijabRose || isSkinWarm || isFaceMask) {
            focus = clamp(shapeMask * 1.15 + 0.18, 0.22, 1);
          } else if (isGardenGreen) {
            focus = clamp(shapeMask * 0.32, 0.08, 0.42);
          } else {
            focus = clamp(shapeMask * 0.85, 0.14, 0.96);
          }
        } else {
          // Gentle studio vignette for custom uploaded photos
          const dist = Math.hypot((nx - 0.5) / 0.58, (ny - 0.48) / 0.58);
          focus = clamp(1.15 - dist * 0.55, 0.25, 1);
        }

        cells[y * cols + x] = {
          r,
          g,
          b,
          lum,
          focus,
          phase: ((x * 37 + y * 91) % 100) / 100,
        };
      }
    }

    gridRef.current = { cols, rows, cells };
  }, []);

  // Load image whenever source changes
  useEffect(() => {
    setIsLoaded(false);
    setLoadError(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImageRef.current = img;
      rebuildGrid(img, framingRef.current, customPhotoRef.current);
      revealStartRef.current = performance.now();
      setIsLoaded(true);
    };
    img.onerror = () => {
      setLoadError(true);
    };
    img.src = photoSrc;
  }, [photoSrc, rebuildGrid]);

  // Rebuild grid on framing change
  useEffect(() => {
    if (loadedImageRef.current) {
      rebuildGrid(loadedImageRef.current, framing, isCustomPhoto);
      revealStartRef.current = performance.now();
    }
  }, [framing, isCustomPhoto, rebuildGrid]);

  // Reset reveal animation when user taps Replay
  useEffect(() => {
    revealStartRef.current = performance.now();
  }, [revealSeed]);

  // Keyboard shortcut "C" to calibrate eyes (just like the reference reel!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'c') {
        setCalibratingStep(1);
      } else if (e.key === 'Escape') {
        setCalibratingStep(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Trigger page completion once initial code reveal completes (~2.5s)
  useEffect(() => {
    if (!isLoaded || completedOnceRef.current) return;
    const t = window.setTimeout(() => {
      if (!completedOnceRef.current) {
        completedOnceRef.current = true;
        setCatMood('happy', {
          line: 'Wahh!! Poori Hani code ke characters se ban gayi — cursor hilao aur eyes dekho!',
          durationMs: 5200,
        });
        onCompleteRef.current?.();
      }
    }, 2600);
    return () => window.clearTimeout(t);
  }, [isLoaded]);

  // Main 60fps Canvas Render Loop
  useEffect(() => {
    if (!isLoaded) return;
    let rafId = 0;

    // Blink schedule state
    let nextBlinkAt = performance.now() + 2600;
    let blinkStartAt = 0;

    const renderFrame = (now: number) => {
      const canvas = canvasRef.current;
      const { cols, rows, cells } = gridRef.current;
      if (!canvas || cols === 0 || rows === 0) {
        rafId = window.requestAnimationFrame(renderFrame);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 560;
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Deep Obsidian Terminal Backdrop
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle studio radial vignette glow behind subject
      const bgGlow = ctx.createRadialGradient(
        cssW * 0.5,
        cssH * 0.42,
        cssW * 0.04,
        cssW * 0.5,
        cssH * 0.46,
        cssW * 0.55
      );
      if (paletteRef.current === 'matrix') {
        bgGlow.addColorStop(0, 'rgba(16, 185, 129, 0.09)');
      } else if (paletteRef.current === 'cyber') {
        bgGlow.addColorStop(0, 'rgba(129, 140, 248, 0.11)');
      } else {
        bgGlow.addColorStop(0, 'rgba(232, 70, 124, 0.10)');
      }
      bgGlow.addColorStop(1, 'rgba(7, 9, 14, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, cssW, cssH);

      const cellW = cssW / cols;
      const cellH = cssH / rows;
      const fontSize = Math.max(7.2, Math.min(cellH * 1.16, cellW * 1.52));

      ctx.font = `600 ${fontSize.toFixed(1)}px ui-monospace, "SFMono-Regular", Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const charset = CHARSETS[charsetRef.current].chars;
      const charMaxIdx = charset.length - 1;
      const palette = paletteRef.current;
      const elapsedSec = (now - revealStartRef.current) / 1000;
      const revealProgress = clamp(elapsedSec / 2.25, 0, 1);

      // Eye blink & tracking math
      const eyeEnabled = eyeFxRef.current;
      let blinkAmount = 0; // 0 = open, 1 = closed
      if (eyeEnabled && revealProgress >= 0.95) {
        if (now >= nextBlinkAt) {
          blinkStartAt = now;
          nextBlinkAt = now + 3100 + Math.random() * 2600;
        }
        if (blinkStartAt > 0) {
          const dt = now - blinkStartAt;
          const blinkDur = 210;
          if (dt < blinkDur) {
            blinkAmount = Math.sin((dt / blinkDur) * Math.PI);
          } else {
            blinkStartAt = 0;
          }
        }
      }

      const crop = customPhotoRef.current ? CROP_PRESETS.full : CROP_PRESETS[framingRef.current];
      const leftEyeN = mapRawToCrop(eyesRawRef.current.leftEye, crop);
      const rightEyeN = mapRawToCrop(eyesRawRef.current.rightEye, crop);
      const eyeRx = framingRef.current === 'closeup' && !customPhotoRef.current ? 0.036 : 0.026;
      const eyeRy = framingRef.current === 'closeup' && !customPhotoRef.current ? 0.022 : 0.017;

      // Cursor tracking offset for eye pupils
      const ptr = pointerRef.current;
      const eyeCenterX = (leftEyeN.x + rightEyeN.x) * 0.5;
      const eyeCenterY = (leftEyeN.y + rightEyeN.y) * 0.5;
      const lookDx = ptr.active ? clamp((ptr.x - eyeCenterX) * 0.022, -0.011, 0.011) : Math.sin(now * 0.0009) * 0.004;
      const lookDy = ptr.active ? clamp((ptr.y - eyeCenterY) * 0.014, -0.006, 0.006) : Math.cos(now * 0.0007) * 0.002;

      const isHaniMode = charsetRef.current === 'hani';

      for (let y = 0; y < rows; y++) {
        const ny = (y + 0.5) / rows;
        const py = ny * cssH;

        for (let x = 0; x < cols; x++) {
          const nx = (x + 0.5) / cols;
          const cell = cells[y * cols + x];

          // Staggered top-to-bottom + center-out code compile reveal
          const waveThreshold = ny * 0.72 + Math.abs(nx - 0.5) * 0.28 + cell.phase * 0.14;
          if (revealProgress < waveThreshold - 0.14) continue;
          const isScrambling = revealProgress < waveThreshold + 0.04 && revealProgress < 1;

          // Subtle interactive mouse glow ripple
          let hoverBoost = 0;
          if (ptr.active) {
            const distCursor = Math.hypot(nx - ptr.x, ny - ptr.y);
            if (distCursor < 0.16) {
              hoverBoost = (1 - distCursor / 0.16) * 0.34;
            }
          }

          // Compute adjusted luminance with subject focus & contrast curve
          let effLum = Math.pow(clamp(cell.lum * 1.08, 0, 1), 0.92) * cell.focus + hoverBoost * 0.45;
          effLum = clamp(effLum, 0, 1);

          // Skip ultra-dark background noise for crisp clean silhouette
          if (effLum < 0.065 && !isScrambling) continue;

          let ch = '';
          let r = cell.r;
          let g = cell.g;
          let b = cell.b;
          let alpha = clamp(0.28 + cell.focus * 0.72 + hoverBoost * 0.3, 0.2, 1);

          // Check if inside left or right eye region for live blink + eye-tracking
          let inEye = false;
          if (eyeEnabled && !isScrambling) {
            const dlx = (nx - leftEyeN.x) / eyeRx;
            const dly = (ny - leftEyeN.y) / eyeRy;
            const drx = (nx - rightEyeN.x) / eyeRx;
            const dry = (ny - rightEyeN.y) / eyeRy;
            const inLeft = dlx * dlx + dly * dly <= 1.0;
            const inRight = drx * drx + dry * dry <= 1.0;

            if (inLeft || inRight) {
              inEye = true;
              const cxEye = inLeft ? leftEyeN.x : rightEyeN.x;
              const cyEye = inLeft ? leftEyeN.y : rightEyeN.y;

              if (blinkAmount > 0.25 && ny < cyEye - eyeRy * (1 - blinkAmount * 1.95)) {
                // Closing eyelid horizontal dash
                ch = blinkAmount > 0.7 ? '-' : '_';
                r = 210;
                g = 158;
                b = 148;
                alpha = 0.85;
              } else {
                // Pupil + bright sparkle catchlight that subtly follows cursor!
                const pupilDist = Math.hypot(
                  (nx - (cxEye + lookDx)) / (eyeRx * 0.42),
                  (ny - (cyEye + lookDy)) / (eyeRy * 0.52)
                );
                if (pupilDist < 0.55) {
                  // Bright specular glint inside eye
                  ch = '@';
                  r = 255;
                  g = 248;
                  b = 252;
                  alpha = 1;
                } else if (pupilDist < 0.98) {
                  ch = '0';
                  r = 58;
                  g = 36;
                  b = 42;
                  alpha = 0.95;
                } else {
                  const idx = clamp(Math.round(effLum * charMaxIdx), 1, charMaxIdx);
                  ch = charset[idx];
                  alpha = 0.96;
                }
              }
            }
          }

          if (!inEye) {
            if (isScrambling) {
              const sIdx = Math.floor((now * 0.025 + x * 7 + y * 13) % SCRAMBLE_POOL.length);
              ch = SCRAMBLE_POOL[sIdx];
              alpha = 0.95;
            } else if (isHaniMode) {
              // Spell "HANI" across the portrait with brightness-modulated weight
              const haniWord = 'HANI';
              if (effLum < 0.16) {
                ch = '·';
              } else {
                ch = haniWord[(x + y) % haniWord.length];
              }
            } else {
              const charIdx = clamp(Math.round(effLum * charMaxIdx), 0, charMaxIdx);
              ch = charset[charIdx];
              if (ch === ' ') continue;
            }
          }

          // Map color according to selected studio palette
          let fillStyle: string;
          if (isScrambling) {
            fillStyle =
              palette === 'matrix'
                ? 'rgba(110, 255, 180, 0.95)'
                : palette === 'cyber'
                  ? 'rgba(165, 180, 252, 0.95)'
                  : 'rgba(255, 222, 138, 0.96)';
          } else if (palette === 'true') {
            // Vivid studio-boosted original colors (plum hijab, warm skin, crisp white highlights)
            const lift = 1.18 + hoverBoost * 0.45;
            const rr = clamp(Math.round(r * lift + 14 * cell.focus), 20, 255);
            const gg = clamp(Math.round(g * lift + 10 * cell.focus), 20, 255);
            const bb = clamp(Math.round(b * lift + 14 * cell.focus), 24, 255);
            fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          } else if (palette === 'rosegold') {
            const t = effLum;
            const rr = clamp(Math.round(135 + t * 120), 0, 255);
            const gg = clamp(Math.round(45 + t * 175), 0, 255);
            const bb = clamp(Math.round(92 + t * 72), 0, 255);
            fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          } else if (palette === 'matrix') {
            const t = effLum;
            const rr = clamp(Math.round(20 + t * 125), 0, 255);
            const gg = clamp(Math.round(95 + t * 160), 0, 255);
            const bb = clamp(Math.round(50 + t * 110), 0, 255);
            fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          } else {
            // Cyber Violet & Cyan
            const t = effLum;
            const rr = clamp(Math.round(95 + t * 140), 0, 255);
            const gg = clamp(Math.round(70 + t * 165), 0, 255);
            const bb = clamp(Math.round(190 + t * 65), 0, 255);
            fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          }

          ctx.fillStyle = fillStyle;
          ctx.fillText(ch, nx * cssW, py);
        }
      }

      // Subtle crosshair cursor indicator inside terminal canvas (just like the reference reel!)
      if (ptr.active) {
        const cx = ptr.x * cssW;
        const cy = ptr.y * cssH;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 7, cy);
        ctx.lineTo(cx + 7, cy);
        ctx.moveTo(cx, cy - 7);
        ctx.lineTo(cx, cy + 7);
        ctx.stroke();
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [isLoaded]);

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
      active: true,
    };
  };

  const handleCanvasPointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (calibratingStep === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickNorm: NormalizedPoint = {
      x: clamp((e.clientX - rect.left) / rect.width, 0, 1),
      y: clamp((e.clientY - rect.top) / rect.height, 0, 1),
    };
    const crop = isCustomPhoto ? CROP_PRESETS.full : CROP_PRESETS[framing];
    const rawPt = mapCropToRaw(clickNorm, crop);

    if (calibratingStep === 1) {
      setEyesRaw((prev) => ({ ...prev, leftEye: rawPt }));
      setCalibratingStep(2);
      playPopSound();
    } else if (calibratingStep === 2) {
      setEyesRaw((prev) => ({ ...prev, rightEye: rawPt }));
      setCalibratingStep(0);
      setEyeFxEnabled(true);
      playPopSound();
      triggerConfetti(e.clientX, e.clientY, 55);
    }
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIsCustomPhoto(true);
        setPhotoSrc(reader.result);
        setCalibratingStep(1);
        setDownloadMsg('');
        playPopSound();
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleResetToHani = () => {
    setIsCustomPhoto(false);
    setEyesRaw(DEFAULT_HANI_EYES);
    setFraming('closeup');
    setCalibratingStep(0);
    setPhotoSrc(HANI_DEFAULT_PHOTO);
    setRevealSeed((s) => s + 1);
    playPopSound();
  };

  const handleDownloadPng = () => {
    const srcCanvas = canvasRef.current;
    if (!srcCanvas) return;

    const outW = 1080;
    const outH = 1240;
    const out = document.createElement('canvas');
    out.width = outW;
    out.height = outH;
    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#07090e';
    ctx.fillRect(0, 0, outW, outH);

    // Subtle rose-gold frame
    ctx.strokeStyle = 'rgba(240, 202, 114, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, outW - 56, outH - 56);

    // Draw portrait canvas centered
    const padX = 54;
    const drawW = outW - padX * 2;
    const drawH = Math.round((drawW * srcCanvas.height) / srcCanvas.width);
    const drawY = Math.max(54, Math.round((outH - 170 - drawH) / 2) + 20);
    ctx.drawImage(srcCanvas, padX, drawY, drawW, Math.min(drawH, outH - 210));

    // Clean studio footer credit
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f0ca72';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('15 DECEMBER  ·  REBUILT FROM CODE', outW / 2, outH - 110);

    ctx.fillStyle = '#fdf2f7';
    ctx.font = 'italic 600 44px "Playfair Display", Georgia, serif';
    ctx.fillText('Happy Birthday, Hani', outW / 2, outH - 58);

    const link = document.createElement('a');
    link.href = out.toDataURL('image/png');
    link.download = 'hani-code-portrait.png';
    link.click();

    playPopSound();
    triggerConfetti(window.innerWidth * 0.5, window.innerHeight * 0.35, 85);
    setDownloadMsg('HD Code Portrait download ho gaya — DP ya wallpaper laga sakti ho!');
    window.setTimeout(() => setDownloadMsg(''), 4200);
  };

  return (
    <section
      id="code-portrait"
      className="relative z-[2] max-w-[1040px] mx-auto px-5 py-12 sm:py-16 text-center"
    >
      <p
        className="text-xs font-semibold tracking-[0.24em] uppercase"
        style={{ color: 'var(--gold)' }}
      >
        Built From Code · Special For You
      </p>
      <h2 className="font-display text-3xl sm:text-5xl font-semibold mt-2 heading-accent-center text-balance">
        Hani in Living Code
      </h2>
      <p
        className="mt-4 max-w-xl mx-auto text-sm sm:text-base leading-relaxed"
        style={{ color: 'var(--muted)' }}
      >
        Tumhari photo ko asli programming se hazaaron glowing code characters mein rebuild kiya
        hai — cursor screen pe hilao aur live blinking &amp; eye-tracking dekho!
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadPhoto}
        className="hidden"
      />

      {/* Dark Studio Code Monitor Frame */}
      <div className="photo-frame max-w-[820px] mx-auto mt-8 rounded-3xl p-3 sm:p-4">
        <div
          className="relative w-full aspect-[4/3] sm:aspect-[16/12] rounded-2xl overflow-hidden select-none"
          style={{
            background: '#07090e',
            border: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {loadError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-white/75 text-sm">
              Photo load nahi hui — neeche se koi aur photo choose kar lo.
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              onPointerMove={handleCanvasPointerMove}
              onPointerLeave={handleCanvasPointerLeave}
              onClick={handleCanvasClick}
              aria-label="Interactive ASCII Code Portrait of Hani with live blinking and eye tracking"
              className={`w-full h-full block touch-none ${
                calibratingStep > 0 ? 'cursor-crosshair' : 'cursor-none'
              }`}
            />
          )}

          {/* Subtle Terminal Caption Bar at Bottom (inspired by the reel!) */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-black/75 border border-white/10 text-[11px] font-mono text-white/85 text-left">
            <span className="truncate">
              {calibratingStep === 1
                ? 'Calibration: Left eye (screen par left side) pe click karo...'
                : calibratingStep === 2
                  ? 'Calibration: Ab Right eye par click karo...'
                  : 'Photo compiled in live code. Move cursor for eye-tracking · Press C to calibrate eyes.'}
            </span>
            <span className="shrink-0 text-amber-300 font-semibold hidden sm:inline">
              {CHARSETS[charsetMode].label}
            </span>
          </div>
        </div>

        {/* Clean Studio Control Strip Below Canvas (Zero Canvas Occlusion) */}
        <div className="mt-4 px-1 flex flex-col gap-3">
          {/* Row 1: Character Style & Color Palette */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(CHARSETS) as CharsetMode[]).map((mode) => {
                const active = charsetMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setCharsetMode(mode);
                      playPopSound();
                    }}
                    className="rounded-full px-3 py-1.5 font-semibold cursor-pointer transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            background: 'linear-gradient(100deg, var(--rose), var(--vio))',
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
                    {CHARSETS[mode].label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(PALETTES) as PaletteMode[]).map((pMode) => {
                const active = paletteMode === pMode;
                return (
                  <button
                    key={pMode}
                    type="button"
                    onClick={() => {
                      setPaletteMode(pMode);
                      playPopSound();
                    }}
                    className="rounded-full px-3 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                    style={
                      active
                        ? {
                            background: 'var(--card-strong)',
                            color: 'var(--rose)',
                            border: '1px solid var(--rose)',
                          }
                        : {
                            background: 'var(--surface)',
                            color: 'var(--muted)',
                            border: '1px solid var(--line)',
                          }
                    }
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: PALETTES[pMode].swatch }}
                      aria-hidden="true"
                    />
                    {PALETTES[pMode].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Interactive Utility Buttons */}
          <div
            className="pt-3 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{ borderTop: '1px solid var(--line)' }}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setRevealSeed((s) => s + 1);
                  playPopSound();
                }}
                className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" style={{ color: 'var(--rose)' }} />
                Replay Reveal
              </button>

              {!isCustomPhoto && (
                <button
                  type="button"
                  onClick={() => setFraming((f) => (f === 'closeup' ? 'full' : 'closeup'))}
                  className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  {framing === 'closeup' ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5" />
                      Full Portrait
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5" />
                      Close-Up Face
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setEyeFxEnabled((v) => !v)}
                className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{ color: eyeFxEnabled ? 'var(--rose)' : 'var(--muted)' }}
              >
                {eyeFxEnabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {eyeFxEnabled ? 'Eye Tracking: On' : 'Eye Tracking: Off'}
              </button>

              <button
                type="button"
                onClick={() => setCalibratingStep((s) => (s > 0 ? 0 : 1))}
                className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={calibratingStep > 0 ? { color: 'var(--gold)', borderColor: 'var(--gold)' } : undefined}
              >
                <Crosshair className="w-3.5 h-3.5" />
                {calibratingStep > 0 ? 'Cancel Calibrate' : 'Calibrate Eyes'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                Aur Photo Try Karo
              </button>

              {isCustomPhoto && (
                <button
                  type="button"
                  onClick={handleResetToHani}
                  className="btn-ghost rounded-full px-3.5 py-1.5 font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  style={{ color: 'var(--rose)' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Hani Wapas Lao
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Primary Action: Download HD Code Portrait */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="btn-primary rounded-full px-8 py-3.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Download Code Portrait (HD)
        </button>

        <button
          type="button"
          onClick={() => {
            setCharsetMode((prev) => (prev === 'hani' ? 'classic' : 'hani'));
            setRevealSeed((s) => s + 1);
            playPopSound();
          }}
          className="btn-ghost rounded-full px-6 py-3.5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" style={{ color: 'var(--gold)' }} />
          {charsetMode === 'hani' ? 'Classic Code View' : '“H A N I” Letters Mein Dekho'}
        </button>
      </div>

      {downloadMsg && (
        <p className="animate-pop-in mt-4 text-xs sm:text-sm font-semibold" style={{ color: 'var(--gold)' }}>
          {downloadMsg}
        </p>
      )}
    </section>
  );
};
