import { adminWrite } from './adminApi.js';
export const changeUserRole = (id, data) =>
  adminWrite(`/api/admin/users/${id}/role`, 'PATCH', data);
export const changeUserStatus = (id, data) =>
  adminWrite(`/api/admin/users/${id}/status`, 'PATCH', data);
