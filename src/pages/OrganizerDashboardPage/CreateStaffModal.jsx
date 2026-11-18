import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { createEventStaff } from '../../services/organizerEvents.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^0[35789]\d{8}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{8,72}$/;

function normalizePhone(value) {
  const compact = value.replace(/[\s().-]/g, '');
  return compact.startsWith('+84') ? `0${compact.slice(3)}` : compact;
}

function validate(form) {
  const errors = {};
  if (form.fullName.trim().length < 2) errors.fullName = 'Họ tên cần có ít nhất 2 ký tự.';
  if (!emailPattern.test(form.email.trim())) errors.email = 'Email không đúng định dạng.';
  if (!phonePattern.test(normalizePhone(form.phone))) errors.phone = 'Số điện thoại phải gồm 10 chữ số Việt Nam hợp lệ.';
  if (!passwordPattern.test(form.password)) {
    errors.password = 'Mật khẩu cần 8–72 ký tự, gồm chữ hoa, chữ thường và chữ số; không có khoảng trắng.';
  }
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Xác nhận mật khẩu chưa khớp.';
  return errors;
}

function Field({ label, icon, error, children }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-semibold text-[#20252B]">
      {label}
      <span className="relative flex items-center">
        <Icon className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-[#68727C]">{icon}</Icon>
        {children}
      </span>
      {error && <span role="alert" className="text-xs font-medium text-red-700">{error}</span>}
    </label>
  );
}

export default function CreateStaffModal({ event, onClose, onSuccess }) {
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [requestError, setRequestError] = useState('');
  const [saving, setSaving] = useState(false);
  const [visible, setVisible] = useState(false);
  const input = 'h-11 w-full rounded-xl auth-input pl-11 pr-4 text-sm transition-all';

  const set = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setRequestError('');
  };

  const submit = async (submitEvent) => {
    submitEvent.preventDefault();
    const errors = validate(form);
    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }
    setSaving(true);
    setRequestError('');
    try {
      const response = await createEventStaff(event, {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: normalizePhone(form.phone),
        password: form.password,
      });
      onSuccess(response.message);
    } catch (error) {
      if (error.validationErrors && typeof error.validationErrors === 'object') {
        setFieldErrors(error.validationErrors);
      } else {
        setRequestError(error.message || 'Không thể tạo tài khoản nhân viên.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]" onMouseDown={(mouseEvent) => mouseEvent.target === mouseEvent.currentTarget && onClose()}>
      <form noValidate onSubmit={submit} className="w-full max-w-lg rounded-[24px] border border-[#E2DED5] bg-white p-5 shadow-2xl sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">Nhân sự soát vé</p>
        <h2 className="mt-1 text-xl font-bold text-[#20252B]">Tạo tài khoản nhân viên</h2>
        <p className="mt-1 truncate text-sm text-[#68727C]">{event.title}</p>
        <div className="mt-5 grid gap-4">
          <Field label="Họ tên" icon="person" error={fieldErrors.fullName}><input autoFocus value={form.fullName} onChange={(changeEvent) => set('fullName', changeEvent.target.value)} className={input} autoComplete="name" /></Field>
          <Field label="Email" icon="mail" error={fieldErrors.email}><input type="email" value={form.email} onChange={(changeEvent) => set('email', changeEvent.target.value)} className={input} autoComplete="email" /></Field>
          <Field label="Số điện thoại" icon="call" error={fieldErrors.phone}><input inputMode="tel" value={form.phone} onChange={(changeEvent) => set('phone', changeEvent.target.value)} className={input} autoComplete="tel" placeholder="0912345678" /></Field>
          <Field label="Mật khẩu" icon="lock" error={fieldErrors.password}><input type={visible ? 'text' : 'password'} value={form.password} onChange={(changeEvent) => set('password', changeEvent.target.value)} className={`${input} pr-11`} autoComplete="new-password" /><Button type="button" aria-label="Ẩn hoặc hiện mật khẩu" onClick={() => setVisible((current) => !current)} className="absolute right-3 p-1 text-[#68727C]"><Icon className="material-symbols-outlined text-[20px]">{visible ? 'visibility_off' : 'visibility'}</Icon></Button></Field>
          <Field label="Xác nhận mật khẩu" icon="lock" error={fieldErrors.confirmPassword}><input type={visible ? 'text' : 'password'} value={form.confirmPassword} onChange={(changeEvent) => set('confirmPassword', changeEvent.target.value)} className={input} autoComplete="new-password" /></Field>
        </div>
        {requestError && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{requestError}</p>}
        <div className="mt-6 flex justify-end gap-3"><Button type="button" onClick={onClose} className="rounded-xl border border-[#E2DED5] px-4 py-2.5 text-sm font-semibold">Hủy</Button><Button disabled={saving} className="vv-cta-text rounded-xl bg-[#C94932] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Đang tạo...' : 'Tạo tài khoản'}</Button></div>
      </form>
    </div>
  );
}
