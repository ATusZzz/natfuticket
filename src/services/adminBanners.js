import { adminWrite } from './adminApi.js';
export const saveBanner = (id, data) =>
  adminWrite(id ? `/api/admin/banners/${id}` : '/api/admin/banners', id ? 'PUT' : 'POST', data);
export const deleteBanner = (id, data) => adminWrite(`/api/admin/banners/${id}`, 'DELETE', data);
export function uploadBanner(file) {
  const data = new FormData();
  data.set('file', file);
  return adminWrite('/api/admin/banners/images', 'POST', data, true);
}
