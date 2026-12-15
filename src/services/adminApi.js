import { ApiError, fetchApi, getCsrfToken, getJson } from './api.js';

export { getJson };
export function adminQuery(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.set(key, String(value));
  });
  return params.toString();
}
export async function adminWrite(path, method, data, multipart = false) {
  try {
    const csrfToken = await getCsrfToken();
    const headers = { 'X-XSRF-TOKEN': csrfToken };
    if (!multipart) headers['Content-Type'] = 'application/json';
    const response = await fetchApi(path, {
      method,
      credentials: 'include',
      headers,
      body: multipart ? data : JSON.stringify(data),
      signal: AbortSignal.timeout(30000),
    });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok)
      throw new ApiError(
        body?.message || 'Không thể thực hiện thao tác.',
        response.status,
        body?.validationErrors,
      );
    return body;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng thử lại.');
  }
}
