import React, { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  KeyRound,
  Lock,
  LogOut,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  Agent,
  AgentCommission,
  ImmoDataState,
  SubscriptionRequest,
} from '../types';
import { formatFCFA, sanitizePhoneForWhatsApp } from '../utils/format';
import { BrandLogo, CongoFlag } from './BrandAssets';
import { AgentsManager } from './owner/AgentsManager';
import { PasswordInput } from './PasswordInput';
import { SubscriptionSheetSection } from './SubscriptionSheetSection';

interface SuperAdminPageProps {
  data: ImmoDataState;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackHome: () => void;
  onOpenOwnerSpace: () => void;
  onBackupData: () => void;
  onAddAgent: (agent: Agent) => void;
  onDeleteAgent: (agentId: string) => void;
  onAddCommission: (commission: AgentCommission) => void;
  onToggleCommissionStatus: (commissionId: string) => void;
  onUpdateSubscriptionStatus: (
    requestId: string,
    status: NonNullable<SubscriptionRequest['status']>
  ) => void;
  onDeleteSubscription: (requestId: string) => void;
}

const ADMIN_PASSCODE_KEY = 'immopro-congo-admin-passcode-v1';
const DEFAULT_ADMIN_PASSCODE = '1234';

function loadAdminPasscode(): string {
  try {
    const saved = window.localStorage.getItem(ADMIN_PASSCODE_KEY);
    return saved && saved.length > 0 ? saved : DEFAULT_ADMIN_PASSCODE;
  } catch {
    return DEFAULT_ADMIN_PASSCODE;
  }
}

function saveAdminPasscode(passcode: string) {
  try {
    window.localStorage.setItem(ADMIN_PASSCODE_KEY, passcode);
  } catch {
    // ignore storage quota errors
  }
}

export const SuperAdminPage: React.FC<SuperAdminPageProps> = ({
  data,
  theme,
  onToggleTheme,
  onBackHome,
  onOpenOwnerSpace,
  onBackupData,
  onAddAgent,
  onDeleteAgent,
  onAddCommission,
  onToggleCommissionStatus,
  onUpdateSubscriptionStatus,
  onDeleteSubscription,
}) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Change password modal state
  const [changeModalOpen, setChangeModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changeError, setChangeError] = useState('');
  const [changeSuccess, setChangeSuccess] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPasscode = loadAdminPasscode();
    if (password.trim() === currentPasscode) {
      setAuthenticated(true);
      setErrorMsg('');
      setPassword('');
    } else {
      setErrorMsg('Mot de passe incorrect.');
    }
  };

  const openChangeModal = () => {
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setChangeError('');
    setChangeSuccess(false);
    setChangeModalOpen(true);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    const currentPasscode = loadAdminPasscode();
    if (oldPassword.trim() !== currentPasscode) {
      setChangeError("L'ancien mot de passe est incorrect.");
      return;
    }
    if (newPassword.trim().length < 4) {
      setChangeError('Le nouveau mot de passe doit contenir au moins 4 caractères.');
      return;
    }
    if (newPassword.trim() !== confirmPassword.trim()) {
      setChangeError('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }
    saveAdminPasscode(newPassword.trim());
    setChangeError('');
    setChangeSuccess(true);
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const occupiedCount = data.apartments.filter((a) => a.status === 'Occupé').length;
  const freeCount = data.apartments.filter((a) => a.status === 'Libre').length;
  const paidTotal = data.rents
    .filter((r) => r.status === 'Payé')
    .reduce((sum, r) => sum + r.amount, 0);
  const lateCount = data.rents.filter((r) => r.status === 'En retard').length;
  const pendingRequestsCount = data.subscriptionRequests.filter(
    (r) => !r.status || r.status === 'En attente'
  ).length;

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
              Super Administrateur
            </span>
          </div>

          <div className="flex items-center gap-2">
            {authenticated && (
              <>
                <button
                  type="button"
                  onClick={openChangeModal}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#D4BE8A]/60 dark:bg-[#3D0F16] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D] whitespace-nowrap cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Modifier mon mot de passe</span>
                  <span className="sm:hidden">Mot de passe</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthenticated(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3E4] px-3 py-1.5 text-xs font-semibold text-[#635054] transition-colors hover:text-[#6B0F1A] dark:border-[#561A22] dark:text-[#E8DADD] dark:hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden md:inline">Verrouiller</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:text-white dark:hover:bg-[#8A1C2A] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden sm:inline">Accueil</span>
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
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        {!authenticated ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#EAE3E4] bg-white/95 p-8 shadow-sm dark:border-[#561A22] dark:bg-[#3D0F16]/95">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                <Lock className="h-5 w-5" />
              </div>
              <h1 className="mt-4 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                Super Administrateur
              </h1>
              <p className="mt-1.5 text-sm text-[#635054] dark:text-[#E8DADD]">
                Saisissez le mot de passe d&apos;accès pour consulter la console d&apos;administration.
              </p>
            </div>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="super-admin-password"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Mot de passe
                </label>
                <PasswordInput
                  id="super-admin-password"
                  value={password}
                  onChange={(val) => {
                    setPassword(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Entrez le mot de passe"
                  autoFocus
                  autoComplete="current-password"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                className="w-full rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
              >
                Accéder
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-8 animate-fade-in-soft">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                  <CongoFlag className="w-4 h-2.5" />
                  <span>Console Direction</span>
                </div>
                <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
                  Administration ImmoPro Congo
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onBackupData}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-[#D4BE8A] cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Sauvegarder mes données
                </button>
                <button
                  type="button"
                  onClick={onOpenOwnerSpace}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                >
                  <Building2 className="h-4 w-4" />
                  Ouvrir l&apos;Espace Propriétaire
                </button>
              </div>
            </div>

            <p className="text-xs font-medium text-[#635054] dark:text-[#E8DADD]">
              Vos données sont sauvegardées, même si votre téléphone se casse, vous ne perdez rien
            </p>

            {/* Fiche d'Abonnement Card & List */}
            <SubscriptionSheetSection />

            {/* Mes Agents & Commissions */}
            <div className="rounded-2xl border border-[#EAE3E4] bg-white/85 p-6 dark:border-[#561A22] dark:bg-[#3D0F16]/85">
              <AgentsManager
                agents={data.agents ?? []}
                commissions={data.commissions ?? []}
                tenants={data.tenants}
                onAddAgent={onAddAgent}
                onDeleteAgent={onDeleteAgent}
                onAddCommission={onAddCommission}
                onToggleCommissionStatus={onToggleCommissionStatus}
                compact
              />
            </div>

            {/* Key overview cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
                <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Demandes d&apos;abonnement</p>
                <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white tabular-nums">
                  {data.subscriptionRequests.length}
                </p>
                <p className="mt-1 text-xs font-medium text-[#B8964A] dark:text-[#D4BE8A] tabular-nums">
                  {pendingRequestsCount} en attente
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
                <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Propriétés / Logements</p>
                <p className="mt-1 font-display text-3xl font-bold text-[#241719] dark:text-white tabular-nums">
                  {data.properties.length}
                </p>
                <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                  {occupiedCount} occupés · {freeCount} libres
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
                <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Locataires actifs</p>
                <p className="mt-1 font-display text-3xl font-bold text-[#241719] dark:text-white tabular-nums">
                  {data.tenants.length}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#635054] dark:text-[#E8DADD]">
                  <Users className="h-3.5 w-3.5 text-[#B8964A] dark:text-[#D4BE8A]" />
                  <span>{data.repairs.length} réparations suivies</span>
                </p>
              </div>
              <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
                <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Loyers encaissés</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums">
                  {formatFCFA(paidTotal)}
                </p>
                <p className="mt-1 text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums">
                  {lateCount} en retard
                </p>
              </div>
            </div>

            {/* Subscription Requests List */}
            <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white/95 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
              <div className="border-b border-[#EAE3E4] px-6 py-4 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Demandes d&apos;abonnement reçues
                </h2>
              </div>

              {data.subscriptionRequests.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
                  Aucune demande d&apos;abonnement enregistrée pour le moment.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                      <tr>
                        <th className="px-5 py-3">Client</th>
                        <th className="px-5 py-3">Téléphone / Ville</th>
                        <th className="px-5 py-3">Formule</th>
                        <th className="px-5 py-3">Paiement</th>
                        <th className="px-5 py-3">Statut</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                      {data.subscriptionRequests.map((req) => {
                        const status = req.status ?? 'En attente';
                        const waDigits = sanitizePhoneForWhatsApp(req.phone);
                        return (
                          <tr key={req.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                            <td className="px-5 py-3.5">
                              <div className="font-semibold text-[#241719] dark:text-white">
                                {req.fullName}
                              </div>
                              <div className="text-xs text-[#635054] dark:text-[#E8DADD]">
                                {req.createdAt}
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <a
                                href={`https://wa.me/${waDigits}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] tabular-nums"
                              >
                                {req.phone}
                              </a>
                              <div className="text-xs text-[#635054] dark:text-[#E8DADD]">
                                {req.city}
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="font-semibold text-[#241719] dark:text-white">
                                {req.planName} · {req.billingCycle}
                              </div>
                              <div className="text-xs text-[#635054] dark:text-[#E8DADD]">
                                Installation : {req.installationTier}
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-xs font-medium text-[#241719] dark:text-[#E8DADD]">
                              {req.paymentOperator}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
                                  status === 'Validée'
                                    ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#4ADE80]'
                                    : status === 'Refusée'
                                      ? 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-[#7F1D1D]/50 dark:text-[#FCA5A5]'
                                      : 'bg-[#FAF6ED] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  title="Valider"
                                  onClick={() => onUpdateSubscriptionStatus(req.id, 'Validée')}
                                  className="rounded-lg p-1.5 text-[#15803D] hover:bg-[#DCFCE7] dark:text-[#4ADE80] dark:hover:bg-[#14532D]/40 cursor-pointer"
                                >
                                  <CheckCircle2 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  title="Refuser"
                                  onClick={() => onUpdateSubscriptionStatus(req.id, 'Refusée')}
                                  className="rounded-lg p-1.5 text-[#B91C1C] hover:bg-[#FEE2E2] dark:text-[#FCA5A5] dark:hover:bg-[#7F1D1D]/40 cursor-pointer"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  title="Supprimer"
                                  onClick={() => onDeleteSubscription(req.id)}
                                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] hover:text-[#B91C1C] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Change Admin Password Modal */}
      {changeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-admin-pw-title"
          >
            <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
              <h2
                id="change-admin-pw-title"
                className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white"
              >
                Modifier mon mot de passe
              </h2>
              <button
                type="button"
                onClick={() => setChangeModalOpen(false)}
                className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {changeSuccess ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D] dark:text-[#4ADE80]" />
                <p className="mt-3 text-sm font-semibold text-[#241719] dark:text-white">
                  Mot de passe modifié et sauvegardé avec succès !
                </p>
                <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD]">
                  Votre nouveau mot de passe sera utilisé même après fermeture de l&apos;application.
                </p>
                <button
                  type="button"
                  onClick={() => setChangeModalOpen(false)}
                  className="mt-5 rounded-lg bg-[#6B0F1A] px-6 py-2 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="admin-old-pw"
                    className="block text-xs font-semibold text-[#241719] dark:text-white"
                  >
                    Ancien mot de passe
                  </label>
                  <PasswordInput
                    id="admin-old-pw"
                    value={oldPassword}
                    onChange={(val) => {
                      setOldPassword(val);
                      if (changeError) setChangeError('');
                    }}
                    placeholder="Ancien mot de passe"
                    autoFocus
                    autoComplete="current-password"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-new-pw"
                    className="block text-xs font-semibold text-[#241719] dark:text-white"
                  >
                    Nouveau mot de passe
                  </label>
                  <PasswordInput
                    id="admin-new-pw"
                    value={newPassword}
                    onChange={(val) => {
                      setNewPassword(val);
                      if (changeError) setChangeError('');
                    }}
                    placeholder="Nouveau mot de passe"
                    autoComplete="new-password"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-confirm-pw"
                    className="block text-xs font-semibold text-[#241719] dark:text-white"
                  >
                    Confirmer
                  </label>
                  <PasswordInput
                    id="admin-confirm-pw"
                    value={confirmPassword}
                    onChange={(val) => {
                      setConfirmPassword(val);
                      if (changeError) setChangeError('');
                    }}
                    placeholder="Confirmez le nouveau mot de passe"
                    autoComplete="new-password"
                  />
                </div>

                {changeError && (
                  <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                    {changeError}
                  </p>
                )}

                <div className="flex justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setChangeModalOpen(false)}
                    className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-xs font-medium text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
