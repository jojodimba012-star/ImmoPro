import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSignature,
  Phone,
  Plus,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import type { Agent, Apartment, Property, RentPayment, Tenant } from '../../types';
import { formatDateFR, formatFCFA, generateId } from '../../utils/format';
import { downloadLeaseContractPdf } from '../../utils/pdfGenerators';
import {
  computeTenantRating,
  computeTenantYearlyHistory,
} from '../../utils/tenantRating';
import { BrandLogo, ModalWatermark } from '../BrandAssets';

interface TenantsManagerProps {
  properties: Property[];
  apartments: Apartment[];
  tenants: Tenant[];
  rents: RentPayment[];
  agents: Agent[];
  onAddTenant: (tenant: Tenant) => void;
}

export const TenantsManager: React.FC<TenantsManagerProps> = ({
  properties,
  apartments,
  tenants,
  rents,
  agents,
  onAddTenant,
}) => {
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);

  // Add tenant state
  const freeApartments = apartments.filter((a) => a.status === 'Libre');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+242 06 ');
  const [apartmentId, setApartmentId] = useState(
    freeApartments[0]?.id ?? apartments[0]?.id ?? ''
  );
  const [moveInDate, setMoveInDate] = useState('2026-12-01');
  const [rentAmount, setRentAmount] = useState(
    freeApartments[0]?.rentAmount ?? 200000
  );
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // History modal
  const [historyTenantId, setHistoryTenantId] = useState<string | null>(null);

  // Contract modal
  const [contractOpen, setContractOpen] = useState(false);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('+242 06 ');
  const [cAptId, setCAptId] = useState(apartments[0]?.id ?? '');
  const [cRent, setCRent] = useState(apartments[0]?.rentAmount ?? 250000);
  const [cStartDate, setCStartDate] = useState('2026-12-01');
  const [cDuration, setCDuration] = useState<'6 mois' | '1 an'>('1 an');
  const [cDeposit, setCDeposit] = useState((apartments[0]?.rentAmount ?? 250000) * 2);
  const [cBusy, setCBusy] = useState(false);

  const historyTenant = tenants.find((t) => t.id === historyTenantId);
  const historyApt = apartments.find((a) => a.id === historyTenant?.apartmentId);
  const historyProp = properties.find((p) => p.id === historyApt?.propertyId);
  const historyCurrentRent = rents.find((r) => r.tenantId === historyTenant?.id);
  const yearlyRows = historyTenant
    ? computeTenantYearlyHistory(historyTenant, historyCurrentRent)
    : [];
  const historyRating = historyTenant
    ? computeTenantRating(historyTenant, historyCurrentRent)
    : null;
  const dueRows = yearlyRows.filter((r) => r.status !== 'Non dû');
  const paidMonthsCount = dueRows.filter((r) => r.status === 'Payé').length;
  const lateMonthsCount = dueRows.filter((r) => r.status === 'En retard').length;

  const filtered = tenants.filter((t) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const apt = apartments.find((a) => a.id === t.apartmentId);
    const prop = properties.find((p) => p.id === apt?.propertyId);
    return (
      t.name.toLowerCase().includes(q) ||
      t.phone.toLowerCase().includes(q) ||
      (apt?.number.toLowerCase().includes(q) ?? false) ||
      (prop?.name.toLowerCase().includes(q) ?? false)
    );
  });

  const openContractForTenant = (tenant?: Tenant) => {
    if (tenant) {
      const apt = apartments.find((a) => a.id === tenant.apartmentId);
      setCName(tenant.name);
      setCPhone(tenant.phone);
      setCAptId(tenant.apartmentId);
      setCRent(tenant.rentAmount);
      setCStartDate(tenant.moveInDate || '2026-12-01');
      setCDeposit(tenant.rentAmount * 2);
      if (apt) setCAptId(apt.id);
    } else {
      const defaultApt = apartments[0];
      setCName('');
      setCPhone('+242 06 ');
      setCAptId(defaultApt?.id ?? '');
      setCRent(defaultApt?.rentAmount ?? 250000);
      setCStartDate(new Date().toISOString().slice(0, 10));
      setCDeposit((defaultApt?.rentAmount ?? 250000) * 2);
    }
    setCDuration('1 an');
    setContractOpen(true);
  };

  const handleSelectContractApt = (id: string) => {
    setCAptId(id);
    const found = apartments.find((a) => a.id === id);
    if (found) {
      setCRent(found.rentAmount);
      setCDeposit(found.rentAmount * 2);
    }
  };

  const handleDownloadContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cAptId) return;
    const apt = apartments.find((a) => a.id === cAptId);
    const prop = properties.find((p) => p.id === apt?.propertyId);
    setCBusy(true);
    try {
      await downloadLeaseContractPdf({
        tenantName: cName.trim(),
        tenantPhone: cPhone.trim(),
        apartmentNumber: apt?.number ?? '—',
        propertyName: prop?.name ?? 'Propriété',
        location: `${prop?.neighborhood ?? ''}, ${prop?.city ?? 'Brazzaville'}`,
        monthlyRent: Math.max(0, Number(cRent) || 0),
        startDate: cStartDate,
        durationLabel: cDuration,
        depositAmount: Math.max(0, Number(cDeposit) || 0),
      });
    } finally {
      setCBusy(false);
    }
  };

  const handleSelectApt = (id: string) => {
    setApartmentId(id);
    const found = apartments.find((a) => a.id === id);
    if (found) setRentAmount(found.rentAmount);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !apartmentId) {
      setErrorMsg('Veuillez compléter le nom, le téléphone et l’appartement.');
      return;
    }
    onAddTenant({
      id: generateId('ten'),
      name: name.trim(),
      phone: phone.trim(),
      apartmentId,
      moveInDate,
      rentAmount: Math.max(10000, Number(rentAmount) || 0),
      agentId: selectedAgentId || undefined,
    });
    setName('');
    setPhone('+242 06 ');
    setSelectedAgentId('');
    setErrorMsg('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Dossiers actifs · {tenants.length} locataire{tenants.length > 1 ? 's' : ''}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Mes Locataires
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => openContractForTenant()}
            disabled={apartments.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-sm font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <FileSignature className="h-4 w-4" />
            Générer Contrat
          </button>
          <button
            type="button"
            onClick={() => {
              const defaultApt = freeApartments[0] ?? apartments[0];
              if (defaultApt) {
                setApartmentId(defaultApt.id);
                setRentAmount(defaultApt.rentAmount);
              }
              setShowForm(true);
            }}
            disabled={apartments.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Ajouter un locataire
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#635054] dark:text-[#E8DADD]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par nom, téléphone ou appartement..."
          className="w-full rounded-lg border border-[#EAE3E4] bg-white py-2.5 pr-4 pl-10 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#3D0F16] dark:text-white dark:placeholder-[#B9A4A8]"
        />
      </div>

      {/* Tenants table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white dark:border-[#561A22] dark:bg-[#3D0F16]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                <th className="px-6 py-3.5">Nom (cliquer pour historique)</th>
                <th className="px-4 py-3.5">Note</th>
                <th className="px-6 py-3.5">Téléphone</th>
                <th className="px-6 py-3.5">Appartement</th>
                <th className="px-6 py-3.5">Date d&apos;entrée</th>
                <th className="px-6 py-3.5 text-right">Loyer</th>
                <th className="px-6 py-3.5 text-right">Contrat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
                    Aucun locataire ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((t) => {
                  const apt = apartments.find((a) => a.id === t.apartmentId);
                  const prop = properties.find((p) => p.id === apt?.propertyId);
                  const currentRent = rents.find((r) => r.tenantId === t.id);
                  const rating = computeTenantRating(t, currentRent);
                  return (
                    <tr key={t.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setHistoryTenantId(t.id)}
                          className="text-left font-semibold text-[#6B0F1A] hover:underline dark:text-white dark:hover:text-[#D4BE8A] cursor-pointer"
                        >
                          {t.name}
                        </button>
                        <span className="block text-[11px] text-[#635054] dark:text-[#E8DADD]">
                          Voir historique de paiement
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-xs leading-tight" title={rating.label}>
                          <span>{'⭐'.repeat(rating.stars)}</span>
                          <span className="block text-[10px] font-semibold text-[#635054] dark:text-[#E8DADD]">
                            {rating.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-[#635054] dark:text-[#E8DADD] tabular-nums">
                        <a
                          href={`tel:${t.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 hover:text-[#6B0F1A] dark:hover:text-[#D4BE8A]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#B8964A] dark:text-[#D4BE8A]" />
                          {t.phone}
                        </a>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-[#241719] dark:text-white">
                          {apt?.number ?? '—'}
                        </span>
                        <span className="block text-xs text-[#635054] dark:text-[#E8DADD]">
                          {prop?.name ?? 'Propriété'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#635054] dark:text-[#E8DADD] tabular-nums">
                        {formatDateFR(t.moveInDate)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                        {formatFCFA(t.rentAmount)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openContractForTenant(t)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAE3E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] hover:border-[#6B0F1A] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] whitespace-nowrap cursor-pointer"
                        >
                          <FileSignature className="h-3.5 w-3.5" />
                          Contrat
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tenant Payment History Modal */}
      {historyTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-start justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
                    Historique de paiement · 2026
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                    {historyTenant.name}
                  </h2>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                    Appt {historyApt?.number ?? '—'} · {historyProp?.name ?? ''} · {historyTenant.phone}
                    {historyTenant.agentId && agents.find((a) => a.id === historyTenant.agentId)
                      ? ` · Agent : ${agents.find((a) => a.id === historyTenant.agentId)?.name}`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHistoryTenantId(null)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Top reliability summary */}
              <div
                className={`mt-5 flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold ${
                  lateMonthsCount >= 2
                    ? 'border-[#B91C1C]/35 bg-[#FEF2F2] text-[#B91C1C] dark:border-[#FCA5A5]/30 dark:bg-[#7F1D1D]/40 dark:text-[#FCA5A5]'
                    : 'border-[#15803D]/35 bg-[#F0FDF4] text-[#15803D] dark:border-[#4ADE80]/30 dark:bg-[#14532D]/40 dark:text-[#4ADE80]'
                }`}
              >
                {lateMonthsCount >= 2 ? (
                  <XCircle className="h-5 w-5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                )}
                <span>
                  {historyRating ? `${'⭐'.repeat(historyRating.stars)} ${historyRating.label} — ` : ''}
                  {lateMonthsCount >= 2
                    ? `Attention, ${lateMonthsCount} mois de retard sur ${dueRows.length} (${paidMonthsCount}/${dueRows.length} payés)`
                    : `Ce locataire a payé ${paidMonthsCount} mois sur ${dueRows.length}, très bon payeur`}
                </span>
              </div>

              {/* Monthly table */}
              <div className="mt-5 overflow-hidden rounded-xl border border-[#EAE3E4] dark:border-[#561A22]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/70 dark:text-[#E8DADD]">
                    <tr>
                      <th className="px-4 py-2.5">Mois</th>
                      <th className="px-4 py-2.5">Statut</th>
                      <th className="px-4 py-2.5 text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                    {yearlyRows.map((row) => (
                      <tr key={row.month}>
                        <td className="px-4 py-2.5 font-medium text-[#241719] dark:text-white">
                          {row.month}
                        </td>
                        <td className="px-4 py-2.5">
                          {row.status === 'Payé' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]">
                              ✅ Payé
                            </span>
                          )}
                          {row.status === 'En retard' && (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                              ❌ En retard
                            </span>
                          )}
                          {row.status === 'Non dû' && (
                            <span className="text-xs text-[#635054] dark:text-[#E8DADD]">—</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums text-[#241719] dark:text-white">
                          {row.amount > 0 ? formatFCFA(row.amount) : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const t = historyTenant;
                    setHistoryTenantId(null);
                    openContractForTenant(t);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] px-4 py-2 text-xs font-semibold text-[#6B0F1A] dark:border-[#D4BE8A] dark:text-[#D4BE8A] cursor-pointer"
                >
                  <FileSignature className="h-3.5 w-3.5" />
                  Générer Contrat
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryTenantId(null)}
                  className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-xs font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lease Contract Generator Modal */}
      {contractOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <BrandLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setContractOpen(false)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                Générer un Contrat de Location
              </h2>
              <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                Modèle adapté à la République du Congo avec filigrane ImmoPro Congo et zones de signatures.
              </p>

              <form onSubmit={handleDownloadContract} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Nom du locataire
                    </label>
                    <input
                      type="text"
                      required
                      value={cName}
                      onChange={(e) => setCName(e.target.value)}
                      placeholder="Ex : Mireille Ngoma"
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={cPhone}
                      onChange={(e) => setCPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Appartement
                  </label>
                  <select
                    value={cAptId}
                    onChange={(e) => handleSelectContractApt(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {apartments.map((a) => {
                      const prop = properties.find((p) => p.id === a.propertyId);
                      return (
                        <option key={a.id} value={a.id}>
                          {a.number} — {prop?.name ?? ''} ({prop?.city ?? ''})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Montant du loyer (FCFA)
                    </label>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={cRent}
                      onChange={(e) => setCRent(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Caution (FCFA)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={cDeposit}
                      onChange={(e) => setCDeposit(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Date d&apos;entrée
                    </label>
                    <input
                      type="date"
                      value={cStartDate}
                      onChange={(e) => setCStartDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Durée
                    </label>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(['6 mois', '1 an'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setCDuration(d)}
                          className={`rounded-lg border py-2.5 text-xs font-semibold cursor-pointer ${
                            cDuration === d
                              ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                              : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                          }`}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7]/80 p-3.5 text-xs text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/80 dark:text-[#E8DADD]">
                  Le PDF inclura automatiquement les règles usuelles de location au Congo (paiement du 1er au 5, E2C/LCDE, préavis 1 mois, interdiction de sous-location sans accord) et les emplacements de signature propriétaire + locataire.
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setContractOpen(false)}
                    className="rounded-lg border border-[#EAE3E4] px-4 py-2.5 text-xs font-medium text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                  >
                    Fermer
                  </button>
                  <button
                    type="submit"
                    disabled={cBusy}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-60 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    {cBusy ? 'Génération...' : 'Télécharger le Contrat (PDF)'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add tenant modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                  Nouveau locataire
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Nadine Koumba"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Téléphone (Congo)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+242 06 000 00 00"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Appartement
                  </label>
                  <select
                    value={apartmentId}
                    onChange={(e) => handleSelectApt(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {apartments.map((a) => {
                      const prop = properties.find((p) => p.id === a.propertyId);
                      return (
                        <option key={a.id} value={a.id}>
                          {a.number} — {prop?.name ?? ''} ({a.status})
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Date d&apos;entrée
                    </label>
                    <input
                      type="date"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Loyer (FCFA)
                    </label>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={rentAmount}
                      onChange={(e) => setRentAmount(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>
                {agents.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Agent / démarcheur ayant trouvé ce locataire (optionnel)
                    </label>
                    <select
                      value={selectedAgentId}
                      onChange={(e) => setSelectedAgentId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    >
                      <option value="">Aucun agent</option>
                      {agents.map((ag) => (
                        <option key={ag.id} value={ag.id}>
                          {ag.name} ({ag.commissionRate}%)
                        </option>
                      ))}
                    </select>
                    {selectedAgentId && (() => {
                      const ag = agents.find((a) => a.id === selectedAgentId);
                      if (!ag) return null;
                      const commission = Math.round(((Number(rentAmount) || 0) * ag.commissionRate) / 100);
                      return (
                        <p className="mt-1.5 text-xs font-semibold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                          Loyer {formatFCFA(Number(rentAmount) || 0)} × {ag.commissionRate}% = Commission {formatFCFA(commission)}
                        </p>
                      );
                    })()}
                  </div>
                )}
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{errorMsg}</p>}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-sm text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] cursor-pointer"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
