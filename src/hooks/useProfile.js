import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthSession from './useAuthSession.js';
import { fetchProfile, updateProfile } from '../services/profile.js';

const toForm = (profile) => ({
  fullName: profile.fullName,
  phone: profile.phone || '',
  dateOfBirth: profile.dateOfBirth || '',
  gender: profile.gender,
});

export function localDay(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function useProfile() {
  const navigate = useNavigate();
  const { updateUserProfile } = useAuthSession();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [avatar, setAvatar] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setLoading(true);
    setLoadError('');
    fetchProfile({ signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setForm(toForm(data));
      })
      .catch((failure) => {
        if (!active) return;
        if (failure.status === 401) {
          navigate('/dang-nhap', { replace: true, state: { returnTo: '/thong-tin-ca-nhan' } });
        } else setLoadError(failure.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
      controller.abort();
    };
  }, [reload, navigate]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setSaved(false);
    setError('');
    setValidationErrors((current) => ({ ...current, [field]: undefined }));
  }

  function chooseAvatar(file) {
    if (!file || savingRef.current) return;
    setSaved(false);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || !file.size) {
      setError('Vui lòng chọn ảnh JPG, PNG hoặc WebP có nội dung.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh đại diện không được vượt quá 5 MB.');
      return;
    }
    setAvatar(file);
    setPreviewUrl(URL.createObjectURL(file));
    setRemoveAvatar(false);
    setError('');
  }

  function clearAvatar() {
    setAvatar(null);
    setPreviewUrl(null);
    setRemoveAvatar(true);
    setSaved(false);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (savingRef.current || !form) return;
    const errors = {};
    if (!form.fullName.trim()) errors.fullName = 'Họ tên không được để trống.';
    else if (form.fullName.trim().length > 150) errors.fullName = 'Họ tên không được vượt quá 150 ký tự.';
    const phone = form.phone.replace(/[\s().-]/g, '').replace(/^\+84/, '0');
    if (phone && !/^0[35789][0-9]{8}$/.test(phone))
      errors.phone = 'Số điện thoại di động Việt Nam không hợp lệ.';
    if (form.dateOfBirth && form.dateOfBirth >= localDay(new Date()))
      errors.dateOfBirth = 'Ngày sinh phải trước ngày hiện tại.';
    setValidationErrors(errors);
    setSaved(false);
    setError('');
    if (Object.keys(errors).length) return;

    savingRef.current = true;
    setSaving(true);
    try {
      const data = await updateProfile(form, avatar, removeAvatar);
      setProfile(data);
      setForm(toForm(data));
      setAvatar(null);
      setPreviewUrl(null);
      setRemoveAvatar(false);
      updateUserProfile(data);
      setSaved(true);
    } catch (failure) {
      if (failure.status === 401) {
        navigate('/dang-nhap', { replace: true, state: { returnTo: '/thong-tin-ca-nhan' } });
      } else {
        setError(failure.message);
        setValidationErrors(failure.validationErrors || {});
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return {
    profile,
    form,
    loading,
    loadError,
    retry: () => setReload((value) => value + 1),
    avatarSrc: previewUrl || (removeAvatar ? null : profile?.avatarUrl),
    change,
    chooseAvatar,
    clearAvatar,
    submit,
    saving,
    saved,
    error,
    validationErrors,
  };
}
