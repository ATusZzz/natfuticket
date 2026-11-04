import { ApiError, postJson } from './api.js';

const pendingKey = 'natfu-ticket.password-reset';

function validPending(value) {
  return (
    typeof value?.email === 'string' &&
    /^\S+@\S+\.\S+$/.test(value.email) &&
    Number.isFinite(value.expiresAt) &&
    Number.isFinite(value.resendAt)
  );
}

export function readPendingPasswordReset() {
  try {
    const pending = JSON.parse(sessionStorage.getItem(pendingKey));
    return validPending(pending) ? pending : null;
  } catch {
    return null;
  }
}

export function clearPendingPasswordReset() {
  try {
    sessionStorage.removeItem(pendingKey);
  } catch {
    // Luồng vẫn hoạt động khi trình duyệt không cho dùng sessionStorage.
  }
}

export async function requestPasswordRecovery(email) {
  const address = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (address.length > 254 || !/^\S+@\S+\.\S+$/.test(address)) {
    throw new ApiError('Vui lòng nhập email hợp lệ.', 400, { email: 'Vui lòng nhập email hợp lệ.' });
  }

  const response = await postJson('/api/auth/forgot-password', { email: address });
  const pendingReset = {
    email: response?.email,
    expiresAt: Date.parse(response?.expiresAt),
    resendAt: Date.parse(response?.resendAt),
  };
  if (
    !validPending(pendingReset) ||
    pendingReset.email !== address ||
    typeof response?.message !== 'string' ||
    !response.message.trim()
  ) {
    throw new ApiError('Chưa nhận được thông tin OTP hợp lệ. Vui lòng thử lại sau.');
  }
  try {
    sessionStorage.setItem(pendingKey, JSON.stringify(pendingReset));
  } catch {
    // Chỉ lưu email và thời hạn; không lưu OTP hay mật khẩu.
  }
  return { message: response.message, pendingReset };
}

export async function resetPassword({ email, otp, password, confirmation }) {
  const validationErrors = {};
  if (!/^[0-9]{6}$/.test(otp)) validationErrors.otp = 'OTP phải gồm đúng 6 chữ số.';
  if (password.length < 8 || password.length > 72) {
    validationErrors.password = 'Mật khẩu phải từ 8 đến 72 ký tự.';
  } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).+$/.test(password)) {
    validationErrors.password = 'Mật khẩu phải có chữ hoa, chữ thường và số.';
  } else if (new TextEncoder().encode(password).length > 72) {
    validationErrors.password = 'Mật khẩu không được vượt quá 72 byte UTF-8.';
  }
  if (password !== confirmation) validationErrors.confirmation = 'Mật khẩu xác nhận không khớp.';
  if (Object.keys(validationErrors).length) {
    throw new ApiError(Object.values(validationErrors)[0], 400, validationErrors);
  }
  const response = await postJson('/api/auth/reset-password', { email, otp, password, confirmation });
  if (typeof response?.message !== 'string' || !response.message.trim()) {
    throw new ApiError('Chưa nhận được kết quả đặt lại mật khẩu. Vui lòng thử đăng nhập trước khi gửi lại.');
  }
  clearPendingPasswordReset();
  return response;
}
