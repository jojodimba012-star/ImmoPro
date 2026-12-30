import React, { useState } from 'react';
import { AlertTriangle, Plus, Trash2, X } from 'lucide-react';
import type {
  Apartment,
  Property,
  Repair,
  RepairStatus,
  RepairUrgency,
} from '../../types';
import { formatDateFR, formatFCFA, generateId } from '../../utils/format';
import { ModalWatermark } from '../BrandAssets';

interface RepairsManagerProps {
  properties: Property[];
  apartments: Apartment[];
  repairs: Repair[];
  onAddRepair: (repair: Repair) => void;
  onUpdateStatus: (repairId: string, status: RepairStatus) => void;
  onUpdateUrgency: (repairId: string, urgency: RepairUrgency) => void;
  onDeleteRepair: (repairId: string) => void;
}

const STATUS_OPTIONS: RepairStatus[] = ['En attente', 'En cours', 'Terminée'];

export const RepairsManager: React.FC<RepairsManagerProps> = ({
  properties,
  apartments,
  repairs,
  onAddRepair,
  onUpdateStatus,
  onUpdateUrgency,
  onDeleteRepair,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [apartmentId, setApartmentId] = useState(apartments[0]?.id ?? '');
  const [issue, setIssue] = useState('');
  const [cost, setCost] = useState(25000);
  const [status, setStatus] = useState<RepairStatus>('En attente');
  const [urgency, setUrgency] = useState<RepairUrgency>('Normal');
  const [errorMsg, setErrorMsg] = useState('');

  const totalCost = repairs.reduce((s, r) => s + r.cost, 0);
  const pendingCount = repairs.filter((r) => r.status === 'En attente').length;
  const urgentCount = repairs.filter(
    (r) => r.urgency === 'Urgent' && r.status !== 'Terminée'
  ).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apartmentId || !issue.trim()) {
      setErrorMsg('Veuillez choisir un appartement et décrire le problème.');
      return;
    }
    onAddRepair({
      id: generateId('rep'),
      apartmentId,
      issue: issue.trim(),
      cost: Math.max(0, Number(cost) || 0),
      status,
      urgency,
      reportedDate: new Date().toISOString().slice(0, 10),
    });
    setIssue('');
    setCost(25000);
    setStatus('En attente');
    setUrgency('Normal');
    setErrorMsg('');
    setShowForm(false);
  };

  const getStatusClass = (st: RepairStatus) => {
    if (st === 'Terminée') return 'bg-[#F0FDF4] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#4ADE80]';
    if (st === 'En cours') return 'bg-[#FCF7EC] text-[#92660E] dark:bg-[#78350F]/40 dark:text-[#FCD34D]';
    return 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#7F1D1D]/45 dark:text-[#FCA5A5]';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Entretien et travaux
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Dépenses / Réparations
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setApartmentId(apartments[0]?.id ?? '');
            setUrgency('Normal');
            setShowForm(true);
          }}
          disabled={apartments.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-50 whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Ajouter une réparation
        </button>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <span className="text-xs text-[#635054] dark:text-[#E8DADD]">Total des dépenses</span>
          <p className="mt-2 font-display text-2xl font-bold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
            {formatFCFA(totalCost)}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <span className="text-xs text-[#635054] dark:text-[#E8DADD]">En attente</span>
          <p className="mt-2 font-display text-2xl font-bold text-[#92660E] dark:text-[#FCD34D] tabular-nums">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <span className="flex items-center gap-1.5 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
            <AlertTriangle className="h-3.5 w-3.5" />
            Réparations urgentes
          </span>
          <p className="mt-2 font-display text-2xl font-bold text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums">
            {urgentCount}
          </p>
        </div>
      </div>

      {/* Repairs table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white dark:border-[#561A22] dark:bg-[#3D0F16]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                <th className="px-6 py-3.5">Appartement</th>
                <th className="px-4 py-3.5">Problème</th>
                <th className="px-4 py-3.5">Niveau</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Coût</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-6 py-3.5 text-right">Supprimer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
              {repairs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-[#635054] dark:text-[#E8DADD]">
                    Aucune dépense ou réparation enregistrée.
                  </td>
                </tr>
              ) : (
                repairs.map((rep) => {
                  const apt = apartments.find((a) => a.id === rep.apartmentId);
                  const prop = properties.find((p) => p.id === apt?.propertyId);
                  const isUrgent = rep.urgency === 'Urgent';
                  return (
                    <tr
                      key={rep.id}
                      className={`hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40 ${
                        isUrgent && rep.status !== 'Terminée'
                          ? 'bg-[#FEF2F2]/50 dark:bg-[#7F1D1D]/15'
                          : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <span className="font-semibold text-[#241719] dark:text-white">
                          {apt?.number ?? '—'}
                        </span>
                        <span className="block text-xs text-[#635054] dark:text-[#E8DADD]">
                          {prop?.name ?? ''}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[#241719] dark:text-white">{rep.issue}</td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Niveau d'urgence pour ${rep.issue}`}
                          value={rep.urgency ?? 'Normal'}
                          onChange={(e) =>
                            onUpdateUrgency(rep.id, e.target.value as RepairUrgency)
                          }
                          className={`rounded px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${
                            isUrgent
                              ? 'bg-[#B91C1C] text-white'
                              : 'bg-[#FAF9F7] text-[#635054] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                          }`}
                        >
                          <option value="Normal" className="bg-white text-[#241719] dark:bg-[#2A0A0E] dark:text-white">
                            Normal
                          </option>
                          <option value="Urgent" className="bg-white text-[#B91C1C] dark:bg-[#2A0A0E] dark:text-[#FCA5A5]">
                            Urgent
                          </option>
                        </select>
                      </td>
                      <td className="px-4 py-4 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums whitespace-nowrap">
                        {formatDateFR(rep.reportedDate)}
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums whitespace-nowrap">
                        {formatFCFA(rep.cost)}
                      </td>
                      <td className="px-4 py-4">
                        <select
                          aria-label={`Statut de la réparation ${rep.issue}`}
                          value={rep.status}
                          onChange={(e) => onUpdateStatus(rep.id, e.target.value as RepairStatus)}
                          className={`rounded px-2.5 py-1 text-xs font-semibold focus:outline-none cursor-pointer ${getStatusClass(rep.status)}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#241719] dark:bg-[#2A0A0E] dark:text-white">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRepair(rep.id)}
                          className="rounded p-1.5 text-[#635054] hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:text-[#E8DADD] dark:hover:bg-[#7F1D1D]/40 dark:hover:text-[#FCA5A5] cursor-pointer"
                          aria-label="Supprimer cette réparation"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Add Repair Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                  Ajouter une réparation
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
                    Appartement
                  </label>
                  <select
                    value={apartmentId}
                    onChange={(e) => setApartmentId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {apartments.map((a) => {
                      const prop = properties.find((p) => p.id === a.propertyId);
                      return (
                        <option key={a.id} value={a.id}>
                          {a.number} — {prop?.name ?? ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Problème
                  </label>
                  <textarea
                    rows={3}
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                    placeholder="Ex: Fuite d'eau salle de bain..."
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white dark:placeholder-[#B9A4A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Niveau d&apos;urgence
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(['Normal', 'Urgent'] as RepairUrgency[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setUrgency(lvl)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                          urgency === lvl
                            ? lvl === 'Urgent'
                              ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                              : 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                            : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                        }`}
                      >
                        {lvl === 'Urgent' && <AlertTriangle className="h-3.5 w-3.5" />}
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Coût (FCFA)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={cost}
                      onChange={(e) => setCost(Number(e.target.value))}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                      Statut
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as RepairStatus)}
                      className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm focus:border-[#6B0F1A] focus:outline-none dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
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
