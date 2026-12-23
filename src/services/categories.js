import { ApiError, getJson } from './api.js';

export async function fetchCategories(signal) {
  const data = await getJson('/api/categories', { signal });
  if (!Array.isArray(data)) throw new ApiError('Chưa nhận được danh mục sự kiện.');
  return data;
}
