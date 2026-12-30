import type { ImmoDataState } from '../types';

export const OFFICIAL_LOGO_URL = '/assets/aistudio/IMG-20261230-WA0019_2946d67a.jpg';

export const CONGO_CITIES = [
  'Brazzaville',
  'Pointe-Noire',
  'Dolisie',
  'Nkayi',
  'Oyo',
  'Ouesso',
  'Impfondo',
  'Madingou',
];

export const CURRENT_MONTH_LABEL = 'Décembre 2026';

export const SEED_DATA: ImmoDataState = {
  properties: [
    {
      id: 'prop-1',
      type: 'Immeuble',
      name: 'Résidence Le Fleuve',
      neighborhood: 'Centre-Ville',
      city: 'Brazzaville',
      floors: 3,
      apartmentsCount: 6,
    },
    {
      id: 'prop-2',
      type: 'Immeuble',
      name: 'Immeuble Mpila Horizon',
      neighborhood: 'Mpila',
      city: 'Brazzaville',
      floors: 2,
      apartmentsCount: 4,
    },
    {
      id: 'prop-3',
      type: 'Villa',
      name: 'Villa des Palmiers',
      neighborhood: 'Plateau des 15 Ans',
      city: 'Brazzaville',
      floors: 1,
      apartmentsCount: 1,
    },
    {
      id: 'prop-4',
      type: 'Maison normale',
      name: 'Maison Bacongo Soleil',
      neighborhood: 'Bacongo',
      city: 'Brazzaville',
      floors: 0,
      apartmentsCount: 2,
    },
    {
      id: 'prop-5',
      type: 'Studio',
      name: 'Studios Moungali Executive',
      neighborhood: 'Moungali',
      city: 'Brazzaville',
      floors: 1,
      apartmentsCount: 3,
    },
  ],
  apartments: [
    // Résidence Le Fleuve (6 appts)
    { id: 'apt-101', propertyId: 'prop-1', number: 'A101', floor: 1, rooms: 3, rentAmount: 350000, status: 'Occupé' },
    { id: 'apt-102', propertyId: 'prop-1', number: 'A102', floor: 1, rooms: 2, rentAmount: 250000, status: 'Occupé' },
    { id: 'apt-201', propertyId: 'prop-1', number: 'B201', floor: 2, rooms: 3, rentAmount: 375000, status: 'Occupé' },
    { id: 'apt-202', propertyId: 'prop-1', number: 'B202', floor: 2, rooms: 2, rentAmount: 250000, status: 'Libre' },
    { id: 'apt-301', propertyId: 'prop-1', number: 'C301', floor: 3, rooms: 4, rentAmount: 480000, status: 'Occupé' },
    { id: 'apt-302', propertyId: 'prop-1', number: 'C302', floor: 3, rooms: 2, rentAmount: 275000, status: 'Occupé' },

    // Immeuble Mpila Horizon (4 appts)
    { id: 'apt-m01', propertyId: 'prop-2', number: 'M01', floor: 0, rooms: 2, rentAmount: 200000, status: 'Occupé' },
    { id: 'apt-m02', propertyId: 'prop-2', number: 'M02', floor: 1, rooms: 3, rentAmount: 300000, status: 'Occupé' },
    { id: 'apt-m03', propertyId: 'prop-2', number: 'M03', floor: 1, rooms: 2, rentAmount: 220000, status: 'Libre' },
    { id: 'apt-m04', propertyId: 'prop-2', number: 'M04', floor: 2, rooms: 3, rentAmount: 320000, status: 'Occupé' },

    // Villa des Palmiers (1)
    { id: 'apt-v01', propertyId: 'prop-3', number: 'VILLA-01', floor: 1, rooms: 5, rentAmount: 750000, status: 'Occupé' },

    // Maison Bacongo Soleil (2)
    { id: 'apt-b01', propertyId: 'prop-4', number: 'BC-1', floor: 0, rooms: 3, rentAmount: 160000, status: 'Occupé' },
    { id: 'apt-b02', propertyId: 'prop-4', number: 'BC-2', floor: 0, rooms: 2, rentAmount: 120000, status: 'Libre' },

    // Studios Moungali Executive (3)
    { id: 'apt-s01', propertyId: 'prop-5', number: 'ST-01', floor: 0, rooms: 1, rentAmount: 110000, status: 'Occupé' },
    { id: 'apt-s02', propertyId: 'prop-5', number: 'ST-02', floor: 1, rooms: 1, rentAmount: 115000, status: 'Occupé' },
    { id: 'apt-s03', propertyId: 'prop-5', number: 'ST-03', floor: 1, rooms: 1, rentAmount: 115000, status: 'Libre' },
  ],
  tenants: [
    { id: 'ten-1', name: 'Jean-Baptiste Makosso', phone: '+242 06 612 45 80', apartmentId: 'apt-101', moveInDate: '2024-03-01', rentAmount: 350000 },
    { id: 'ten-2', name: 'Mireille Ngoma', phone: '+242 05 534 18 92', apartmentId: 'apt-102', moveInDate: '2024-09-15', rentAmount: 250000 },
    { id: 'ten-3', name: 'Didier Mbemba', phone: '+242 06 845 70 11', apartmentId: 'apt-201', moveInDate: '2023-11-01', rentAmount: 375000 },
    { id: 'ten-4', name: 'Chantal Moukoko', phone: '+242 05 322 90 44', apartmentId: 'apt-301', moveInDate: '2025-01-10', rentAmount: 480000 },
    { id: 'ten-5', name: 'Patrick Itoua', phone: '+242 06 901 33 27', apartmentId: 'apt-302', moveInDate: '2025-04-01', rentAmount: 275000 },
    { id: 'ten-6', name: 'Grace Bikindou', phone: '+242 06 544 12 65', apartmentId: 'apt-m01', moveInDate: '2024-06-01', rentAmount: 200000 },
    { id: 'ten-7', name: 'Arnaud Okemba', phone: '+242 05 718 09 30', apartmentId: 'apt-m02', moveInDate: '2024-02-01', rentAmount: 300000 },
    { id: 'ten-8', name: 'Clarisse Ndenguet', phone: '+242 06 771 54 19', apartmentId: 'apt-m04', moveInDate: '2025-07-01', rentAmount: 320000 },
    { id: 'ten-9', name: 'Serge Malonga', phone: '+242 06 609 88 04', apartmentId: 'apt-v01', moveInDate: '2023-08-01', rentAmount: 750000 },
    { id: 'ten-10', name: 'Sylvie Bissila', phone: '+242 05 402 61 73', apartmentId: 'apt-b01', moveInDate: '2024-05-15', rentAmount: 160000 },
    { id: 'ten-11', name: 'Hermann Obambi', phone: '+242 06 490 25 18', apartmentId: 'apt-s01', moveInDate: '2025-10-01', rentAmount: 110000 },
    { id: 'ten-12', name: 'Béatrice Loubaki', phone: '+242 05 688 37 52', apartmentId: 'apt-s02', moveInDate: '2026-01-05', rentAmount: 115000 },
  ],
  rents: [
    { id: 'rent-1', apartmentId: 'apt-101', tenantId: 'ten-1', month: CURRENT_MONTH_LABEL, amount: 350000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-03', paymentMethod: 'MTN MoMo' },
    { id: 'rent-2', apartmentId: 'apt-102', tenantId: 'ten-2', month: CURRENT_MONTH_LABEL, amount: 250000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-04', paymentMethod: 'Airtel Money' },
    { id: 'rent-3', apartmentId: 'apt-201', tenantId: 'ten-3', month: CURRENT_MONTH_LABEL, amount: 375000, dueDate: '2026-12-05', status: 'En retard' },
    { id: 'rent-4', apartmentId: 'apt-301', tenantId: 'ten-4', month: CURRENT_MONTH_LABEL, amount: 480000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-02', paymentMethod: 'Virement' },
    { id: 'rent-5', apartmentId: 'apt-302', tenantId: 'ten-5', month: CURRENT_MONTH_LABEL, amount: 275000, dueDate: '2026-12-05', status: 'En retard' },
    { id: 'rent-6', apartmentId: 'apt-m01', tenantId: 'ten-6', month: CURRENT_MONTH_LABEL, amount: 200000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-05', paymentMethod: 'Airtel Money' },
    { id: 'rent-7', apartmentId: 'apt-m02', tenantId: 'ten-7', month: CURRENT_MONTH_LABEL, amount: 300000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-01', paymentMethod: 'MTN MoMo' },
    { id: 'rent-8', apartmentId: 'apt-m04', tenantId: 'ten-8', month: CURRENT_MONTH_LABEL, amount: 320000, dueDate: '2026-12-05', status: 'En retard' },
    { id: 'rent-9', apartmentId: 'apt-v01', tenantId: 'ten-9', month: CURRENT_MONTH_LABEL, amount: 750000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-02', paymentMethod: 'Virement' },
    { id: 'rent-10', apartmentId: 'apt-b01', tenantId: 'ten-10', month: CURRENT_MONTH_LABEL, amount: 160000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-04', paymentMethod: 'Espèces' },
    { id: 'rent-11', apartmentId: 'apt-s01', tenantId: 'ten-11', month: CURRENT_MONTH_LABEL, amount: 110000, dueDate: '2026-12-05', status: 'En retard' },
    { id: 'rent-12', apartmentId: 'apt-s02', tenantId: 'ten-12', month: CURRENT_MONTH_LABEL, amount: 115000, dueDate: '2026-12-05', status: 'Payé', paidDate: '2026-12-03', paymentMethod: 'Airtel Money' },
  ],
  repairs: [
    { id: 'rep-1', apartmentId: 'apt-102', issue: 'Climatiseur du salon à recharger en gaz', cost: 45000, status: 'En cours', urgency: 'Normal', reportedDate: '2026-12-18' },
    { id: 'rep-2', apartmentId: 'apt-201', issue: "Fuite d'eau au niveau de la cuisine", cost: 25000, status: 'En attente', urgency: 'Urgent', reportedDate: '2026-12-22' },
    { id: 'rep-3', apartmentId: 'apt-v01', issue: 'Entretien portail motorisé et serrure', cost: 85000, status: 'Terminée', urgency: 'Normal', reportedDate: '2026-12-08' },
    { id: 'rep-4', apartmentId: 'apt-b01', issue: 'Remplacement disjoncteur tableau électrique', cost: 35000, status: 'En cours', urgency: 'Normal', reportedDate: '2026-12-20' },
    { id: 'rep-5', apartmentId: 'apt-s01', issue: 'Réparation chauffe-eau salle de bain', cost: 60000, status: 'Terminée', urgency: 'Normal', reportedDate: '2026-12-02' },
  ],
  subscriptionRequests: [],
};
