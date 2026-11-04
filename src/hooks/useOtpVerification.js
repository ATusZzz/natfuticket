import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  isPendingRegistration,
  readPendingRegistration,
  resendRegistrationOtp,
  verifyRegistrationOtp,
} from '../services/registration.js';

const emptyDigits = () => Array(6).fill('');

export default function useOtpVerification() {
  const location = useLocation();
  const navigate = useNavigate();
  const [pending, setPending] = useState(() =>
    isPendingRegistration(location.state?.pendingRegistration)
      ? location.state.pendingRegistration
      : readPendingRegistration(),
  );
  const [digits, setDigits] = useState(emptyDigits);
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(() =>
    typeof location.state?.otpMessage === 'string' ? location.state.otpMessage : '',
  );
  const inputRefs = useRef([]);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);
  const lastAutoCodeRef = useRef('');
  const code = digits.join('');

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, [pending]);

  useEffect(() => {
    const updateNow = () => setNow(Date.now());
    const timer = setInterval(updateNow, 1000);
    document.addEventListener('visibilitychange', updateNow);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', updateNow);
    };
  }, []);

  const verify = useCallback(
    async (otp) => {
      if (busyRef.current) return;
      if (!pending) {
        setError('Vui lòng đăng ký tài khoản trước khi xác thực email.');
        return;
      }
      if (!/^[0-9]{6}$/.test(otp)) {
        setError('Vui lòng nhập đủ 6 số của mã OTP.');
        return;
      }
      if (Date.now() >= pending.expiresAt) {
        setError('Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.');
        return;
      }

      busyRef.current = true;
      setBusy(true);
      setError('');
      try {
        const response = await verifyRegistrationOtp(pending.email, otp);
        if (mountedRef.current) {
          navigate('/dang-nhap', {
            replace: true,
            state: { verificationMessage: response.message },
          });
        }
      } catch (problem) {
        if (mountedRef.current) {
          setError(problem.message || 'Chưa thể xác thực. Vui lòng thử lại.');
        }
      } finally {
        busyRef.current = false;
        if (mountedRef.current) setBusy(false);
      }
    },
    [pending, navigate],
  );

  useEffect(() => {
    if (code.length !== 6) {
      lastAutoCodeRef.current = '';
      return;
    }
    if (!pending || lastAutoCodeRef.current === code) return;
    lastAutoCodeRef.current = code;
    void verify(code);
  }, [code, pending, verify]);

  function enterDigits(index, raw) {
    if (busyRef.current) return;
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
    if (numbers) inputRefs.current[Math.min(index + numbers.length, 5)]?.focus();
  }

  function handleKey(index, event) {
    if (busyRef.current) return;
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

  function submit(event) {
    event.preventDefault();
    void verify(code);
  }

  async function resend() {
    if (busyRef.current || !pending || Date.now() < pending.resendAt) return;

    busyRef.current = true;
    setBusy(true);
    setResending(true);
    setError('');
    try {
      const response = await resendRegistrationOtp(pending.email);
      if (mountedRef.current) {
        lastAutoCodeRef.current = '';
        setDigits(emptyDigits());
        setPending(response.pendingRegistration);
        setNow(Date.now());
        setNotice(response.message);
        navigate(location.pathname, {
          replace: true,
          state: { pendingRegistration: response.pendingRegistration },
        });
      }
    } catch (problem) {
      if (mountedRef.current) setError(problem.message || 'Chưa thể gửi lại mã. Vui lòng thử lại.');
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setBusy(false);
        setResending(false);
      }
    }
  }

  const expirySeconds = pending ? Math.max(0, Math.ceil((pending.expiresAt - now) / 1000)) : 0;

  return {
    pending,
    digits,
    inputRefs,
    enterDigits,
    handleKey,
    submit,
    resend,
    error,
    notice,
    busy,
    resending,
    verifying: busy && !resending,
    resendDisabled: !pending || busy || now < pending.resendAt,
    verificationDisabled: !pending || busy || code.length !== 6 || expirySeconds === 0,
    resendSeconds: pending ? Math.max(0, Math.ceil((pending.resendAt - now) / 1000)) : 0,
    expirySeconds,
  };
}
