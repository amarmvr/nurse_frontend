import { api } from '../lib/api';

export interface ConsumerProfileOut {
  id: string;
  user_id: string;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  latitude: string | null;
  longitude: string | null;
  emergency_contact_name: string | null;
  emergency_contact_phone: string | null;
}

export interface PatientCreatePayload {
  full_name: string;
  date_of_birth: string; // YYYY-MM-DD
  gender: 'male' | 'female' | 'other';
  relationship: string;
  medical_history?: string;
  current_medications?: string;
  allergies?: string;
  blood_group?: string;
  abha_id?: string;
}

export interface PatientOut extends PatientCreatePayload {
  id: string;
  consumer_id: string;
  created_at: string;
}

export interface FamilyMemberCreatePayload {
  full_name: string;
  relationship: string;
  phone_e164?: string;
  can_view_bookings?: boolean;
  can_book?: boolean;
}

export interface FamilyMemberOut extends FamilyMemberCreatePayload {
  id: string;
  consumer_id: string;
  created_at: string;
}

export const usersService = {
  me: () => api.get<ConsumerProfileOut>('/consumers/me'),
  updateMe: (patch: Partial<ConsumerProfileOut>) =>
    api.put<ConsumerProfileOut>('/consumers/me', patch),
  listPatients: () => api.get<PatientOut[]>('/patients'),
  createPatient: (p: PatientCreatePayload) => api.post<PatientOut>('/patients', p),
  getPatient: (id: string) => api.get<PatientOut>(`/patients/${id}`),
  updatePatient: (id: string, p: Partial<PatientCreatePayload>) =>
    api.put<PatientOut>(`/patients/${id}`, p),
  listFamilyMembers: () => api.get<FamilyMemberOut[]>('/family-members'),
  createFamilyMember: (m: FamilyMemberCreatePayload) =>
    api.post<FamilyMemberOut>('/family-members', m),
  deleteFamilyMember: (id: string) => api.delete(`/family-members/${id}`),
};
