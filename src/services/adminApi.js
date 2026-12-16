import { fetchApi, getCsrfToken, getJson, readResponse } from './api.js';

export { getJson };
export function adminQuery(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) params.set(key, String(value));
  });
  return params.toString();
}
export async function adminWrite(path, method, data, multipart = false) {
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
  return readResponse(response);
}
