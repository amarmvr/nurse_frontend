import { api } from '../lib/api';

export interface VisitRecordOut {
  id: string;
  booking_id: string;
  worker_id: string;
  check_in_time: string | null;
  check_in_latitude: string | null;
  check_in_longitude: string | null;
  check_out_time: string | null;
  check_out_latitude: string | null;
  check_out_longitude: string | null;
  service_summary: string | null;
  observations: string | null;
  follow_up_required: boolean;
  patient_response: string | null;
  checklist_completed: any;
  consumer_rating: number | null;
  consumer_review: string | null;
  worker_rating: number | null;
  is_offline_synced: boolean;
}

export interface VitalSignsOut {
  id: string;
  booking_id: string;
  recorded_at: string;
  blood_pressure_systolic: number | null;
  blood_pressure_diastolic: number | null;
  pulse: number | null;
  temperature: string | null;
  spo2: number | null;
  glucose: number | null;
  is_critical: boolean;
}

export const visitsService = {
  get: (bookingId: string) => api.get<VisitRecordOut>(`/visits/${bookingId}`),
  checkin: (bookingId: string, lat: number, lng: number) =>
    api.post<VisitRecordOut>(`/visits/${bookingId}/checkin`, { latitude: lat, longitude: lng }),
  checkout: (bookingId: string, summary?: string) =>
    api.post<VisitRecordOut>(`/visits/${bookingId}/checkout`, {
      service_summary: summary,
    }),
  submitVitals: (
    bookingId: string,
    v: { bp_systolic?: number; bp_diastolic?: number; pulse?: number; temperature?: string; spo2?: number; glucose?: number }
  ) =>
    api.post<VitalSignsOut>(`/visits/${bookingId}/vitals`, {
      blood_pressure_systolic: v.bp_systolic,
      blood_pressure_diastolic: v.bp_diastolic,
      pulse: v.pulse,
      temperature: v.temperature,
      spo2: v.spo2,
      glucose: v.glucose,
    }),
  vitalsList: (bookingId: string) => api.get<VitalSignsOut[]>(`/visits/${bookingId}/vitals`),
  logMedication: (
    bookingId: string,
    m: { medication_name: string; dose?: string; administered_time?: string; notes?: string }
  ) => api.post(`/visits/${bookingId}/medications`, m),
  submitChecklist: (bookingId: string, completed: Record<string, boolean>) =>
    api.post<VisitRecordOut>(`/visits/${bookingId}/checklist`, { completed }),
  submitRating: (bookingId: string, rating: number, review?: string) =>
    api.post<VisitRecordOut>(`/visits/${bookingId}/rating`, { rating, review }),
};
