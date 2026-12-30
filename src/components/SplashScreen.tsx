import React, { useEffect } from 'react';
import { BrandLogo, CongoFlag } from './BrandAssets';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1450);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 dark:bg-[#2A0A0E]"
      role="status"
      aria-label="Chargement d'ImmoPro Congo"
    >
      <div className="flex flex-col items-center text-center animate-fade-in-soft">
        <BrandLogo size="xl" />
        <div className="mt-5 flex items-center gap-2.5 text-sm font-medium tracking-wide text-[#635054] dark:text-[#E8DADD]">
          <CongoFlag className="w-5 h-3.5" />
          <span>République du Congo</span>
          <span aria-hidden="true" className="text-[#B8964A] dark:text-[#D4BE8A]">·</span>
          <span>Gestion Immobilière</span>
        </div>

        <div className="mt-8 h-[2px] w-52 overflow-hidden rounded-full bg-[#EAE3E4] dark:bg-[#561A22]">
          <div className="h-full w-full bg-gradient-to-r from-[#6B0F1A] via-[#B8964A] to-[#6B0F1A] dark:from-[#8A1C2A] dark:via-[#D4BE8A] dark:to-[#8A1C2A] animate-splash-bar" />
        </div>

        <button
          type="button"
          onClick={onFinish}
          className="mt-6 text-xs font-medium text-[#6B0F1A]/80 underline-offset-4 hover:text-[#6B0F1A] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40 cursor-pointer dark:text-[#D4BE8A] dark:hover:text-white"
        >
          Entrer directement
        </button>
      </div>
    </div>
  );
};
