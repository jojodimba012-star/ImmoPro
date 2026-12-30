import React from 'react';
import { CheckCircle2, Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { BrandLogo, CongoFlag } from '../BrandAssets';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ open, onClose }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-modal-title"
      >
        <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
          <BrandLogo size="sm" />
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
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B8964A] dark:text-[#D4BE8A]">
            <CongoFlag className="w-4 h-2.5" />
            <span>0 FCFA · Application gratuite</span>
          </div>
          <h2 id="install-modal-title" className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
            Installer ImmoPro Congo sur votre téléphone
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#635054] dark:text-[#E8DADD]">
            Installez ImmoPro sur votre écran d&apos;accueil comme WhatsApp. Accès rapide, fluide et gratuit.
          </p>

          {isInstalled ? (
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-[#EAE3E4] bg-[#F0FDF4] p-4 text-sm font-medium text-[#15803D] dark:border-[#14532D] dark:bg-[#14532D]/30 dark:text-[#4ADE80]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>ImmoPro Congo est déjà installé sur cet appareil.</span>
            </div>
          ) : isInstallable ? (
            <button
              type="button"
              onClick={async () => {
                await install();
                onClose();
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Installer maintenant (0 FCFA)
            </button>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7] p-4 dark:border-[#561A22] dark:bg-[#2A0A0E]">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">
                  <Smartphone className="h-4 w-4" />
                  <span>{isIOS ? 'Sur iPhone / iPad (Safari)' : 'Sur Android (Chrome)'}</span>
                </div>
                {isIOS ? (
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#241719] dark:text-[#F5ECEE]">
                    <li>
                      1. Appuyez sur le bouton <Share className="inline h-3.5 w-3.5 text-[#6B0F1A] dark:text-[#D4BE8A]" /> <strong>Partager</strong> en bas de Safari.
                    </li>
                    <li>
                      2. Faites défiler puis choisissez <strong>Sur l&apos;écran d&apos;accueil</strong>.
                    </li>
                    <li>
                      3. Appuyez sur <strong>Ajouter</strong> : l&apos;icône ImmoPro Congo apparaît immédiatement.
                    </li>
                  </ol>
                ) : (
                  <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#241719] dark:text-[#F5ECEE]">
                    <li>1. Ouvrez le menu <strong>⋮</strong> en haut à droite de votre navigateur Chrome.</li>
                    <li>2. Appuyez sur <strong>Installer l&apos;application</strong> ou <strong>Ajouter à l&apos;écran d&apos;accueil</strong>.</li>
                    <li>3. Confirmez : ImmoPro Congo s&apos;ouvre désormais comme WhatsApp.</li>
                  </ol>
                )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-lg border border-[#EAE3E4] py-2.5 text-sm font-medium text-[#635054] hover:bg-[#FAF9F7] dark:border-[#561A22] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};
