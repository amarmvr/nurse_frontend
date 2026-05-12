import { create } from 'zustand';
import {
  Booking,
  NotificationItem,
  KitItem,
  Role,
  User,
  VisitStatus,
  CareNote,
  ABHARecord,
  SupportTicket,
  Escalation,
  TrainingCourse,
  Certificate,
} from '../types';
import { NURSES } from '../mock-data/nurses';
import { NOTIFICATIONS } from '../mock-data/notifications';
import { KIT_ITEMS } from '../mock-data/kit';
import {
  ABHA_RECORDS,
  SUPPORT_TICKETS,
  TRAINING_COURSES,
  CERTIFICATES,
} from '../mock-data/abha';

const seedFamilyBookings = (): Booking[] => {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  return [
    {
      id: 'b1',
      nurseId: 'n1',
      nurseName: NURSES[0].name,
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'wound',
      careTitle: 'Wound Care',
      date: today.toISOString(),
      slot: '10:00 AM',
      duration: 1,
      address: 'Flat 401, Sapphire Heights, Bandra West',
      cost: 450,
      subsidy: 90,
      netCost: 360,
      status: 'enroute',
      paid: true,
      paymentMethod: 'UPI',
      createdAt: today.toISOString(),
      notes: 'Post-op suture site care',
    },
    {
      id: 'b2',
      nurseId: 'n2',
      nurseName: NURSES[1].name,
      nurseAvatar: NURSES[1].avatar,
      careTypeId: 'elderly',
      careTitle: 'Elderly Care',
      date: tomorrow.toISOString(),
      slot: '08:30 AM',
      duration: 4,
      address: 'Flat 401, Sapphire Heights, Bandra West',
      cost: 1400,
      subsidy: 280,
      netCost: 1120,
      status: 'scheduled',
      paid: true,
      paymentMethod: 'Card',
      createdAt: today.toISOString(),
    },
    {
      id: 'b3',
      nurseId: 'n3',
      nurseName: NURSES[2].name,
      nurseAvatar: NURSES[2].avatar,
      careTypeId: 'vitals',
      careTitle: 'Vitals Monitoring',
      date: yesterday.toISOString(),
      slot: '06:00 PM',
      duration: 1,
      address: 'Flat 401, Sapphire Heights, Bandra West',
      cost: 300,
      subsidy: 60,
      netCost: 240,
      status: 'completed',
      paid: true,
      paymentMethod: 'UPI',
      createdAt: yesterday.toISOString(),
    },
  ];
};

const seedNurseAssignments = (): Booking[] => {
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);
  return [
    {
      id: 'a1',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'wound',
      careTitle: 'Wound Care – Mr. Aggarwal',
      date: today.toISOString(),
      slot: '10:00 AM',
      duration: 1,
      address: 'Flat 12B, Greenwood Society, Powai',
      cost: 450,
      subsidy: 0,
      netCost: 450,
      status: 'scheduled',
      paid: true,
      createdAt: today.toISOString(),
      notes: 'Diabetic foot ulcer dressing',
    },
    {
      id: 'a2',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'vitals',
      careTitle: 'Vitals – Mrs. Kapoor',
      date: today.toISOString(),
      slot: '02:00 PM',
      duration: 1,
      address: 'Bungalow 7, Hiranandani Gardens',
      cost: 300,
      subsidy: 0,
      netCost: 300,
      status: 'scheduled',
      paid: true,
      createdAt: today.toISOString(),
    },
    {
      id: 'a3',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'elderly',
      careTitle: 'Elderly Care – Mr. Rao',
      date: tomorrow.toISOString(),
      slot: '09:00 AM',
      duration: 4,
      address: 'Flat 5, Sea Breeze, Worli',
      cost: 1400,
      subsidy: 0,
      netCost: 1400,
      status: 'scheduled',
      paid: true,
      createdAt: today.toISOString(),
    },
    {
      id: 'a4',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'medication',
      careTitle: 'Medication – Mrs. Iyengar',
      date: yesterday.toISOString(),
      slot: '11:30 AM',
      duration: 1,
      address: 'Flat 14, Marine Heights, Marine Drive',
      cost: 350,
      subsidy: 0,
      netCost: 350,
      status: 'completed',
      paid: true,
      createdAt: yesterday.toISOString(),
      notes: 'Insulin administration',
    },
    {
      id: 'a5',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'post-surgery',
      careTitle: 'Post-Surgery – Mr. Khan',
      date: twoDaysAgo.toISOString(),
      slot: '04:00 PM',
      duration: 2,
      address: 'Bungalow 22, Versova Beach Rd',
      cost: 900,
      subsidy: 0,
      netCost: 900,
      status: 'completed',
      paid: true,
      createdAt: twoDaysAgo.toISOString(),
    },
  ];
};

const seedNurseRequests = (): Booking[] => {
  const today = new Date();
  return [
    {
      id: 'r1',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'post-surgery',
      careTitle: 'Post-Surgery – Mr. Iyer',
      date: today.toISOString(),
      slot: '06:00 PM',
      duration: 4,
      address: 'Flat 9A, Lotus Tower, Goregaon',
      cost: 2200,
      subsidy: 0,
      netCost: 2200,
      status: 'scheduled',
      paid: false,
      createdAt: today.toISOString(),
      notes: 'Recovery from cardiac bypass',
    },
    {
      id: 'r2',
      nurseId: 'me',
      nurseName: 'You',
      nurseAvatar: NURSES[0].avatar,
      careTypeId: 'medication',
      careTitle: 'Medication – Mrs. Joshi',
      date: today.toISOString(),
      slot: '08:00 PM',
      duration: 1,
      address: 'Flat 22, Ocean View, Versova',
      cost: 250,
      subsidy: 0,
      netCost: 250,
      status: 'scheduled',
      paid: false,
      createdAt: today.toISOString(),
    },
  ];
};

interface AppState {
  // auth
  user: User | null;
  role: Role;
  authBootstrapping: boolean;
  setRole: (role: Role) => void;
  login: (phone: string, name?: string) => void;
  setUserFromBackend: (u: { id: string; phone_e164: string; full_name?: string | null; email?: string | null; role: string; avatar_url?: string | null }) => void;
  bootstrapSession: () => Promise<void>;
  logout: () => Promise<void>;

  // family
  bookings: Booking[];
  draftBooking: Partial<Booking> | null;
  setDraftBooking: (b: Partial<Booking> | null) => void;
  addBooking: (b: Booking) => void;
  updateBookingStatus: (id: string, status: VisitStatus) => void;

  // Phase 2: backend-driven family data
  nurses: import('../types').Nurse[];
  services: import('../services/mappers').BackendService[];
  patients: import('../services/users.service').PatientOut[];
  familyMembers: import('../services/users.service').FamilyMemberOut[];
  loadingNurses: boolean;
  loadingBookings: boolean;
  loadingNotifications: boolean;
  loadingServices: boolean;
  apiError: string | null;
  bootstrapFamily: () => Promise<void>;
  loadServices: () => Promise<void>;
  searchNurses: (params?: import('../services/workers.service').WorkerSearchParams) => Promise<void>;
  refreshBookings: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  loadPatients: () => Promise<void>;
  loadFamilyMembers: () => Promise<void>;
  createBookingAPI: (payload: import('../services/bookings.service').BookingCreatePayload) => Promise<Booking>;
  cancelBookingAPI: (id: string, reason: string) => Promise<void>;
  setApiError: (msg: string | null) => void;

  // nurse
  assignments: Booking[];
  newRequests: Booking[];
  acceptRequest: (id: string) => void;
  declineRequest: (id: string) => void;
  startVisit: (id: string) => void;
  completeVisit: (id: string, careNote: CareNote) => void;
  careNotes: Record<string, CareNote>;

  // notifications
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;

  // kit
  kit: KitItem[];
  toggleKit: (id: string) => void;

  // offline
  isOffline: boolean;
  pendingSync: number;
  setOffline: (v: boolean) => void;
  triggerSync: () => void;

  // ABHA
  abhaRecords: ABHARecord[];
  addAbhaRecord: (r: ABHARecord) => void;

  // Support
  tickets: SupportTicket[];
  addTicket: (t: SupportTicket) => void;
  appendTicketUpdate: (id: string, msg: string) => void;

  // Escalations
  escalations: Escalation[];
  addEscalation: (e: Escalation) => void;
  resolveEscalation: (id: string) => void;

  // Training
  courses: TrainingCourse[];
  advanceCourse: (id: string) => void;

  // User profile updates
  updateUser: (patch: Partial<User>) => void;

  // Availability (nurse)
  availability: { [day: string]: boolean };
  toggleAvailability: (day: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  role: 'family',
  authBootstrapping: true,
  setRole: (role) => set({ role }),
  login: (phone, name) =>
    set({
      user: {
        id: 'u1',
        name: name || 'Aarav Kumar',
        phone,
        email: 'aarav@example.com',
        role: get().role,
        abhaId: '14-1234-5678-9012',
        avatar:
          'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=200&q=80',
      },
    }),
  setUserFromBackend: (u) => {
    const fRole: Role = u.role === 'worker' ? 'nurse' : 'family';
    set({
      role: fRole,
      user: {
        id: u.id,
        name: u.full_name || (fRole === 'nurse' ? 'Nurse Partner' : 'Family Member'),
        phone: u.phone_e164,
        email: u.email || '',
        role: fRole,
        abhaId: '',
        avatar:
          u.avatar_url ||
          (fRole === 'nurse'
            ? 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=80'
            : 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=200&q=80'),
      },
    });
  },
  bootstrapSession: async () => {
    try {
      const { authService } = await import('../services/auth.service');
      const u = await authService.restoreSession();
      if (u) {
        get().setUserFromBackend(u as any);
        // Hydrate family data if family role
        if (get().role === 'family') {
          get().bootstrapFamily().catch(() => {});
        }
      }
    } catch {
      // Silent fallback to logged-out
    } finally {
      set({ authBootstrapping: false });
    }
  },
  logout: async () => {
    try {
      const { authService } = await import('../services/auth.service');
      await authService.logout();
    } catch {
      // ignore network/refresh failures - we clear locally
    }
    set({ user: null });
  },

  bookings: seedFamilyBookings(),
  draftBooking: null,
  setDraftBooking: (b) => set({ draftBooking: b }),
  addBooking: (b) => set({ bookings: [b, ...get().bookings] }),
  updateBookingStatus: (id, status) =>
    set({
      bookings: get().bookings.map((bk) => (bk.id === id ? { ...bk, status } : bk)),
      assignments: get().assignments.map((bk) =>
        bk.id === id ? { ...bk, status } : bk
      ),
    }),

  // ===== Phase 2: Backend-driven state slice =====
  nurses: NURSES,
  services: [],
  patients: [],
  familyMembers: [],
  loadingNurses: false,
  loadingBookings: false,
  loadingNotifications: false,
  loadingServices: false,
  apiError: null,
  setApiError: (msg) => set({ apiError: msg }),

  loadServices: async () => {
    set({ loadingServices: true });
    try {
      const { catalogService } = await import('../services');
      const list = await catalogService.listServices();
      set({ services: list });
    } catch (e: any) {
      set({ apiError: e?.message || 'Failed to load services' });
    } finally {
      set({ loadingServices: false });
    }
  },

  searchNurses: async (params) => {
    set({ loadingNurses: true });
    try {
      const { workersService, mapWorker } = await import('../services');
      const list = await workersService.search(params || {});
      const mapped = list.map(mapWorker as any);
      // Keep existing rich mock data merged for richer UI fallback if backend list is short
      if (mapped.length > 0) {
        set({ nurses: mapped });
      }
    } catch (e: any) {
      // Don't wipe existing nurses on failure – keep cached/mocks
      set({ apiError: e?.message || null });
    } finally {
      set({ loadingNurses: false });
    }
  },

  refreshBookings: async () => {
    set({ loadingBookings: true });
    try {
      const { bookingsService, mapBooking } = await import('../services');
      const list = await bookingsService.listConsumer();
      const services = get().services;
      const titleFor = (sid: string | null) => services.find((s) => s.id === sid)?.name || 'Home Nursing Visit';
      const mapped = list.map((b: any) => mapBooking(b, (sid) => titleFor(sid)));
      // Merge: real bookings first, fall back to mock for empty state demo
      if (mapped.length > 0) {
        set({ bookings: mapped });
      }
    } catch (e: any) {
      set({ apiError: e?.message || null });
    } finally {
      set({ loadingBookings: false });
    }
  },

  refreshNotifications: async () => {
    set({ loadingNotifications: true });
    try {
      const { notificationsService, mapNotification } = await import('../services');
      const list = await notificationsService.list();
      const mapped = list.map(mapNotification);
      // Merge with existing seeded notifications so demo data remains
      set((s) => ({
        notifications: [
          ...mapped,
          ...s.notifications.filter((n) => !mapped.find((m: any) => m.id === n.id)),
        ],
      }));
    } catch (e: any) {
      set({ apiError: e?.message || null });
    } finally {
      set({ loadingNotifications: false });
    }
  },

  loadPatients: async () => {
    try {
      const { usersService } = await import('../services');
      const list = await usersService.listPatients();
      set({ patients: list });
    } catch (e: any) {
      set({ apiError: e?.message || null });
    }
  },

  loadFamilyMembers: async () => {
    try {
      const { usersService } = await import('../services');
      const list = await usersService.listFamilyMembers();
      set({ familyMembers: list });
    } catch (e: any) {
      set({ apiError: e?.message || null });
    }
  },

  createBookingAPI: async (payload) => {
    const { bookingsService, mapBooking } = await import('../services');
    const created = await bookingsService.create(payload);
    const services = get().services;
    const titleFor = (sid: string | null) => services.find((s) => s.id === sid)?.name || 'Home Nursing Visit';
    const mapped = mapBooking(created as any, titleFor);
    set({ bookings: [mapped, ...get().bookings.filter((b) => b.id !== mapped.id)] });
    return mapped;
  },

  cancelBookingAPI: async (id, reason) => {
    const { bookingsService } = await import('../services');
    await bookingsService.cancel(id, reason);
    set({
      bookings: get().bookings.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)),
    });
  },

  bootstrapFamily: async () => {
    // Fire all family-side loaders in parallel
    await Promise.allSettled([
      get().loadServices(),
      get().searchNurses(),
      get().refreshBookings(),
      get().refreshNotifications(),
      get().loadPatients(),
      get().loadFamilyMembers(),
    ]);
  },
  // ===== END Phase 2 slice =====

  assignments: seedNurseAssignments(),
  newRequests: seedNurseRequests(),
  careNotes: {
    a4: {
      bookingId: 'a4',
      vitals: { bp: '128/84', pulse: '78', temp: '98.6', spo2: '97', glucose: '142' },
      medications: [
        { name: 'Insulin Glargine 10 units SC', dose: '10 units', time: '11:35 AM' },
        { name: 'Metformin 500 mg PO', dose: '500 mg', time: '11:40 AM' },
      ],
      observations:
        'Patient comfortable post-injection. No hypoglycemic symptoms. BG monitored 30 min post-dose.',
      followUp: false,
      patientResponse: 'Stable & cooperative',
      completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    },
    a5: {
      bookingId: 'a5',
      vitals: { bp: '110/70', pulse: '68', temp: '98.2', spo2: '99', glucose: '105' },
      medications: [
        { name: 'Cefuroxime 500 mg PO', dose: '500 mg', time: '04:10 PM' },
        { name: 'Tramadol 50 mg PO PRN', dose: '50 mg', time: '04:30 PM' },
      ],
      observations:
        'Surgical site clean & dry, sutures intact. Pain managed (VAS 2/10). Patient ambulatory with assistance.',
      followUp: true,
      patientResponse: 'Stable & cooperative',
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
  },
  acceptRequest: (id) => {
    const req = get().newRequests.find((r) => r.id === id);
    if (!req) return;
    set({
      newRequests: get().newRequests.filter((r) => r.id !== id),
      assignments: [{ ...req, status: 'scheduled' }, ...get().assignments],
    });
  },
  declineRequest: (id) =>
    set({ newRequests: get().newRequests.filter((r) => r.id !== id) }),
  startVisit: (id) =>
    set({
      assignments: get().assignments.map((a) =>
        a.id === id ? { ...a, status: 'active' } : a
      ),
    }),
  completeVisit: (id, careNote) =>
    set({
      assignments: get().assignments.map((a) =>
        a.id === id ? { ...a, status: 'completed' } : a
      ),
      bookings: get().bookings.map((b) =>
        b.id === id ? { ...b, status: 'completed' } : b
      ),
      careNotes: { ...get().careNotes, [id]: careNote },
    }),

  notifications: NOTIFICATIONS,
  markNotificationRead: (id) => {
    // Optimistic update
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    });
    // Fire-and-forget backend sync (silent on failure since UI already updated)
    import('../services').then(({ notificationsService }) => {
      notificationsService.markRead(id).catch(() => {});
    });
  },
  markAllRead: () => {
    set({ notifications: get().notifications.map((n) => ({ ...n, read: true })) });
    import('../services').then(({ notificationsService }) => {
      notificationsService.markAllRead().catch(() => {});
    });
  },

  kit: KIT_ITEMS,
  toggleKit: (id) =>
    set({
      kit: get().kit.map((k) =>
        k.id === id ? { ...k, checked: !k.checked } : k
      ),
    }),

  isOffline: false,
  pendingSync: 0,
  setOffline: (v) => set({ isOffline: v, pendingSync: v ? 2 : 0 }),
  triggerSync: () => set({ pendingSync: 0, isOffline: false }),

  abhaRecords: ABHA_RECORDS,
  addAbhaRecord: (r) => set({ abhaRecords: [r, ...get().abhaRecords] }),

  tickets: SUPPORT_TICKETS,
  addTicket: (t) => set({ tickets: [t, ...get().tickets] }),
  appendTicketUpdate: (id, msg) =>
    set({
      tickets: get().tickets.map((tk) =>
        tk.id === id
          ? { ...tk, updates: [...tk.updates, { time: 'just now', message: msg, from: 'you' }] }
          : tk
      ),
    }),

  escalations: [],
  addEscalation: (e) => set({ escalations: [e, ...get().escalations] }),
  resolveEscalation: (id) =>
    set({
      escalations: get().escalations.map((e) =>
        e.id === id ? { ...e, status: 'resolved' } : e
      ),
    }),

  courses: TRAINING_COURSES,
  advanceCourse: (id) =>
    set({
      courses: get().courses.map((c) =>
        c.id === id
          ? {
              ...c,
              completed: Math.min(c.modules, c.completed + 1),
              status: c.completed + 1 >= c.modules ? 'completed' : 'in_progress',
            }
          : c
      ),
    }),

  updateUser: (patch) => set({ user: get().user ? { ...(get().user as User), ...patch } : null }),

  availability: { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: false },
  toggleAvailability: (day) =>
    set({ availability: { ...get().availability, [day]: !get().availability[day] } }),
}));
