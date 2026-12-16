import { ApiError, getJson, postJson, postJsonWithStatus } from './api.js';
import { isPendingRegistration } from './registration.js';

export async function loginAccount(request) {
  const { status, data } = await postJsonWithStatus('/api/auth/login', request);
  if (status === 202) {
    const pendingRegistration = {
      email: data?.email,
      expiresAt: Date.parse(data?.expiresAt),
      resendAt: Date.parse(data?.resendAt),
    };
    if (!isPendingRegistration(pendingRegistration) || data.email !== request.email) {
      throw new ApiError('Chưa nhận đủ thông tin mã xác thực. Vui lòng kiểm tra email trước khi thử lại.');
    }
    try {
      sessionStorage.setItem('natfu-ticket.registration', JSON.stringify(pendingRegistration));
    } catch {
      // Route state vẫn hỗ trợ khi trình duyệt chặn lưu trữ.
    }
    return {
      status,
      pendingRegistration,
      message: typeof data.message === 'string' ? data.message : 'Mã OTP đã được gửi đến email của bạn.',
    };
  }
  if (status !== 200 || typeof data?.message !== 'string') {
    throw new ApiError('Chưa nhận được kết quả đăng nhập. Vui lòng thử lại.');
  }
  return { status };
}

export async function fetchCurrentUser(options) {
  const data = await getJson('/api/auth/me', options);
  if (
    !Number.isSafeInteger(data?.accountId) ||
    data.accountId <= 0 ||
    typeof data.email !== 'string' ||
    !['CUSTOMER', 'ORGANIZER', 'ADMIN', 'STAFF'].includes(data.role)
  ) {
    throw new ApiError('Chưa nhận được thông tin tài khoản. Vui lòng thử lại.');
  }
  return {
    accountId: data.accountId,
    userId: data.userId,
    email: data.email,
    role: data.role,
    fullName: data.fullName,
    phone: data.phone,
    avatarUrl: data.avatarUrl,
  };
}

export function logoutAccount() {
  return postJson('/api/auth/logout', {});
}
