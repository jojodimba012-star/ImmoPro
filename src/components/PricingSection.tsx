import React, { useState } from 'react';
import { Check, Download, ShieldCheck, Smartphone, Users } from 'lucide-react';
import { BrandLogo, CongoFlag } from './BrandAssets';

export type PlanChoice = 'Solo' | 'Pro' | 'Agence';
export type BillingChoice = 'Mensuel' | 'Trimestriel' | 'Annuel';

interface PricingSectionProps {
  onRequestSubscription: (plan: PlanChoice, cycle: BillingChoice) => void;
  onDownloadApp: () => void;
}

const INSTALLATION_TIERS = [
  {
    name: 'Installation Simple',
    price: '15.000 FCFA',
    cadence: 'une fois',
    icon: Smartphone,
    details: [
      '1 maison / 1 petit immeuble',
      "Jusqu'à 10 appartements",
      'Création du compte',
      'Ajout des propriétés et locataires',
      'Formation 30 min',
    ],
  },
  {
    name: 'Installation Pro',
    price: '25.000 FCFA',
    cadence: 'une fois',
    icon: ShieldCheck,
    details: [
      "Jusqu'à 5 propriétés",
      "Jusqu'à 50 appartements",
      'Paramétrage complet des loyers',
      'Formation 1 heure',
    ],
  },
  {
    name: 'Installation Agence',
    price: '50.000 FCFA',
    cadence: 'une fois',
    icon: Users,
    details: [
      'Propriétés illimitées',
      'Importation de tout votre portefeuille',
      'Suivi personnalisé au démarrage',
      "Formation de toute l'équipe",
    ],
  },
];

const SUBSCRIPTION_PLANS: Array<{
  name: PlanChoice;
  tagline: string;
  popular?: boolean;
  monthly: string;
  quarterly: string;
  annual: string;
  annualNote: string;
  capacity: string;
  features: string[];
}> = [
  {
    name: 'Solo',
    tagline: 'Pour propriétaire individuel',
    monthly: '10.000 FCFA',
    quarterly: '27.000 FCFA',
    annual: '100.000 FCFA',
    annualNote: '2 mois offerts',
    capacity: "1 propriété, jusqu'à 10 appartements",
    features: [
      'Tableau de bord complet',
      'Suivi des locataires et entrées',
      'Suivi des loyers payés / en retard',
      'Rappels de loyer en un clic',
      'Journal des réparations et dépenses',
    ],
  },
  {
    name: 'Pro',
    tagline: 'Pour bailleur multi-biens',
    popular: true,
    monthly: '25.000 FCFA',
    quarterly: '67.500 FCFA',
    annual: '250.000 FCFA',
    annualNote: '2 mois offerts',
    capacity: "Jusqu'à 5 propriétés, jusqu'à 50 appartements",
    features: [
      'Tout ce qui est inclus dans Solo',
      'Gestion multi-quartiers (Brazza, PNR...)',
      'Suivi financier consolidé par immeuble',
      'Photos personnalisées de vos biens',
      'Support prioritaire par téléphone',
    ],
  },
  {
    name: 'Agence',
    tagline: 'Pour agences et grands patrimoines',
    monthly: '50.000 FCFA',
    quarterly: '135.000 FCFA',
    annual: '500.000 FCFA',
    annualNote: '2 mois offerts',
    capacity: 'Propriétés illimitées',
    features: [
      'Tout ce qui est inclus dans Pro',
      'Appartements et villas illimités',
      'Gestion complète de vos locataires',
      'Accompagnement dédié ImmoPro Congo',
      'Formation complète de votre équipe',
    ],
  },
];

export const PricingSection: React.FC<PricingSectionProps> = ({
  onRequestSubscription,
  onDownloadApp,
}) => {
  const [selectedCycle, setSelectedCycle] = useState<BillingChoice>('Annuel');

  return (
    <section
      id="tarifs"
      className="border-t border-[#EAE3E4] bg-transparent py-20 md:py-24 dark:border-[#561A22] dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Official Brand Logo Header on Pricing Page */}
        <div className="flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#6B0F1A] dark:text-[#D4BE8A]">
            <CongoFlag className="w-4 h-3" />
            <span>Tarifs transparents en Francs CFA</span>
          </div>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#6B0F1A] dark:text-white sm:text-4xl text-balance">
            Nos Tarifs
          </h2>
          <p className="mt-3 max-w-2xl text-base text-[#635054] dark:text-[#E8DADD]">
            Des formules claires et adaptées aux propriétaires de maisons, immeubles, villas et agences au Congo.
          </p>
          <div className="mt-5 h-[1px] w-24 bg-[#B8964A] dark:bg-[#D4BE8A]" />
        </div>

        {/* 1. TÉLÉCHARGER L'APPLICATION = GRATUIT */}
        <div className="mt-14 rounded-xl border border-[#D4BE8A]/60 bg-white p-7 sm:p-10 shadow-[0_2px_20px_rgba(107,15,26,0.04)] dark:border-[#D4BE8A]/40 dark:bg-[#3D0F16]">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                01. Télécharger l&apos;application — Gratuit
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white sm:text-3xl text-balance tabular-nums">
                Télécharger l&apos;Application sur votre téléphone : 0 FCFA, Gratuit
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#635054] dark:text-[#E8DADD]">
                Cliquez sur Télécharger l&apos;Application, installez ImmoPro sur votre téléphone comme WhatsApp, c&apos;est gratuit.
              </p>
            </div>
            <button
              type="button"
              onClick={onDownloadApp}
              className="inline-flex shrink-0 items-center justify-center gap-2.5 rounded-lg border-2 border-[#6B0F1A] bg-white px-6 py-3.5 text-sm font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A] dark:text-white dark:hover:bg-[#A32434] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Télécharger l&apos;Application
            </button>
          </div>
        </div>

        {/* 2. INSTALLATION + MISE EN SERVICE PAR NOTRE ÉQUIPE = PAYÉE 1 SEULE FOIS */}
        <div className="mt-16">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                02. Installation et mise en service par notre équipe — Payée 1 seule fois
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white sm:text-3xl">
                Nous préparons votre espace clé en main
              </h3>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#635054] dark:text-[#E8DADD]">
              <CongoFlag className="w-4 h-2.5" />
              <span>Accompagnement à Brazzaville, Pointe-Noire et à distance</span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {INSTALLATION_TIERS.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.name}
                  className="flex flex-col rounded-xl border border-[#EAE3E4] bg-white p-6 dark:border-[#561A22] dark:bg-[#3D0F16]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h4 className="font-display text-xl font-bold text-[#241719] dark:text-white">
                      {tier.name}
                    </h4>
                  </div>

                  <div className="mt-5 border-b border-[#EAE3E4] pb-5 dark:border-[#561A22]">
                    <span className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                      {tier.price}
                    </span>
                    <span className="ml-2 text-sm text-[#635054] dark:text-[#E8DADD]">
                      {tier.cadence}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 text-sm text-[#241719] dark:text-[#F5ECEE]">
                    {tier.details.map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#B8964A] dark:text-[#D4BE8A]" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Highlighted burgundy offer line */}
          <div className="mt-6 rounded-xl bg-[#6B0F1A] px-6 py-4 text-center text-white shadow-sm dark:border dark:border-[#D4BE8A]/50 dark:bg-[#8A1C2A]">
            <p className="text-sm font-semibold tracking-wide sm:text-base flex flex-wrap items-center justify-center gap-2">
              <CongoFlag className="w-4 h-3" />
              <span>Si vous prenez l&apos;Abonnement Annuel, l&apos;Installation est GRATUITE</span>
            </p>
          </div>
        </div>

        {/* 3. ABONNEMENT - 3 CARTES */}
        <div className="mt-20">
          <div className="flex flex-col items-center text-center">
            <div className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
              03. Abonnement sans engagement caché
            </div>
            <h3 className="mt-1.5 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white sm:text-3xl">
              Choisissez la formule adaptée à vos biens
            </h3>

            {/* Interactive billing cycle selector */}
            <div
              className="mt-6 inline-flex items-center gap-1 rounded-lg border border-[#EAE3E4] bg-white p-1 dark:border-[#561A22] dark:bg-[#3D0F16]"
              role="tablist"
              aria-label="Choisir la durée d'abonnement"
            >
              {(['Mensuel', 'Trimestriel', 'Annuel'] as BillingChoice[]).map((cycle) => {
                const active = selectedCycle === cycle;
                return (
                  <button
                    key={cycle}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCycle(cycle)}
                    className={`rounded-md px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#6B0F1A] text-white dark:bg-[#8A1C2A]'
                        : 'text-[#635054] hover:text-[#6B0F1A] dark:text-[#E8DADD] dark:hover:text-white'
                    }`}
                  >
                    {cycle === 'Mensuel' && '1 mois'}
                    {cycle === 'Trimestriel' && '3 mois'}
                    {cycle === 'Annuel' && '1 an (2 mois offerts)'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 items-stretch">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const primaryPrice =
                selectedCycle === 'Mensuel'
                  ? plan.monthly
                  : selectedCycle === 'Trimestriel'
                    ? plan.quarterly
                    : plan.annual;
              const primaryUnit =
                selectedCycle === 'Mensuel'
                  ? '/ mois'
                  : selectedCycle === 'Trimestriel'
                    ? '/ 3 mois'
                    : '/ an';

              return (
                <article
                  key={plan.name}
                  className={`relative flex flex-col rounded-xl bg-white p-7 transition-shadow dark:bg-[#3D0F16] ${
                    plan.popular
                      ? 'border-2 border-[#6B0F1A] shadow-[0_12px_36px_rgba(107,15,26,0.09)] dark:border-[#D4BE8A]'
                      : 'border border-[#EAE3E4] dark:border-[#561A22]'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#6B0F1A] px-4 py-1 text-xs font-semibold tracking-wide text-white shadow-sm whitespace-nowrap border border-[#D4BE8A] dark:bg-[#8A1C2A]">
                      Le plus choisi
                    </div>
                  )}

                  <div className="pt-1">
                    <h4 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                      {plan.name}
                    </h4>
                    <p className="mt-1 text-sm text-[#635054] dark:text-[#E8DADD]">{plan.tagline}</p>
                  </div>

                  {/* Active Selected Price */}
                  <div className="mt-6 border-y border-[#EAE3E4] py-5 dark:border-[#561A22]">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-bold text-[#241719] dark:text-white tabular-nums">
                        {primaryPrice}
                      </span>
                      <span className="text-sm font-medium text-[#635054] dark:text-[#E8DADD]">
                        {primaryUnit}
                      </span>
                    </div>
                    {selectedCycle === 'Annuel' && (
                      <p className="mt-1.5 text-xs font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">
                        {plan.annualNote} · Installation incluse gratuitement
                      </p>
                    )}

                    {/* All 3 pricing options clearly listed */}
                    <div className="mt-4 space-y-1.5 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                      <div className={`flex justify-between ${selectedCycle === 'Mensuel' ? 'font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]' : ''}`}>
                        <span>Mensuel</span>
                        <span>{plan.monthly} / mois</span>
                      </div>
                      <div className={`flex justify-between ${selectedCycle === 'Trimestriel' ? 'font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]' : ''}`}>
                        <span>Trimestriel</span>
                        <span>{plan.quarterly} / 3 mois</span>
                      </div>
                      <div className={`flex justify-between ${selectedCycle === 'Annuel' ? 'font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]' : ''}`}>
                        <span>Annuel ({plan.annualNote})</span>
                        <span>{plan.annual} / an</span>
                      </div>
                    </div>
                  </div>

                  {/* Capacity line */}
                  <p className="mt-5 text-sm font-semibold text-[#241719] dark:text-white">
                    {plan.capacity}
                  </p>

                  <ul className="mt-4 flex-1 space-y-2.5 text-sm text-[#635054] dark:text-[#E8DADD]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#6B0F1A] dark:text-[#D4BE8A]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onRequestSubscription(plan.name, selectedCycle)}
                    className={`mt-8 w-full rounded-lg px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B0F1A]/40 ${
                      plan.popular
                        ? 'bg-[#6B0F1A] text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434]'
                        : 'border border-[#6B0F1A] bg-white text-[#6B0F1A] hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:bg-transparent dark:text-white dark:hover:bg-[#8A1C2A]'
                    }`}
                  >
                    Faire une demande d&apos;abonnement
                  </button>
                </article>
              );
            })}
          </div>

          {/* Payment note */}
          <div className="mt-10 flex flex-col items-center justify-center gap-3 text-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-3 text-sm font-medium text-[#241719] dark:text-white">
              <span>Paiement par</span>
              <span className="font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">Airtel Money</span>
              <span aria-hidden="true" className="text-[#B8964A] dark:text-[#D4BE8A]">/</span>
              <span className="font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">MTN MoMo</span>
            </div>
            <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
              Confirmation rapide par notre équipe basée au Congo <CongoFlag className="ml-1 w-3.5 h-2.5 align-middle" />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
