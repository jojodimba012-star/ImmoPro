import React, { useEffect, useState } from 'react';
import { Watermark } from './components/BrandAssets';
import { LandingPage } from './components/LandingPage';
import { InstallAppModal } from './components/modals/InstallAppModal';
import { SubscriptionModal } from './components/modals/SubscriptionModal';
import { VideoDownloadModal } from './components/modals/VideoDownloadModal';
import { AgentsManager } from './components/owner/AgentsManager';
import { ApartmentsManager } from './components/owner/ApartmentsManager';
import { CalendarView } from './components/owner/CalendarView';
import { DashboardOverview } from './components/owner/DashboardOverview';
import { ManagedOwnersManager } from './components/owner/ManagedOwnersManager';
import { OwnerLayout } from './components/owner/OwnerLayout';
import { PropertiesManager } from './components/owner/PropertiesManager';
import { RentsManager } from './components/owner/RentsManager';
import { RepairsManager } from './components/owner/RepairsManager';
import { TenantsManager } from './components/owner/TenantsManager';
import { OwnerAuthPage } from './components/OwnerAuthPage';
import type { BillingChoice, PlanChoice } from './components/PricingSection';
import { SplashScreen } from './components/SplashScreen';
import { SuperAdminPage } from './components/SuperAdminPage';
import { TenantSpacePage } from './components/TenantSpacePage';
import { CURRENT_MONTH_LABEL, SEED_DATA } from './data/seedData';
import type {
  Agent,
  AgentCommission,
  Apartment,
  ImmoDataState,
  ManagedOwner,
  OwnerSection,
  PaymentMethod,
  Property,
  Repair,
  RepairStatus,
  RepairUrgency,
  SubscriptionRequest,
  Tenant,
} from './types';
import { downloadBackupJson } from './utils/backup';
import { generateId } from './utils/format';

const STORAGE_KEY = 'immopro-congo-state-v1';
const THEME_KEY = 'immopro-congo-theme';

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadInitialState(): ImmoDataState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_DATA;
    const parsed = JSON.parse(raw) as Partial<ImmoDataState>;
    if (!Array.isArray(parsed.properties) || !Array.isArray(parsed.apartments)) {
      return SEED_DATA;
    }
    return {
      properties: parsed.properties,
      apartments: parsed.apartments,
      tenants: Array.isArray(parsed.tenants) ? parsed.tenants : SEED_DATA.tenants,
      rents: Array.isArray(parsed.rents) ? parsed.rents : SEED_DATA.rents,
      repairs: Array.isArray(parsed.repairs) ? parsed.repairs : SEED_DATA.repairs,
      subscriptionRequests: Array.isArray(parsed.subscriptionRequests)
        ? parsed.subscriptionRequests
        : [],
      agents: Array.isArray(parsed.agents) ? parsed.agents : [],
      commissions: Array.isArray(parsed.commissions) ? parsed.commissions : [],
      managedOwners: Array.isArray(parsed.managedOwners) ? parsed.managedOwners : [],
      managementMode: parsed.managementMode === 'other' ? 'other' : 'self',
    };
  } catch {
    return SEED_DATA;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>(loadInitialTheme);
  const [view, setView] = useState<'home' | 'owner' | 'superadmin' | 'tenant'>('home');
  const [ownerAuthenticated, setOwnerAuthenticated] = useState(false);
  const [ownerSection, setOwnerSection] = useState<OwnerSection>('dashboard');
  const [data, setData] = useState<ImmoDataState>(loadInitialState);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  // Modals state
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [subInitialPlan, setSubInitialPlan] = useState<PlanChoice>('Pro');
  const [subInitialCycle, setSubInitialCycle] = useState<BillingChoice>('Annuel');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [pendingReminderRentId, setPendingReminderRentId] = useState<string | null>(null);

  // Persist locally without any backend
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }, [data]);

  const handleOpenSubscription = (plan: PlanChoice = 'Pro', cycle: BillingChoice = 'Annuel') => {
    setSubInitialPlan(plan);
    setSubInitialCycle(cycle);
    setSubModalOpen(true);
  };

  const handleAddProperty = (property: Property) => {
    setData((prev) => ({
      ...prev,
      properties: [property, ...prev.properties],
    }));
  };

  const handleDeleteProperty = (propertyId: string) => {
    setData((prev) => {
      const removedAptIds = new Set(
        prev.apartments.filter((a) => a.propertyId === propertyId).map((a) => a.id)
      );
      return {
        ...prev,
        properties: prev.properties.filter((p) => p.id !== propertyId),
        apartments: prev.apartments.filter((a) => a.propertyId !== propertyId),
        tenants: prev.tenants.filter((t) => !removedAptIds.has(t.apartmentId)),
        rents: prev.rents.filter((r) => !removedAptIds.has(r.apartmentId)),
        repairs: prev.repairs.filter((rep) => !removedAptIds.has(rep.apartmentId)),
      };
    });
  };

  const handleAddApartment = (apt: Apartment) => {
    setData((prev) => ({
      ...prev,
      apartments: [...prev.apartments, apt],
    }));
  };

  const handleToggleApartmentStatus = (aptId: string) => {
    setData((prev) => ({
      ...prev,
      apartments: prev.apartments.map((a) =>
        a.id === aptId
          ? { ...a, status: a.status === 'Occupé' ? 'Libre' : 'Occupé' }
          : a
      ),
    }));
  };

  const handleUpdateApartmentPhotos = (aptId: string, photos: string[]) => {
    setData((prev) => ({
      ...prev,
      apartments: prev.apartments.map((a) =>
        a.id === aptId ? { ...a, photos } : a
      ),
    }));
  };

  const handleAddTenant = (tenant: Tenant) => {
    setData((prev) => {
      const newRent = {
        id: generateId('rent'),
        apartmentId: tenant.apartmentId,
        tenantId: tenant.id,
        month: CURRENT_MONTH_LABEL,
        amount: tenant.rentAmount,
        dueDate: '2026-12-05',
        status: 'En retard' as const,
      };
      const existingAgents = prev.agents ?? [];
      const existingCommissions = prev.commissions ?? [];
      const matchedAgent = tenant.agentId
        ? existingAgents.find((a) => a.id === tenant.agentId)
        : undefined;
      const newCommission: AgentCommission | null = matchedAgent
        ? {
            id: generateId('com'),
            agentId: matchedAgent.id,
            tenantId: tenant.id,
            rentAmount: tenant.rentAmount,
            commissionRate: matchedAgent.commissionRate,
            commissionAmount: Math.round(
              (tenant.rentAmount * matchedAgent.commissionRate) / 100
            ),
            status: 'En attente',
            createdAt: new Date().toISOString().slice(0, 10),
          }
        : null;
      return {
        ...prev,
        tenants: [tenant, ...prev.tenants],
        apartments: prev.apartments.map((a) =>
          a.id === tenant.apartmentId ? { ...a, status: 'Occupé' } : a
        ),
        rents: [newRent, ...prev.rents],
        commissions: newCommission
          ? [newCommission, ...existingCommissions]
          : existingCommissions,
      };
    });
  };

  const handleUpdateTenantPassword = (tenantId: string, newPassword: string) => {
    setData((prev) => ({
      ...prev,
      tenants: prev.tenants.map((t) =>
        t.id === tenantId ? { ...t, password: newPassword } : t
      ),
    }));
  };

  const handleRegisterTenant = (payload: {
    name: string;
    phone: string;
    apartmentNumber: string;
    password: string;
  }): string => {
    const newTenantId = generateId('ten');
    const normalizedAptNum = payload.apartmentNumber.trim().toLowerCase();
    const today = new Date().toISOString().slice(0, 10);

    setData((prev) => {
      const matchedApt = prev.apartments.find(
        (a) => a.number.trim().toLowerCase() === normalizedAptNum
      );

      let targetAptId = matchedApt?.id ?? '';
      let targetRent = matchedApt?.rentAmount ?? 150000;
      let updatedApartments = prev.apartments;

      if (matchedApt) {
        updatedApartments = prev.apartments.map((a) =>
          a.id === matchedApt.id ? { ...a, status: 'Occupé' as const } : a
        );
      } else {
        targetAptId = generateId('apt');
        const fallbackPropId = prev.properties[0]?.id ?? '';
        const newApt: Apartment = {
          id: targetAptId,
          propertyId: fallbackPropId,
          number: payload.apartmentNumber.trim().toUpperCase(),
          floor: 0,
          rooms: 2,
          rentAmount: targetRent,
          status: 'Occupé',
        };
        updatedApartments = [...prev.apartments, newApt];
      }

      const newTenant: Tenant = {
        id: newTenantId,
        name: payload.name,
        phone: payload.phone,
        apartmentId: targetAptId,
        moveInDate: today,
        rentAmount: targetRent,
        password: payload.password,
      };

      const newRent = {
        id: generateId('rent'),
        apartmentId: targetAptId,
        tenantId: newTenantId,
        month: CURRENT_MONTH_LABEL,
        amount: targetRent,
        dueDate: '2026-12-05',
        status: 'En retard' as const,
      };

      return {
        ...prev,
        apartments: updatedApartments,
        tenants: [newTenant, ...prev.tenants],
        rents: [newRent, ...prev.rents],
      };
    });

    return newTenantId;
  };

  const handleAddAgent = (agent: Agent) => {
    setData((prev) => ({
      ...prev,
      agents: [agent, ...(prev.agents ?? [])],
    }));
  };

  const handleDeleteAgent = (agentId: string) => {
    setData((prev) => ({
      ...prev,
      agents: (prev.agents ?? []).filter((a) => a.id !== agentId),
      commissions: (prev.commissions ?? []).filter((c) => c.agentId !== agentId),
    }));
  };

  const handleAddCommission = (commission: AgentCommission) => {
    setData((prev) => ({
      ...prev,
      commissions: [commission, ...(prev.commissions ?? [])],
    }));
  };

  const handleToggleCommissionStatus = (commissionId: string) => {
    setData((prev) => ({
      ...prev,
      commissions: (prev.commissions ?? []).map((c) =>
        c.id === commissionId
          ? { ...c, status: c.status === 'Payé' ? 'En attente' : 'Payé' }
          : c
      ),
    }));
  };

  const handleAddManagedOwner = (owner: ManagedOwner) => {
    setData((prev) => ({
      ...prev,
      managedOwners: [owner, ...(prev.managedOwners ?? [])],
    }));
  };

  const handleDeleteManagedOwner = (ownerId: string) => {
    setData((prev) => ({
      ...prev,
      managedOwners: (prev.managedOwners ?? []).filter((o) => o.id !== ownerId),
    }));
  };

  const handleChangeManagementMode = (mode: 'self' | 'other') => {
    setData((prev) => ({
      ...prev,
      managementMode: mode,
    }));
  };

  const handleBackupData = () => {
    downloadBackupJson(data);
  };

  const handleMarkRentPaid = (rentId: string, method: PaymentMethod) => {
    const today = new Date().toISOString().slice(0, 10);
    setData((prev) => ({
      ...prev,
      rents: prev.rents.map((r) =>
        r.id === rentId
          ? { ...r, status: 'Payé', paidDate: today, paymentMethod: method }
          : r
      ),
    }));
  };

  const handleRecordReminder = (rentId: string) => {
    const label = new Date().toLocaleDateString('fr-FR');
    setData((prev) => ({
      ...prev,
      rents: prev.rents.map((r) =>
        r.id === rentId ? { ...r, lastReminderSent: label } : r
      ),
    }));
  };

  const handleAddRepair = (repair: Repair) => {
    setData((prev) => ({
      ...prev,
      repairs: [repair, ...prev.repairs],
    }));
  };

  const handleUpdateRepairStatus = (repairId: string, status: RepairStatus) => {
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) =>
        r.id === repairId ? { ...r, status } : r
      ),
    }));
  };

  const handleUpdateRepairUrgency = (repairId: string, urgency: RepairUrgency) => {
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.map((r) =>
        r.id === repairId ? { ...r, urgency } : r
      ),
    }));
  };

  const handleDeleteRepair = (repairId: string) => {
    setData((prev) => ({
      ...prev,
      repairs: prev.repairs.filter((r) => r.id !== repairId),
    }));
  };

  const handleSubmitSubscription = (req: SubscriptionRequest) => {
    setData((prev) => ({
      ...prev,
      subscriptionRequests: [req, ...prev.subscriptionRequests],
    }));
  };

  const handleUpdateSubscriptionStatus = (
    requestId: string,
    status: NonNullable<SubscriptionRequest['status']>
  ) => {
    setData((prev) => ({
      ...prev,
      subscriptionRequests: prev.subscriptionRequests.map((r) =>
        r.id === requestId ? { ...r, status } : r
      ),
    }));
  };

  const handleDeleteSubscription = (requestId: string) => {
    setData((prev) => ({
      ...prev,
      subscriptionRequests: prev.subscriptionRequests.filter((r) => r.id !== requestId),
    }));
  };

  const handleResetData = () => {
    setData(SEED_DATA);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    } catch {
      // ignore
    }
  };

  const lateRentsCount = data.rents.filter((r) => r.status === 'En retard').length;

  return (
    <div className="relative min-h-screen bg-white text-[#241719] transition-colors dark:bg-[#2A0A0E] dark:text-white">
      <Watermark />
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}

      <div className="relative z-10">
        {view === 'home' ? (
          <LandingPage
            data={data}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenOwnerSpace={() => {
              setView('owner');
              setOwnerSection('dashboard');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenTenantSpace={() => {
              setView('tenant');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenSuperAdmin={() => {
              setView('superadmin');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onRequestSubscription={handleOpenSubscription}
            onDownloadApp={() => setInstallModalOpen(true)}
            onDownloadVideo={() => setVideoModalOpen(true)}
          />
        ) : view === 'tenant' ? (
          <TenantSpacePage
            data={data}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onBackHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onUpdateTenantPassword={handleUpdateTenantPassword}
            onRegisterTenant={handleRegisterTenant}
            onPayRent={handleMarkRentPaid}
            onReportRepair={handleAddRepair}
          />
        ) : view === 'superadmin' ? (
          <SuperAdminPage
            data={data}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onBackHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenOwnerSpace={() => {
              setView('owner');
              setOwnerSection('dashboard');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onBackupData={handleBackupData}
            onAddAgent={handleAddAgent}
            onDeleteAgent={handleDeleteAgent}
            onAddCommission={handleAddCommission}
            onToggleCommissionStatus={handleToggleCommissionStatus}
            onUpdateSubscriptionStatus={handleUpdateSubscriptionStatus}
            onDeleteSubscription={handleDeleteSubscription}
          />
        ) : !ownerAuthenticated ? (
          <OwnerAuthPage
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onBackHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onAuthenticated={() => {
              setOwnerAuthenticated(true);
              setOwnerSection('dashboard');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        ) : (
          <OwnerLayout
            theme={theme}
            onToggleTheme={handleToggleTheme}
            activeSection={ownerSection}
            onSelectSection={(sec) => {
              setOwnerSection(sec);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onBackHome={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onResetData={handleResetData}
            onBackupData={handleBackupData}
            lateRentsCount={lateRentsCount}
          >
          {ownerSection === 'dashboard' && (
            <DashboardOverview
              data={data}
              onNavigate={setOwnerSection}
              onSendReminder={(rentId) => {
                setPendingReminderRentId(rentId);
                setOwnerSection('rents');
              }}
            />
          )}
          {ownerSection === 'properties' && (
            <PropertiesManager
              properties={data.properties}
              apartments={data.apartments}
              onAddProperty={handleAddProperty}
              onDeleteProperty={handleDeleteProperty}
            />
          )}
          {ownerSection === 'apartments' && (
            <ApartmentsManager
              properties={data.properties}
              apartments={data.apartments}
              onAddApartment={handleAddApartment}
              onToggleStatus={handleToggleApartmentStatus}
              onUpdatePhotos={handleUpdateApartmentPhotos}
            />
          )}
          {ownerSection === 'tenants' && (
            <TenantsManager
              properties={data.properties}
              apartments={data.apartments}
              tenants={data.tenants}
              rents={data.rents}
              agents={data.agents ?? []}
              onAddTenant={handleAddTenant}
            />
          )}
          {ownerSection === 'rents' && (
            <RentsManager
              properties={data.properties}
              apartments={data.apartments}
              tenants={data.tenants}
              rents={data.rents}
              onMarkPaid={handleMarkRentPaid}
              onRecordReminder={handleRecordReminder}
              initialReminderRentId={pendingReminderRentId}
              onClearInitialReminder={() => setPendingReminderRentId(null)}
            />
          )}
          {ownerSection === 'repairs' && (
            <RepairsManager
              properties={data.properties}
              apartments={data.apartments}
              repairs={data.repairs}
              onAddRepair={handleAddRepair}
              onUpdateStatus={handleUpdateRepairStatus}
              onUpdateUrgency={handleUpdateRepairUrgency}
              onDeleteRepair={handleDeleteRepair}
            />
          )}
          {ownerSection === 'agents' && (
            <AgentsManager
              agents={data.agents ?? []}
              commissions={data.commissions ?? []}
              tenants={data.tenants}
              onAddAgent={handleAddAgent}
              onDeleteAgent={handleDeleteAgent}
              onAddCommission={handleAddCommission}
              onToggleCommissionStatus={handleToggleCommissionStatus}
            />
          )}
          {ownerSection === 'owners' && (
            <ManagedOwnersManager
              mode={data.managementMode ?? 'self'}
              onChangeMode={handleChangeManagementMode}
              properties={data.properties}
              apartments={data.apartments}
              rents={data.rents}
              managedOwners={data.managedOwners ?? []}
              onAddOwner={handleAddManagedOwner}
              onDeleteOwner={handleDeleteManagedOwner}
            />
          )}
          {ownerSection === 'calendar' && (
            <CalendarView
              apartments={data.apartments}
              tenants={data.tenants}
              rents={data.rents}
              repairs={data.repairs}
            />
          )}
        </OwnerLayout>
        )}
      </div>

      {/* Global Modals */}
      <SubscriptionModal
        open={subModalOpen}
        initialPlan={subInitialPlan}
        initialCycle={subInitialCycle}
        onClose={() => setSubModalOpen(false)}
        onSubmitRequest={handleSubmitSubscription}
      />

      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />

      <VideoDownloadModal
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
    </div>
  );
}
