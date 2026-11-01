import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  isPendingRegistration,
  otpLifetimeMs,
  readPendingRegistration,
  resendRegistrationDemo,
  verifyRegistrationDemo,
} from '../services/registrationDemo.js';

const emptyDigits = () => Array(6).fill('');
export default function useOtpVerification() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pending, setPending] = useState(
    () =>
      readPendingRegistration() ||
      (isPendingRegistration(location.state?.pendingRegistration)
        ? location.state.pendingRegistration
        : null),
  );
  const [digits, setDigits] = useState(emptyDigits);
  // Direct visits preview the countdown without creating a registration session.
  const [previewExpiresAt] = useState(() => Date.now() + otpLifetimeMs);
  const [now, setNow] = useState(Date.now);
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const inputRefs = useRef([]);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    inputRefs.current[0]?.focus();
    return () => {
      mountedRef.current = false;
    };
  }, []);
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, [pending]);
  useEffect(() => {
    if (status === 'success') return;
    const updateNow = () => setNow(Date.now());
    const timer = setInterval(updateNow, 1000);
    document.addEventListener('visibilitychange', updateNow);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', updateNow);
    };
  }, [status]);

  function enterDigits(index, raw) {
    const numbers = raw.replace(/\D/g, '').slice(0, 6 - index);
    setDigits((previous) => {
      const next = [...previous];
      if (!numbers) next[index] = '';
      else
        [...numbers].forEach((number, offset) => {
          next[index + offset] = number;
        });
      return next;
    });
    setError('');
    setNotice('');
    if (numbers) inputRefs.current[Math.min(index + numbers.length, 5)]?.focus();
  }
  function handleKey(index, event) {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();
      setDigits((previous) => {
        const next = [...previous];
        next[index - 1] = '';
        return next;
      });
      inputRefs.current[index - 1]?.focus();
      setError('');
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      inputRefs.current[Math.max(0, Math.min(5, index + (event.key === 'ArrowLeft' ? -1 : 1)))]?.focus();
    }
  }
  async function submit(event) {
    event.preventDefault();
    if (busyRef.current || status === 'success') return;
    const code = digits.join('');
    if (!/^\d{6}$/.test(code)) {
      setError('Vui lòng nhập đủ 6 số của mã OTP.');
      inputRefs.current[digits.findIndex((digit) => !digit)]?.focus();
      return;
    }
    busyRef.current = true;
    setError('');
    setStatus('verifying');
    try {
      await verifyRegistrationDemo(pending, code);
      if (mountedRef.current) {
        setStatus('success');
        navigate(location.pathname, { replace: true, state: null });
      }
    } catch (problem) {
      if (mountedRef.current) {
        setError(problem.message);
        setStatus('idle');
      }
    } finally {
      busyRef.current = false;
    }
  }
  async function resend() {
    if (busyRef.current || status === 'success') return;
    busyRef.current = true;
    setStatus('resending');
    setError('');
    try {
      const next = await resendRegistrationDemo(pending);
      if (mountedRef.current) {
        setPending(next);
        setNow(Date.now());
        setDigits(emptyDigits());
        setStatus('idle');
        setNotice('Đã tạo lại mã xác thực thử nghiệm.');
        navigate(location.pathname, { replace: true, state: { pendingRegistration: next } });
      }
    } catch (problem) {
      if (mountedRef.current) {
        setError(problem.message);
        setStatus('idle');
      }
    } finally {
      busyRef.current = false;
    }
  }
  return {
    pending,
    digits,
    status,
    error,
    notice,
    inputRefs,
    enterDigits,
    handleKey,
    submit,
    resend,
    busy: status === 'verifying' || status === 'resending',
    resendSeconds: pending ? Math.max(0, Math.ceil((pending.resendAt - now) / 1000)) : 0,
    expirySeconds: Math.max(0, Math.ceil(((pending?.expiresAt ?? previewExpiresAt) - now) / 1000)),
  };
}
