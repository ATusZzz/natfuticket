// Replace this UI-only adapter with registration/OTP endpoints when the backend is available.
export const demoOtpCode = '123456';
export const otpLifetimeMs = 5 * 60 * 1000;
export const otpResendDelayMs = 60 * 1000;
const storageKey = 'natfu-ticket.registration-demo';

export function isPendingRegistration(value) {
  return (
    value?.mode === 'demo' &&
    typeof value.email === 'string' &&
    /^\S+@\S+\.\S+$/.test(value.email) &&
    value.email.length <= 254 &&
    Number.isFinite(value.expiresAt) &&
    Number.isFinite(value.resendAt)
  );
}
export function readPendingRegistration() {
  try {
    const value = JSON.parse(sessionStorage.getItem(storageKey));
    return isPendingRegistration(value) ? value : null;
  } catch {
    return null;
  }
}
function storePendingRegistration(value) {
  // Store only the email and demo timing metadata, never passwords or auth tokens.
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(value));
  } catch {
    /* Route state still supports the current flow. */
  }
}
export function clearPendingRegistration() {
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    /* Storage may be unavailable. */
  }
}
export function startRegistrationDemo(email) {
  const now = Date.now();
  const pending = {
    mode: 'demo',
    email: email.trim(),
    expiresAt: now + otpLifetimeMs,
    resendAt: now + otpResendDelayMs,
  };
  storePendingRegistration(pending);
  return pending;
}
export async function resendRegistrationDemo(pending) {
  if (!isPendingRegistration(pending))
    throw new Error('Vui lòng đăng ký tài khoản trước khi yêu cầu mã OTP.');
  if (Date.now() < pending.resendAt) throw new Error('Vui lòng chờ trước khi gửi lại mã.');
  return startRegistrationDemo(pending.email);
}
export async function verifyRegistrationDemo(pending, code) {
  if (!isPendingRegistration(pending)) throw new Error('Vui lòng đăng ký tài khoản trước khi xác thực.');
  if (Date.now() >= pending.expiresAt) throw new Error('Mã OTP đã hết hạn. Vui lòng gửi lại mã.');
  if (!/^\d{6}$/.test(code)) throw new Error('Vui lòng nhập đủ 6 số của mã OTP.');
  if (code !== demoOtpCode) throw new Error('Mã OTP không đúng. Vui lòng kiểm tra lại.');
  clearPendingRegistration();
  return { mode: 'demo', email: pending.email };
}
