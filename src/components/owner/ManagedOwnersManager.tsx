import React, { useState } from 'react';
import { Building2, Plus, Trash2, Users2, X } from 'lucide-react';
import type { Apartment, ManagedOwner, Property, RentPayment } from '../../types';
import { formatFCFA, generateId } from '../../utils/format';
import { ModalWatermark } from '../BrandAssets';

interface ManagedOwnersManagerProps {
  mode: 'self' | 'other';
  onChangeMode: (mode: 'self' | 'other') => void;
  properties: Property[];
  apartments: Apartment[];
  rents: RentPayment[];
  managedOwners: ManagedOwner[];
  onAddOwner: (owner: ManagedOwner) => void;
  onDeleteOwner: (ownerId: string) => void;
}

export const ManagedOwnersManager: React.FC<ManagedOwnersManagerProps> = ({
  mode,
  onChangeMode,
  properties,
  apartments,
  rents,
  managedOwners,
  onAddOwner,
  onDeleteOwner,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+242 06 ');
  const [feeRate, setFeeRate] = useState(10);
  const [selectedPropIds, setSelectedPropIds] = useState<string[]>(
    properties[0] ? [properties[0].id] : []
  );
  const [errorMsg, setErrorMsg] = useState('');

  const togglePropSelection = (id: string) => {
    setSelectedPropIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErrorMsg('Veuillez saisir le nom et le téléphone du propriétaire.');
      return;
    }
    onAddOwner({
      id: generateId('own'),
      name: name.trim(),
      phone: phone.trim(),
      managementFeeRate: Math.max(1, Math.min(50, Number(feeRate) || 10)),
      propertyIds: selectedPropIds,
    });
    setName('');
    setPhone('+242 06 ');
    setFeeRate(10);
    setSelectedPropIds([]);
    setErrorMsg('');
    setShowForm(false);
  };

  const computeOwnerBreakdown = (owner: ManagedOwner) => {
    const propSet = new Set(owner.propertyIds);
    const aptSet = new Set(
      apartments.filter((a) => propSet.has(a.propertyId)).map((a) => a.id)
    );
    const collected = rents
      .filter((r) => aptSet.has(r.apartmentId) && r.status === 'Payé')
      .reduce((s, r) => s + r.amount, 0);
    const fee = Math.round((collected * owner.managementFeeRate) / 100);
    const payout = Math.max(0, collected - fee);
    return { collected, fee, payout };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Gestion locative pour compte de tiers
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Multi-Propriétaires
          </h1>
        </div>
        {mode === 'other' && (
          <button
            type="button"
            onClick={() => {
              setSelectedPropIds(properties[0] ? [properties[0].id] : []);
              setErrorMsg('');
              setShowForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Ajouter un propriétaire
          </button>
        )}
      </div>

      {/* Mode Selector */}
      <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
        <p className="text-xs font-semibold text-[#635054] dark:text-[#E8DADD]">
          Mode de gestion actuel :
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => onChangeMode('self')}
            className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-colors cursor-pointer ${
              mode === 'self'
                ? 'border-[#6B0F1A] bg-[#FBF2F3] text-[#6B0F1A] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/50 dark:text-[#E8DADD]'
            }`}
          >
            <Building2 className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Je gère pour moi-même</p>
              <p className="text-xs opacity-80">100 % des loyers vous reviennent directement</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onChangeMode('other')}
            className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition-colors cursor-pointer ${
              mode === 'other'
                ? 'border-[#6B0F1A] bg-[#FBF2F3] text-[#6B0F1A] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/50 dark:text-[#E8DADD]'
            }`}
          >
            <Users2 className="h-5 w-5 shrink-0" />
            <div>
              <p className="text-sm font-bold">Je gère pour un autre propriétaire</p>
              <p className="text-xs opacity-80">Calcul automatique de votre part de gestion et du reversement</p>
            </div>
          </button>
        </div>
      </div>

      {mode === 'self' ? (
        <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-8 text-center dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <p className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
            Gestion directe activée
          </p>
          <p className="mt-2 text-sm text-[#635054] dark:text-[#E8DADD]">
            Vous gérez actuellement vos propres immeubles et maisons. Passez sur « Je gère pour un autre propriétaire » pour activer le calcul automatique des commissions de gestion.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white/95 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <div className="border-b border-[#EAE3E4] px-6 py-4 dark:border-[#561A22]">
            <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
              Reversements mensuels par propriétaire géré
            </h2>
          </div>

          {managedOwners.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
              Aucun propriétaire externe enregistré. Cliquez sur « Ajouter un propriétaire » pour commencer.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                  <tr>
                    <th className="px-6 py-3">Propriétaire géré</th>
                    <th className="px-4 py-3">Taux</th>
                    <th className="px-4 py-3 text-right">Loyer collecté</th>
                    <th className="px-4 py-3 text-right">Ma part gestion</th>
                    <th className="px-4 py-3 text-right">À reverser</th>
                    <th className="px-6 py-3 text-right">Supprimer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                  {managedOwners.map((owner) => {
                    const { collected, fee, payout } = computeOwnerBreakdown(owner);
                    return (
                      <tr key={owner.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-[#241719] dark:text-white">{owner.name}</p>
                          <p className="text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                            {owner.phone} · {owner.propertyIds.length} bien{owner.propertyIds.length > 1 ? 's' : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-[#B8964A] tabular-nums dark:text-[#D4BE8A]">
                          {owner.managementFeeRate}%
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-[#241719] tabular-nums dark:text-white">
                          {formatFCFA(collected)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                          {formatFCFA(fee)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-[#15803D] tabular-nums dark:text-[#4ADE80]">
                          {formatFCFA(payout)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteOwner(owner.id)}
                            className="rounded p-1.5 text-[#635054] hover:text-[#B91C1C] dark:text-[#E8DADD] cursor-pointer"
                            aria-label="Supprimer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add Managed Owner Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Nouveau propriétaire géré
                </h2>
                <button type="button" onClick={() => setShowForm(false)} className="p-1 text-[#635054] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Nom du vrai propriétaire
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex : Albert Ngatsé"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Son téléphone
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Gestion (%)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={feeRate}
                      onChange={(e) => setFeeRate(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Propriétés confiées
                  </label>
                  <div className="mt-2 space-y-2">
                    {properties.map((p) => (
                      <label
                        key={p.id}
                        className="flex items-center gap-2.5 rounded-lg border border-[#EAE3E4] px-3 py-2 text-xs cursor-pointer dark:border-[#561A22] dark:bg-[#2A0A0E]"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPropIds.includes(p.id)}
                          onChange={() => togglePropSelection(p.id)}
                          className="accent-[#6B0F1A] dark:accent-[#D4BE8A]"
                        />
                        <span className="font-medium text-[#241719] dark:text-white">
                          {p.name} — {p.neighborhood}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C]">{errorMsg}</p>}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-xs cursor-pointer dark:border-[#561A22] dark:text-[#E8DADD]">
                    Annuler
                  </button>
                  <button type="submit" className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-xs font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer">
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
