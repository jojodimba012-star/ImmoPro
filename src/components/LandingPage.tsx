import React from 'react';
import {
  ArrowRight,
  Building2,
  Download,
  FileText,
  Home,
  LayoutDashboard,
  Phone,
  PlayCircle,
  Users,
  Wrench,
} from 'lucide-react';
import type { ImmoDataState } from '../types';
import { formatFCFA } from '../utils/format';
import { BrandLogo, CongoFlag } from './BrandAssets';
import { BillingChoice, PlanChoice, PricingSection } from './PricingSection';

interface LandingPageProps {
  data: ImmoDataState;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenOwnerSpace: () => void;
  onOpenTenantSpace: () => void;
  onOpenSuperAdmin: () => void;
  onRequestSubscription: (plan?: PlanChoice, cycle?: BillingChoice) => void;
  onDownloadApp: () => void;
  onDownloadVideo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  data,
  theme,
  onToggleTheme,
  onOpenOwnerSpace,
  onOpenTenantSpace,
  onOpenSuperAdmin,
  onRequestSubscription,
  onDownloadApp,
  onDownloadVideo,
}) => {
  const totalProperties = data.properties.length;
  const occupiedCount = data.apartments.filter((a) => a.status === 'Occupé').length;
  const freeCount = data.apartments.filter((a) => a.status === 'Libre').length;
  const paidThisMonth = data.rents
    .filter((r) => r.status === 'Payé')
    .reduce((sum, r) => sum + r.amount, 0);
  const lateCount = data.rents.filter((r) => r.status === 'En retard').length;

  return (
    <div className="min-h-screen bg-transparent text-[#241719] dark:text-white">
      {/* Subtle Offline Availability Bar */}
      <div className="border-b border-[#EAE3E4]/70 bg-[#FAF6ED]/85 px-4 py-1.5 text-center text-[11px] font-medium text-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16]/85 dark:text-[#D4BE8A]">
        Mode Hors-Connexion disponible - Vous pouvez utiliser l&apos;application même sans internet
      </div>

      {/* TOP BAR CONTRACT: Plain burgundy brand text + nav links + theme toggle & primary button */}
      <header className="sticky top-0 z-30 border-b border-[#EAE3E4] bg-white/95 backdrop-blur-sm dark:border-[#561A22] dark:bg-[#2A0A0E]/95">
        <div className="mx-auto flex h-16 sm:h-[72px] max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-8">
          <a
            href="#accueil"
            className="font-display text-base font-bold tracking-tight text-[#6B0F1A] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40 rounded sm:text-xl"
            aria-label="ImmoPro Congo Accueil"
          >
            ImmoPro Congo 🇨🇬
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#635054] dark:text-[#E8DADD]"
            aria-label="Navigation principale"
          >
            <a href="#accueil" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">
              Accueil
            </a>
            <a href="#fonctionnalites" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">
              Fonctionnalités
            </a>
            <a href="#tarifs" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">
              Nos Tarifs
            </a>
            <a href="#contact" className="whitespace-nowrap shrink-0 transition-colors hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2.5">
            <button
              type="button"
              onClick={onOpenOwnerSpace}
              className="shrink-0 rounded-lg bg-[#6B0F1A] px-2.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40 sm:px-5 sm:text-sm"
            >
              Espace Propriétaire
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
              title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAE3E4] bg-white text-sm transition-colors hover:bg-[#FBF2F3] dark:border-[#561A22] dark:bg-[#3D0F16] dark:hover:bg-[#4E141D] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4BE8A] sm:h-9 sm:w-9 sm:text-base"
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section id="accueil" className="relative bg-transparent pt-6 pb-14 sm:pt-8 sm:pb-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            {/* Official large centered logo right beneath the header */}
            <div className="mb-8 flex w-full flex-col items-center justify-center text-center sm:mb-10">
              <BrandLogo size="hero" />
              <div className="mt-3 flex items-center gap-2 text-xs font-medium text-[#635054] dark:text-[#E8DADD]">
                <CongoFlag className="w-5 h-3.5" />
                <span>Brazzaville · Pointe-Noire</span>
              </div>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
              {/* Left Content Column */}
              <div className="flex flex-col items-center text-center justify-center lg:col-span-7">
                <h1 className="font-display text-[clamp(2.15rem,4.2vw,3.5rem)] font-bold leading-[1.12] tracking-tight text-[#6B0F1A] dark:text-white text-balance">
                  Gérez vos maisons, immeubles et appartements facilement
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#635054] dark:text-[#E8DADD] sm:text-lg">
                  ImmoPro Congo centralise vos propriétés, vos locataires, vos encaissements de loyers et vos réparations dans un espace clair, pensé pour les propriétaires exigeants du Congo.
                </p>

                {/* Primary & Secondary Action Buttons requested */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onRequestSubscription('Pro', 'Annuel')}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#6B0F1A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40"
                  >
                    Faire une demande d&apos;abonnement
                  </button>

                  <button
                    type="button"
                    onClick={onDownloadApp}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-5 py-3 text-sm font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-white dark:hover:bg-[#4E141D] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40"
                  >
                    <Download className="h-4 w-4" />
                    Télécharger l&apos;Application
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={onDownloadVideo}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] px-4 py-2 text-sm font-medium text-[#241719] transition-colors hover:border-[#B8964A] hover:text-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16] dark:text-white dark:hover:border-[#D4BE8A] whitespace-nowrap cursor-pointer"
                  >
                    <PlayCircle className="h-4 w-4 text-[#6B0F1A] dark:text-[#D4BE8A]" />
                    Télécharger la vidéo (MP4)
                  </button>

                  <button
                    type="button"
                    onClick={onOpenOwnerSpace}
                    className="inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#6B0F1A] underline-offset-4 transition-colors hover:text-[#4A0911] hover:underline dark:text-[#D4BE8A] dark:hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    Ouvrir l&apos;espace Propriétaire
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={onOpenTenantSpace}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#B8964A] bg-white px-4 py-2 text-sm font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FAF6ED] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D] whitespace-nowrap cursor-pointer"
                  >
                    Espace Locataire
                  </button>
                </div>
              </div>

              {/* Right Column: Elegant Luxury Portfolio Preview */}
              <div className="flex flex-col justify-between rounded-2xl border border-[#EAE3E4] bg-[#FAF9F7]/90 p-6 sm:p-8 lg:col-span-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
                <div>
                  <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                    <div>
                      <p className="text-xs font-medium text-[#B8964A] dark:text-[#D4BE8A]">Aperçu en direct</p>
                      <h2 className="mt-0.5 font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                        Portefeuille de Brazzaville
                      </h2>
                    </div>
                    <CongoFlag className="w-6 h-4" />
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-white p-4 border border-[#EAE3E4] dark:border-[#561A22] dark:bg-[#2A0A0E]">
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Propriétés suivies</p>
                      <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white tabular-nums">
                        {totalProperties}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white p-4 border border-[#EAE3E4] dark:border-[#561A22] dark:bg-[#2A0A0E]">
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Appartements</p>
                      <p className="mt-1 font-display text-3xl font-bold text-[#241719] dark:text-white tabular-nums">
                        {occupiedCount}
                        <span className="text-sm font-sans font-normal text-[#635054] dark:text-[#E8DADD]"> occupés</span>
                      </p>
                      <p className="text-xs font-medium text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                        {freeCount} libres
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-white p-4 border border-[#EAE3E4] dark:border-[#561A22] dark:bg-[#2A0A0E]">
                    <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Loyers encaissés ce mois</p>
                    <p className="mt-1 font-display text-2xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                      {formatFCFA(paidThisMonth)}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-[#EAE3E4] pt-2.5 text-xs dark:border-[#561A22]">
                      <span className="text-[#635054] dark:text-[#E8DADD]">En attente / retard</span>
                      <span className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums">
                        {lateCount} loyer{lateCount > 1 ? 's' : ''} en retard
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#EAE3E4] pt-4 text-xs text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD]">
                  <span>Données d&apos;exemple incluses</span>
                  <button
                    type="button"
                    onClick={onOpenOwnerSpace}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
                  >
                    Tester le tableau de bord
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITIES / FEATURES */}
        <section id="fonctionnalites" className="border-t border-[#EAE3E4] bg-transparent py-20 dark:border-[#561A22]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                Un outil pensé pour le terrain au Congo
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#6B0F1A] dark:text-white sm:text-4xl text-balance">
                Tout votre patrimoine immobilier réuni au même endroit
              </h2>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  index: '01',
                  icon: LayoutDashboard,
                  title: 'Tableau de bord clair',
                  desc: 'Visualisez en un instant le nombre de propriétés, les appartements occupés ou libres, les loyers encaissés et les retards du mois.',
                },
                {
                  index: '02',
                  icon: Building2,
                  title: 'Immeubles, villas et studios',
                  desc: 'Ajoutez vos immeubles, maisons normales, villas et studios avec quartier, ville, nombre d’étages et photo personnalisée.',
                },
                {
                  index: '03',
                  icon: Home,
                  title: 'Suivi par appartement',
                  desc: 'Chaque logement affiche son numéro, étage, nombre de chambres, loyer mensuel et statut Occupé ou Libre.',
                },
                {
                  index: '04',
                  icon: Users,
                  title: 'Registre des locataires',
                  desc: 'Conservez les coordonnées complètes de vos locataires, leurs dates d’entrée et les montants de loyer associés.',
                },
                {
                  index: '05',
                  icon: FileText,
                  title: 'Suivi et rappels de loyers',
                  desc: 'Repérez immédiatement qui a payé et qui est en retard, puis envoyez un rappel professionnel en un clic par WhatsApp ou SMS.',
                },
                {
                  index: '06',
                  icon: Wrench,
                  title: 'Dépenses et réparations',
                  desc: 'Enregistrez chaque panne ou travaux d’entretien avec l’appartement concerné, le coût exact et son avancement.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.index}
                    className="flex flex-col border-t border-[#EAE3E4] pt-6 dark:border-[#561A22]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-semibold text-[#B8964A] dark:text-[#D4BE8A] tabular-nums">
                        {item.index}.
                      </span>
                      <Icon className="h-5 w-5 text-[#6B0F1A] dark:text-[#D4BE8A]" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#241719] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#635054] dark:text-[#E8DADD]">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* PRICING PAGE ("Nos Tarifs") */}
        <PricingSection
          onRequestSubscription={(plan, cycle) => onRequestSubscription(plan, cycle)}
          onDownloadApp={onDownloadApp}
        />

        {/* CONTACT / CONVERSION SECTION */}
        <section id="contact" className="border-t border-[#EAE3E4] bg-transparent py-20 dark:border-[#561A22]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-[#EAE3E4] bg-[#FAF9F7]/90 p-8 sm:p-12 lg:grid-cols-12 dark:border-[#561A22] dark:bg-[#3D0F16]">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                  <CongoFlag className="w-4 h-3" />
                  <span>Équipe ImmoPro Congo</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white sm:text-4xl text-balance">
                  Prêt à simplifier la gestion de vos loyers ?
                </h2>
                <p className="mt-3 max-w-xl text-base text-[#635054] dark:text-[#E8DADD]">
                  Découvrez l&apos;Espace Propriétaire dès maintenant avec nos données d&apos;exemple pour Brazzaville, ou demandez l&apos;activation de votre abonnement par Airtel Money / MTN MoMo.
                </p>
              </div>
              <div className="flex flex-col gap-3 lg:col-span-5">
                <button
                  type="button"
                  onClick={() => onRequestSubscription('Pro', 'Annuel')}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#6B0F1A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                >
                  Faire une demande d&apos;abonnement
                </button>
                <button
                  type="button"
                  onClick={onOpenOwnerSpace}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-6 py-3 text-sm font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-white dark:hover:bg-[#4E141D] cursor-pointer"
                >
                  Ouvrir l&apos;espace Propriétaire
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="mt-2 flex items-center justify-center gap-2 text-xs text-[#635054] dark:text-[#E8DADD]">
                  <Phone className="h-3.5 w-3.5 text-[#6B0F1A] dark:text-[#D4BE8A]" />
                  <span>Paiement mobile Airtel Money &amp; MTN MoMo</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* QUIET LUXURY FOOTER */}
      <footer className="border-t border-[#EAE3E4] bg-white/95 py-12 dark:border-[#561A22] dark:bg-[#2A0A0E]/95">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 text-center sm:flex-row sm:px-8 sm:text-left">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <BrandLogo size="sm" />
            <p className="flex items-center gap-2 text-sm font-medium text-[#6B0F1A] dark:text-[#D4BE8A]">
              <CongoFlag className="w-4 h-3" />
              <span>Fait au Congo, pour les propriétaires du Congo</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#635054] dark:text-[#E8DADD]">
            <a href="#accueil" className="hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">Accueil</a>
            <a href="#fonctionnalites" className="hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">Fonctionnalités</a>
            <a href="#tarifs" className="hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]">Nos Tarifs</a>
            <button type="button" onClick={onOpenOwnerSpace} className="hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A] cursor-pointer">
              Espace Propriétaire
            </button>
            <span className="text-[#B8964A] dark:text-[#D4BE8A]">© 2026 ImmoPro Congo</span>
          </div>
        </div>
        <div className="mx-auto mt-4 flex max-w-6xl justify-end px-5 sm:px-8">
          <button
            type="button"
            onClick={onOpenSuperAdmin}
            className="cursor-pointer border-0 bg-transparent p-0 text-[10px] leading-none text-[#635054] opacity-60 transition-opacity hover:opacity-80 dark:text-[#E8DADD] focus-visible:outline-none"
          >
            CEO ADM
          </button>
        </div>
      </footer>
    </div>
  );
};
