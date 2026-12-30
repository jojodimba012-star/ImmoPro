import { jsPDF } from 'jspdf';
import { OFFICIAL_LOGO_URL } from '../data/seedData';
import { formatDateFR, formatFCFA } from './format';
import { amountToFrenchWords } from './frenchWords';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function getLogoDataUrl(): Promise<{ dataUrl: string; aspect: number } | null> {
  try {
    const img = await loadImage(OFFICIAL_LOGO_URL);
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || 600;
    canvas.height = img.naturalHeight || 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    return {
      dataUrl: canvas.toDataURL('image/jpeg', 0.92),
      aspect: canvas.width / canvas.height,
    };
  } catch {
    return null;
  }
}

/**
 * Adds a discreet diagonal ImmoPro Congo watermark at 0.05 opacity across an A4 PDF page.
 */
function applyPdfWatermark(doc: jsPDF) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  try {
    doc.saveGraphicsState();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const GState = (doc as any).GState;
    if (GState) {
      doc.setGState(new GState({ opacity: 0.05 }));
    }
    doc.setTextColor(138, 28, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    for (let y = 25; y < pageHeight + 60; y += 52) {
      for (let x = -15; x < pageWidth + 40; x += 92) {
        doc.text('ImmoPro Congo', x, y, { angle: 28 });
      }
    }
    doc.restoreGraphicsState();
  } catch {
    doc.setTextColor(242, 232, 233);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    for (let y = 40; y < pageHeight; y += 70) {
      doc.text('ImmoPro Congo', 35, y, { angle: 28 });
    }
  }
}

export interface RentReceiptPdfInput {
  receiptNumber: string;
  tenantName: string;
  tenantPhone: string;
  apartmentNumber: string;
  propertyName: string;
  location: string;
  month: string;
  amount: number;
  paidDate: string;
  paymentMethod?: string;
}

export async function downloadRentReceiptPdf(input: RentReceiptPdfInput) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Subtle background watermark (0.05)
  applyPdfWatermark(doc);

  // Elegant thin burgundy/gold border frame
  doc.setDrawColor(107, 15, 26);
  doc.setLineWidth(0.7);
  doc.rect(12, 12, pageWidth - 24, 273);
  doc.setDrawColor(184, 150, 74);
  doc.setLineWidth(0.3);
  doc.rect(14.5, 14.5, pageWidth - 29, 268);

  // Official Logo centered at top
  const logo = await getLogoDataUrl();
  let cursorY = 24;
  if (logo) {
    const logoW = 54;
    const logoH = Math.min(48, logoW / (logo.aspect || 1));
    doc.addImage(logo.dataUrl, 'JPEG', (pageWidth - logoW) / 2, cursorY, logoW, logoH);
    cursorY += logoH + 6;
  } else {
    doc.setTextColor(107, 15, 26);
    doc.setFont('times', 'bold');
    doc.setFontSize(22);
    doc.text('ImmoPro Congo', pageWidth / 2, cursorY + 12, { align: 'center' });
    cursorY += 20;
  }

  // Title banner
  doc.setFillColor(107, 15, 26);
  doc.rect(24, cursorY, pageWidth - 48, 16, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.text('REÇU DE LOYER', pageWidth / 2, cursorY + 11, { align: 'center' });
  cursorY += 24;

  // Reference & Date
  doc.setTextColor(99, 80, 84);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`N° ${input.receiptNumber}`, 24, cursorY);
  doc.text(`Date de paiement : ${formatDateFR(input.paidDate)}`, pageWidth - 24, cursorY, {
    align: 'right',
  });
  cursorY += 10;

  // Divider
  doc.setDrawColor(184, 150, 74);
  doc.setLineWidth(0.5);
  doc.line(24, cursorY, pageWidth - 24, cursorY);
  cursorY += 12;

  // Details block
  const rows: Array<[string, string]> = [
    ['Nom du locataire', input.tenantName],
    ['Téléphone', input.tenantPhone || '—'],
    ['Appartement', `${input.apartmentNumber} — ${input.propertyName}`],
    ['Adresse / Ville', input.location],
    ['Mois payé', input.month],
    ['Mode de paiement', input.paymentMethod || 'Mobile Money / Espèces'],
  ];

  rows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(107, 15, 26);
    doc.text(label, 26, cursorY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(36, 23, 25);
    doc.text(value, 82, cursorY);
    cursorY += 10;
  });

  cursorY += 6;

  // Amount box (numbers + words)
  doc.setFillColor(250, 246, 237);
  doc.setDrawColor(184, 150, 74);
  doc.setLineWidth(0.6);
  doc.roundedRect(24, cursorY, pageWidth - 48, 34, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(99, 80, 84);
  doc.text('MONTANT REÇU', pageWidth / 2, cursorY + 9, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(107, 15, 26);
  doc.text(formatFCFA(input.amount), pageWidth / 2, cursorY + 20, { align: 'center' });

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(36, 23, 25);
  const words = amountToFrenchWords(input.amount);
  doc.text(`Soit : ${words}`, pageWidth / 2, cursorY + 29, { align: 'center' });

  cursorY += 48;

  // Confirmation sentence
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(36, 23, 25);
  const confirmLines = doc.splitTextToSize(
    `Le propriétaire soussigné reconnaît avoir reçu de ${input.tenantName} la somme de ${formatFCFA(input.amount)} (${words}) au titre du loyer du mois de ${input.month} pour le logement ${input.apartmentNumber} (${input.propertyName}). Ce reçu vaut quittance de loyer pour la période indiquée.`,
    pageWidth - 48
  );
  doc.text(confirmLines, 24, cursorY);
  cursorY += confirmLines.length * 6 + 24;

  // Signature area
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(107, 15, 26);
  doc.text('Signature du propriétaire', pageWidth - 78, cursorY);
  doc.setDrawColor(107, 15, 26);
  doc.setLineWidth(0.4);
  doc.line(pageWidth - 88, cursorY + 24, pageWidth - 26, cursorY + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(99, 80, 84);
  doc.text('Cachet / ImmoPro Congo', pageWidth - 57, cursorY + 29, { align: 'center' });

  // Footer
  doc.setFontSize(8.5);
  doc.setTextColor(120, 100, 104);
  doc.text(
    'Document généré par ImmoPro Congo — Gestion immobilière au Congo',
    pageWidth / 2,
    274,
    { align: 'center' }
  );

  const safeName = input.tenantName.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`recu-loyer-${safeName}-${input.apartmentNumber}.pdf`);
}

export interface LeaseContractPdfInput {
  tenantName: string;
  tenantPhone: string;
  apartmentNumber: string;
  propertyName: string;
  location: string;
  monthlyRent: number;
  startDate: string;
  durationLabel: '6 mois' | '1 an';
  depositAmount: number;
}

export async function downloadLeaseContractPdf(input: LeaseContractPdfInput) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  applyPdfWatermark(doc);

  doc.setDrawColor(107, 15, 26);
  doc.setLineWidth(0.7);
  doc.rect(12, 12, pageWidth - 24, 273);
  doc.setDrawColor(184, 150, 74);
  doc.setLineWidth(0.3);
  doc.rect(14.5, 14.5, pageWidth - 29, 268);

  const logo = await getLogoDataUrl();
  let y = 20;
  if (logo) {
    const w = 38;
    const h = Math.min(34, w / (logo.aspect || 1));
    doc.addImage(logo.dataUrl, 'JPEG', (pageWidth - w) / 2, y, w, h);
    y += h + 4;
  }

  doc.setTextColor(107, 15, 26);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.text("CONTRAT DE LOCATION À USAGE D'HABITATION", pageWidth / 2, y + 6, {
    align: 'center',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(99, 80, 84);
  doc.text('République du Congo — ImmoPro Congo', pageWidth / 2, y + 12, {
    align: 'center',
  });
  y += 20;

  doc.setDrawColor(184, 150, 74);
  doc.line(22, y, pageWidth - 22, y);
  y += 9;

  // Parties & key terms
  const writeClause = (title: string, body: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(107, 15, 26);
    doc.text(title, 22, y);
    y += 5.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.6);
    doc.setTextColor(36, 23, 25);
    const lines = doc.splitTextToSize(body, pageWidth - 44);
    doc.text(lines, 22, y);
    y += lines.length * 5 + 5.5;
  };

  writeClause(
    'ENTRE LES SOUSSIGNÉS',
    `Le Bailleur (Propriétaire), représenté via ImmoPro Congo, d'une part ; et le Preneur (Locataire) : ${input.tenantName} (Tél : ${input.tenantPhone || '—'}), d'autre part.`
  );

  writeClause(
    'ARTICLE 1 — OBJET DU CONTRAT',
    `Le bailleur loue au preneur, qui accepte, le logement désigné : Appartement / Unité ${input.apartmentNumber}, situé dans ${input.propertyName} (${input.location}), destiné exclusivement à l'usage d'habitation.`
  );

  writeClause(
    'ARTICLE 2 — DURÉE ET PRISE D’EFFET',
    `Le présent contrat est conclu pour une durée de ${input.durationLabel}, prenant effet à compter du ${formatDateFR(input.startDate)}. Il pourra être renouvelé par accord écrit des deux parties.`
  );

  writeClause(
    'ARTICLE 3 — LOYER ET MODALITÉS DE PAIEMENT',
    `Le loyer mensuel est fixé à ${formatFCFA(input.monthlyRent)} (${amountToFrenchWords(input.monthlyRent)}). Il est payable d'avance entre le 1er et le 5 de chaque mois, par Airtel Money, MTN MoMo, virement ou espèces contre quittance de loyer.`
  );

  writeClause(
    'ARTICLE 4 — DÉPÔT DE GARANTIE (CAUTION)',
    `Le locataire verse à la signature une caution de ${formatFCFA(input.depositAmount)} (${amountToFrenchWords(input.depositAmount)}). Cette caution sera restituée à la fin du bail après état des lieux de sortie et règlement des factures (eau, électricité, réparations locatives éventuelles).`
  );

  writeClause(
    'ARTICLE 5 — RÈGLES GÉNÉRALES (USAGES AU CONGO)',
    `Le locataire s'engage à : (1) occuper paisiblement le logement en bon père de famille ; (2) ne pas sous-louer sans l'accord écrit du propriétaire ; (3) régler régulièrement les factures d'électricité (E2C) et d'eau (LCDE) ; (4) prévenir le propriétaire en cas de panne importante ; (5) donner un préavis écrit d'au moins un (1) mois avant son départ.`
  );

  writeClause(
    'ARTICLE 6 — ÉTAT DES LIEUX ET RÉSILIATION',
    `En cas de non-paiement répété du loyer ou de manquement grave aux clauses du présent bail, le bailleur pourra demander la résiliation du contrat conformément aux dispositions en vigueur en République du Congo.`
  );

  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(36, 23, 25);
  doc.text(`Fait à ${input.location.split(',').pop()?.trim() || 'Brazzaville'}, le ${formatDateFR(input.startDate)}`, 22, y);
  y += 12;

  // Two signature columns
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(107, 15, 26);
  doc.text('Signature du Propriétaire', 28, y);
  doc.text('Signature du Locataire', pageWidth - 78, y);

  doc.setDrawColor(107, 15, 26);
  doc.setLineWidth(0.35);
  doc.line(22, y + 22, 82, y + 22);
  doc.line(pageWidth - 82, y + 22, pageWidth - 22, y + 22);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(99, 80, 84);
  doc.text('Précédée de « Lu et approuvé »', 52, y + 27, { align: 'center' });
  doc.text('Précédée de « Lu et approuvé »', pageWidth - 52, y + 27, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    'Contrat établi via ImmoPro Congo — République du Congo',
    pageWidth / 2,
    274,
    { align: 'center' }
  );

  const safeName = input.tenantName.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`contrat-location-${safeName}-${input.apartmentNumber}.pdf`);
}

export interface ListingPosterInput {
  apartmentNumber: string;
  propertyName: string;
  neighborhood: string;
  city: string;
  rooms: number;
  rentAmount: number;
  ownerPhone: string;
  photoDataUrl?: string;
}

/**
 * Generates a high-resolution PNG poster (1080x1350) for "Appartement Libre" announcements.
 */
export async function downloadListingPosterPng(input: ListingPosterInput) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Subtle 0.05 diagonal watermark
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#8A1C2A';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-0.48);
  for (let y = -1000; y <= 1000; y += 160) {
    for (let x = -1000; x <= 1000; x += 390) {
      ctx.fillText('ImmoPro Congo', x, y);
    }
  }
  ctx.restore();

  // Luxury border frame
  ctx.strokeStyle = '#6B0F1A';
  ctx.lineWidth = 10;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#B8964A';
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, W - 88, H - 88);

  // Top Header Logo
  try {
    const logo = await loadImage(OFFICIAL_LOGO_URL);
    const lH = 150;
    const lW = (logo.naturalWidth / (logo.naturalHeight || 1)) * lH;
    ctx.drawImage(logo, (W - lW) / 2, 72, lW, lH);
  } catch {
    ctx.fillStyle = '#6B0F1A';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('ImmoPro Congo', W / 2, 165);
  }

  // Banner "APPARTEMENT LIBRE"
  ctx.fillStyle = '#6B0F1A';
  ctx.fillRect(90, 250, W - 180, 92);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('APPARTEMENT LIBRE', W / 2, 312);

  // Photo frame
  const pX = 90;
  const pY = 380;
  const pW = W - 180;
  const pH = 470;
  ctx.fillStyle = '#FAF6ED';
  ctx.fillRect(pX, pY, pW, pH);

  if (input.photoDataUrl) {
    try {
      const photo = await loadImage(input.photoDataUrl);
      const scale = Math.max(pW / photo.naturalWidth, pH / photo.naturalHeight);
      const sw = pW / scale;
      const sh = pH / scale;
      const sx = (photo.naturalWidth - sw) / 2;
      const sy = (photo.naturalHeight - sh) / 2;
      ctx.drawImage(photo, sx, sy, sw, sh, pX, pY, pW, pH);
    } catch {
      ctx.fillStyle = '#6B0F1A';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(`${input.propertyName} — ${input.apartmentNumber}`, W / 2, pY + pH / 2);
    }
  } else {
    ctx.fillStyle = '#6B0F1A';
    ctx.font = 'bold 38px Georgia, serif';
    ctx.fillText(input.propertyName, W / 2, pY + pH / 2 - 20);
    ctx.fillStyle = '#B8964A';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`Unité ${input.apartmentNumber}`, W / 2, pY + pH / 2 + 30);
  }
  ctx.strokeStyle = '#B8964A';
  ctx.lineWidth = 4;
  ctx.strokeRect(pX, pY, pW, pH);

  // Big Price in Burgundy
  ctx.fillStyle = '#6B0F1A';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText(formatFCFA(input.rentAmount), W / 2, 955);
  ctx.fillStyle = '#635054';
  ctx.font = '28px sans-serif';
  ctx.fillText('par mois', W / 2, 998);

  // Gold hairline
  ctx.strokeStyle = '#B8964A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(260, 1028);
  ctx.lineTo(W - 260, 1028);
  ctx.stroke();

  // Details
  ctx.fillStyle = '#241719';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`${input.neighborhood}, ${input.city}`, W / 2, 1090);

  ctx.fillStyle = '#635054';
  ctx.font = '32px sans-serif';
  ctx.fillText(
    `${input.propertyName} · Appt ${input.apartmentNumber} · ${input.rooms} chambre${input.rooms > 1 ? 's' : ''}`,
    W / 2,
    1144
  );

  // Contact Box
  ctx.fillStyle = '#FAF6ED';
  ctx.fillRect(140, 1185, W - 280, 92);
  ctx.strokeStyle = '#6B0F1A';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(140, 1185, W - 280, 92);
  ctx.fillStyle = '#6B0F1A';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`Contact : ${input.ownerPhone}`, W / 2, 1244);

  const link = document.createElement('a');
  link.download = `annonce-${input.apartmentNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
