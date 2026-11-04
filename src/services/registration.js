import { postJson } from './api.js';

const storageKey = 'natfu-ticket.registration';

export function isPendingRegistration(value) {
  return (
    typeof value?.email === 'string' &&
    /^\S+@\S+\.\S+$/.test(value.email) &&
    value.email.length <= 254 &&
    Number.isFinite(value.expiresAt) &&
    Number.isFinite(value.resendAt) &&
    value.resendAt > 0 &&
    value.expiresAt > value.resendAt
  );
}

export function readPendingRegistration() {
  try {
    sessionStorage.removeItem('natfu-ticket.registration-demo');
    const pending = JSON.parse(sessionStorage.getItem(storageKey));
    if (isPendingRegistration(pending)) return pending;
    sessionStorage.removeItem(storageKey);
  } catch {
    // Route state vẫn hỗ trợ trường hợp trình duyệt chặn sessionStorage.
  }
  return null;
}

export function clearPendingRegistration(email) {
  try {
    const pending = JSON.parse(sessionStorage.getItem(storageKey));
    if (pending?.email === email) sessionStorage.removeItem(storageKey);
  } catch {
    // Không lưu thêm dữ liệu nếu trình duyệt chặn sessionStorage.
  }
}

export async function verifyRegistrationOtp(email, otp) {
  const response = await postJson('/api/auth/verify-otp', { email, otp });
  if (typeof response?.message !== 'string' || !response.message.trim()) {
    throw new Error('Chưa nhận được kết quả xác thực. Vui lòng thử lại.');
  }
  clearPendingRegistration(email);
  return response;
}

function pendingFromResponse(response, errorMessage) {
  const pending = {
    email: response?.email,
    expiresAt: Date.parse(response?.expiresAt),
    resendAt: Date.parse(response?.resendAt),
  };

  if (!isPendingRegistration(pending)) {
    throw new Error(errorMessage);
  }

  return pending;
}

function storePendingRegistration(pending) {
  try {
    // Chỉ lưu email và thời hạn từ BE, không lưu mật khẩu hoặc OTP.
    sessionStorage.removeItem('natfu-ticket.registration-demo');
    sessionStorage.setItem(storageKey, JSON.stringify(pending));
  } catch {
    // Có thể tiếp tục chuyển trang bằng route state.
  }
}

export async function registerAccount(request) {
  const response = await postJson('/api/auth/register', request);
  const pending = pendingFromResponse(
    response,
    'Chưa nhận đủ thông tin đăng ký. Vui lòng kiểm tra email trước khi thử lại.',
  );
  storePendingRegistration(pending);
  return pending;
}

export async function resendRegistrationOtp(email) {
  const response = await postJson('/api/auth/resend-otp', { email });
  const pending = pendingFromResponse(
    response,
    'Chưa nhận đủ thông tin mã mới. Vui lòng kiểm tra email trước khi thử lại.',
  );

  const current = readPendingRegistration();
  if (!current || current.email === email) storePendingRegistration(pending);

  return {
    pendingRegistration: pending,
    message: response.message || 'Đã gửi lại mã OTP đến email của bạn.',
  };
}
