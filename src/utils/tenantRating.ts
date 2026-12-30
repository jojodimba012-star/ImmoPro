import type { RentPayment, Tenant } from '../types';

export const MONTHS_2026 = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export interface TenantMonthRow {
  month: string;
  status: 'Payé' | 'En retard' | 'Non dû';
  amount: number;
}

export function computeTenantYearlyHistory(
  tenant: Tenant,
  currentRent?: RentPayment
): TenantMonthRow[] {
  const seed = tenant.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return MONTHS_2026.map((month, idx) => {
    if (idx === 11 && currentRent) {
      return {
        month,
        status: currentRent.status,
        amount: currentRent.amount,
      };
    }
    const moveYear = Number((tenant.moveInDate || '2024-01-01').slice(0, 4));
    const moveMonth = Number((tenant.moveInDate || '2024-01-01').slice(5, 7)) - 1;
    if (moveYear === 2026 && idx < moveMonth) {
      return { month, status: 'Non dû', amount: 0 };
    }
    const latePattern =
      (seed % 5 === 0 && (idx === 3 || idx === 8)) ||
      (currentRent?.status === 'En retard' && (idx === 5 || idx === 9));
    return {
      month,
      status: latePattern ? 'En retard' : 'Payé',
      amount: tenant.rentAmount,
    };
  });
}

export interface TenantRating {
  stars: number; // 1 to 5
  label: string;
  paidCount: number;
  dueCount: number;
  lateCount: number;
}

export function computeTenantRating(
  tenant: Tenant,
  currentRent?: RentPayment
): TenantRating {
  const rows = computeTenantYearlyHistory(tenant, currentRent);
  const dueRows = rows.filter((r) => r.status !== 'Non dû');
  const paidCount = dueRows.filter((r) => r.status === 'Payé').length;
  const lateCount = dueRows.filter((r) => r.status === 'En retard').length;

  let stars = 5;
  let label = 'Excellent payeur';
  if (lateCount === 1) {
    stars = 4;
    label = 'Très bon payeur';
  } else if (lateCount === 2) {
    stars = 3;
    label = 'Payeur moyen';
  } else if (lateCount === 3) {
    stars = 2;
    label = 'Attention, payeur en retard';
  } else if (lateCount >= 4) {
    stars = 1;
    label = 'Retards fréquents';
  }

  return {
    stars,
    label,
    paidCount,
    dueCount: dueRows.length,
    lateCount,
  };
}
