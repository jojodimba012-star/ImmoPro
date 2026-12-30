import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Lock,
  LogOut,
  Smartphone,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import type {
  Apartment,
  ImmoDataState,
  PaymentMethod,
  Repair,
  RepairUrgency,
} from '../types';
import { formatDateFR, formatFCFA, generateId } from '../utils/format';
import { downloadRentReceiptPdf } from '../utils/pdfGenerators';
import {
  computeTenantRating,
  computeTenantYearlyHistory,
} from '../utils/tenantRating';
import { BrandLogo, CongoFlag, ModalWatermark } from './BrandAssets';
import { PasswordInput } from './PasswordInput';

interface TenantSpacePageProps {
  data: ImmoDataState;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackHome: () => void;
  onUpdateTenantPassword: (tenantId: string, newPassword: string) => void;
  onRegisterTenant: (payload: {
    name: string;
    phone: string;
    apartmentNumber: string;
    password: string;
  }) => string;
  onPayRent: (rentId: string, method: PaymentMethod) => void;
  onReportRepair: (repair: Repair) => void;
}

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

function phonesMatch(a: string, b: string): boolean {
  const da = normalizePhone(a);
  const db = normalizePhone(b);
  if (da.length < 6 || db.length < 6) return false;
  const tailLen = Math.min(9, da.length, db.length);
  return da === db || da.endsWith(db.slice(-tailLen)) || db.endsWith(da.slice(-tailLen));
}

export const TenantSpacePage: React.FC<TenantSpacePageProps> = ({
  data,
  theme,
  onToggleTheme,
  onBackHome,
  onUpdateTenantPassword,
  onRegisterTenant,
  onPayRent,
  onReportRepair,
}) => {
  const [loggedTenantId, setLoggedTenantId] = useState<string | null>(null);
  const [mode, setMode] = useState<'login' | 'setup'>('login');

  // Login / Setup fields
  const [phoneInput, setPhoneInput] = useState('');
  const [fullNameInput, setFullNameInput] = useState('');
  const [aptNumberInput, setAptNumberInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPwInput, setConfirmPwInput] = useState('');
  const [showNewTenantFields, setShowNewTenantFields] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Mobile Money Payment modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [mmOperator, setMmOperator] = useState<'Airtel Money' | 'MTN MoMo'>('MTN MoMo');
  const [mmPhone, setMmPhone] = useState('');
  const [payDone, setPayDone] = useState(false);

  // Report Problem modal
  const [issueModalOpen, setIssueModalOpen] = useState(false);
  const [issueText, setIssueText] = useState('');
  const [issueUrgency, setIssueUrgency] = useState<RepairUrgency>('Urgent');
  const [issueSent, setIssueSent] = useState(false);

  const currentTenant = data.tenants.find((t) => t.id === loggedTenantId);
  const myApartment: Apartment | undefined = data.apartments.find(
    (a) => a.id === currentTenant?.apartmentId
  );
  const myProperty = data.properties.find((p) => p.id === myApartment?.propertyId);
  const myRent = data.rents.find((r) => r.tenantId === currentTenant?.id);

  const matchedTenantByPhone =
    normalizePhone(phoneInput).length >= 6
      ? data.tenants.find((t) => phonesMatch(t.phone, phoneInput))
      : undefined;

  const needsNewTenantFields =
    mode === 'setup' && (showNewTenantFields || (normalizePhone(phoneInput).length >= 6 && !matchedTenantByPhone));

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizePhone(phoneInput);
    if (digits.length < 6) {
      setErrorMsg('Veuillez saisir votre numéro de téléphone.');
      return;
    }

    const found = data.tenants.find((t) => phonesMatch(t.phone, phoneInput));

    if (!found) {
      // Ne bloque pas : bascule directement vers le formulaire simple de création de compte
      setMode('setup');
      setShowNewTenantFields(true);
      if (!confirmPwInput && passwordInput) {
        setConfirmPwInput(passwordInput);
      }
      setErrorMsg('');
      return;
    }

    const expectedPw = found.password || '1234';
    if (passwordInput.trim() !== expectedPw) {
      setErrorMsg('Mot de passe incorrect.');
      return;
    }

    setErrorMsg('');
    setLoggedTenantId(found.id);
    setMmPhone(found.phone);
  };

  const handleSetupPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizePhone(phoneInput);
    if (digits.length < 6) {
      setErrorMsg('Veuillez saisir votre numéro de téléphone.');
      return;
    }

    const pw = passwordInput.trim();
    const cpw = confirmPwInput.trim();
    if (!pw) {
      setErrorMsg('Veuillez saisir un mot de passe.');
      return;
    }
    if (pw !== cpw) {
      setErrorMsg('Les mots de passe ne correspondent pas.');
      return;
    }

    const found = data.tenants.find((t) => phonesMatch(t.phone, phoneInput));

    if (found) {
      onUpdateTenantPassword(found.id, pw);
      setErrorMsg('');
      setShowNewTenantFields(false);
      setLoggedTenantId(found.id);
      setMmPhone(found.phone);
      return;
    }

    // Numéro pas encore dans la liste : afficher les champs simples et créer le compte
    if (!fullNameInput.trim() || !aptNumberInput.trim()) {
      setShowNewTenantFields(true);
      setErrorMsg('Veuillez indiquer votre nom complet et votre numéro d’appartement (ex : A1).');
      return;
    }

    const newTenantId = onRegisterTenant({
      name: fullNameInput.trim(),
      phone: phoneInput.trim(),
      apartmentNumber: aptNumberInput.trim(),
      password: pw,
    });

    setErrorMsg('');
    setShowNewTenantFields(false);
    setLoggedTenantId(newTenantId);
    setMmPhone(phoneInput.trim());
  };

  const handleDownloadMyReceipt = async (overrideMethod?: PaymentMethod) => {
    if (!currentTenant || !myRent) return;
    await downloadRentReceiptPdf({
      receiptNumber: `REC-${myRent.id.slice(-6).toUpperCase()}`,
      tenantName: currentTenant.name,
      tenantPhone: currentTenant.phone,
      apartmentNumber: myApartment?.number ?? '—',
      propertyName: myProperty?.name ?? 'Propriété',
      location: `${myProperty?.neighborhood ?? ''}, ${myProperty?.city ?? 'Brazzaville'}`,
      month: myRent.month,
      amount: myRent.amount,
      paidDate: myRent.paidDate ?? new Date().toISOString().slice(0, 10),
      paymentMethod: overrideMethod ?? myRent.paymentMethod,
    });
  };

  const handleConfirmMobileMoney = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myRent || mmPhone.replace(/[^\d]/g, '').length < 8) return;
    onPayRent(myRent.id, mmOperator);
    setPayDone(true);
    await handleDownloadMyReceipt(mmOperator);
  };

  const handleSubmitIssue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!myApartment || !issueText.trim()) return;
    onReportRepair({
      id: generateId('rep'),
      apartmentId: myApartment.id,
      issue: `${issueText.trim()} (signalé par ${currentTenant?.name ?? 'locataire'})`,
      cost: 0,
      status: 'En attente',
      urgency: issueUrgency,
      reportedDate: new Date().toISOString().slice(0, 10),
    });
    setIssueText('');
    setIssueSent(true);
  };

  const yearlyHistory = currentTenant
    ? computeTenantYearlyHistory(currentTenant, myRent)
    : [];
  const rating = currentTenant
    ? computeTenantRating(currentTenant, myRent)
    : null;

  return (
    <div className="min-h-screen bg-transparent text-[#241719] dark:text-white">
      {/* Subtle Offline Availability Bar */}
      <div className="border-b border-[#EAE3E4]/70 bg-[#FAF6ED]/85 px-4 py-1.5 text-center text-[11px] font-medium text-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16]/85 dark:text-[#D4BE8A]">
        Mode Hors-Connexion disponible - Vous pouvez utiliser l&apos;application même sans internet
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#EAE3E4] bg-white/95 backdrop-blur-sm dark:border-[#561A22] dark:bg-[#2A0A0E]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <span className="hidden text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A] sm:inline">
              Espace Locataire
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {currentTenant && (
              <button
                type="button"
                onClick={() => {
                  setLoggedTenantId(null);
                  setPasswordInput('');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3E4] px-3 py-1.5 text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:text-white dark:hover:bg-[#8A1C2A] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Accueil
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAE3E4] bg-white text-sm dark:border-[#561A22] dark:bg-[#3D0F16] cursor-pointer"
            >
              <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
        {!currentTenant ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#EAE3E4] bg-white/95 p-7 shadow-sm sm:p-8 dark:border-[#561A22] dark:bg-[#3D0F16]/95 animate-fade-in-soft">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                <Lock className="h-5 w-5" />
              </div>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#B8964A] dark:text-[#D4BE8A]">
                <CongoFlag className="w-4 h-2.5" />
                <span>Accès personnel sécurisé</span>
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                {mode === 'login' ? 'Espace Locataire - Connexion' : 'Créer mon mot de passe locataire'}
              </h1>
              <p className="mt-1.5 text-xs text-[#635054] dark:text-[#E8DADD]">
                Consultez uniquement votre appartement, vos loyers et vos reçus PDF.
              </p>
            </div>

            <form
              onSubmit={mode === 'login' ? handleLogin : handleSetupPassword}
              className="mt-6 space-y-4"
            >
              {needsNewTenantFields && (
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    value={fullNameInput}
                    onChange={(e) => {
                      setFullNameInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Ex : Jean Mbemba"
                    className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  Téléphone
                </label>
                <input
                  type="tel"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Ex : 066294189"
                  className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                />
              </div>

              {needsNewTenantFields && (
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Numéro d&apos;appartement (ex : A1)
                  </label>
                  <input
                    type="text"
                    value={aptNumberInput}
                    onChange={(e) => {
                      setAptNumberInput(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Ex : A1"
                    className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                  {mode === 'login' ? 'Mot de passe' : 'Nouveau mot de passe'}
                </label>
                <PasswordInput
                  id="tenant-pw"
                  value={passwordInput}
                  onChange={(val) => {
                    setPasswordInput(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Ex : 0000 ou 1234"
                />
              </div>

              {mode === 'setup' && (
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Confirmer mot de passe
                  </label>
                  <PasswordInput
                    id="tenant-pw-confirm"
                    value={confirmPwInput}
                    onChange={(val) => {
                      setConfirmPwInput(val);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="Confirmer"
                  />
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
              >
                {mode === 'login' ? 'Entrer dans mon espace' : 'Enregistrer et entrer'}
              </button>

              <div className="border-t border-[#EAE3E4] pt-4 text-center dark:border-[#561A22]">
                <button
                  type="button"
                  onClick={() => {
                    setMode((m) => (m === 'login' ? 'setup' : 'login'));
                    setShowNewTenantFields(false);
                    setErrorMsg('');
                  }}
                  className="text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
                >
                  {mode === 'login'
                    ? 'Première fois ? Personnaliser mon mot de passe'
                    : 'Déjà un mot de passe ? Se connecter'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in-soft">
            {/* Welcome Card */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#D4BE8A]/60 bg-white/95 p-6 sm:flex-row sm:items-center dark:border-[#D4BE8A]/40 dark:bg-[#3D0F16]/95">
              <div>
                <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                  Mon espace personnel
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
                  Bonjour, {currentTenant.name}
                </h1>
                <p className="mt-1 text-sm text-[#635054] dark:text-[#E8DADD]">
                  Appt <strong>{myApartment?.number ?? '—'}</strong> · {myProperty?.name ?? ''} ({myProperty?.neighborhood ?? ''}, {myProperty?.city ?? ''})
                </p>
                {rating && (
                  <p className="mt-2 text-xs font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">
                    {'⭐'.repeat(rating.stars)} — {rating.label} ({rating.paidCount}/{rating.dueCount} mois payés)
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setIssueSent(false);
                  setIssueModalOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                Signaler un problème
              </button>
            </div>

            {/* Current Month Rent Card */}
            <div className="rounded-2xl border border-[#EAE3E4] bg-white/95 p-6 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#635054] dark:text-[#E8DADD]">
                    Loyer de {myRent?.month ?? 'Décembre 2026'}
                  </p>
                  <p className="mt-1 font-display text-4xl font-bold text-[#6B0F1A] tabular-nums dark:text-white">
                    {formatFCFA(myRent?.amount ?? currentTenant.rentAmount)}
                  </p>
                  <div className="mt-2">
                    {myRent?.status === 'Payé' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#4ADE80]">
                        <CheckCircle2 className="h-4 w-4" />
                        ✅ Payé le {formatDateFR(myRent.paidDate ?? '')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#B91C1C] dark:bg-[#7F1D1D]/50 dark:text-[#FCA5A5]">
                        <XCircle className="h-4 w-4" />
                        ❌ En retard
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 sm:items-end">
                  {myRent?.status !== 'Payé' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPayDone(false);
                        setPayModalOpen(true);
                      }}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#6B0F1A] px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                    >
                      <Smartphone className="h-5 w-5" />
                      Payer mon loyer
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleDownloadMyReceipt()}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#6B0F1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      Télécharger mon reçu PDF
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Payment History Table */}
            <div className="overflow-hidden rounded-2xl border border-[#EAE3E4] bg-white/95 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
              <div className="border-b border-[#EAE3E4] px-6 py-4 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Mon historique de paiement (2026)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                    <tr>
                      <th className="px-6 py-3">Mois</th>
                      <th className="px-6 py-3">Statut</th>
                      <th className="px-6 py-3 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                    {yearlyHistory.map((row) => (
                      <tr key={row.month}>
                        <td className="px-6 py-3 font-medium text-[#241719] dark:text-white">
                          {row.month}
                        </td>
                        <td className="px-6 py-3">
                          {row.status === 'Payé' && (
                            <span className="text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                              ✅ Payé
                            </span>
                          )}
                          {row.status === 'En retard' && (
                            <span className="text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                              ❌ En retard
                            </span>
                          )}
                          {row.status === 'Non dû' && (
                            <span className="text-xs text-[#635054] dark:text-[#E8DADD]">—</span>
                          )}
                        </td>
                        <td className="px-6 py-3 text-right tabular-nums text-[#241719] dark:text-white">
                          {row.amount > 0 ? formatFCFA(row.amount) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Money Direct Payment Modal */}
      {payModalOpen && myRent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Payer mon loyer
                </h2>
                <button type="button" onClick={() => setPayModalOpen(false)} className="p-1 text-[#635054] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {payDone ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#15803D] dark:text-[#4ADE80]" />
                  <h3 className="mt-3 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                    Paiement enregistré !
                  </h3>
                  <p className="mt-2 text-xs text-[#635054] dark:text-[#E8DADD]">
                    Votre loyer est maintenant marqué <strong>Payé</strong> et votre reçu PDF a été téléchargé automatiquement.
                  </p>
                  <button
                    type="button"
                    onClick={() => setPayModalOpen(false)}
                    className="mt-5 rounded-lg bg-[#6B0F1A] px-6 py-2.5 text-xs font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleConfirmMobileMoney} className="mt-4 space-y-4">
                  <div className="rounded-xl bg-[#FAF6ED] p-4 text-center dark:bg-[#2A0A0E]">
                    <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Montant à payer ({myRent.month})</p>
                    <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                      {formatFCFA(myRent.amount)}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Choisir votre opérateur
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {(['Airtel Money', 'MTN MoMo'] as const).map((op) => (
                        <button
                          key={op}
                          type="button"
                          onClick={() => setMmOperator(op)}
                          className={`rounded-xl border-2 py-3 text-sm font-bold cursor-pointer ${
                            mmOperator === op
                              ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                              : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                          }`}
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Numéro {mmOperator}
                    </label>
                    <input
                      type="tel"
                      required
                      value={mmPhone}
                      onChange={(e) => setMmPhone(e.target.value)}
                      placeholder="+242 06 000 00 00"
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>

                  <p className="text-[11px] text-[#635054] dark:text-[#E8DADD]">
                    Simulation locale : la validation enregistre immédiatement le paiement et génère votre reçu PDF.
                  </p>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#6B0F1A] py-3 text-sm font-bold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                  >
                    Valider le paiement ({mmOperator})
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Report Problem Modal */}
      {issueModalOpen && myApartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Signaler un problème
                </h2>
                <button type="button" onClick={() => setIssueModalOpen(false)} className="p-1 text-[#635054] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {issueSent ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D] dark:text-[#4ADE80]" />
                  <p className="mt-3 text-sm font-semibold text-[#241719] dark:text-white">
                    Signalement transmis au propriétaire !
                  </p>
                  <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD]">
                    Il apparaît maintenant directement dans son espace Dépenses / Réparations avec alerte.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIssueModalOpen(false)}
                    className="mt-5 rounded-lg bg-[#6B0F1A] px-5 py-2 text-xs font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitIssue} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Appartement
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`${myApartment.number} — ${myProperty?.name ?? ''}`}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Décrivez le problème
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={issueText}
                      onChange={(e) => setIssueText(e.target.value)}
                      placeholder="Ex : Fuite d'eau dans la salle de bain..."
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Normal', 'Urgent'] as RepairUrgency[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setIssueUrgency(lvl)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                          issueUrgency === lvl
                            ? lvl === 'Urgent'
                              ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                              : 'border-[#6B0F1A] bg-[#6B0F1A] text-white'
                            : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                        }`}
                      >
                        {lvl === 'Urgent' && <AlertTriangle className="h-3.5 w-3.5" />}
                        {lvl}
                      </button>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-[#6B0F1A] py-2.5 text-sm font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
                  >
                    Envoyer au propriétaire
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
