import React, { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  DoorOpen,
  Download,
  FileText,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Users,
  Users2,
  Wrench,
  X,
} from 'lucide-react';
import type { OwnerSection } from '../../types';
import { BrandLogo, CongoFlag } from '../BrandAssets';

interface OwnerLayoutProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  activeSection: OwnerSection;
  onSelectSection: (section: OwnerSection) => void;
  onBackHome: () => void;
  onResetData: () => void;
  onBackupData: () => void;
  lateRentsCount: number;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: OwnerSection;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
  { id: 'properties', label: 'Mes Propriétés', icon: Building2 },
  { id: 'apartments', label: 'Mes Appartements', icon: DoorOpen },
  { id: 'tenants', label: 'Mes Locataires', icon: Users },
  { id: 'rents', label: 'Loyers', icon: FileText },
  { id: 'repairs', label: 'Dépenses / Réparations', icon: Wrench },
  { id: 'agents', label: 'Mes Agents', icon: Briefcase },
  { id: 'owners', label: 'Multi-Propriétaires', icon: Users2 },
  { id: 'calendar', label: 'Calendrier', icon: CalendarDays },
];

export const OwnerLayout: React.FC<OwnerLayoutProps> = ({
  theme,
  onToggleTheme,
  activeSection,
  onSelectSection,
  onBackHome,
  onResetData,
  onBackupData,
  lateRentsCount,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const currentLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Tableau de bord';

  const handleNav = (id: OwnerSection) => {
    onSelectSection(id);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white/95 dark:bg-[#3D0F16]/95">
      {/* Official Logo in Owner Workspace — 60px high */}
      <div className="flex items-center justify-between border-b border-[#EAE3E4] px-5 py-4 dark:border-[#561A22]">
        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center cursor-pointer focus-visible:outline-none"
          aria-label="Retour à l'accueil ImmoPro Congo"
        >
          <BrandLogo size="owner" />
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] lg:hidden cursor-pointer"
          aria-label="Fermer le menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center gap-2 px-5 pt-4 pb-2 text-xs font-medium text-[#B8964A] dark:text-[#D4BE8A]">
        <CongoFlag className="w-4 h-2.5" />
        <span>Espace Propriétaire</span>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2" aria-label="Menu Espace Propriétaire">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#6B0F1A] text-white dark:bg-[#8A1C2A]'
                  : 'text-[#635054] hover:bg-[#FBF2F3] hover:text-[#6B0F1A] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'rents' && lateRentsCount > 0 && (
                <span
                  className={`text-xs font-semibold tabular-nums ${
                    active ? 'text-[#FAF6ED]' : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                  }`}
                >
                  {lateRentsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom utility actions */}
      <div className="border-t border-[#EAE3E4] p-4 space-y-2 dark:border-[#561A22]">
        <button
          type="button"
          onClick={onBackupData}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          Sauvegarder mes données
        </button>
        <p className="text-[10px] leading-snug text-[#635054] text-center dark:text-[#E8DADD]">
          Vos données sont sauvegardées, même si votre téléphone se casse, vous ne perdez rien
        </p>

        <button
          type="button"
          onClick={onBackHome}
          className="flex w-full items-center gap-2.5 rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à l&apos;accueil
        </button>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3.5 py-2 text-xs font-medium text-[#635054] transition-colors hover:bg-[#FAF9F7] hover:text-[#241719] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Réinitialiser l&apos;exemple
          </button>
        ) : (
          <div className="rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] p-2.5 text-xs dark:border-[#561A22] dark:bg-[#2A0A0E]">
            <p className="font-medium text-[#241719] dark:text-white">Restaurer les données de Brazzaville ?</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetData();
                  setConfirmReset(false);
                }}
                className="flex-1 rounded bg-[#6B0F1A] py-1.5 font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
              >
                Oui
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 rounded border border-[#EAE3E4] bg-white py-1.5 font-medium text-[#635054] dark:border-[#561A22] dark:bg-[#3D0F16] dark:text-[#E8DADD] cursor-pointer"
              >
                Non
              </button>
            </div>
          </div>
        )}

        <div className="pt-2 text-center text-[11px] text-[#635054] dark:text-[#E8DADD]">
          <CongoFlag className="mr-1.5 w-3.5 h-2.5 align-middle" />
          Fait au Congo, pour les propriétaires du Congo
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-[#241719] dark:bg-transparent dark:text-white">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#EAE3E4] lg:block dark:border-[#561A22]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#241719]/50"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#EAE3E4] bg-white/95 px-4 backdrop-blur-sm sm:px-8 dark:border-[#561A22] dark:bg-[#2A0A0E]/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-[#EAE3E4] p-2 text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#561A22] dark:text-[#D4BE8A] dark:hover:bg-[#3D0F16] lg:hidden cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="hidden text-[#635054] dark:text-[#E8DADD] sm:inline">Espace Propriétaire</span>
              <span className="hidden text-[#B8964A] dark:text-[#D4BE8A] sm:inline">/</span>
              <span className="font-display text-lg font-bold text-[#6B0F1A] dark:text-white truncate">
                {currentLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden items-center gap-1.5 text-xs font-medium text-[#635054] dark:text-[#E8DADD] sm:inline-flex mr-1">
              <CongoFlag className="w-4 h-3" />
              Brazzaville
            </span>
            <button
              type="button"
              onClick={onBackHome}
              className="rounded-lg border border-[#6B0F1A] px-3.5 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:text-white dark:hover:bg-[#8A1C2A] whitespace-nowrap cursor-pointer"
            >
              Voir les tarifs
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAE3E4] bg-white text-sm transition-colors hover:bg-[#FBF2F3] dark:border-[#561A22] dark:bg-[#3D0F16] dark:hover:bg-[#4E141D] cursor-pointer"
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </header>

        <div className="border-b border-[#EAE3E4]/70 bg-[#FAF6ED]/80 px-4 py-1 text-center text-[11px] font-medium text-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16]/80 dark:text-[#D4BE8A]">
          Mode Hors-Connexion disponible - Vous pouvez utiliser l&apos;application même sans internet
        </div>

        <main className="flex-1 p-4 sm:p-8">
          <div className="mx-auto max-w-6xl animate-fade-in-soft">{children}</div>
        </main>
      </div>
    </div>
  );
};
