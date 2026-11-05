import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthSession from './useAuthSession.js';
import {
  readPendingPasswordReset,
  requestPasswordRecovery,
  resetPassword,
} from '../services/passwordRecovery.js';

export default function usePasswordRecovery() {
  const navigate = useNavigate();
  const { clearUserForEmail } = useAuthSession();
  const [pending, setPending] = useState(readPendingPasswordReset);
  const [email, setEmail] = useState(() => pending?.email || '');
  const [fields, setFields] = useState({ otp: '', password: '', confirmation: '' });
  const [action, setAction] = useState('');
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [notice, setNotice] = useState('');
  const [blocked, setBlocked] = useState(false);
  const [now, setNow] = useState(Date.now);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!pending) return;
    const updateNow = () => setNow(Date.now());
    const timer = setInterval(updateNow, 1000);
    document.addEventListener('visibilitychange', updateNow);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', updateNow);
    };
  }, [pending]);

  function clearError() {
    setError('');
    setValidationErrors({});
  }

  function changeEmail(value) {
    setEmail(value);
    clearError();
  }

  function changeField(name, value) {
    setFields((previous) => ({
      ...previous,
      [name]: name === 'otp' ? value.replace(/\D/g, '').slice(0, 6) : value,
    }));
    if (!blocked) clearError();
  }

  async function sendOtp(resending = false) {
    if (busyRef.current || (resending && (!pending || Date.now() < pending.resendAt))) return;
    busyRef.current = true;
    setAction(resending ? 'resend' : 'send');
    clearError();
    try {
      const response = await requestPasswordRecovery(resending ? pending.email : email);
      if (mountedRef.current) {
        setPending(response.pendingReset);
        setEmail(response.pendingReset.email);
        setFields((previous) => ({ ...previous, otp: '' }));
        setBlocked(false);
        setNow(Date.now());
        setNotice(response.message);
      }
    } catch (problem) {
      if (mountedRef.current) {
        setError(Object.values(problem.validationErrors || {})[0] || problem.message);
        setValidationErrors(problem.validationErrors || {});
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setAction('');
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busyRef.current) return;
    if (!pending) return sendOtp();
    if (blocked || Date.now() >= pending.expiresAt) {
      setError('Mã OTP không còn hiệu lực. Vui lòng yêu cầu mã mới.');
      return;
    }
    busyRef.current = true;
    setAction('reset');
    clearError();
    try {
      const response = await resetPassword({ email: pending.email, ...fields });
      if (mountedRef.current) {
        clearUserForEmail(pending.email);
        setFields({ otp: '', password: '', confirmation: '' });
        navigate('/dang-nhap', {
          replace: true,
          state: { passwordRecoveryMessage: response.message },
        });
      }
    } catch (problem) {
      if (mountedRef.current) {
        setError(Object.values(problem.validationErrors || {})[0] || problem.message);
        setValidationErrors(problem.validationErrors || {});
        if (problem.status === 429) setBlocked(true);
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setAction('');
    }
  }

  return {
    email,
    pending,
    fields,
    action,
    error,
    validationErrors,
    notice,
    blocked,
    changeEmail,
    changeField,
    submit,
    resend: () => sendOtp(true),
    busy: Boolean(action),
    expirySeconds: pending ? Math.max(0, Math.ceil((pending.expiresAt - now) / 1000)) : 0,
    resendSeconds: pending ? Math.max(0, Math.ceil((pending.resendAt - now) / 1000)) : 0,
  };
}
