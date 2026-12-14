import { adminWrite } from './adminApi.js';

export const selectEvent = (eventId) => adminWrite('/api/admin/banners/selection', 'POST', { eventId });
export const removeEvent = (bannerId) => adminWrite(`/api/admin/banners/selection/${bannerId}`, 'DELETE', {});
export const reorderEvents = (previous, order) =>
  adminWrite('/api/admin/banners/selection/order', 'PUT', { previous, order });
