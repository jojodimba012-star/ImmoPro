import React, { useEffect, useRef, useState } from 'react';
import { Download, Play, RotateCcw, X } from 'lucide-react';
import { OFFICIAL_LOGO_URL } from '../../data/seedData';
import { BrandLogo } from '../BrandAssets';

interface VideoDownloadModalProps {
  open: boolean;
  onClose: () => void;
}

const SLIDES = [
  {
    title: 'ImmoPro Congo',
    subtitle: 'Gérez vos maisons, immeubles et appartements facilement',
    accent: 'Brazzaville · Pointe-Noire · République du Congo',
  },
  {
    title: 'Tout votre patrimoine en main',
    subtitle: 'Immeubles, villas, studios, locataires, loyers et réparations',
    accent: 'Tableau de bord clair en Francs CFA',
  },
  {
    title: 'Application gratuite : 0 FCFA',
    subtitle: 'Installation simple dès 15.000 FCFA — Offerte avec l’Abonnement Annuel',
    accent: 'Paiement par Airtel Money / MTN MoMo',
  },
];

function drawSlideFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  logoImg: HTMLImageElement | null
) {
  // Crisp white luxury background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  // Subtle top burgundy & gold border bars
  ctx.fillStyle = '#6B0F1A';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillStyle = '#B8964A';
  ctx.fillRect(0, 14, w, 4);

  // Bottom bar
  ctx.fillStyle = '#6B0F1A';
  ctx.fillRect(0, h - 54, w, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Fait au Congo, pour les propriétaires du Congo', w / 2, h - 20);

  // Determine active slide
  const slideIdx = Math.min(SLIDES.length - 1, Math.floor(progress * SLIDES.length));
  const slide = SLIDES[slideIdx];
  const localT = (progress * SLIDES.length) % 1;
  const alpha = localT < 0.12 ? localT / 0.12 : localT > 0.88 ? (1 - localT) / 0.12 : 1;

  // Draw official logo centered above text
  if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
    const logoH = 220;
    const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
    const logoW = logoH * ratio;
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.drawImage(logoImg, (w - logoW) / 2, 74, logoW, logoH);
    ctx.restore();
  }

  // Congo flag miniature top-right
  const fx = w - 94;
  const fy = 40;
  ctx.save();
  ctx.fillStyle = '#009543';
  ctx.fillRect(fx, fy, 60, 40);
  ctx.fillStyle = '#FBDE4A';
  ctx.beginPath();
  ctx.moveTo(fx, fy + 40);
  ctx.lineTo(fx + 40, fy);
  ctx.lineTo(fx + 60, fy);
  ctx.lineTo(fx + 60, fy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#DC241F';
  ctx.beginPath();
  ctx.moveTo(fx + 60, fy);
  ctx.lineTo(fx + 60, fy + 40);
  ctx.lineTo(fx + 20, fy + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Animated slide copy
  ctx.save();
  ctx.globalAlpha = Math.max(0.15, Math.min(1, alpha));
  ctx.textAlign = 'center';

  // Decorative gold hairline
  ctx.fillStyle = '#B8964A';
  ctx.fillRect(w / 2 - 90, 326, 180, 2);

  ctx.fillStyle = '#6B0F1A';
  ctx.font = 'bold 54px "Playfair Display", Georgia, serif';
  ctx.fillText(slide.title, w / 2, 398);

  ctx.fillStyle = '#241719';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(slide.subtitle, w / 2, 462);

  ctx.fillStyle = '#B8964A';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(slide.accent, w / 2, 520);
  ctx.restore();

  // Progress bar above footer
  ctx.fillStyle = '#EAE3E4';
  ctx.fillRect(140, h - 98, w - 280, 6);
  ctx.fillStyle = '#6B0F1A';
  ctx.fillRect(140, h - 98, (w - 280) * progress, 6);
}

export const VideoDownloadModal: React.FC<VideoDownloadModalProps> = ({ open, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'playing' | 'recording' | 'done'>('idle');
  const [downloadNote, setDownloadNote] = useState('');
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setStatus('idle');
      setDownloadNote('');
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = OFFICIAL_LOGO_URL;
    logoRef.current = img;

    const renderInitial = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawSlideFrame(ctx, canvas.width, canvas.height, 0.05, img);
    };

    img.onload = renderInitial;
    renderInitial();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [open]);

  if (!open) return null;

  const playPreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setStatus('playing');
    const duration = 6000;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      drawSlideFrame(ctx, canvas.width, canvas.height, p, logoRef.current);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setStatus('idle');
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const recordAndDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setDownloadNote("Votre navigateur ne permet pas l'export vidéo automatique. Essayez avec Chrome.");
      return;
    }

    setStatus('recording');
    setDownloadNote('');

    const preferredTypes = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
    const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ImmoPro-Congo-Presentation.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setStatus('done');
      setDownloadNote(
        ext === 'mp4'
          ? 'Vidéo MP4 téléchargée avec succès.'
          : 'Vidéo générée et téléchargée (format compatible WebM).'
      );
    };

    recorder.start();
    const duration = 6000;
    const start = performance.now();

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      drawSlideFrame(ctx, canvas.width, canvas.height, p, logoRef.current);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => recorder.stop(), 150);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
      <div
        className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-title"
      >
        <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <h2 id="video-modal-title" className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
            Vidéo de présentation ImmoPro Congo
          </h2>
          <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD]">
            Prévisualisez puis téléchargez la vidéo officielle pour la partager sur WhatsApp ou vos réseaux.
          </p>

          <div className="mt-4 overflow-hidden rounded-xl border border-[#EAE3E4] bg-[#FAF9F7] dark:border-[#561A22]">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="aspect-video w-full"
            />
          </div>

          {downloadNote && (
            <p className="mt-3 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">{downloadNote}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={playPreview}
              disabled={status === 'recording' || status === 'playing'}
              className="inline-flex items-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-sm font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-white dark:hover:bg-[#4E141D] disabled:opacity-50 cursor-pointer"
            >
              {status === 'playing' ? <RotateCcw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              Lire l&apos;aperçu
            </button>

            <button
              type="button"
              onClick={recordAndDownload}
              disabled={status === 'recording'}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              {status === 'recording' ? 'Génération en cours (6 s)...' : 'Télécharger la vidéo (MP4)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
