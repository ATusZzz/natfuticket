export class ApiError extends Error {
  constructor(message, status = 0, validationErrors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

export const TECHNICAL_ERROR_MESSAGE = 'Đã xảy ra lỗi';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const unauthorizedListeners = new Set();

export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export async function fetchApi(path, options = {}) {
  let response;
  try {
    response = await fetch(apiBaseUrl + path, options);
  } catch {
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }
  const isAuthEndpoint = path.startsWith('/api/auth/') && path !== '/api/auth/change-password';
  if (response.status === 401 && !isAuthEndpoint && options.credentials !== 'omit' && !options.signal?.aborted) {
    unauthorizedListeners.forEach((listener) => listener());
  }
  return response;
}

export async function readResponse(response) {
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    const message = typeof data?.message === 'string' ? data.message.trim() : '';
    const isCsrfError = response.status === 403 && /^csrf\b/i.test(message);
    const isMaintenance = response.status === 503 && message === 'Hệ thống đang bảo trì. Vui lòng quay lại sau.';
    if (isCsrfError || (response.status >= 500 && !isMaintenance)) {
      throw new ApiError(TECHNICAL_ERROR_MESSAGE, response.status);
    }
    throw new ApiError(message || TECHNICAL_ERROR_MESSAGE, response.status, data?.validationErrors);
  }

  return data;
}

export async function getCsrfToken() {
  const path = apiBaseUrl ? '/api/auth/csrf?format=json' : '/api/auth/csrf';
  const csrfResponse = await fetchApi(path, {
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  });
  if (!csrfResponse.ok) throw new ApiError(TECHNICAL_ERROR_MESSAGE, csrfResponse.status);
  const data = await readResponse(csrfResponse);
  if (typeof data?.token === 'string' && data.token) return data.token;
  if (apiBaseUrl) {
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }

  const csrfCookie = document.cookie
    .split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith('XSRF-TOKEN='));

  if (!csrfCookie) {
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }

  return decodeURIComponent(csrfCookie.slice('XSRF-TOKEN='.length));
}

export async function postJsonWithStatus(path, data, method = 'POST', headers = {}) {
  try {
    const csrfToken = await getCsrfToken();
    const response = await fetchApi(path, {
      method,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-XSRF-TOKEN': csrfToken,
        ...headers,
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(30000),
    });

    return { status: response.status, data: await readResponse(response) };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }
}

export async function patchForm(path, data) {
  try {
    const csrfToken = await getCsrfToken();
    const response = await fetchApi(path, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'X-XSRF-TOKEN': csrfToken },
      body: data,
      signal: AbortSignal.timeout(60000),
    });
    return await readResponse(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }
}

export async function postJson(path, data) {
  return (await postJsonWithStatus(path, data)).data;
}

export async function putJson(path, data) {
  return (await postJsonWithStatus(path, data, 'PUT')).data;
}

export async function getJson(path, { signal, credentials = 'include' } = {}) {
  try {
    const timeout = AbortSignal.timeout(30000);
    const response = await fetchApi(path, {
      credentials,
      cache: 'no-store',
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    return await readResponse(response);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(TECHNICAL_ERROR_MESSAGE);
  }
}
