import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  FilePlus2,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { CONGO_CITIES } from '../data/seedData';
import type { PropertyType, SubscriptionSheet } from '../types';
import { formatDateFR, formatFCFA, generateId } from '../utils/format';
import { BrandLogo, CongoFlag } from './BrandAssets';

type SheetCycle = SubscriptionSheet['billingCycle'];
type SheetPlan = SubscriptionSheet['planName'];
type SheetPayment = SubscriptionSheet['paymentMethod'];

const SHEETS_STORAGE_KEY = 'immopro-congo-subscription-sheets-v1';

const INSTALLATION_OPTIONS = [
  { label: '15.000 FCFA (Simple)', value: 15000 },
  { label: '25.000 FCFA (Pro)', value: 25000 },
  { label: '50.000 FCFA (Agence)', value: 50000 },
  { label: '0 FCFA (Gratuite si Annuel)', value: 0 },
];

const SUBSCRIPTION_AMOUNTS: Record<SheetCycle, Record<SheetPlan, number>> = {
  Mensuel: { Solo: 10000, Pro: 25000, Agence: 50000 },
  Trimestriel: { Solo: 27000, Pro: 67500, Agence: 135000 },
  Annuel: { Solo: 100000, Pro: 250000, Agence: 500000 },
};

const PROPERTY_TYPES: PropertyType[] = [
  'Immeuble',
  'Maison normale',
  'Villa',
  'Studio',
];

function computeEndDate(startISO: string, cycle: SheetCycle): string {
  const date = new Date(`${startISO}T00:00:00`);
  if (Number.isNaN(date.getTime())) return startISO;
  if (cycle === 'Mensuel') {
    date.setMonth(date.getMonth() + 1);
  } else if (cycle === 'Trimestriel') {
    date.setMonth(date.getMonth() + 3);
  } else {
    date.setFullYear(date.getFullYear() + 1);
  }
  return date.toISOString().slice(0, 10);
}

function loadSheets(): SubscriptionSheet[] {
  try {
    const raw = window.localStorage.getItem(SHEETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSheets(sheets: SubscriptionSheet[]) {
  try {
    window.localStorage.setItem(SHEETS_STORAGE_KEY, JSON.stringify(sheets));
  } catch {
    // ignore storage quota errors
  }
}

export const SubscriptionSheetSection: React.FC = () => {
  const [sheets, setSheets] = useState<SubscriptionSheet[]>(loadSheets);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState<SubscriptionSheet | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  const todayISO = new Date().toISOString().slice(0, 10);

  // Form state
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('+242 06 ');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('Brazzaville');
  const [propertyType, setPropertyType] = useState<PropertyType>('Immeuble');
  const [propertiesCount, setPropertiesCount] = useState(1);
  const [apartmentsCount, setApartmentsCount] = useState(4);

  const [billingCycle, setBillingCycle] = useState<SheetCycle>('Annuel');
  const [planName, setPlanName] = useState<SheetPlan>('Pro');
  const [freeAnnualInstallation, setFreeAnnualInstallation] = useState(true);
  const [installationFee, setInstallationFee] = useState<number>(0);
  const [discountInput, setDiscountInput] = useState<string>('0');
  const [paymentMethod, setPaymentMethod] = useState<SheetPayment>('MTN MoMo');
  const [paymentStatus, setPaymentStatus] = useState<'Payé' | 'En attente'>('En attente');
  const [startDate, setStartDate] = useState(todayISO);
  const [endDate, setEndDate] = useState(() => computeEndDate(todayISO, 'Annuel'));

  useEffect(() => {
    saveSheets(sheets);
  }, [sheets]);

  const resetForm = () => {
    const now = new Date().toISOString().slice(0, 10);
    setOwnerName('');
    setPhone('+242 06 ');
    setNeighborhood('');
    setCity('Brazzaville');
    setPropertyType('Immeuble');
    setPropertiesCount(1);
    setApartmentsCount(4);
    setBillingCycle('Annuel');
    setPlanName('Pro');
    setFreeAnnualInstallation(true);
    setInstallationFee(0);
    setDiscountInput('0');
    setPaymentMethod('MTN MoMo');
    setPaymentStatus('En attente');
    setStartDate(now);
    setEndDate(computeEndDate(now, 'Annuel'));
    setErrorMsg('');
  };

  const handleOpenForm = () => {
    resetForm();
    setSavedNotice(false);
    setFormOpen(true);
  };

  const handleSelectPlanCycle = (cycle: SheetCycle, plan: SheetPlan) => {
    setBillingCycle(cycle);
    setPlanName(plan);
    setEndDate(computeEndDate(startDate, cycle));
    if (cycle === 'Annuel') {
      setFreeAnnualInstallation(true);
      setInstallationFee(0);
    } else if (freeAnnualInstallation) {
      setFreeAnnualInstallation(false);
      setInstallationFee(plan === 'Solo' ? 15000 : plan === 'Pro' ? 25000 : 50000);
    }
  };

  const handleToggleFreeAnnual = (checked: boolean) => {
    setFreeAnnualInstallation(checked);
    if (checked) {
      setInstallationFee(0);
    } else {
      setInstallationFee(planName === 'Solo' ? 15000 : planName === 'Pro' ? 25000 : 50000);
    }
  };

  const handleStartDateChange = (nextDate: string) => {
    setStartDate(nextDate);
    setEndDate(computeEndDate(nextDate, billingCycle));
  };

  const subscriptionAmount = SUBSCRIPTION_AMOUNTS[billingCycle][planName];
  const effectiveInstall = freeAnnualInstallation ? 0 : installationFee;
  const numericDiscount = Math.max(0, Number(discountInput.replace(/[^\d]/g, '')) || 0);
  const totalAmount = Math.max(0, effectiveInstall + subscriptionAmount - numericDiscount);

  const handleSaveSheet = (e: React.FormEvent) => {
    e.preventDefault();
    if (ownerName.trim().length < 2) {
      setErrorMsg('Veuillez saisir le nom complet du propriétaire.');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 8) {
      setErrorMsg('Veuillez saisir un numéro Téléphone / WhatsApp valide.');
      return;
    }
    if (!neighborhood.trim()) {
      setErrorMsg('Veuillez indiquer le quartier.');
      return;
    }

    const newSheet: SubscriptionSheet = {
      id: generateId('fiche'),
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      neighborhood: neighborhood.trim(),
      city,
      propertyType,
      propertiesCount: Math.max(1, Number(propertiesCount) || 1),
      apartmentsCount: Math.max(1, Number(apartmentsCount) || 1),
      installationFee: effectiveInstall,
      billingCycle,
      planName,
      subscriptionAmount,
      freeAnnualInstallation,
      discount: numericDiscount,
      totalAmount,
      paymentMethod,
      paymentStatus,
      startDate,
      endDate,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setSheets((prev) => [newSheet, ...prev]);
    setFormOpen(false);
    setSavedNotice(true);
    setErrorMsg('');
  };

  const handleToggleSheetStatus = (id: string) => {
    setSheets((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, paymentStatus: s.paymentStatus === 'Payé' ? 'En attente' : 'Payé' }
          : s
      )
    );
    setSelectedSheet((prev) =>
      prev && prev.id === id
        ? { ...prev, paymentStatus: prev.paymentStatus === 'Payé' ? 'En attente' : 'Payé' }
        : prev
    );
  };

  const handleDeleteSheet = (id: string) => {
    setSheets((prev) => prev.filter((s) => s.id !== id));
    if (selectedSheet?.id === id) setSelectedSheet(null);
  };

  return (
    <section className="space-y-6">
      {/* Main Fiche d'Abonnement Card */}
      {!formOpen ? (
        <div className="rounded-2xl border border-[#D4BE8A]/70 bg-white/95 p-6 shadow-[0_6px_28px_rgba(107,15,26,0.06)] sm:p-8 dark:border-[#D4BE8A]/45 dark:bg-[#3D0F16]/95">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white sm:text-3xl">
                  Fiche d&apos;Abonnement
                </h2>
                <p className="mt-1 text-sm text-[#635054] dark:text-[#E8DADD]">
                  Fiche d&apos;enregistrement du nouveau propriétaire
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenForm}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
            >
              <FilePlus2 className="h-4 w-4" />
              {sheets.length === 0
                ? "Créer une Fiche d'Abonnement"
                : "Nouvelle Fiche d'Abonnement"}
            </button>
          </div>

          {savedNotice && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#15803D]/30 bg-[#DCFCE7]/70 px-4 py-3 text-xs font-semibold text-[#15803D] dark:border-[#4ADE80]/30 dark:bg-[#14532D]/40 dark:text-[#4ADE80]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Fiche d&apos;Abonnement enregistrée avec succès dans la liste ci-dessous.</span>
            </div>
          )}
        </div>
      ) : (
        /* Full Fiche Form directly inside transparent page so 0.05 watermark stays visible around it */
        <div className="rounded-2xl border border-[#D4BE8A]/70 bg-white/95 p-6 shadow-md sm:p-8 dark:border-[#D4BE8A]/45 dark:bg-[#3D0F16]/95 animate-fade-in-soft">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE3E4] pb-5 dark:border-[#561A22]">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                <CongoFlag className="w-4 h-2.5" />
                <span>ImmoPro Congo</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                Nouvelle Fiche d&apos;Abonnement
              </h2>
              <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                Fiche d&apos;enregistrement du nouveau propriétaire
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3E4] px-3.5 py-2 text-xs font-semibold text-[#635054] hover:text-[#6B0F1A] dark:border-[#561A22] dark:text-[#E8DADD] dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour
            </button>
          </div>

          <form onSubmit={handleSaveSheet} className="mt-6 space-y-7">
            {/* Owner & Property Details */}
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A] uppercase">
                1. Informations du propriétaire
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nom complet du propriétaire
                  </label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Ex : Jean-Claude Massamba"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Téléphone / WhatsApp du propriétaire
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+242 06 000 00 00"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Quartier
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex : Poto-Poto, Bacongo, Loandjili..."
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Ville
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {CONGO_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Type de propriété
                  </label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Nombre de propriétés
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={propertiesCount}
                      onChange={(e) => setPropertiesCount(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Nombre d&apos;appartements
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={apartmentsCount}
                      onChange={(e) => setApartmentsCount(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing & Amounts */}
            <div className="border-t border-[#EAE3E4] pt-6 dark:border-[#561A22]">
              <h3 className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A] uppercase">
                2. Montants &amp; Abonnement
              </h3>

              {/* Installation selector */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Prix de l&apos;Installation
                  </label>
                  <select
                    value={effectiveInstall}
                    disabled={freeAnnualInstallation}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setInstallationFee(val);
                      setFreeAnnualInstallation(val === 0);
                    }}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none disabled:opacity-65 dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {INSTALLATION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end">
                  <label className="flex w-full items-center gap-2.5 rounded-lg border border-[#D4BE8A] bg-[#FAF6ED] px-3.5 py-2.5 text-xs font-semibold text-[#6B0F1A] cursor-pointer dark:border-[#D4BE8A]/50 dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                    <input
                      type="checkbox"
                      checked={freeAnnualInstallation}
                      onChange={(e) => handleToggleFreeAnnual(e.target.checked)}
                      className="h-4 w-4 accent-[#6B0F1A] dark:accent-[#D4BE8A]"
                    />
                    <span>Installation GRATUITE car Abonnement Annuel</span>
                  </label>
                </div>
              </div>

              {/* All 3 Subscription rows clearly selectable */}
              <div className="mt-5 space-y-3">
                {(['Mensuel', 'Trimestriel', 'Annuel'] as SheetCycle[]).map((cycle) => {
                  const heading =
                    cycle === 'Mensuel'
                      ? "Montant de l'Abonnement Mensuel"
                      : cycle === 'Trimestriel'
                        ? "Montant de l'Abonnement Trimestriel"
                        : "Montant de l'Abonnement Annuel — 2 mois offerts";
                  return (
                    <div
                      key={cycle}
                      className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7]/70 p-3.5 dark:border-[#561A22] dark:bg-[#2A0A0E]/60"
                    >
                      <p className="text-xs font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">
                        {heading}
                      </p>
                      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {(['Solo', 'Pro', 'Agence'] as SheetPlan[]).map((plan) => {
                          const selected = billingCycle === cycle && planName === plan;
                          const price = SUBSCRIPTION_AMOUNTS[cycle][plan];
                          return (
                            <button
                              key={`${cycle}-${plan}`}
                              type="button"
                              onClick={() => handleSelectPlanCycle(cycle, plan)}
                              className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer tabular-nums ${
                                selected
                                  ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                                  : 'border-[#EAE3E4] bg-white text-[#241719] hover:border-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16] dark:text-white dark:hover:border-[#D4BE8A]'
                              }`}
                            >
                              <span>{plan}</span>
                              <span>{formatFCFA(price)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Discount, Payment Method, Dates */}
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Réduction accordée (FCFA)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={discountInput}
                    onChange={(e) => setDiscountInput(e.target.value)}
                    placeholder="0, 5000, 10000"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Mode de paiement
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as SheetPayment)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    <option value="Airtel Money">Airtel Money</option>
                    <option value="MTN MoMo">MTN MoMo</option>
                    <option value="Espèces">Espèces</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => handleStartDateChange(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Date de fin d&apos;abonnement
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
              </div>

              {/* Payment Status */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="text-xs font-semibold text-[#241719] dark:text-white">
                  Statut du paiement :
                </span>
                {(['Payé', 'En attente'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setPaymentStatus(st)}
                    className={`rounded-lg border px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                      paymentStatus === st
                        ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                        : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {/* Automatic Total Display */}
              <div className="mt-6 rounded-xl border-2 border-[#6B0F1A]/30 bg-[#FAF6ED] p-5 text-center dark:border-[#D4BE8A]/50 dark:bg-[#2A0A0E]">
                <p className="text-xs font-semibold tracking-wider text-[#635054] uppercase dark:text-[#E8DADD]">
                  Montant Total à payer
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums sm:text-4xl">
                  {formatFCFA(totalAmount)}
                </p>
                <p className="mt-2 text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                  Installation ({formatFCFA(effectiveInstall)}) + Abonnement {planName} {billingCycle} ({formatFCFA(subscriptionAmount)})
                  {numericDiscount > 0 ? ` − Réduction (${formatFCFA(numericDiscount)})` : ''}
                </p>
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t border-[#EAE3E4] pt-5 dark:border-[#561A22]">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="rounded-lg border border-[#EAE3E4] px-5 py-2.5 text-sm font-medium text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#6B0F1A] px-7 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
              >
                Enregistrer la Fiche
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Saved Subscription Sheets List */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white/95 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
        <div className="flex items-center justify-between border-b border-[#EAE3E4] px-6 py-4 dark:border-[#561A22]">
          <h3 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
            Fiches d&apos;Abonnement enregistrées
          </h3>
          <span className="text-xs font-semibold text-[#B8964A] dark:text-[#D4BE8A] tabular-nums">
            {sheets.length} fiche{sheets.length > 1 ? 's' : ''}
          </span>
        </div>

        {sheets.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
            Aucune fiche enregistrée pour le moment. Cliquez sur « Créer une Fiche d&apos;Abonnement » ci-dessus.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                <tr>
                  <th className="px-5 py-3">Nom du propriétaire</th>
                  <th className="px-5 py-3">Plan</th>
                  <th className="px-5 py-3">Montant Total</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Statut</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                {sheets.map((sheet) => (
                  <tr key={sheet.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#241719] dark:text-white">
                        {sheet.ownerName}
                      </div>
                      <div className="text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                        {sheet.phone}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-[#241719] dark:text-white">
                        {sheet.planName} · {sheet.billingCycle}
                      </div>
                      <div className="text-xs text-[#635054] dark:text-[#E8DADD]">
                        {sheet.city}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                      {formatFCFA(sheet.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                      {formatDateFR(sheet.startDate)}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSheetStatus(sheet.id)}
                        title="Cliquer pour changer le statut"
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          sheet.paymentStatus === 'Payé'
                            ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#4ADE80]'
                            : 'bg-[#FAF6ED] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                        }`}
                      >
                        {sheet.paymentStatus}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedSheet(sheet)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:text-[#D4BE8A] dark:hover:bg-[#8A1C2A] dark:hover:text-white whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Voir la fiche
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSheet(sheet.id)}
                          title="Supprimer la fiche"
                          className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] hover:text-[#B91C1C] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Modal ("Voir la fiche") with subtle diagonal watermark overlay inside */}
      {selectedSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div
            className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-detail-title"
          >
            {/* Discreet 0.05 diagonal watermark inside the detail sheet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl opacity-[0.05] select-none"
            >
              <div className="absolute -inset-[40%] flex -rotate-[28deg] flex-col justify-center gap-12">
                {Array.from({ length: 8 }).map((_, r) => (
                  <div key={r} className="flex items-center justify-around gap-10">
                    {Array.from({ length: 5 }).map((__, c) => (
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

            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <div className="flex items-center gap-3">
                  <BrandLogo size="sm" />
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSheet(null)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3
                    id="sheet-detail-title"
                    className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white"
                  >
                    Fiche d&apos;Abonnement
                  </h3>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                    Enregistrée le {formatDateFR(selectedSheet.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSheetStatus(selectedSheet.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                    selectedSheet.paymentStatus === 'Payé'
                      ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#4ADE80]'
                      : 'bg-[#FAF6ED] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                  }`}
                >
                  {selectedSheet.paymentStatus}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border border-[#EAE3E4] bg-[#FAF9F7]/80 p-4 text-sm sm:grid-cols-2 dark:border-[#561A22] dark:bg-[#2A0A0E]/80">
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Propriétaire</p>
                  <p className="font-semibold text-[#241719] dark:text-white">
                    {selectedSheet.ownerName}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Téléphone / WhatsApp</p>
                  <p className="font-semibold text-[#241719] tabular-nums dark:text-white">
                    {selectedSheet.phone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Localisation</p>
                  <p className="font-semibold text-[#241719] dark:text-white">
                    {selectedSheet.neighborhood}, {selectedSheet.city}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Patrimoine</p>
                  <p className="font-semibold text-[#241719] dark:text-white">
                    {selectedSheet.propertyType} · {selectedSheet.propertiesCount} prop. / {selectedSheet.apartmentsCount} appts
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Date de début</p>
                  <p className="font-semibold text-[#241719] tabular-nums dark:text-white">
                    {formatDateFR(selectedSheet.startDate)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Date de fin</p>
                  <p className="font-semibold text-[#241719] tabular-nums dark:text-white">
                    {formatDateFR(selectedSheet.endDate)}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-xl border border-[#EAE3E4] p-4 text-sm tabular-nums dark:border-[#561A22]">
                <div className="flex justify-between">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Installation</span>
                  <span className="font-medium text-[#241719] dark:text-white">
                    {selectedSheet.installationFee === 0
                      ? '0 FCFA (Gratuite)'
                      : formatFCFA(selectedSheet.installationFee)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635054] dark:text-[#E8DADD]">
                    Abonnement {selectedSheet.planName} ({selectedSheet.billingCycle})
                  </span>
                  <span className="font-medium text-[#241719] dark:text-white">
                    {formatFCFA(selectedSheet.subscriptionAmount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Réduction accordée</span>
                  <span className="font-medium text-[#241719] dark:text-white">
                    − {formatFCFA(selectedSheet.discount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Mode de paiement</span>
                  <span className="font-medium text-[#241719] dark:text-white">
                    {selectedSheet.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#EAE3E4] pt-3 dark:border-[#561A22]">
                  <span className="font-semibold text-[#241719] dark:text-white">
                    Montant Total à payer
                  </span>
                  <span className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-[#D4BE8A]">
                    {formatFCFA(selectedSheet.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedSheet(null)}
                  className="rounded-lg bg-[#6B0F1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
