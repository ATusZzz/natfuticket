import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { startRegistrationDemo } from '../services/registrationDemo.js';

export default function useAuth() {
  const location = useLocation();
  const [authTab, setAuthTab] = useState(() =>
    new URLSearchParams(location.search).get('tab') === 'register' ? 'register' : 'login',
  );
  const [registrationError, setRegistrationError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [passwordVisibility, setPasswordVisibility] = useState({});
  const navigate = useNavigate();

  function submitRegistration(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const fullName = String(fields.get('fullName') || '').trim();
    const email = String(fields.get('email') || '').trim();
    const phone = String(fields.get('phone') || '').replace(/[\s().-]/g, '');
    const password = String(fields.get('password') || '');
    const confirmation = String(fields.get('confirmation') || '');
    if (fullName.length < 2) {
      setRegistrationError('Vui lòng nhập họ tên hợp lệ.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setRegistrationError('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!/^\+?\d{9,15}$/.test(phone)) {
      setRegistrationError('Vui lòng nhập số điện thoại hợp lệ.');
      return;
    }
    if (password.length < 8 || !/\d/.test(password) || !/[^a-zA-Z0-9]/.test(password)) {
      setRegistrationError('Mật khẩu cần ít nhất 8 ký tự, gồm số và ký tự đặc biệt.');
      return;
    }
    if (password !== confirmation) {
      setRegistrationError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    // Only demo email/timing metadata is passed to the OTP page; never the password.
    const pendingRegistration = startRegistrationDemo(email);
    navigate('/xac-thuc-otp', { state: { pendingRegistration } });
  }

  function submitLogin(event) {
    event.preventDefault();
    setLoginNotice('Đăng nhập chưa được kết nối với Backend. Biểu mẫu này không tạo phiên đăng nhập.');
  }
  return {
    authTab,
    passwordVisibility,
    submitLogin,
    submitRegistration,
    registrationError,
    loginNotice,
    clearRegistrationError: () => setRegistrationError(''),
    switchAuthTab: setAuthTab,
    togglePasswordVisibility: (id) =>
      setPasswordVisibility((previous) => ({ ...previous, [id]: !previous[id] })),
  };
}
