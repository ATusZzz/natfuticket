import { startTransition, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthSession from './useAuthSession.js';
import { changePassword } from '../services/changePassword.js';

export default function useChangePassword() {
  const navigate = useNavigate();
  const { user, clearUserForEmail } = useAuthSession();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [visible, setVisible] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const busyRef = useRef(false);

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (busyRef.current) return;
    setError('');
    setFieldErrors({});
    if (!form.currentPassword.trim()) {
      setFieldErrors({ currentPassword: 'Mật khẩu hiện tại không được để trống.' });
      return;
    }

    // BE kiểm tra mật khẩu hiện tại trước khi xét mật khẩu mới và xác nhận.
    busyRef.current = true;
    setBusy(true);
    try {
      const response = await changePassword(form);
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      startTransition(() => {
        clearUserForEmail(user.email.toLowerCase());
        navigate('/dang-nhap', { replace: true, state: { passwordChangeMessage: response.message } });
      });
    } catch (problem) {
      if (problem.status === 401) {
        startTransition(() => {
          clearUserForEmail(user.email.toLowerCase());
          navigate('/dang-nhap', { replace: true });
        });
      } else {
        setError(problem.message);
        setFieldErrors(problem.validationErrors || {});
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  return {
    form,
    visible,
    busy,
    error,
    fieldErrors,
    change,
    submit,
    toggleVisibility: (field) => setVisible((current) => ({ ...current, [field]: !current[field] })),
  };
}
