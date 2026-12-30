import React, { useState } from 'react';
import { OFFICIAL_LOGO_URL } from '../data/seedData';
import type { PropertyType } from '../types';

/**
 * Crisp inline Congo-Brazzaville flag (Republic of the Congo)
 * Ensures the tricolor diagonal flag displays sharply on every OS/browser.
 */
export const CongoFlag: React.FC<{ className?: string }> = ({ className = 'w-5 h-3.5' }) => (
  <svg
    viewBox="0 0 3 2"
    className={`inline-block shrink-0 rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] ${className}`}
    role="img"
    aria-label="Drapeau de la République du Congo"
  >
    <path d="M0 0h3v2H0z" fill="#009543" />
    <path d="M0 2L2 0h1v2z" fill="#FBDE4A" />
    <path d="M3 0v2H1z" fill="#DC241F" />
  </svg>
);

/**
 * Subtle diagonal mosaic watermark placed behind all pages.
 * 0.05 opacity, strictly non-interactive so it never interferes with reading or clicks.
 */
export const Watermark: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none opacity-[0.05]"
  >
    <div className="absolute -inset-[45%] flex -rotate-[28deg] flex-col justify-center gap-16 sm:gap-20">
      {Array.from({ length: 16 }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className={`flex shrink-0 items-center justify-around gap-12 sm:gap-20 ${
            rowIdx % 2 === 1 ? 'translate-x-24 sm:translate-x-36' : ''
          }`}
        >
          {Array.from({ length: 10 }).map((__, colIdx) => (
            <span
              key={colIdx}
              className="font-display shrink-0 whitespace-nowrap text-base font-semibold tracking-wider text-[#8A1C2A] dark:text-white sm:text-xl"
            >
              ImmoPro Congo 🇨🇬
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

/**
 * Subtle 0.05 diagonal watermark clipped inside modal preview cards (receipts, contracts, listings).
 */
export const ModalWatermark: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-[0.05] select-none"
  >
    <div className="absolute -inset-[40%] flex -rotate-[28deg] flex-col justify-center gap-12">
      {Array.from({ length: 10 }).map((_, r) => (
        <div key={r} className="flex items-center justify-around gap-10">
          {Array.from({ length: 6 }).map((__, c) => (
            <span
              key={c}
              className="font-display whitespace-nowrap text-sm font-semibold text-[#8A1C2A] dark:text-white"
            >
              ImmoPro Congo 🇨🇬
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);

/**
 * Official user-provided ImmoPro Congo logo.
 * Never substitute or generate a different logo.
 */
export const BrandLogo: React.FC<{
  className?: string;
  size?: 'sm' | 'owner' | 'header' | 'md' | 'hero' | 'lg' | 'xl';
  showFlag?: boolean;
}> = ({ className = '', size = 'md', showFlag = false }) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses: Record<NonNullable<typeof size>, string> = {
    sm: 'h-10 w-auto',
    owner: 'h-[60px] w-auto',
    header: 'h-[70px] w-auto',
    md: 'h-14 w-auto',
    hero: 'w-[320px] max-w-full sm:w-[420px] h-auto',
    lg: 'h-24 w-auto',
    xl: 'h-36 sm:h-44 w-auto',
  };

  if (imgError) {
    return (
      <span className={`font-display font-bold text-[#6B0F1A] dark:text-white tracking-tight whitespace-nowrap ${className}`}>
        ImmoPro Congo {showFlag && <CongoFlag className="ml-1.5 w-4 h-3 align-middle" />}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center gap-2 ${
        size === 'hero'
          ? 'max-w-full dark:rounded-2xl dark:bg-white dark:px-4 dark:py-2'
          : 'shrink-0 dark:rounded-xl dark:bg-white dark:px-2 dark:py-1'
      } ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_URL}
        alt="ImmoPro Congo"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${sizeClasses[size]} object-contain select-none mix-blend-multiply dark:mix-blend-normal`}
      />
      {showFlag && <CongoFlag className="w-5 h-3.5" />}
    </span>
  );
};

/**
 * Tasteful architectural SVG fallback illustration for properties
 * when no custom photo has been uploaded by the owner.
 */
export const PropertyVisual: React.FC<{
  type: PropertyType;
  name: string;
  photoDataUrl?: string;
  className?: string;
}> = ({ type, name, photoDataUrl, className = 'h-44 w-full' }) => {
  const [failed, setFailed] = useState(false);

  if (photoDataUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#FAF9F7] ${className}`}>
        <img
          src={photoDataUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#FAF9F7] via-[#F5EFEF] to-[#EFE6E0] ${className}`}
      aria-label={`Illustration architecturale de ${name}`}
    >
      {/* Subtle luxury architectural elevation lines */}
      <svg
        viewBox="0 0 320 180"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Horizon gold hairline */}
        <line x1="20" y1="152" x2="300" y2="152" stroke="#B8964A" strokeWidth="1" strokeOpacity="0.6" />
        <line x1="40" y1="156" x2="280" y2="156" stroke="#6B0F1A" strokeWidth="0.6" strokeOpacity="0.25" />

        {type === 'Immeuble' && (
          <g>
            {/* Main modern tower */}
            <rect x="115" y="34" width="90" height="118" fill="#6B0F1A" fillOpacity="0.92" />
            <rect x="78" y="68" width="42" height="84" fill="#4A0911" fillOpacity="0.9" />
            <rect x="200" y="54" width="42" height="98" fill="#8A1C2A" fillOpacity="0.88" />
            {/* Gold cornice accents */}
            <line x1="115" y1="34" x2="205" y2="34" stroke="#B8964A" strokeWidth="2" />
            <line x1="78" y1="68" x2="120" y2="68" stroke="#B8964A" strokeWidth="1.5" />
            <line x1="200" y1="54" x2="242" y2="54" stroke="#B8964A" strokeWidth="1.5" />
            {/* Windows grid */}
            {[48, 68, 88, 108, 128].map((y) => (
              <g key={y}>
                <rect x="128" y={y} width="16" height="10" fill="#FAF6ED" fillOpacity="0.88" />
                <rect x="152" y={y} width="16" height="10" fill="#FAF6ED" fillOpacity="0.68" />
                <rect x="176" y={y} width="16" height="10" fill="#FAF6ED" fillOpacity="0.88" />
              </g>
            ))}
            {[82, 102, 122].map((y) => (
              <rect key={`l-${y}`} x="88" y={y} width="22" height="8" fill="#FAF6ED" fillOpacity="0.7" />
            ))}
            {[68, 88, 108, 128].map((y) => (
              <rect key={`r-${y}`} x="210" y={y} width="22" height="8" fill="#FAF6ED" fillOpacity="0.75" />
            ))}
            {/* Rooftop flag */}
            <line x1="160" y1="12" x2="160" y2="34" stroke="#B8964A" strokeWidth="1.5" />
            <rect x="160" y="12" width="18" height="12" fill="#009543" />
            <polygon points="160,24 172,12 178,12 178,24" fill="#FBDE4A" />
            <polygon points="178,12 178,24 166,24" fill="#DC241F" />
          </g>
        )}

        {type === 'Villa' && (
          <g>
            {/* Luxury villa volume */}
            <rect x="64" y="88" width="192" height="64" fill="#FFFFFF" stroke="#6B0F1A" strokeWidth="1.4" />
            <rect x="92" y="54" width="128" height="36" fill="#6B0F1A" fillOpacity="0.93" />
            <rect x="52" y="84" width="216" height="6" fill="#B8964A" />
            <rect x="82" y="50" width="148" height="5" fill="#B8964A" />
            {/* Panoramic glass doors */}
            <rect x="112" y="64" width="38" height="20" fill="#FAF6ED" />
            <rect x="160" y="64" width="44" height="20" fill="#FAF6ED" fillOpacity="0.85" />
            <rect x="84" y="102" width="54" height="50" fill="#6B0F1A" fillOpacity="0.14" stroke="#6B0F1A" strokeWidth="0.9" />
            <rect x="148" y="102" width="40" height="50" fill="#6B0F1A" fillOpacity="0.88" />
            <rect x="198" y="102" width="40" height="30" fill="#FAF6ED" stroke="#6B0F1A" strokeWidth="0.9" />
          </g>
        )}

        {type === 'Maison normale' && (
          <g>
            <polygon points="160,44 74,94 246,94" fill="#6B0F1A" />
            <polygon points="160,50 86,94 234,94" fill="#4A0911" fillOpacity="0.8" />
            <rect x="88" y="94" width="144" height="58" fill="#FFFFFF" stroke="#6B0F1A" strokeWidth="1.4" />
            <line x1="74" y1="94" x2="246" y2="94" stroke="#B8964A" strokeWidth="2" />
            {/* Door & windows */}
            <rect x="144" y="110" width="32" height="42" fill="#6B0F1A" />
            <circle cx="170" cy="132" r="2" fill="#B8964A" />
            <rect x="104" y="108" width="28" height="24" fill="#FAF6ED" stroke="#6B0F1A" strokeWidth="1" />
            <rect x="188" y="108" width="28" height="24" fill="#FAF6ED" stroke="#6B0F1A" strokeWidth="1" />
          </g>
        )}

        {type === 'Studio' && (
          <g>
            <rect x="92" y="64" width="136" height="88" fill="#6B0F1A" fillOpacity="0.9" />
            <rect x="84" y="58" width="152" height="7" fill="#B8964A" />
            <rect x="110" y="78" width="44" height="30" fill="#FAF6ED" />
            <rect x="166" y="78" width="44" height="30" fill="#FAF6ED" fillOpacity="0.82" />
            <rect x="110" y="116" width="44" height="36" fill="#4A0911" />
            <rect x="166" y="118" width="44" height="22" fill="#FAF6ED" fillOpacity="0.9" />
          </g>
        )}
      </svg>
      <div className="pointer-events-none absolute top-3 right-3 text-[11px] font-medium tracking-wide text-[#6B0F1A]/80">
        {type}
      </div>
    </div>
  );
};
