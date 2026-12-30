import React, { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Wrench, FileText, Users } from 'lucide-react';
import type { Apartment, RentPayment, Repair, Tenant } from '../../types';
import { formatFCFA } from '../../utils/format';

interface CalendarViewProps {
  apartments: Apartment[];
  tenants: Tenant[];
  rents: RentPayment[];
  repairs: Repair[];
}

interface CalendarEvent {
  id: string;
  day: number;
  kind: 'rent' | 'contract' | 'repair';
  title: string;
  detail: string;
}

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTH_NAMES = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

export const CalendarView: React.FC<CalendarViewProps> = ({
  apartments,
  tenants,
  rents,
  repairs,
}) => {
  const [year, setYear] = useState(2026);
  const [monthIdx, setMonthIdx] = useState(11); // Décembre 2026
  const [selectedDay, setSelectedDay] = useState<number>(5);

  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate();
  const rawFirstDay = new Date(year, monthIdx, 1).getDay(); // 0=Sun..6=Sat
  const offset = rawFirstDay === 0 ? 6 : rawFirstDay - 1; // Monday-first

  // Build real events + illustrative recurring contract/rent reminders
  const events: CalendarEvent[] = [];

  // Late rents due on the 5th or 10th
  rents.forEach((rent, idx) => {
    const ten = tenants.find((t) => t.id === rent.tenantId);
    const apt = apartments.find((a) => a.id === rent.apartmentId);
    const dueDay = Number((rent.dueDate || '2026-12-05').slice(8, 10)) || (idx % 2 === 0 ? 5 : 10);
    if (rent.status === 'En retard') {
      events.push({
        id: `rent-${rent.id}`,
        day: dueDay,
        kind: 'rent',
        title: `Loyer de ${ten?.name ?? 'Locataire'} à payer`,
        detail: `Appt ${apt?.number ?? '—'} · ${formatFCFA(rent.amount)} (En retard)`,
      });
    }
  });

  // Contract anniversary dates
  tenants.slice(0, 4).forEach((ten, idx) => {
    const d = idx === 0 ? 5 : idx === 1 ? 10 : Math.min(28, Number((ten.moveInDate || '2026-12-15').slice(8, 10)) || 15);
    if (idx === 0) {
      events.push({
        id: `ct-${ten.id}`,
        day: d,
        kind: 'contract',
        title: `Échéance / renouvellement contrat : ${ten.name}`,
        detail: `Loyer mensuel : ${formatFCFA(ten.rentAmount)}`,
      });
    }
  });

  // Repairs scheduled / reported
  repairs
    .filter((r) => r.status !== 'Terminée')
    .forEach((rep) => {
      const apt = apartments.find((a) => a.id === rep.apartmentId);
      const day = Math.min(daysInMonth, Number((rep.reportedDate || '2026-12-15').slice(8, 10)) || 15);
      events.push({
        id: `rep-${rep.id}`,
        day,
        kind: 'repair',
        title: `Réparation ${apt?.number ?? '—'} : ${rep.issue}`,
        detail: `${rep.urgency === 'Urgent' ? 'URGENT · ' : ''}${formatFCFA(rep.cost)} · ${rep.status}`,
      });
    });

  const eventsByDay = new Map<number, CalendarEvent[]>();
  events.forEach((ev) => {
    const list = eventsByDay.get(ev.day) ?? [];
    list.push(ev);
    eventsByDay.set(ev.day, list);
  });

  const activeEvents = eventsByDay.get(selectedDay) ?? [];

  const prevMonth = () => {
    if (monthIdx === 0) {
      setMonthIdx(11);
      setYear((y) => y - 1);
    } else {
      setMonthIdx((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (monthIdx === 11) {
      setMonthIdx(0);
      setYear((y) => y + 1);
    } else {
      setMonthIdx((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Alertes et rendez-vous
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Calendrier des échéances
          </h1>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#EAE3E4] bg-white p-1 dark:border-[#561A22] dark:bg-[#3D0F16]">
          <button
            type="button"
            onClick={prevMonth}
            className="rounded p-1.5 text-[#6B0F1A] hover:bg-[#FBF2F3] dark:text-[#D4BE8A] dark:hover:bg-[#2A0A0E] cursor-pointer"
            aria-label="Mois précédent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[140px] text-center text-sm font-semibold text-[#241719] dark:text-white">
            {MONTH_NAMES[monthIdx]} {year}
          </span>
          <button
            type="button"
            onClick={nextMonth}
            className="rounded p-1.5 text-[#6B0F1A] hover:bg-[#FBF2F3] dark:text-[#D4BE8A] dark:hover:bg-[#2A0A0E] cursor-pointer"
            aria-label="Mois suivant"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Calendar Grid */}
        <section className="rounded-xl border border-[#EAE3E4] bg-white/95 p-5 lg:col-span-8 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-[#635054] dark:text-[#E8DADD]">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            {Array.from({ length: offset }).map((_, i) => (
              <div key={`empty-${i}`} className="h-12 sm:h-14" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayEvents = eventsByDay.get(day) ?? [];
              const hasEvent = dayEvents.length > 0;
              const isSelected = selectedDay === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className={`relative flex h-12 flex-col items-center justify-center rounded-lg border text-sm font-semibold tabular-nums transition-colors cursor-pointer sm:h-14 ${
                    isSelected
                      ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white shadow-sm dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                      : hasEvent
                        ? 'border-[#6B0F1A]/40 bg-[#FBF2F3] text-[#6B0F1A] hover:bg-[#F5E0E3] dark:border-[#D4BE8A]/40 dark:bg-[#2A0A0E] dark:text-[#D4BE8A]'
                        : 'border-[#EAE3E4] bg-white text-[#241719] hover:border-[#B8964A] dark:border-[#561A22] dark:bg-[#2A0A0E]/50 dark:text-[#E8DADD]'
                  }`}
                >
                  <span>{day}</span>
                  {hasEvent && (
                    <span
                      className="mt-0.5 h-1.5 w-1.5 rounded-full bg-[#DC241F]"
                      aria-label={`${dayEvents.length} échéance(s)`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Day Detail Panel */}
        <section className="rounded-xl border border-[#EAE3E4] bg-white/95 p-6 lg:col-span-4 dark:border-[#561A22] dark:bg-[#3D0F16]/95">
          <div className="flex items-center gap-2 border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
            <CalendarDays className="h-5 w-5 text-[#6B0F1A] dark:text-[#D4BE8A]" />
            <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
              Le {selectedDay} {MONTH_NAMES[monthIdx]}
            </h2>
          </div>

          {activeEvents.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#635054] dark:text-[#E8DADD]">
              Aucune échéance enregistrée pour ce jour.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {activeEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7] p-3.5 dark:border-[#561A22] dark:bg-[#2A0A0E]"
                >
                  <div className="flex items-start gap-2.5">
                    {ev.kind === 'rent' && <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C] dark:text-[#FCA5A5]" />}
                    {ev.kind === 'contract' && <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#6B0F1A] dark:text-[#D4BE8A]" />}
                    {ev.kind === 'repair' && <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-[#B8964A] dark:text-[#D4BE8A]" />}
                    <div>
                      <p className="text-sm font-semibold text-[#241719] dark:text-white">
                        {ev.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#635054] dark:text-[#E8DADD]">
                        {ev.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
