export class ApiError extends Error {
  constructor(message, status = 0, validationErrors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.validationErrors = validationErrors;
  }
}

const unauthorizedListeners = new Set();

export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export async function fetchApi(path, options) {
  const response = await fetch(path, options);
  const isAuthEndpoint = path.startsWith('/api/auth/') && path !== '/api/auth/change-password';
  if (response.status === 401 && !isAuthEndpoint && options.credentials !== 'omit' && !options.signal?.aborted) {
    unauthorizedListeners.forEach((listener) => listener());
  }
  return response;
}

async function readResponse(response) {
  const data = response.status === 204 ? null : await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      data?.message || 'Máy chủ chưa sẵn sàng. Vui lòng thử lại sau.',
      response.status,
      data?.validationErrors,
    );
  }

  return data;
}

export async function getCsrfToken() {
  const csrfResponse = await fetch('/api/auth/csrf', {
    credentials: 'include',
    cache: 'no-store',
    signal: AbortSignal.timeout(30000),
  });
  await readResponse(csrfResponse);

  const csrfCookie = document.cookie
    .split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith('XSRF-TOKEN='));

  if (!csrfCookie) {
    throw new ApiError('Không thể chuẩn bị yêu cầu. Vui lòng tải lại trang.');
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
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng thử lại sau.');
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
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng thử lại sau.');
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
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng thử lại sau.');
  }
}
