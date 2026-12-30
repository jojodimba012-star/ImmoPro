export type PropertyType = 'Immeuble' | 'Maison normale' | 'Villa' | 'Studio';

export type ApartmentStatus = 'Occupé' | 'Libre';

export type RentStatus = 'Payé' | 'En retard';

export type RepairStatus = 'En attente' | 'En cours' | 'Terminée';

export type RepairUrgency = 'Normal' | 'Urgent';

export type PaymentMethod = 'Airtel Money' | 'MTN MoMo' | 'Espèces' | 'Virement';

export interface Property {
  id: string;
  type: PropertyType;
  name: string;
  neighborhood: string;
  city: string;
  floors: number;
  apartmentsCount: number;
  photoDataUrl?: string;
}

export interface Apartment {
  id: string;
  propertyId: string;
  number: string;
  floor: number;
  rooms: number;
  rentAmount: number;
  status: ApartmentStatus;
  photos?: string[];
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  apartmentId: string;
  moveInDate: string;
  rentAmount: number;
  agentId?: string;
  password?: string;
}

export interface Agent {
  id: string;
  name: string;
  phone: string;
  commissionRate: number; // e.g., 10 for 10%
}

export interface AgentCommission {
  id: string;
  agentId: string;
  tenantId: string;
  rentAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: 'Payé' | 'En attente';
  createdAt: string;
}

export interface ManagedOwner {
  id: string;
  name: string;
  phone: string;
  managementFeeRate: number; // e.g., 10 for 10%
  propertyIds: string[];
}

export interface RentPayment {
  id: string;
  apartmentId: string;
  tenantId: string;
  month: string; // e.g. 'Décembre 2026'
  amount: number;
  dueDate: string;
  status: RentStatus;
  paidDate?: string;
  paymentMethod?: PaymentMethod;
  lastReminderSent?: string;
}

export interface Repair {
  id: string;
  apartmentId: string;
  issue: string;
  cost: number;
  status: RepairStatus;
  urgency?: RepairUrgency;
  reportedDate: string;
}

export interface SubscriptionRequest {
  id: string;
  fullName: string;
  phone: string;
  city: string;
  planName: 'Solo' | 'Pro' | 'Agence';
  billingCycle: 'Mensuel' | 'Trimestriel' | 'Annuel';
  includeInstallation: boolean;
  installationTier: 'Simple' | 'Pro' | 'Agence' | 'Offerte';
  paymentOperator: 'Airtel Money' | 'MTN MoMo';
  notes?: string;
  createdAt: string;
  status?: 'En attente' | 'Validée' | 'Refusée';
}

export interface SubscriptionSheet {
  id: string;
  ownerName: string;
  phone: string;
  neighborhood: string;
  city: string;
  propertyType: PropertyType;
  propertiesCount: number;
  apartmentsCount: number;
  installationFee: number;
  billingCycle: 'Mensuel' | 'Trimestriel' | 'Annuel';
  planName: 'Solo' | 'Pro' | 'Agence';
  subscriptionAmount: number;
  freeAnnualInstallation: boolean;
  discount: number;
  totalAmount: number;
  paymentMethod: 'Airtel Money' | 'MTN MoMo' | 'Espèces';
  paymentStatus: 'Payé' | 'En attente';
  startDate: string;
  endDate: string;
  createdAt: string;
}

export type OwnerSection =
  | 'dashboard'
  | 'properties'
  | 'apartments'
  | 'tenants'
  | 'rents'
  | 'repairs'
  | 'agents'
  | 'owners'
  | 'calendar';

export interface ImmoDataState {
  properties: Property[];
  apartments: Apartment[];
  tenants: Tenant[];
  rents: RentPayment[];
  repairs: Repair[];
  subscriptionRequests: SubscriptionRequest[];
  agents?: Agent[];
  commissions?: AgentCommission[];
  managedOwners?: ManagedOwner[];
  managementMode?: 'self' | 'other';
}
