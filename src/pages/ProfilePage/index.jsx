import { useRef } from 'react';
import AppLink from '../../components/common/AppLink.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useProfile, { localDay } from '../../hooks/useProfile.js';
import metadata from './metadata.json';
import css from '../../styles/generated/thong_tin_ca_nhan.css?inline';

const inputClass =
  'w-full rounded-xl border border-[#E1DDD4] bg-[#FCFBF9] px-4 py-3 text-sm text-[#20252B] placeholder:text-[#8B949B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15 disabled:cursor-not-allowed disabled:opacity-60';

export default function ProfilePage() {
  const profile = useProfile();
  const fileInput = useRef(null);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const fieldError = (field) =>
    profile.validationErrors[field] ? (
      <span id={`${field}-error`} role="alert" className="text-xs text-[#A93624]">
        {profile.validationErrors[field]}
      </span>
    ) : null;
  const validationProps = (field) => ({
    'aria-invalid': Boolean(profile.validationErrors[field]),
    'aria-describedby': profile.validationErrors[field] ? `${field}-error` : undefined,
  });

  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="ve_cua_toi" />
      <main className="min-h-screen bg-[#F6F4EF] px-4 pb-12 pt-[104px] text-[#20252B] sm:px-6">
        <div className="mx-auto max-w-3xl">
          <nav aria-label="Đường dẫn trang" className="mb-6 flex items-center gap-2 text-sm text-[#68727C]">
            <AppLink to="/home" className="hover:text-[#C94932]">
              Trang chủ
            </AppLink>
            <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
              chevron_right
            </Icon>
            <span aria-current="page" className="font-semibold text-[#414A52]">
              Thông tin cá nhân
            </span>
          </nav>
          <section
            aria-labelledby="profile-title"
            className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Tài khoản của bạn</p>
            <h1 id="profile-title" className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Thông tin cá nhân
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#68727C]">
              Cập nhật hồ sơ để thông tin của bạn luôn chính xác.
            </p>
            {profile.loading ? (
              <p role="status" className="py-10 text-center text-sm text-[#68727C]">
                Đang tải thông tin cá nhân...
              </p>
            ) : profile.loadError ? (
              <div className="mt-6 text-center">
                <p role="alert" className="text-sm text-[#A93624]">
                  {profile.loadError}
                </p>
                <Button
                  onClick={profile.retry}
                  className="mt-3 text-sm font-semibold text-[#C94932] underline"
                >
                  Thử lại
                </Button>
              </div>
            ) : (
              profile.form && (
                <form onSubmit={profile.submit} noValidate className="mt-7">
                  <fieldset disabled={profile.saving} className="min-w-0 space-y-6">
                    <legend className="sr-only">Chỉnh sửa thông tin cá nhân</legend>
                    <div className="flex flex-wrap items-center gap-5 border-b border-[#EEEAE2] pb-6">
                      <Avatar
                        src={profile.avatarSrc}
                        name={profile.form.fullName}
                        className="h-24 w-24 ring-4 ring-[#F6F4EF]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">Ảnh đại diện</p>
                        <p className="mt-1 text-xs leading-5 text-[#68727C]">
                          JPG, PNG hoặc WebP · Tối đa 5 MB
                        </p>
                        <div className="mt-3 flex flex-wrap gap-3">
                          <Button
                            type="button"
                            onClick={() => fileInput.current?.click()}
                            className="rounded-lg border border-[#E7E2D8] px-3 py-2 text-sm font-semibold text-[#414A52] hover:bg-[#F6F4EF]"
                          >
                            Chọn ảnh
                          </Button>
                          {profile.avatarSrc && (
                            <Button
                              type="button"
                              onClick={profile.clearAvatar}
                              className="rounded-lg px-3 py-2 text-sm font-semibold text-[#A93624] hover:bg-[#FAE8E1]"
                            >
                              Xóa ảnh đại diện
                            </Button>
                          )}
                        </div>
                        <input
                          ref={fileInput}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          aria-label="Chọn ảnh đại diện"
                          className="sr-only"
                          onChange={(event) => {
                            profile.chooseAvatar(event.target.files?.[0]);
                            event.target.value = '';
                          }}
                        />
                      </div>
                      <p className="w-full text-xs leading-5 text-[#68727C]">
                        Thay đổi ảnh chỉ được lưu khi bạn nhấn Cập nhật hồ sơ.
                      </p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-[#414A52]">
                          Họ và tên <span className="text-[#C94932]">*</span>
                        </span>
                        <input
                          autoComplete="name"
                          value={profile.form.fullName}
                          onChange={(event) => profile.change('fullName', event.target.value)}
                          placeholder="Nhập họ và tên"
                          required
                          maxLength={150}
                          className={inputClass}
                          {...validationProps('fullName')}
                        />
                        {fieldError('fullName')}
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-[#414A52]">Email</span>
                        <input
                          type="email"
                          aria-label="Email"
                          value={profile.profile.email}
                          disabled
                          className={inputClass}
                          aria-describedby="email-note"
                        />
                        <span id="email-note" className="text-xs leading-5 text-[#68727C]">
                          Email đăng nhập không thể thay đổi tại đây.
                        </span>
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-[#414A52]">Số điện thoại</span>
                        <input
                          type="tel"
                          autoComplete="tel"
                          value={profile.form.phone}
                          onChange={(event) => profile.change('phone', event.target.value)}
                          placeholder="Nhập số điện thoại"
                          className={inputClass}
                          {...validationProps('phone')}
                        />
                        {fieldError('phone')}
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-[#414A52]">Ngày sinh</span>
                        <input
                          type="date"
                          autoComplete="bday"
                          value={profile.form.dateOfBirth}
                          max={localDay(yesterday)}
                          onChange={(event) => profile.change('dateOfBirth', event.target.value)}
                          className={inputClass}
                          {...validationProps('dateOfBirth')}
                        />
                        {fieldError('dateOfBirth')}
                      </label>
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-[#414A52]">
                          Giới tính <span className="text-[#C94932]">*</span>
                        </span>
                        <select
                          value={profile.form.gender}
                          onChange={(event) => profile.change('gender', event.target.value)}
                          required
                          className={inputClass}
                          {...validationProps('gender')}
                        >
                          <option value="MALE">Nam</option>
                          <option value="FEMALE">Nữ</option>
                          <option value="OTHER">Khác</option>
                        </select>
                        {fieldError('gender')}
                      </label>
                    </div>
                    {profile.error && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800"
                      >
                        {profile.error}
                      </p>
                    )}
                    {profile.saved && (
                      <p
                        role="status"
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                      >
                        Cập nhật hồ sơ thành công.
                      </p>
                    )}
                    <div className="flex justify-end border-t border-[#EEEAE2] pt-5">
                      <Button
                        type="submit"
                        disabled={profile.saving}
                      className="vv-cta-text w-full rounded-xl bg-[#C94932] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#A93624] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
                      >
                        {profile.saving ? 'Đang cập nhật...' : 'Cập nhật hồ sơ'}
                      </Button>
                    </div>
                  </fieldset>
                </form>
              )
            )}
          </section>
        </div>
      </main>
      <Footer variant="ve_cua_toi" />
    </PageShell>
  );
}
