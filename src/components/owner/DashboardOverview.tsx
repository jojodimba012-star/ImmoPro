import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BellRing,
  Building2,
  DoorOpen,
  Wallet,
} from 'lucide-react';
import { CURRENT_MONTH_LABEL } from '../../data/seedData';
import type { ImmoDataState, OwnerSection } from '../../types';
import { formatDateFR, formatFCFA } from '../../utils/format';

interface DashboardOverviewProps {
  data: ImmoDataState;
  onNavigate: (section: OwnerSection) => void;
  onSendReminder: (rentId: string) => void;
}

const MONTH_LABELS = [
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Jun',
  'Juil',
  'Aoû',
  'Sep',
  'Oct',
  'Nov',
  'Déc',
];

const HISTORICAL_MONTHLY_REVENUE = [
  1750000,
  1820000,
  1900000,
  1860000,
  2050000,
  2120000,
  1980000,
  2150000,
  2220000,
  2080000,
  2100000,
];

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  data,
  onNavigate,
  onSendReminder,
}) => {
  const totalProperties = data.properties.length;
  const totalApartments = data.apartments.length;
  const occupiedCount = data.apartments.filter((a) => a.status === 'Occupé').length;
  const freeCount = data.apartments.filter((a) => a.status === 'Libre').length;

  const paidRents = data.rents.filter((r) => r.status === 'Payé');
  const lateRents = data.rents.filter((r) => r.status === 'En retard');
  const paidTotal = paidRents.reduce((s, r) => s + r.amount, 0);
  const lateTotal = lateRents.reduce((s, r) => s + r.amount, 0);
  const occupancyRate =
    totalApartments > 0 ? Math.round((occupiedCount / totalApartments) * 100) : 0;

  const openRepairs = data.repairs.filter((r) => r.status !== 'Terminée');
  const urgentRepairs = openRepairs.filter((r) => r.urgency === 'Urgent');
  const totalRepairCosts = data.repairs.reduce((s, r) => s + r.cost, 0);

  // Live monthly bar chart data (Jan - Dec)
  const monthlySeries = [...HISTORICAL_MONTHLY_REVENUE, paidTotal];
  const lastMonthTotal = HISTORICAL_MONTHLY_REVENUE[10];
  const evolutionDiff = paidTotal - lastMonthTotal;
  const maxRevenue = Math.max(...monthlySeries, 1);

  return (
    <div className="space-y-8">
      {/* Urgent Repair Alert Banner at very top */}
      {urgentRepairs.length > 0 && (
        <div className="space-y-2">
          {urgentRepairs.map((rep) => {
            const apt = data.apartments.find((a) => a.id === rep.apartmentId);
            return (
              <div
                key={rep.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#B91C1C]/40 bg-[#FEF2F2] px-5 py-3.5 text-[#B91C1C] shadow-sm sm:flex-row sm:items-center dark:border-[#FCA5A5]/40 dark:bg-[#7F1D1D]/45 dark:text-[#FEE2E2]"
              >
                <div className="flex items-center gap-3 text-sm font-bold">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <span>
                    URGENT - {apt?.number ?? 'Appt'} - {rep.issue} - À réparer aujourd&apos;hui
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('repairs')}
                  className="shrink-0 rounded-lg bg-[#B91C1C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] whitespace-nowrap cursor-pointer"
                >
                  Voir réparation
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Intro heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Synthèse mensuelle · {CURRENT_MONTH_LABEL}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Tableau de bord
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('properties')}
            className="rounded-lg bg-[#6B0F1A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
          >
            + Ajouter une propriété
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rents')}
            className="rounded-lg border border-[#6B0F1A] bg-white px-4 py-2 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#3D0F16] dark:text-white dark:hover:bg-[#4E141D] whitespace-nowrap cursor-pointer"
          >
            Suivre les loyers
          </button>
        </div>
      </div>

      {/* 5 Requested Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
            <span>Total propriétés</span>
            <Building2 className="h-4 w-4 text-[#6B0F1A] dark:text-[#D4BE8A]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white tabular-nums">
            {totalProperties}
          </p>
          <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
            {totalApartments} logements au total
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
            <span>Appartements occupés</span>
            <DoorOpen className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums">
            {occupiedCount}
          </p>
          <p className="mt-1 text-xs text-[#15803D] dark:text-[#4ADE80] font-medium tabular-nums">
            Taux d&apos;occupation : {occupancyRate}%
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
            <span>Appartements libres</span>
            <DoorOpen className="h-4 w-4 text-[#6B0F1A] dark:text-[#D4BE8A]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
            {freeCount}
          </p>
          <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD]">
            Prêts à louer
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
            <span>Loyers payés ce mois</span>
            <Wallet className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" />
          </div>
          <p className="mt-3 font-display text-xl font-bold text-[#15803D] dark:text-[#4ADE80] tabular-nums">
            {formatFCFA(paidTotal)}
          </p>
          <p className="mt-1 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
            {paidRents.length} paiement{paidRents.length > 1 ? 's' : ''} reçu{paidRents.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE3E4] bg-white p-5 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between text-xs text-[#635054] dark:text-[#E8DADD]">
            <span>Loyers en retard</span>
            <BellRing className="h-4 w-4 text-[#B91C1C] dark:text-[#FCA5A5]" />
          </div>
          <p className="mt-3 font-display text-xl font-bold text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums">
            {formatFCFA(lateTotal)}
          </p>
          <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#FCA5A5] font-medium tabular-nums">
            {lateRents.length} locataire{lateRents.length > 1 ? 's' : ''} à relancer
          </p>
        </div>
      </div>

      {/* Revenue Statistics Bar Chart (Jan to Dec) */}
      <section className="rounded-xl border border-[#EAE3E4] bg-white p-6 dark:border-[#561A22] dark:bg-[#3D0F16]">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EAE3E4] pb-4 lg:flex-row lg:items-center dark:border-[#561A22]">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-[#6B0F1A] dark:text-[#D4BE8A]" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                Revenus mensuels (Jan à Déc)
              </h2>
              <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                Argent encaissé chaque mois en Francs CFA
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs sm:gap-6 sm:text-sm tabular-nums">
            <div>
              <span className="text-[#635054] dark:text-[#E8DADD]">Ce mois : </span>
              <strong className="font-display text-base text-[#6B0F1A] dark:text-[#D4BE8A]">
                {formatFCFA(paidTotal)}
              </strong>
            </div>
            <div>
              <span className="text-[#635054] dark:text-[#E8DADD]">Mois dernier : </span>
              <strong className="font-display text-base text-[#241719] dark:text-white">
                {formatFCFA(lastMonthTotal)}
              </strong>
            </div>
            <div>
              <span className="text-[#635054] dark:text-[#E8DADD]">Évolution : </span>
              <strong
                className={`font-display text-base ${
                  evolutionDiff >= 0
                    ? 'text-[#15803D] dark:text-[#4ADE80]'
                    : 'text-[#B91C1C] dark:text-[#FCA5A5]'
                }`}
              >
                {evolutionDiff >= 0 ? '+' : '−'}
                {formatFCFA(Math.abs(evolutionDiff))} {evolutionDiff >= 0 ? '↑' : '↓'}
              </strong>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto pb-1">
          <div className="flex h-52 min-w-[540px] items-end justify-between gap-2.5 px-1 sm:gap-4">
            {monthlySeries.map((val, idx) => {
              const heightPct = Math.max(8, Math.round((val / maxRevenue) * 100));
              const isCurrent = idx === 11;
              return (
                <div
                  key={MONTH_LABELS[idx]}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <div className="relative flex w-full flex-1 items-end justify-center">
                    <div
                      title={`${MONTH_LABELS[idx]} : ${formatFCFA(val)}`}
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[38px] rounded-t-lg transition-all ${
                        isCurrent
                          ? 'bg-gradient-to-t from-[#6B0F1A] via-[#8A1C2A] to-[#B8964A] shadow-sm'
                          : 'bg-[#6B0F1A]/80 group-hover:bg-[#6B0F1A] dark:bg-[#8A1C2A]/75 dark:group-hover:bg-[#D4BE8A]'
                      }`}
                    />
                    <span className="pointer-events-none absolute -top-6 hidden rounded bg-[#241719] px-1.5 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap group-hover:block dark:bg-white dark:text-[#2A0A0E] tabular-nums">
                      {formatFCFA(val)}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold ${
                      isCurrent
                        ? 'text-[#6B0F1A] dark:text-[#D4BE8A]'
                        : 'text-[#635054] dark:text-[#E8DADD]'
                    }`}
                  >
                    {MONTH_LABELS[idx]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main 2-column operational panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Late rents priority list */}
        <section className="rounded-xl border border-[#EAE3E4] bg-white p-6 lg:col-span-7 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
            <div>
              <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                Loyers en retard à relancer
              </h2>
              <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                Échéance du {CURRENT_MONTH_LABEL}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('rents')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
            >
              Tout voir
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {lateRents.length === 0 ? (
            <div className="py-10 text-center">
              <p className="font-medium text-[#15803D] dark:text-[#4ADE80]">
                Tous les loyers de {CURRENT_MONTH_LABEL} sont payés.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
              {lateRents.map((rent) => {
                const tenant = data.tenants.find((t) => t.id === rent.tenantId);
                const apt = data.apartments.find((a) => a.id === rent.apartmentId);
                const prop = data.properties.find((p) => p.id === apt?.propertyId);
                return (
                  <div
                    key={rent.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="font-semibold text-[#241719] dark:text-white">
                        {tenant?.name ?? 'Locataire'}
                      </p>
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                        {prop?.name ?? 'Bien'} · Appt {apt?.number ?? '—'} · Échéance{' '}
                        {formatDateFR(rent.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5] tabular-nums whitespace-nowrap">
                        {formatFCFA(rent.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSendReminder(rent.id)}
                        className="rounded-lg border border-[#6B0F1A] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A] dark:text-white dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
                      >
                        Envoyer un rappel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Properties & Repairs snapshot */}
        <section className="flex flex-col gap-6 lg:col-span-5">
          <div className="rounded-xl border border-[#EAE3E4] bg-white p-6 dark:border-[#561A22] dark:bg-[#3D0F16]">
            <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
              <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                Vos propriétés
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('properties')}
                className="text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
              >
                Gérer
              </button>
            </div>
            <div className="mt-3 divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
              {data.properties.slice(0, 4).map((prop) => {
                const propApts = data.apartments.filter((a) => a.propertyId === prop.id);
                const occ = propApts.filter((a) => a.status === 'Occupé').length;
                return (
                  <div key={prop.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div className="min-w-0 pr-3">
                      <p className="font-medium text-[#241719] dark:text-white truncate">{prop.name}</p>
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                        {prop.type} · {prop.neighborhood}, {prop.city}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#6B0F1A] dark:text-[#D4BE8A] tabular-nums">
                      {occ}/{propApts.length} occupés
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#EAE3E4] bg-white p-6 dark:border-[#561A22] dark:bg-[#3D0F16]">
            <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
              <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                Réparations et dépenses
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('repairs')}
                className="text-xs font-semibold text-[#6B0F1A] hover:underline dark:text-[#D4BE8A] cursor-pointer"
              >
                Voir tout
              </button>
            </div>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-xs text-[#635054] dark:text-[#E8DADD]">Total cumulé</span>
              <span className="font-display text-2xl font-bold text-[#241719] dark:text-white tabular-nums">
                {formatFCFA(totalRepairCosts)}
              </span>
            </div>
            <p className="mt-2 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
              {openRepairs.length} intervention{openRepairs.length > 1 ? 's' : ''} en attente ou en cours.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
