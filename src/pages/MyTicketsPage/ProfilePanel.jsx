import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { demoProfile } from '../../services/mockAccountService.js';

const GENDER_OPTIONS = [
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nữ' },
  { value: 'other', label: 'Khác' },
  { value: '', label: 'Không chia sẻ' },
];

function formatDateInput(iso) {
  // iso: '1998-07-15' → giữ nguyên cho input type=date
  return iso;
}

export default function ProfilePanel() {
  const [form, setForm] = useState({ ...demoProfile });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  function handleChange(field, value) {
    setSaved(false);
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Validate cơ bản theo Exception Flow [14]
    if (!form.fullName.trim()) {
      setError('Họ tên không được để trống.');
      return;
    }
    if (!/^\+?[\d\s\-().]{8,15}$/.test(form.phone.trim())) {
      setError('Số điện thoại không hợp lệ.');
      return;
    }
    // Giả lập lưu thành công
    setSaved(true);
    setError('');
  }

  const inputClass =
    'w-full rounded-xl border border-[#E1DDD4] bg-[#FCFBF9] px-4 py-2.5 text-sm text-[#20252B] placeholder:text-[#8B949B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15 transition';

  return (
    <section aria-labelledby="profile-title">
      <div className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-7 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Tài khoản</p>
        <h2 id="profile-title" className="mt-1 text-2xl font-extrabold tracking-tight text-[#20252B] sm:text-3xl">
          Thông tin cá nhân
        </h2>
        <p className="mt-1 text-sm text-[#68727C]">
          Xem và cập nhật thông tin hồ sơ được hệ thống hỗ trợ.
        </p>

        {/* Avatar */}
        <div className="mt-6 flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={form.avatarUrl}
              alt={form.fullName}
              className="h-20 w-20 rounded-full object-cover ring-4 ring-[#F0EEE8]"
            />
            <Button
              type="button"
              aria-label="Đổi ảnh đại diện"
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#C94932] text-white shadow transition hover:bg-[#A93624]"
            >
              <Icon className="material-symbols-outlined text-[14px]" aria-hidden="true">
                photo_camera
              </Icon>
            </Button>
          </div>
          <div>
            <p className="text-base font-bold text-[#20252B]">{form.fullName}</p>
            <p className="text-sm text-[#68727C]">{form.email}</p>
            <p className="mt-1 text-xs text-[#68727C]">
              Ảnh đại diện · Nhấn vào biểu tượng máy ảnh để thay đổi
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#414A52]">
                Họ và tên <span className="text-[#C94932]">*</span>
              </span>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="Nhập họ và tên"
                className={inputClass}
                required
                aria-required="true"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#414A52]">Email</span>
              <input
                type="email"
                value={form.email}
                disabled
                className={`${inputClass} cursor-not-allowed opacity-60`}
                aria-describedby="email-note"
              />
              <span id="email-note" className="text-[11px] text-[#68727C]">
                Email đăng nhập không thể thay đổi tại đây.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#414A52]">
                Số điện thoại <span className="text-[#C94932]">*</span>
              </span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                placeholder="0901 234 567"
                className={inputClass}
                required
                aria-required="true"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[#414A52]">Ngày sinh</span>
              <input
                type="date"
                value={formatDateInput(form.birthDate)}
                onChange={(e) => handleChange('birthDate', e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-[#414A52]">Giới tính</span>
              <div className="flex flex-wrap gap-3">
                {GENDER_OPTIONS.map((opt) => (
                  <label key={opt.value} className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="gender"
                      value={opt.value}
                      checked={form.gender === opt.value}
                      onChange={() => handleChange('gender', opt.value)}
                      className="accent-[#C94932]"
                    />
                    <span className="text-sm text-[#20252B]">{opt.label}</span>
                  </label>
                ))}
              </div>
            </label>
          </div>

          {/* Lỗi – Exception Flow [14] */}
          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800" role="alert">
              <Icon className="material-symbols-outlined shrink-0 text-[18px]" aria-hidden="true">
                error
              </Icon>
              {error}
            </div>
          )}

          {/* Thành công */}
          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800" role="status">
              <Icon className="material-symbols-outlined shrink-0 text-[18px]" aria-hidden="true">
                check_circle
              </Icon>
              Cập nhật hồ sơ thành công!
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-[#EEEAE2] pt-5">
            <Button
              type="button"
              onClick={() => { setForm({ ...demoProfile }); setSaved(false); setError(''); }}
              className="rounded-xl border border-[#E7E2D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#414A52] transition hover:bg-[#F6F4EF]"
            >
              Hủy thay đổi
            </Button>
            <Button
              type="submit"
              className="vv-cta-text rounded-xl bg-[#C94932] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#A93624] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624]"
            >
              Cập nhật hồ sơ
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
