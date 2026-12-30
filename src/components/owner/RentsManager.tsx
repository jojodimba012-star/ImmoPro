import React, { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { CURRENT_MONTH_LABEL } from '../../data/seedData';
import type {
  Apartment,
  PaymentMethod,
  Property,
  RentPayment,
  RentStatus,
  Tenant,
} from '../../types';
import { formatDateFR, formatFCFA, sanitizePhoneForWhatsApp } from '../../utils/format';
import { amountToFrenchWords } from '../../utils/frenchWords';
import { downloadRentReceiptPdf } from '../../utils/pdfGenerators';
import { BrandLogo, ModalWatermark } from '../BrandAssets';

interface RentsManagerProps {
  properties: Property[];
  apartments: Apartment[];
  tenants: Tenant[];
  rents: RentPayment[];
  onMarkPaid: (rentId: string, method: PaymentMethod) => void;
  onRecordReminder: (rentId: string) => void;
  initialReminderRentId?: string | null;
  onClearInitialReminder?: () => void;
}

function buildWhatsAppReminder(name: string, amount: number, month: string): string {
  return `Bonjour ${name}, votre loyer de ${formatFCFA(amount)} pour ${month} est dû. Merci de payer. - ImmoPro Congo`;
}

export const RentsManager: React.FC<RentsManagerProps> = ({
  properties,
  apartments,
  tenants,
  rents,
  onMarkPaid,
  onRecordReminder,
  initialReminderRentId,
  onClearInitialReminder,
}) => {
  const [filter, setFilter] = useState<'ALL' | RentStatus>('ALL');
  const [reminderRentId, setReminderRentId] = useState<string | null>(
    initialReminderRentId ?? null
  );
  const [copied, setCopied] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchCopied, setBatchCopied] = useState(false);
  const [payRentId, setPayRentId] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('MTN MoMo');
  const [receiptRentId, setReceiptRentId] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);

  const isFirstOfMonth = new Date().getDate() === 1;

  const activeReminderId = reminderRentId ?? initialReminderRentId ?? null;
  const activeReminderRent = rents.find((r) => r.id === activeReminderId);
  const reminderTenant = tenants.find((t) => t.id === activeReminderRent?.tenantId);
  const reminderApt = apartments.find((a) => a.id === activeReminderRent?.apartmentId);

  const receiptRent = rents.find((r) => r.id === receiptRentId);
  const receiptTenant = tenants.find((t) => t.id === receiptRent?.tenantId);
  const receiptApt = apartments.find((a) => a.id === receiptRent?.apartmentId);
  const receiptProp = properties.find((p) => p.id === receiptApt?.propertyId);

  const lateRents = rents.filter((r) => r.status === 'En retard');
  const paidTotal = rents
    .filter((r) => r.status === 'Payé')
    .reduce((s, r) => s + r.amount, 0);
  const lateTotal = lateRents.reduce((s, r) => s + r.amount, 0);

  const visible = rents.filter((r) => filter === 'ALL' || r.status === filter);

  const closeReminder = () => {
    setReminderRentId(null);
    setCopied(false);
    onClearInitialReminder?.();
  };

  const reminderMessage =
    activeReminderRent && reminderTenant
      ? buildWhatsAppReminder(
          reminderTenant.name,
          activeReminderRent.amount,
          activeReminderRent.month
        )
      : '';

  const handleCopyMessage = async () => {
    if (!reminderMessage || !activeReminderRent) return;
    try {
      await navigator.clipboard.writeText(reminderMessage);
      setCopied(true);
      onRecordReminder(activeReminderRent.id);
    } catch {
      setCopied(false);
    }
  };

  const handleCopyAllLate = async () => {
    const lines = lateRents
      .map((r) => {
        const t = tenants.find((x) => x.id === r.tenantId);
        if (!t) return '';
        return `${t.name} (${t.phone}) :\n${buildWhatsAppReminder(t.name, r.amount, r.month)}`;
      })
      .filter(Boolean)
      .join('\n\n---\n\n');
    try {
      await navigator.clipboard.writeText(lines);
      setBatchCopied(true);
      lateRents.forEach((r) => onRecordReminder(r.id));
    } catch {
      setBatchCopied(false);
    }
  };

  const handleDownloadReceiptPdf = async () => {
    if (!receiptRent || !receiptTenant) return;
    setPdfBusy(true);
    try {
      await downloadRentReceiptPdf({
        receiptNumber: `REC-${receiptRent.id.slice(-6).toUpperCase()}`,
        tenantName: receiptTenant.name,
        tenantPhone: receiptTenant.phone,
        apartmentNumber: receiptApt?.number ?? '—',
        propertyName: receiptProp?.name ?? 'Propriété',
        location: `${receiptProp?.neighborhood ?? ''}, ${receiptProp?.city ?? 'Brazzaville'}`,
        month: receiptRent.month,
        amount: receiptRent.amount,
        paidDate: receiptRent.paidDate ?? new Date().toISOString().slice(0, 10),
        paymentMethod: receiptRent.paymentMethod,
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const receiptWhatsAppText =
    receiptRent && receiptTenant
      ? `REÇU DE LOYER - ImmoPro Congo\nLocataire : ${receiptTenant.name}\nAppartement : ${receiptApt?.number ?? '—'} (${receiptProp?.name ?? ''})\nMois payé : ${receiptRent.month}\nMontant reçu : ${formatFCFA(receiptRent.amount)} (${amountToFrenchWords(receiptRent.amount)})\nDate de paiement : ${formatDateFR(receiptRent.paidDate ?? '')}\nMerci pour votre paiement !`
      : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#B8964A] dark:text-[#D4BE8A]">
            Encaissements · {CURRENT_MONTH_LABEL}
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] dark:text-white">
            Suivi des Loyers
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {lateRents.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setBatchCopied(false);
                setBatchModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              Rappeler tous les retardataires ({lateRents.length})
            </button>
          )}
          <div className="flex flex-wrap gap-6 text-sm tabular-nums">
            <div>
              <span className="text-xs text-[#635054] dark:text-[#E8DADD]">Payés</span>
              <p className="font-display text-xl font-bold text-[#15803D] dark:text-[#4ADE80]">
                {formatFCFA(paidTotal)}
              </p>
            </div>
            <div>
              <span className="text-xs text-[#635054] dark:text-[#E8DADD]">En retard</span>
              <p className="font-display text-xl font-bold text-[#B91C1C] dark:text-[#FCA5A5]">
                {formatFCFA(lateTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 1st of month banner */}
      {isFirstOfMonth && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#D4BE8A] bg-[#FAF6ED] px-5 py-3 text-xs font-semibold text-[#6B0F1A] dark:border-[#D4BE8A]/50 dark:bg-[#3D0F16] dark:text-[#D4BE8A]">
          <span className="flex items-center gap-2">
            <BellRing className="h-4 w-4 shrink-0" />
            1er du mois : pensez à envoyer les rappels de loyer par WhatsApp à vos locataires.
          </span>
        </div>
      )}

      {/* Filter tabs */}
      <div className="inline-flex items-center gap-1 rounded-lg border border-[#EAE3E4] bg-white p-1 dark:border-[#561A22] dark:bg-[#3D0F16]">
        {(['ALL', 'Payé', 'En retard'] as const).map((st) => {
          const active = filter === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#6B0F1A] text-white dark:bg-[#8A1C2A]'
                  : 'text-[#635054] hover:text-[#6B0F1A] dark:text-[#E8DADD] dark:hover:text-white'
              }`}
            >
              {st === 'ALL' ? `Tous (${rents.length})` : st === 'Payé' ? 'Payés' : 'En retard'}
            </button>
          );
        })}
      </div>

      {/* Rents table */}
      <div className="overflow-hidden rounded-xl border border-[#EAE3E4] bg-white dark:border-[#561A22] dark:bg-[#3D0F16]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE3E4] bg-[#FAF9F7] text-xs font-semibold text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E]/60 dark:text-[#E8DADD]">
                <th className="px-6 py-3.5">Locataire</th>
                <th className="px-6 py-3.5">Appartement</th>
                <th className="px-6 py-3.5 text-right">Montant</th>
                <th className="px-6 py-3.5">Statut</th>
                <th className="px-6 py-3.5">Détail</th>
                <th className="px-6 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE3E4] dark:divide-[#561A22]">
              {visible.map((rent) => {
                const tenant = tenants.find((t) => t.id === rent.tenantId);
                const apt = apartments.find((a) => a.id === rent.apartmentId);
                const prop = properties.find((p) => p.id === apt?.propertyId);
                const isPaid = rent.status === 'Payé';

                return (
                  <tr key={rent.id} className="hover:bg-[#FAF9F7]/60 dark:hover:bg-[#2A0A0E]/40">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-[#241719] dark:text-white">
                        {tenant?.name ?? 'Locataire'}
                      </p>
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                        {tenant?.phone ?? '—'}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#241719] dark:text-white">{apt?.number ?? '—'}</p>
                      <p className="text-xs text-[#635054] dark:text-[#E8DADD]">{prop?.name ?? ''}</p>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold tabular-nums text-[#241719] dark:text-white">
                      {formatFCFA(rent.amount)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-semibold ${
                          isPaid
                            ? 'bg-[#F0FDF4] text-[#15803D] dark:bg-[#14532D]/40 dark:text-[#4ADE80]'
                            : 'bg-[#FEF2F2] text-[#B91C1C] dark:bg-[#7F1D1D]/45 dark:text-[#FCA5A5]'
                        }`}
                      >
                        {rent.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                      {isPaid ? (
                        <>
                          Payé le {formatDateFR(rent.paidDate ?? '')}
                          {rent.paymentMethod && <span className="block">{rent.paymentMethod}</span>}
                        </>
                      ) : (
                        <>
                          Échéance {formatDateFR(rent.dueDate)}
                          {rent.lastReminderSent && (
                            <span className="block text-[#B8964A] dark:text-[#D4BE8A]">
                              Rappel envoyé ({rent.lastReminderSent})
                            </span>
                          )}
                        </>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isPaid ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReceiptRentId(rent.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#6B0F1A] bg-white px-3 py-1.5 text-xs font-semibold text-[#6B0F1A] transition-colors hover:bg-[#6B0F1A] hover:text-white dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] dark:hover:bg-[#8A1C2A] dark:hover:text-white whitespace-nowrap cursor-pointer"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            Générer Reçu
                          </button>
                          <span className="hidden items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#4ADE80] xl:inline-flex">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Soldé
                          </span>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPayRentId(rent.id)}
                            className="rounded-lg border border-[#EAE3E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] transition-colors hover:bg-[#F0FDF4] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#4ADE80] dark:hover:bg-[#14532D]/30 whitespace-nowrap cursor-pointer"
                          >
                            Marquer payé
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReminderRentId(rent.id);
                              setCopied(false);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#6B0F1A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap cursor-pointer"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            Envoyer rappel WhatsApp
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {payRentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3 dark:border-[#561A22]">
                <h2 className="font-display text-xl font-bold text-[#6B0F1A] dark:text-white">
                  Enregistrer le paiement
                </h2>
                <button
                  type="button"
                  onClick={() => setPayRentId(null)}
                  className="p-1 text-[#635054] dark:text-[#E8DADD] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-4 text-xs font-semibold text-[#241719] dark:text-white">
                Moyen de paiement
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(['MTN MoMo', 'Airtel Money', 'Espèces', 'Virement'] as PaymentMethod[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMethod(m)}
                    className={`rounded-lg border py-2.5 text-xs font-semibold cursor-pointer ${
                      selectedMethod === m
                        ? 'border-[#6B0F1A] bg-[#6B0F1A] text-white dark:border-[#D4BE8A] dark:bg-[#8A1C2A]'
                        : 'border-[#EAE3E4] bg-white text-[#635054] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-[#E8DADD]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPayRentId(null)}
                  className="rounded-lg border border-[#EAE3E4] px-4 py-2 text-xs font-medium text-[#635054] dark:border-[#561A22] dark:text-[#E8DADD] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onMarkPaid(payRentId, selectedMethod);
                    setPayRentId(null);
                  }}
                  className="rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                >
                  Confirmer le paiement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Individual Rent Receipt Modal */}
      {receiptRent && receiptTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="receipt-modal-title"
          >
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-start justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <BrandLogo size="owner" />
                <button
                  type="button"
                  onClick={() => setReceiptRentId(null)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 rounded-lg bg-[#6B0F1A] py-3 text-center text-white dark:bg-[#8A1C2A]">
                <h2 id="receipt-modal-title" className="font-display text-xl font-bold tracking-wide">
                  REÇU DE LOYER
                </h2>
                <p className="text-[11px] opacity-85">
                  N° REC-{receiptRent.id.slice(-6).toUpperCase()}
                </p>
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between border-b border-[#EAE3E4]/70 pb-2 dark:border-[#561A22]">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Locataire</span>
                  <span className="font-semibold text-[#241719] dark:text-white">
                    {receiptTenant.name}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#EAE3E4]/70 pb-2 dark:border-[#561A22]">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Appartement</span>
                  <span className="font-semibold text-[#241719] dark:text-white">
                    {receiptApt?.number ?? '—'} — {receiptProp?.name ?? ''}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#EAE3E4]/70 pb-2 dark:border-[#561A22]">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Mois payé</span>
                  <span className="font-semibold text-[#241719] dark:text-white">
                    {receiptRent.month}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#EAE3E4]/70 pb-2 dark:border-[#561A22]">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Date de paiement</span>
                  <span className="font-semibold text-[#241719] tabular-nums dark:text-white">
                    {formatDateFR(receiptRent.paidDate ?? '')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#635054] dark:text-[#E8DADD]">Mode</span>
                  <span className="font-semibold text-[#241719] dark:text-white">
                    {receiptRent.paymentMethod ?? 'Mobile Money'}
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-[#B8964A] bg-[#FAF6ED] p-4 text-center dark:border-[#D4BE8A]/60 dark:bg-[#2A0A0E]">
                <p className="text-[11px] font-semibold tracking-wider text-[#635054] uppercase dark:text-[#E8DADD]">
                  Montant reçu
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-[#6B0F1A] tabular-nums dark:text-[#D4BE8A]">
                  {formatFCFA(receiptRent.amount)}
                </p>
                <p className="mt-1 text-xs italic text-[#241719] dark:text-[#E8DADD]">
                  Soit : {amountToFrenchWords(receiptRent.amount)}
                </p>
              </div>

              <div className="mt-5 flex justify-end">
                <div className="w-44 text-center">
                  <p className="text-[11px] font-semibold text-[#6B0F1A] dark:text-[#D4BE8A]">
                    Signature du propriétaire
                  </p>
                  <div className="mt-7 border-b border-[#6B0F1A]/60 dark:border-[#D4BE8A]/60" />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownloadReceiptPdf}
                  disabled={pdfBusy}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] disabled:opacity-60 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  {pdfBusy ? 'Création du PDF...' : 'Télécharger le PDF'}
                </button>
                <a
                  href={`https://wa.me/${sanitizePhoneForWhatsApp(receiptTenant.phone)}?text=${encodeURIComponent(receiptWhatsAppText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-[#D4BE8A] dark:hover:bg-[#4E141D]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Envoyer sur WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Single WhatsApp Reminder Modal */}
      {activeReminderRent && reminderTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/60 p-4">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-3.5 dark:border-[#561A22]">
                <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                  Rappel WhatsApp
                </h2>
                <button
                  type="button"
                  onClick={closeReminder}
                  className="rounded-lg p-1 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 text-sm">
                <p className="font-semibold text-[#241719] dark:text-white">{reminderTenant.name}</p>
                <p className="text-xs text-[#635054] dark:text-[#E8DADD] tabular-nums">
                  {reminderTenant.phone} · Loyer dû :{' '}
                  <strong className="text-[#B91C1C] dark:text-[#FCA5A5]">
                    {formatFCFA(activeReminderRent.amount)}
                  </strong>
                </p>
              </div>

              <textarea
                readOnly
                value={reminderMessage}
                rows={4}
                className="mt-4 w-full rounded-lg border border-[#EAE3E4] bg-[#FAF9F7] p-3 text-xs leading-relaxed text-[#241719] dark:border-[#561A22] dark:bg-[#2A0A0E] dark:text-white"
              />

              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#6B0F1A] bg-white px-4 py-2.5 text-xs font-semibold text-[#6B0F1A] hover:bg-[#FBF2F3] dark:border-[#D4BE8A] dark:bg-[#2A0A0E] dark:text-white dark:hover:bg-[#4E141D] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copied ? 'Message copié !' : 'Copier le message'}
                </button>
                <a
                  href={`https://wa.me/${sanitizePhoneForWhatsApp(reminderTenant.phone)}?text=${encodeURIComponent(reminderMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onRecordReminder(activeReminderRent.id)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#6B0F1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Ouvrir WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batch Reminder Modal ("Rappeler tous les retardataires") */}
      {batchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241719]/65 p-4">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7 dark:border dark:border-[#561A22] dark:bg-[#3D0F16]" role="dialog" aria-modal="true">
            <ModalWatermark />
            <div className="relative z-10">
              <div className="flex items-center justify-between border-b border-[#EAE3E4] pb-4 dark:border-[#561A22]">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#6B0F1A] dark:text-white">
                    Rappeler tous les retardataires
                  </h2>
                  <p className="text-xs text-[#635054] dark:text-[#E8DADD]">
                    {lateRents.length} message{lateRents.length > 1 ? 's' : ''} WhatsApp prêt{lateRents.length > 1 ? 's' : ''} à envoyer
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-lg p-1.5 text-[#635054] hover:bg-[#FAF9F7] dark:text-[#E8DADD] dark:hover:bg-[#2A0A0E] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {lateRents.map((rent) => {
                  const t = tenants.find((x) => x.id === rent.tenantId);
                  if (!t) return null;
                  const msg = buildWhatsAppReminder(t.name, rent.amount, rent.month);
                  return (
                    <div
                      key={rent.id}
                      className="rounded-xl border border-[#EAE3E4] bg-[#FAF9F7]/80 p-4 dark:border-[#561A22] dark:bg-[#2A0A0E]/80"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#241719] dark:text-white">
                            {t.name}
                          </p>
                          <p className="text-xs text-[#635054] tabular-nums dark:text-[#E8DADD]">
                            {t.phone} · {formatFCFA(rent.amount)}
                          </p>
                        </div>
                        <a
                          href={`https://wa.me/${sanitizePhoneForWhatsApp(t.phone)}?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onRecordReminder(rent.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#6B0F1A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#4A0911] dark:bg-[#8A1C2A] dark:hover:bg-[#A32434] whitespace-nowrap"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Envoyer WhatsApp
                        </a>
                      </div>
                      <p className="mt-2 text-xs italic text-[#635054] dark:text-[#E8DADD]">
                        « {msg} »
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap justify-end gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyAllLate}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#6B0F1A] px-4 py-2 text-xs font-semibold text-[#6B0F1A] dark:border-[#D4BE8A] dark:text-[#D4BE8A] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {batchCopied ? 'Tous copiés !' : 'Copier tous les messages'}
                </button>
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-lg bg-[#6B0F1A] px-5 py-2 text-xs font-semibold text-white dark:bg-[#8A1C2A] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
