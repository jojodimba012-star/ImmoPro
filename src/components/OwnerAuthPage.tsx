import React, { useState } from 'react';
import { ArrowLeft, Lock, MessageCircle, UserPlus } from 'lucide-react';
import { BrandLogo, CongoFlag } from './BrandAssets';
import { PasswordInput } from './PasswordInput';

export interface OwnerAccount {
  name: string;
  phone: string;
  password: string;
  createdAt: string;
}

const OWNERS_STORAGE_KEY = 'immopro-congo-owners-v1';

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

function loadOwnerAccounts(): OwnerAccount[] {
  try {
    const raw = window.localStorage.getItem(OWNERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOwnerAccounts(accounts: OwnerAccount[]) {
  try {
    window.localStorage.setItem(OWNERS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

interface OwnerAuthPageProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onBackHome: () => void;
  onAuthenticated: () => void;
}

export const OwnerAuthPage: React.FC<OwnerAuthPageProps> = ({
  theme,
  onToggleTheme,
  onBackHome,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showForgotMessage, setShowForgotMessage] = useState(false);

  // Login fields
  const [loginPhone, setLoginPhone] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizePhone(loginPhone);
    if (digits.length < 8) {
      setErrorMsg('Veuillez saisir un numéro Téléphone / WhatsApp valide.');
      return;
    }
    if (!loginPassword) {
      setErrorMsg('Veuillez saisir votre mot de passe.');
      return;
    }

    const accounts = loadOwnerAccounts();
    const matched = accounts.find((acc) => {
      const accDigits = normalizePhone(acc.phone);
      const samePhone =
        accDigits === digits ||
        accDigits.endsWith(digits.slice(-9)) ||
        digits.endsWith(accDigits.slice(-9));
      return samePhone && acc.password === loginPassword;
    });

    if (!matched) {
      setErrorMsg(
        accounts.length === 0
          ? 'Aucun compte enregistré. Cliquez sur « Première fois ? Créer mon mot de passe ».'
          : 'Téléphone ou mot de passe incorrect.'
      );
      return;
    }

    setErrorMsg('');
    onAuthenticated();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = regName.trim();
    const digits = normalizePhone(regPhone);

    if (cleanName.length < 2) {
      setErrorMsg('Veuillez saisir votre nom complet.');
      return;
    }
    if (digits.length < 8) {
      setErrorMsg('Veuillez saisir un numéro Téléphone / WhatsApp valide.');
      return;
    }
    if (regPassword.length < 4) {
      setErrorMsg('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }
    if (regPassword !== regConfirm) {
      setErrorMsg('Les deux mots de passe ne correspondent pas.');
      return;
    }

    const accounts = loadOwnerAccounts();
    const existingIndex = accounts.findIndex((acc) => {
      const accDigits = normalizePhone(acc.phone);
      return (
        accDigits === digits ||
        (digits.length >= 9 && accDigits.endsWith(digits.slice(-9)))
      );
    });

    const newAccount: OwnerAccount = {
      name: cleanName,
      phone: regPhone.trim(),
      password: regPassword,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    if (existingIndex >= 0) {
      accounts[existingIndex] = newAccount;
    } else {
      accounts.push(newAccount);
    }

    saveOwnerAccounts(accounts);
    setErrorMsg('');
    onAuthenticated();
  };

  return (
    <div className="min-h-screen bg-transparent text-[#241719] dark:text-white">
      {/* Subtle Offline Availability Bar */}
      <div className="border-b border-[#EAE3E4]/70 bg-[#FAF6ED]/85 px-4 py-1.5 text-center text-[11px] font-medium text-[#6B0F1A] dark:border-[#561A22] dark:bg-[#3D0F16]/85 dark:text-[#D4BE8A]">
        Mode Hors-Connexion disponible - Vous pouvez utiliser l&apos;application même sans internet
      </div>

      {/* Header matching app aesthetic */}
      <header className="sticky top-0 z-30 border-b border-[#EAE3E4] bg-white/95 backdrop-blur-sm dark:border-[#561A22] dark:bg-[#2A0A0E]/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center cursor-pointer focus-visible:outline-none"
            aria-label="Retour à l'accueil ImmoPro Congo"
          >
            <BrandLogo size="sm" />
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] px-3.5 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:text-white dark:hover:bg-[#8A1C2A] whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Accueil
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

      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-[#EAE3E4] bg-white p-7 shadow-sm sm:p-8 dark:border-[#561A22] dark:bg-[#3D0F16] animate-fade-in-soft">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
              {mode === 'login' ? (
                <Lock className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#B8964A] dark:text-[#D4BE8A]">
              <CongoFlag className="w-4 h-2.5" />
              <span>ImmoPro Congo</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
              {mode === 'login'
                ? 'Espace Propriétaire - Connexion'
                : 'Créer mon compte Propriétaire'}
            </h1>
            <p className="mt-1.5 text-sm text-[#635054] dark:text-[#E8DADD]">
              {mode === 'login'
                ? 'Connectez-vous pour accéder à vos propriétés, locataires et loyers.'
                : 'Enregistrez vos identifiants pour sécuriser l’accès à votre espace.'}
            </p>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="owner-login-phone"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Téléphone / WhatsApp
                </label>
                <input
                  id="owner-login-phone"
                  type="tel"
                  value={loginPhone}
                  onChange={(e) => {
                    setLoginPhone(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="+242 06 000 00 00"
                  autoFocus
                  className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-login-password"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Mot de passe
                </label>
                <PasswordInput
                  id="owner-login-password"
                  value={loginPassword}
                  onChange={(val) => {
                    setLoginPassword(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Entrez votre mot de passe"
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
                Entrer dans mon espace
              </button>

              <div className="space-y-3 border-t border-[#EAE3E4] pt-4 text-center dark:border-[#561A22]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                    setShowForgotMessage(false);
                  }}
                  className="text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
                >
                  Première fois ? Créer mon mot de passe
                </button>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowForgotMessage((prev) => !prev)}
                    className="text-xs text-[#635054] hover:text-[#6B0F1A] hover:underline dark:text-[#E8DADD] dark:hover:text-white cursor-pointer"
                  >
                    Mot de passe oublié ?
                  </button>
                </div>

                {showForgotMessage && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#D4BE8A]/70 bg-[#FAF6ED] p-3.5 text-left text-xs leading-relaxed text-[#6B0F1A] dark:border-[#D4BE8A]/40 dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                    <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>
                      Contactez l&apos;Administrateur ImmoPro sur WhatsApp pour réinitialiser votre mot de passe
                    </span>
                  </div>
                )}
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="owner-reg-name"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Nom
                </label>
                <input
                  id="owner-reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => {
                    setRegName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Ex : Paulin Nkounkou"
                  autoFocus
                  className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-reg-phone"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Téléphone / WhatsApp
                </label>
                <input
                  id="owner-reg-phone"
                  type="tel"
                  value={regPhone}
                  onChange={(e) => {
                    setRegPhone(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="+242 06 000 00 00"
                  className="mt-1.5 block w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#241719] focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-reg-password"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Créer un mot de passe
                </label>
                <PasswordInput
                  id="owner-reg-password"
                  value={regPassword}
                  onChange={(val) => {
                    setRegPassword(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Choisissez un mot de passe"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label
                  htmlFor="owner-reg-confirm"
                  className="block text-xs font-semibold text-[#241719] dark:text-white"
                >
                  Confirmer mot de passe
                </label>
                <PasswordInput
                  id="owner-reg-confirm"
                  value={regConfirm}
                  onChange={(val) => {
                    setRegConfirm(val);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Confirmez votre mot de passe"
                  autoComplete="new-password"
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
                Créer mon compte
              </button>

              <div className="border-t border-[#EAE3E4] pt-4 text-center dark:border-[#561A22]">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                  }}
                  className="text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
                >
                  Déjà un compte ? Se connecter
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
