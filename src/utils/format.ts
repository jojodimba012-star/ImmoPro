export function formatFCFA(amount: number): string {
  const rounded = Math.round(amount || 0);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formatted} FCFA`;
}

export function formatDateFR(dateString: string): string {
  if (!dateString) return '—';
  const parts = dateString.split('-');
  if (parts.length !== 3) return dateString;
  const [year, month, day] = parts;
  const months = [
    'janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin',
    'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
  ];
  const mIndex = Math.max(0, Math.min(11, parseInt(month, 10) - 1));
  return `${parseInt(day, 10)} ${months[mIndex]} ${year}`;
}

export function formatFloorLabel(floor: number): string {
  if (floor === 0) return 'Rez-de-chaussée';
  if (floor === 1) return '1er étage';
  return `${floor}e étage`;
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}
