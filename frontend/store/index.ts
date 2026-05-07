import { create } from 'zustand';
import { Booking, NotificationItem, KitItem, Role, User, VisitStatus, CareNote } from '../types';
import { NURSES } from '../mock-data/nurses';
import { NOTIFICATIONS } from '../mock-data/notifications';
import { KIT_ITEMS } from '../mock-data/kit';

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
  setRole: (role: Role) => void;
  login: (phone: string, name?: string) => void;
  logout: () => void;

  // family
  bookings: Booking[];
  draftBooking: Partial<Booking> | null;
  setDraftBooking: (b: Partial<Booking> | null) => void;
  addBooking: (b: Booking) => void;
  updateBookingStatus: (id: string, status: VisitStatus) => void;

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
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  role: 'family',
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
  logout: () => set({ user: null }),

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

  assignments: seedNurseAssignments(),
  newRequests: seedNurseRequests(),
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
      careNotes: { ...get().careNotes, [id]: careNote },
    }),
  careNotes: {},

  notifications: NOTIFICATIONS,
  markNotificationRead: (id) =>
    set({
      notifications: get().notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }),
  markAllRead: () =>
    set({ notifications: get().notifications.map((n) => ({ ...n, read: true })) }),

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
}));
