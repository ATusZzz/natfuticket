import { adminWrite } from './adminApi.js';
export const reviewEvent = (id, data) =>
  adminWrite(`/api/admin/events/${id}/review`, 'PATCH', data);
