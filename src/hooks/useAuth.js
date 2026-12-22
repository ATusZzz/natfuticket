import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { registerAccount } from '../services/registration.js';
import { loginAccount } from '../services/auth.js';
import useAuthSession from './useAuthSession.js';

export default function useAuth() {
  const location = useLocation();
  const [authTab, setAuthTab] = useState(() =>
    new URLSearchParams(location.search).get('tab') === 'register' ? 'register' : 'login',
  );
  const [registrationError, setRegistrationError] = useState('');
  const [registrationFieldErrors, setRegistrationFieldErrors] = useState({});
  const [registrationBusy, setRegistrationBusy] = useState(false);
  const [loginNotice, setLoginNotice] = useState(() =>
    typeof location.state?.verificationMessage === 'string'
      ? location.state.verificationMessage
      : typeof location.state?.passwordChangeMessage === 'string'
        ? location.state.passwordChangeMessage
        : typeof location.state?.passwordRecoveryMessage === 'string'
          ? location.state.passwordRecoveryMessage
          : '',
  );
  const [passwordVisibility, setPasswordVisibility] = useState({});
  const navigate = useNavigate();
  const { refreshUser } = useAuthSession();
  const [loginError, setLoginError] = useState('');
  const [loginFieldErrors, setLoginFieldErrors] = useState({});
  const [loginBusy, setLoginBusy] = useState(false);
  const loginBusyRef = useRef(false);
  const registrationBusyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function submitRegistration(event) {
    event.preventDefault();
    if (registrationBusyRef.current) return;
    setRegistrationError('');
    setRegistrationFieldErrors({});
    const fields = new FormData(event.currentTarget);
    const fullName = String(fields.get('fullName') || '').trim();
    const email = String(fields.get('email') || '')
      .trim()
      .toLowerCase();
    const phone = String(fields.get('phone') || '').replace(/[\s().-]/g, '');
    const password = String(fields.get('password') || '');
    const confirmation = String(fields.get('confirmation') || '');
    if (fullName.length < 2 || fullName.length > 150) {
      setRegistrationError('Họ tên phải từ 2 đến 150 ký tự.');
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
    if (
      password.length < 8 ||
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setRegistrationError('Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.');
      return;
    }
    if (new TextEncoder().encode(password).length > 72) {
      setRegistrationError('Mật khẩu không được vượt quá 72 byte UTF-8.');
      return;
    }
    if (password !== confirmation) {
      setRegistrationError('Mật khẩu xác nhận chưa khớp.');
      return;
    }
    registrationBusyRef.current = true;
    setRegistrationBusy(true);
    try {
      const pendingRegistration = await registerAccount({
        fullName,
        email,
        phone,
        password,
        confirmation,
      });
      if (mountedRef.current) {
        navigate('/xac-thuc-otp', { state: { pendingRegistration } });
      }
    } catch (error) {
      if (mountedRef.current) {
        setRegistrationError(error.message || 'Chưa thể đăng ký. Vui lòng thử lại sau.');
        setRegistrationFieldErrors(error.validationErrors || {});
      }
    } finally {
      registrationBusyRef.current = false;
      if (mountedRef.current) setRegistrationBusy(false);
    }
  }

  async function submitLogin(event) {
    event.preventDefault();
    if (loginBusyRef.current || registrationBusyRef.current) return;
    const fields = new FormData(event.currentTarget);
    const email = String(fields.get('email') || '')
      .trim()
      .toLowerCase();
    const password = String(fields.get('password') || '');
    setLoginError('');
    setLoginFieldErrors({});
    setLoginNotice('');
    if (!/^\S+@\S+\.\S+$/.test(email) || !password.trim()) {
      setLoginError('Vui lòng nhập email hợp lệ và mật khẩu.');
      return;
    }
    loginBusyRef.current = true;
    setLoginBusy(true);
    try {
      const result = await loginAccount({ email, password });
      if (!mountedRef.current) return;
      if (result.status === 202) {
        navigate('/xac-thuc-otp', {
          state: {
            pendingRegistration: result.pendingRegistration,
            otpMessage: result.message,
          },
        });
      } else {
        const signedIn = await refreshUser();
        if (signedIn?.role === 'STAFF') {
          if (mountedRef.current) navigate('/soat-ve', { replace: true });
          return;
        }
        const returnTo = location.state?.returnTo;
        const target = typeof returnTo === 'string' && /^\/(thanh-toan|ve-cua-toi|tong-quan-btc)(?:[?#]|$)/.test(returnTo) ? returnTo : '/home';
        if (mountedRef.current) navigate(target, { replace: true });
      }
    } catch (error) {
      if (mountedRef.current) {
        setLoginError(error.message || 'Chưa thể đăng nhập. Vui lòng thử lại.');
        setLoginFieldErrors(error.validationErrors || {});
      }
    } finally {
      loginBusyRef.current = false;
      if (mountedRef.current) setLoginBusy(false);
    }
  }
  return {
    authTab,
    passwordVisibility,
    submitLogin,
    submitRegistration,
    registrationError,
    registrationFieldErrors,
    registrationBusy,
    loginNotice,
    loginError,
    loginFieldErrors,
    loginBusy,
    clearLoginError: () => {
      setLoginError('');
      setLoginFieldErrors({});
    },
    clearRegistrationError: () => {
      setRegistrationError('');
      setRegistrationFieldErrors({});
    },
    switchAuthTab: setAuthTab,
    togglePasswordVisibility: (id) =>
      setPasswordVisibility((previous) => ({ ...previous, [id]: !previous[id] })),
  };
}
