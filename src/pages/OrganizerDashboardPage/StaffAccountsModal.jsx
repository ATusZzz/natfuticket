import { useEffect, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import {
  deactivateEventStaff,
  fetchEventStaff,
  resetEventStaffPassword,
} from '../../services/organizerEvents.js';

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)\S{8,72}$/;

export default function StaffAccountsModal({ event, onClose, onSuccess }) {
  const [staff, setStaff] = useState([]);
  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    fetchEventStaff(event, { signal: controller.signal })
      .then((data) => active && setStaff(data))
      .catch((requestError) => active && requestError.name !== 'AbortError' && setError(requestError.message));
    return () => {
      active = false;
      controller.abort();
    };
  }, [event]);

  const deactivate = async () => {
    try {
      setSaving(true);
      await deactivateEventStaff(event, deactivateTarget.accountId);
      setStaff((current) => current.map((item) => item.accountId === deactivateTarget.accountId ? { ...item, active: false } : item));
      setDeactivateTarget(null);
      onSuccess('Đã vô hiệu hóa tài khoản nhân viên.');
    } catch (requestError) {
      setError(requestError.message || 'Không thể vô hiệu hóa tài khoản.');
    } finally {
      setSaving(false);
    }
  };

  const openReset = (member) => {
    setError('');
    setPasswords({ newPassword: '', confirmPassword: '' });
    setShowPasswords(false);
    setResetTarget(member);
  };

  const resetPassword = async (submitEvent) => {
    submitEvent.preventDefault();
    if (!passwordPattern.test(passwords.newPassword)) {
      setError('Mật khẩu cần 8–72 ký tự, gồm chữ hoa, chữ thường và chữ số; không có khoảng trắng.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('Xác nhận mật khẩu chưa khớp.');
      return;
    }
    try {
      setSaving(true);
      await resetEventStaffPassword(event, resetTarget.accountId, passwords);
      setResetTarget(null);
      onSuccess(`Đã đặt lại mật khẩu cho ${resetTarget.fullName}. Nhân viên sẽ cần đăng nhập lại.`);
    } catch (requestError) {
      setError(requestError.message || 'Không thể đặt lại mật khẩu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4" onMouseDown={(eventMouse) => eventMouse.target === eventMouse.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="staff-management-title" className="fixed bottom-[2vh] left-1/2 h-[86vh] w-[calc(100%-2rem)] max-w-[1165px] -translate-x-1/2 overflow-y-auto rounded-[24px] border border-[#E2DED5] bg-white p-6 shadow-2xl">
        <div className="flex justify-between gap-3">
          <div>
            <h2 id="staff-management-title" className="text-xl font-bold">Quản lý tài khoản nhân viên</h2>
            <p className="mt-1 text-sm text-[#68727C]">{event.title}</p>
          </div>
          <Button onClick={onClose} className="rounded-lg border px-3 py-1 text-sm">Đóng</Button>
        </div>

        {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <div className="mt-5 overflow-x-auto rounded-xl border border-[#E2DED5]">
          <table className="min-w-[760px] w-full text-sm">
            <thead className="bg-[#F6F4EF] text-left text-xs"><tr><th className="p-3">Nhân viên</th><th className="p-3">Liên hệ</th><th className="p-3">Trạng thái</th><th className="p-3">Mật khẩu</th><th className="p-3" /></tr></thead>
            <tbody>
              {staff.map((member) => (
                <tr key={member.accountId} className="border-t">
                  <td className="p-3 font-semibold">{member.fullName}</td>
                  <td className="p-3">{member.email}<br />{member.phone}</td>
                  <td className="p-3">{member.active ? 'Đang hoạt động' : 'Đã vô hiệu hóa'}</td>
                  <td className="p-3">
                    {member.active ? <Button onClick={() => openReset(member)} className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900"><Icon className="material-symbols-outlined text-base">lock_reset</Icon>Đặt lại mật khẩu</Button> : '—'}
                  </td>
                  <td className="p-3 text-right">
                    {member.active && <Button onClick={() => { setError(''); setDeactivateTarget(member); }} className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800">Vô hiệu hóa</Button>}
                  </td>
                </tr>
              ))}
              {!staff.length && <tr><td colSpan="5" className="p-6 text-center text-[#68727C]">Chưa có nhân viên được phân công.</td></tr>}
            </tbody>
          </table>
        </div>

        {resetTarget && (
          <form onSubmit={resetPassword} className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-bold text-[#20252B]">Đặt lại mật khẩu</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-semibold text-[#414A52]">Mật khẩu mới<div className="relative mt-1"><input type={showPasswords ? 'text' : 'password'} value={passwords.newPassword} onChange={(inputEvent) => setPasswords((current) => ({ ...current, newPassword: inputEvent.target.value }))} autoComplete="new-password" className="w-full rounded-lg border border-[#D8D2C8] px-3 py-2 pr-10" /><Button type="button" aria-label="Ẩn hoặc hiện mật khẩu" onClick={() => setShowPasswords((value) => !value)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#68727C]"><Icon className="material-symbols-outlined text-[20px]">{showPasswords ? 'visibility_off' : 'visibility'}</Icon></Button></div></label>
              <label className="text-sm font-semibold text-[#414A52]">Xác nhận mật khẩu<div className="mt-1"><input type={showPasswords ? 'text' : 'password'} value={passwords.confirmPassword} onChange={(inputEvent) => setPasswords((current) => ({ ...current, confirmPassword: inputEvent.target.value }))} autoComplete="new-password" className="w-full rounded-lg border border-[#D8D2C8] px-3 py-2" /></div></label>
            </div>
            <div className="mt-4 flex justify-end gap-2"><Button type="button" disabled={saving} onClick={() => setResetTarget(null)} className="rounded-lg border px-3 py-2 text-sm">Hủy</Button><Button disabled={saving} className="rounded-lg bg-amber-700 px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Đang lưu...' : 'Đặt lại mật khẩu'}</Button></div>
          </form>
        )}

        {deactivateTarget && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="font-bold text-[#20252B]">Xác nhận vô hiệu hóa tài khoản</p>
            <p className="mt-1 text-sm text-[#414A52]">{deactivateTarget.fullName} sẽ không thể đăng nhập hoặc thực hiện soát vé. Lịch sử check-in vẫn được giữ lại.</p>
            <div className="mt-4 flex justify-end gap-2"><Button onClick={() => setDeactivateTarget(null)} disabled={saving} className="rounded-lg border px-3 py-2 text-sm">Hủy</Button><Button onClick={deactivate} disabled={saving} className="rounded-lg bg-[#A93624] px-3 py-2 text-sm font-bold text-white disabled:opacity-60">{saving ? 'Đang xử lý...' : 'Vô hiệu hóa'}</Button></div>
          </div>
        )}
      </section>
    </div>
  );
}
