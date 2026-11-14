import { adminWrite } from './adminApi.js';
export const saveSettings = (data) => adminWrite('/api/admin/settings', 'PUT', data);
