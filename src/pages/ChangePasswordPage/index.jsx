import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useChangePassword from '../../hooks/useChangePassword.js';
import metadata from './metadata.json';
import css from '../../styles/generated/doi_mat_khau.css?inline';

const fields = [
  {
    name: 'currentPassword',
    label: 'Mật khẩu cũ',
    autoComplete: 'current-password',
    placeholder: 'Nhập mật khẩu hiện tại',
  },
  {
    name: 'newPassword',
    label: 'Mật khẩu mới',
    autoComplete: 'new-password',
    placeholder: 'Ít nhất 8 ký tự, gồm chữ hoa, chữ thường và số.',
  },
  {
    name: 'confirmPassword',
    label: 'Xác nhận mật khẩu',
    autoComplete: 'new-password',
    placeholder: 'Nhập lại mật khẩu mới',
  },
];

function PasswordField({ field, controller }) {
  const id = `change-${field.name}`;
  const error = controller.fieldErrors[field.name];
  const visible = Boolean(controller.visible[field.name]);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#414A52]">
        {field.label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={field.name}
          type={visible ? 'text' : 'password'}
          autoComplete={field.autoComplete}
          value={controller.form[field.name]}
          onChange={(event) => controller.change(field.name, event.target.value)}
          required
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder={field.placeholder}
          className="w-full rounded-xl border border-[#E1DDD4] bg-[#FCFBF9] py-3 pl-4 pr-12 text-sm text-[#20252B] placeholder:text-[#8B949B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15 disabled:opacity-60"
        />
        <Button
          type="button"
          aria-label={`${visible ? 'Ẩn' : 'Hiện'} ${field.label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => controller.toggleVisibility(field.name)}
          className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#68727C] hover:bg-[#F0EEE8]"
        >
          <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">
            {visible ? 'visibility_off' : 'visibility'}
          </Icon>
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-[#A93624]">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ChangePasswordPage() {
  const controller = useChangePassword();
  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="ve_cua_toi" />
      <main className="min-h-screen bg-[#F6F4EF] px-4 pb-12 pt-[104px] text-[#20252B] sm:px-6">
        <div className="mx-auto max-w-xl">
          <section
            aria-labelledby="change-password-title"
            className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-8"
          >
            <h1 id="change-password-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
              Đổi mật khẩu
            </h1>
            <form onSubmit={controller.submit} noValidate className="mt-7">
              <fieldset
                disabled={controller.busy}
                className="min-w-0 space-y-5"
                aria-label="Thay đổi mật khẩu"
              >
                {fields.map((field) => (
                  <PasswordField key={field.name} field={field} controller={controller} />
                ))}
                {controller.error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-6 text-rose-800"
                  >
                    {controller.error}
                  </p>
                )}
                <div className="border-t border-[#EEEAE2] pt-5">
                  <Button
                    type="submit"
                    disabled={controller.busy}
                    className="vv-cta-text w-full rounded-xl bg-[#C94932] px-6 py-3 text-sm font-bold text-white hover:bg-[#A93624] disabled:cursor-wait disabled:opacity-60"
                  >
                    {controller.busy ? 'Đang lưu...' : 'Đổi mật khẩu'}
                  </Button>
                </div>
              </fieldset>
            </form>
          </section>
        </div>
      </main>
      <Footer variant="ve_cua_toi" />
    </PageShell>
  );
}
