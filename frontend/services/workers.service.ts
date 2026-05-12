import { api } from '../lib/api';
import type { BackendWorker } from './mappers';

export interface WorkerSearchParams {
  city?: string;
  service_code?: string;
  tier?: string;
  gender?: string;
  language?: string;
  rating_min?: number;
  available_now?: boolean;
}

export const workersService = {
  search: (params: WorkerSearchParams = {}) =>
    api.get<BackendWorker[]>('/workers/search', { params }),
  publicProfile: (id: string) => api.get<BackendWorker>(`/workers/${id}/public`),
};
