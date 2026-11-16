import { ApiError, postJson } from './api.js';

export async function changePassword(request) {
  const response = await postJson('/api/auth/change-password', request);
  if (typeof response?.message !== 'string' || !response.message.trim()) {
    throw new ApiError('Chưa nhận được kết quả đổi mật khẩu. Vui lòng kiểm tra trước khi thử lại.');
  }
  return response;
}
