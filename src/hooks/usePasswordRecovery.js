import { useEffect, useRef, useState } from 'react';
import { requestPasswordRecovery } from '../services/passwordRecovery.js';

export default function usePasswordRecovery() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function changeEmail(value) {
    setEmail(value);
    setError('');
    setErrorField('');
    setStatus('idle');
  }

  async function submit(event) {
    event.preventDefault();
    if (busyRef.current) return;
    busyRef.current = true;
    setStatus('submitting');
    setError('');
    setErrorField('');
    try {
      await requestPasswordRecovery(email.trim());
      if (mountedRef.current) setStatus('sent');
    } catch (problem) {
      if (mountedRef.current) {
        setError(problem.message);
        setErrorField(problem.field || '');
        setStatus('idle');
      }
    } finally {
      busyRef.current = false;
    }
  }

  return { email, status, error, errorField, changeEmail, submit, busy: status === 'submitting' };
}
