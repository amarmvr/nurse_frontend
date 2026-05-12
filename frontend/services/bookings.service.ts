import { api } from '../lib/api';
import type { BackendBooking } from './mappers';

export interface AddressSnapshot {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface BookingCreatePayload {
  patient_id: string;
  service_id?: string;
  package_id?: string;
  booking_type?: 'one_time' | 'recurring' | 'shift' | 'package';
  scheduled_date: string; // YYYY-MM-DD
  scheduled_start_time: string; // HH:MM:SS
  is_urgent?: boolean;
  address: AddressSnapshot;
  latitude: number;
  longitude: number;
  special_instructions?: string;
  preferred_worker_id?: string;
}

export const bookingsService = {
  create: (payload: BookingCreatePayload) => api.post<BackendBooking>('/bookings/', payload),
  listConsumer: () => api.get<BackendBooking[]>('/bookings/consumer'),
  listWorker: () => api.get<BackendBooking[]>('/bookings/worker'),
  newRequests: () => api.get<BackendBooking[]>('/bookings/worker/new-requests'),
  get: (id: string) => api.get<BackendBooking>(`/bookings/${id}`),
  accept: (id: string) => api.post<BackendBooking>(`/bookings/${id}/accept`),
  cancel: (id: string, reason: string) =>
    api.post<BackendBooking>(`/bookings/${id}/cancel`, { reason }),
  escalate: (id: string, severity: string, symptoms: string[], notes?: string) =>
    api.post(`/bookings/${id}/escalate`, { severity, symptoms, notes }),
};
