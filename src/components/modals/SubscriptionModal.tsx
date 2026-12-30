import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { CONGO_CITIES } from '../../data/seedData';
import type { SubscriptionRequest } from '../../types';
import { formatFCFA, generateId } from '../../utils/format';
import { BrandLogo, CongoFlag } from '../BrandAssets';
import type { BillingChoice, PlanChoice } from '../PricingSection';

interface SubscriptionModalProps {
  open: boolean;
  initialPlan: PlanChoice;
  initialCycle: BillingChoice;
  onClose: () => void;
  onSubmitRequest: (req: SubscriptionRequest) => void;
}

const PLAN_PRICES: Record<PlanChoice, Record<BillingChoice, number>> = {
  Solo: { Mensuel: 10000, Trimestriel: 27000, Annuel: 100000 },
  Pro: { Mensuel: 25000, Trimestriel: 67500, Annuel: 250000 },
  Agence: { Mensuel: 50000, Trimestriel: 135000, Annuel: 500000 },
};

const INSTALL_PRICES: Record<PlanChoice, number> = {
  Solo: 15000,
  Pro: 25000,
  Agence: 50000,
};

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  open,
  initialPlan,
  initialCycle,
  onClose,
  onSubmitRequest,
}) => {
  const [planName, setPlanName] = useState<PlanChoice>(initialPlan);
  const [billingCycle, setBillingCycle] = useState<BillingChoice>(initialCycle);
  const [includeInstallation, setIncludeInstallation] = useState(true);
  const [paymentOperator, setPaymentOperator] = useState<'Airtel Money' | 'MTN MoMo'>('MTN MoMo');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+242 06 ');
  const [city, setCity] = useState('Brazzaville');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  React.useEffect(() => {
    if (open) {
      setPlanName(initialPlan);
      setBillingCycle(initialCycle);
      setSubmitted(false);
      setErrorMsg('');
    }
  }, [open, initialPlan, initialCycle]);

  if (!open) return null;

  const isAnnual = billingCycle === 'Annuel';
  const subCost = PLAN_PRICES[planName][billingCycle];
  const installCost = isAnnual ? 0 : includeInstallation ? INSTALL_PRICES[planName] : 0;
  const totalCost = subCost + installCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || phone.replace(/[^\d]/g, '').length < 9) {
      setErrorMsg('Veuillez saisir votre nom complet et un numéro Congo valide.');
      return;
    }

    onSubmitRequest({
      id: generateId('sub'),
      fullName: fullName.trim(),
      phone: phone.trim(),
      city,
      planName,
      billingCycle,
      includeInstallation: isAnnual ? true : includeInstallation,
      installationTier: isAnnual ? 'Offerte' : planName === 'Solo' ? 'Simple' : planName,
      paymentOperator,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    });

    setSubmitted(true);
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sub-modal-title"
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

        {submitted ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#15803D] dark:text-[#4ADE80]" />
            <h2 className="mt-4 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
              Demande d&apos;abonnement enregistrée
            </h2>
            <p className="mt-2 text-sm text-[#635054] dark:text-[#E8DADD]">
              Merci <strong className="dark:text-white">{fullName}</strong>. Votre demande pour la formule{' '}
              <strong className="dark:text-white">{planName} ({billingCycle})</strong> avec paiement par{' '}
              <strong className="dark:text-white">{paymentOperator}</strong> a bien été enregistrée. Notre équipe vous contactera au{' '}
              <span className="tabular-nums font-medium text-[#241719] dark:text-white">{phone}</span>.
            </p>
            <div className="mt-5 rounded-xl border border-[#EAE3E4] bg-[#FAF9F7] p-4 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E]">
              <div className="flex justify-between">
                <span className="text-[#635054] dark:text-[#E8DADD]">Total estimé</span>
                <span className="font-bold text-[#6B0F1A] dark:text-[#D4BE8A]">{formatFCFA(totalCost)}</span>
              </div>
              {isAnnual && (
                <p className="mt-1 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                  Installation + mise en service incluse gratuitement
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-lg bg-[#6B0F1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
            >
              Fermer
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <h2 id="sub-modal-title" className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                Faire une demande d&apos;abonnement
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#635054] dark:text-[#E8DADD]">
                <CongoFlag className="w-3.5 h-2.5" />
                Paiement par Airtel Money / MTN MoMo
              </p>
            </div>

            {/* Plan & Cycle */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Formule choisie
                </label>
                <select
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value as PlanChoice)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                >
                  <option value="Solo">Solo (1 propriété, max 10 appts)</option>
                  <option value="Pro">Pro (max 5 propriétés, max 50 appts)</option>
                  <option value="Agence">Agence (illimité)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Durée
                </label>
                <select
                  value={billingCycle}
                  onChange={(e) => setBillingCycle(e.target.value as BillingChoice)}
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                >
                  <option value="Mensuel">Mensuel (1 mois)</option>
                  <option value="Trimestriel">Trimestriel (3 mois)</option>
                  <option value="Annuel">Annuel (2 mois offerts)</option>
                </select>
              </div>
            </div>

            {/* Installation checkbox or free notice */}
            {isAnnual ? (
              <div className="rounded-lg border border-[#D4BE8A] bg-[#FAF6ED] px-4 py-3 text-xs font-semibold text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                Abonnement Annuel sélectionné : l&apos;Installation + mise en service est GRATUITE !
              </div>
            ) : (
              <label className="flex items-start gap-2.5 rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] p-3 text-xs cursor-pointer dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]">
                <input
                  type="checkbox"
                  checked={includeInstallation}
                  onChange={(e) => setIncludeInstallation(e.target.checked)}
                  className="mt-0.5 accent-[#6B0F1A] dark:accent-[#D4BE8A]"
                />
                <span>
                  Ajouter l&apos;installation par notre équipe (1 seule fois) :{' '}
                  <strong className="text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                    {formatFCFA(INSTALL_PRICES[planName])}
                  </strong>
                </span>
              </label>
            )}

            {/* Contact Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Nom complet
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex: Paulin Nkounkou"
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Téléphone / Mobile Money
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+242 06 000 00 00"
                  className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                  Mode de paiement
                </label>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['Airtel Money', 'MTN MoMo'] as const).map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => setPaymentOperator(op)}
                      className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                        paymentOperator === op
                          ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                          : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                Précisions (nombre d&apos;immeubles, disponibilités...)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optionnel"
                className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
              />
            </div>

            {/* Price Recap */}
            <div className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7] p-4 text-sm tabular-nums space-y-1.5 dark:border-[#561A22] dark:bg-[#2A0A0E]">
              <div className="flex justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
                <span>Abonnement {planName} ({billingCycle})</span>
                <span>{formatFCFA(subCost)}</span>
              </div>
              <div className="flex justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
                <span>Installation et mise en service</span>
                <span className={isAnnual ? 'font-semibold text-[#15803D] dark:text-[#4ADE80]' : ''}>
                  {isAnnual ? 'GRATUITE' : formatFCFA(installCost)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EAE3E4] pt-2 font-bold text-[#6B0F1A] dark:border-[#561A22] dark:text-[#D4BE8A]">
                <span>Total</span>
                <span>{formatFCFA(totalCost)}</span>
              </div>
            </div>

            {errorMsg && <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{errorMsg}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-[#EAE3E4] px-4 py-2.5 text-sm font-medium text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#6B0F1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
              >
                Envoyer ma demande
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
