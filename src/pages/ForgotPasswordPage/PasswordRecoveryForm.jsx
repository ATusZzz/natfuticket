import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

export default function PasswordRecoveryForm({ controller }) {
  const { pending, busy, action, fields, validationErrors, expirySeconds, resendSeconds } = controller;
  const inputClass = 'recovery-input w-full h-11 px-4 rounded-xl text-sm transition-all disabled:opacity-60';
  const labelClass = 'text-sm text-[var(--vv-ink)] font-semibold';
  return (
    <form
      onSubmit={controller.submit}
      className="space-y-4"
      aria-label="Khôi phục mật khẩu"
      aria-busy={controller.busy}
    >
      {!pending ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="recovery-email"
            className="font-label-md text-label-md text-[var(--vv-ink)] font-semibold"
          >
            Địa chỉ Email
          </label>
          <div className="relative flex items-center">
            <Icon
              className="material-symbols-outlined absolute left-3.5 text-[var(--vv-muted)] text-[20px] pointer-events-none"
              aria-hidden="true"
            >
              mail
            </Icon>
            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={controller.email}
              onChange={(event) => controller.changeEmail(event.target.value)}
              disabled={controller.busy}
              aria-invalid={Boolean(validationErrors.email)}
              aria-describedby={validationErrors.email ? 'recovery-error' : 'recovery-instructions'}
              placeholder="Nhập email đã đăng ký"
              className="recovery-input w-full h-11 pl-11 pr-4 rounded-xl font-body-md text-body-md transition-all disabled:opacity-60"
            />
          </div>
        </div>
      ) : (
        <>
          <div className="recovery-summary rounded-xl border p-3 text-center space-y-1">
            <p className="font-semibold text-sm break-all text-[var(--vv-ink)]">{pending.email}</p>
            <p className="text-xs text-[var(--vv-muted)]">
              {expirySeconds > 0
                ? `Mã OTP còn hiệu lực ${formatTime(expirySeconds)}`
                : 'Mã OTP đã hết hạn. Vui lòng gửi lại mã.'}
            </p>
          </div>
          {controller.notice && (
            <p role="status" className="text-center text-sm text-[var(--vv-muted)]">
              {controller.notice}
            </p>
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recovery-otp" className={labelClass}>
              Mã OTP
            </label>
            <input
              id="recovery-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              maxLength={6}
              pattern="[0-9]{6}"
              value={fields.otp}
              onChange={(event) => controller.changeField('otp', event.target.value)}
              disabled={busy || controller.blocked}
              aria-invalid={Boolean(validationErrors.otp)}
              aria-describedby={validationErrors.otp ? 'recovery-error' : undefined}
              placeholder="Nhập 6 số OTP"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recovery-password" className={labelClass}>
              Mật khẩu mới
            </label>
            <input
              id="recovery-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              value={fields.password}
              onChange={(event) => controller.changeField('password', event.target.value)}
              disabled={busy}
              aria-invalid={Boolean(validationErrors.password)}
              aria-describedby={
                validationErrors.password ? 'recovery-password-hint recovery-error' : 'recovery-password-hint'
              }
              placeholder="Nhập mật khẩu mới"
              className={inputClass}
            />
            <p id="recovery-password-hint" className="text-xs text-[var(--vv-muted)]">
              Từ 8 ký tự, có chữ hoa, chữ thường và số.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recovery-confirmation" className={labelClass}>
              Xác nhận mật khẩu mới
            </label>
            <input
              id="recovery-confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              required
              maxLength={72}
              value={fields.confirmation}
              onChange={(event) => controller.changeField('confirmation', event.target.value)}
              disabled={busy}
              aria-invalid={Boolean(validationErrors.confirmation)}
              aria-describedby={validationErrors.confirmation ? 'recovery-error' : undefined}
              placeholder="Nhập lại mật khẩu mới"
              className={inputClass}
            />
          </div>
        </>
      )}
      {controller.error && (
        <p
          id="recovery-error"
          role="alert"
          className="recovery-error rounded-lg border p-3 text-center text-sm"
        >
          {controller.error}
        </p>
      )}
      <Button
        type="submit"
        disabled={busy || Boolean(pending && (controller.blocked || expirySeconds === 0))}
        className="recovery-submit vv-cta-text w-full h-12 rounded-xl text-white font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {action === 'send'
          ? 'Đang gửi yêu cầu...'
          : action === 'reset'
            ? 'Đang đặt lại mật khẩu...'
            : pending
              ? 'Đặt lại mật khẩu'
              : 'Gửi mã OTP'}
      </Button>
      {pending && (
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
          <button
            type="button"
            onClick={controller.resend}
            disabled={busy || resendSeconds > 0}
            className="font-semibold text-[var(--vv-accent)] disabled:text-[var(--vv-muted)] disabled:cursor-not-allowed"
          >
            {action === 'resend'
              ? 'Đang gửi lại mã...'
              : resendSeconds > 0
                ? `Gửi lại mã (${formatTime(resendSeconds)})`
                : 'Gửi lại mã'}
          </button>
        </div>
      )}
    </form>
  );
}
