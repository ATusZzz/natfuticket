// Connect the recovery endpoint here when the backend is available.
// Until then, do not claim that an email was sent or reset a password locally.
export async function requestPasswordRecovery(email) {
  if (typeof email !== 'string' || email.length > 254 || !/^\S+@\S+\.\S+$/.test(email)) {
    const problem = new Error('Vui lòng nhập email hợp lệ.');
    problem.field = 'email';
    throw problem;
  }
  throw new Error('Hiện chưa thể gửi yêu cầu khôi phục mật khẩu. Vui lòng thử lại sau.');
}
