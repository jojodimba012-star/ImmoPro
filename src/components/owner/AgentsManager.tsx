import React, { useState } from 'react';
import { Briefcase, Plus, Trash2, UserCheck, X } from 'lucide-react';
import type { Agent, AgentCommission, Tenant } from '../../types';
import { formatFCFA, generateId } from '../../utils/format';
import { ModalWatermark } from '../BrandAssets';

interface AgentsManagerProps {
  agents: Agent[];
  commissions: AgentCommission[];
  tenants: Tenant[];
  onAddAgent: (agent: Agent) => void;
  onDeleteAgent: (agentId: string) => void;
  onAddCommission: (commission: AgentCommission) => void;
  onToggleCommissionStatus: (commissionId: string) => void;
  compact?: boolean;
}

export const AgentsManager: React.FC<AgentsManagerProps> = ({
  agents,
  commissions,
  tenants,
  onAddAgent,
  onDeleteAgent,
  onAddCommission,
  onToggleCommissionStatus,
  compact = false,
}) => {
  const [showAgentForm, setShowAgentForm] = useState(false);
  const [showCommissionForm, setShowCommissionForm] = useState(false);

  // Add Agent form
  const [agentName, setAgentName] = useState('');
  const [agentPhone, setAgentPhone] = useState('+242 06 ');
  const [agentRate, setAgentRate] = useState(10);

  // Add Commission form
  const [selAgentId, setSelAgentId] = useState(agents[0]?.id ?? '');
  const [selTenantId, setSelTenantId] = useState(tenants[0]?.id ?? '');
  const [errorMsg, setErrorMsg] = useState('');

  const selectedAgent = agents.find((a) => a.id === selAgentId);
  const selectedTenant = tenants.find((t) => t.id === selTenantId);
  const previewRent = selectedTenant?.rentAmount ?? 0;
  const previewRate = selectedAgent?.commissionRate ?? 10;
  const previewCommission = Math.round((previewRent * previewRate) / 100);

  const totalPending = commissions
    .filter((c) => c.status === 'En attente')
    .reduce((s, c) => s + c.commissionAmount, 0);
  const totalPaid = commissions
    .filter((c) => c.status === 'Payé')
    .reduce((s, c) => s + c.commissionAmount, 0);

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName.trim() || !agentPhone.trim()) {
      setErrorMsg("Veuillez saisir le nom et le téléphone de l'agent.");
      return;
    }
    const created: Agent = {
      id: generateId('agt'),
      name: agentName.trim(),
      phone: agentPhone.trim(),
      commissionRate: Math.max(1, Math.min(100, Number(agentRate) || 10)),
    };
    onAddAgent(created);
    setAgentName('');
    setAgentPhone('+242 06 ');
    setAgentRate(10);
    setErrorMsg('');
    setShowAgentForm(false);
  };

  const handleCreateCommission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgent || !selectedTenant) {
      setErrorMsg("Veuillez choisir un agent et un locataire.");
      return;
    }
    const amount = Math.round(
      (selectedTenant.rentAmount * selectedAgent.commissionRate) / 100
    );
    onAddCommission({
      id: generateId('com'),
      agentId: selectedAgent.id,
      tenantId: selectedTenant.id,
      rentAmount: selectedTenant.rentAmount,
      commissionRate: selectedAgent.commissionRate,
      commissionAmount: amount,
      status: 'En attente',
      createdAt: new Date().toISOString().slice(0, 10),
    });
    setErrorMsg('');
    setShowCommissionForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Démarcheurs et commissions
          </p>
          {compact ? (
            <h2 className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
              Mes Agents
            </h2>
          ) : (
            <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
              Mes Agents
            </h1>
          )}
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              setSelAgentId(agents[0]?.id ?? '');
              setSelTenantId(tenants[0]?.id ?? '');
              setErrorMsg('');
              setShowCommissionForm(true);
            }}
            disabled={agents.length === 0 || tenants.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-[#D4BE8A] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            <UserCheck className="h-4 w-4" />
            Attribuer une commission
          </button>
          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setShowAgentForm(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Ajouter un agent
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Agents actifs</p>
          <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white tabular-nums">
            {agents.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Commissions en attente</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#B8964A] dark:text-[#D4BE8A] tabular-nums">
            {formatFCFA(totalPending)}
          </p>
        </div>
        <div className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <p className="text-xs text-[#635054] dark:text-[#E8DADD]">Commissions payées</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums">
            {formatFCFA(totalPaid)}
          </p>
        </div>
      </div>

      {/* Agents directory */}
      {agents.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {agents.map((ag) => (
            <div
              key={ag.id}
              className="flex items-center justify-between rounded-xl border border-[#EAE3E4] bg-white/95 p-4 dark:border-[#561A22] dark:bg-[#3D0F16]/95"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBF2F3] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-[#241719] dark:text-white">{ag.name}</p>
                  <p className="text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                    {ag.phone} · <strong>{ag.commissionRate}%</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onDeleteAgent(ag.id)}
                title="Supprimer l'agent"
                className="rounded-lg p-1.5 text-[#635054] hover:text-[#B91C1C] dark:text-[#E8DADD] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Commissions table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white/95 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
        <div className="border-b border-[#EAE3E4] px-6 py-4 dark:border-[#561A22]">
          <h3 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
            Tableau des commissions
          </h3>
        </div>
        {commissions.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
            Aucune commission enregistrée. Ajoutez un agent puis associez-le à un locataire.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                <tr>
                  <th className="px-6 py-3">Agent</th>
                  <th className="px-6 py-3">Locataire trouvé</th>
                  <th className="px-6 py-3">Calcul</th>
                  <th className="px-6 py-3 text-right">Commission à payer</th>
                  <th className="px-6 py-3 text-right">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
                {commissions.map((com) => {
                  const ag = agents.find((a) => a.id === com.agentId);
                  const ten = tenants.find((t) => t.id === com.tenantId);
                  return (
                    <tr key={com.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                      <td className="px-6 py-3.5 font-semibold text-[#241719] dark:text-white">
                        {ag?.name ?? 'Agent'}
                      </td>
                      <td className="px-6 py-3.5 text-[#241719] dark:text-white">
                        {ten?.name ?? 'Locataire'}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                        {formatFCFA(com.rentAmount)} × {com.commissionRate}%
                      </td>
                      <td className="px-6 py-3.5 text-right font-bold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                        {formatFCFA(com.commissionAmount)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onToggleCommissionStatus(com.id)}
                          title="Cliquer pour changer le statut"
                          className={`rounded-full px-3 py-1 text-xs font-semibold cursor-pointer ${
                            com.status === 'Payé'
                              ? 'bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#4ADE80]'
                              : 'bg-[#FAF6ED] text-[#6B0F1A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                          }`}
                        >
                          {com.status}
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

      {/* Add Agent Modal */}
      {showAgentForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h3 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Nouvel agent / démarcheur
                </h3>
                <button type="button" onClick={() => setShowAgentForm(false)} className="p-1 text-[#635054] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleCreateAgent} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">Nom</label>
                  <input
                    type="text"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    placeholder="Ex : Ulrich Bantsimba"
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">Téléphone</label>
                  <input
                    type="tel"
                    value={agentPhone}
                    onChange={(e) => setAgentPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">
                    Pourcentage de commission (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={agentRate}
                    onChange={(e) => setAgentRate(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm tabular-nums dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  />
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C] dark:text-[#FCA5A5]">{errorMsg}</p>}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowAgentForm(false)} className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-xs cursor-pointer dark:border-[#561A22] dark:text-[#E8DADD]">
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

      {/* Add Commission Modal */}
      {showCommissionForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h3 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Calculer une commission
                </h3>
                <button type="button" onClick={() => setShowCommissionForm(false)} className="p-1 text-[#635054] cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <form onSubmit={handleCreateCommission} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">Agent</label>
                  <select
                    value={selAgentId}
                    onChange={(e) => setSelAgentId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.commissionRate}%)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#241719] dark:text-white">Locataire trouvé</label>
                  <select
                    value={selTenantId}
                    onChange={(e) => setSelTenantId(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#EAE3E4] bg-white px-3.5 py-2.5 text-sm dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
                  >
                    {tenants.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({formatFCFA(t.rentAmount)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-xl border border-[#D4BE8A] bg-[#FAF6ED] p-4 text-center dark:bg-[#2A0A0E]">
                  <p className="text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                    Loyer {formatFCFA(previewRent)} × {previewRate}%
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                    Commission : {formatFCFA(previewCommission)}
                  </p>
                </div>
                {errorMsg && <p className="text-xs font-medium text-[#B91C1C]">{errorMsg}</p>}
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowCommissionForm(false)} className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-xs cursor-pointer dark:border-[#561A22] dark:text-[#E8DADD]">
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
