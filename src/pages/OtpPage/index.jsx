import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AppLink from '../../components/common/AppLink.jsx';
import AuthFrame from '../../components/auth/AuthFrame.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import useOtpVerification from '../../hooks/useOtpVerification.js';
import OtpInputs from './OtpInputs.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/xac_thuc_otp.css?inline';

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function OtpPage() {
  const controller = useOtpVerification();
  return (
    <PageShell metadata={metadata} css={css}>
      <main className="w-full bg-[var(--vv-canvas)] min-h-screen">
        <AuthFrame title="Xác thực tài khoản" tone="light">
          <div className="otp-content space-y-5">
            <div className="text-center space-y-2 text-sm">
              {controller.pending && (
                <p className="otp-email font-semibold break-all">{controller.pending.email}</p>
              )}
              <p
                role="status"
                className={`otp-status text-sm${controller.pending ? '' : ' otp-status-empty'}`}
              >
                {controller.pending
                  ? controller.notice || 'Đăng ký thành công. Mã OTP đã được gửi đến email của bạn.'
                  : 'Vui lòng đăng ký tài khoản trước khi xác thực email.'}
              </p>
            </div>
            <form
              onSubmit={controller.submit}
              className="space-y-4"
              aria-label="Xác thực OTP"
              aria-busy={controller.busy}
            >
              <OtpInputs controller={controller} />
              {controller.error && (
                <p id="otp-error" role="alert" className="otp-error text-sm text-center">
                  {controller.error}
                </p>
              )}
              {controller.pending && (
                <div className="text-center space-y-2">
                  <p
                    className={`otp-timer inline-flex items-center justify-center gap-2 text-sm${controller.expirySeconds === 0 ? ' otp-timer-expired' : ''}`}
                  >
                    <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      schedule
                    </Icon>
                    Hiệu lực mã:
                    <span
                      role="timer"
                      aria-live="off"
                      aria-label="Thời gian hiệu lực mã OTP"
                      data-testid="otp-expiry"
                      className="otp-time-value font-semibold tabular-nums"
                    >
                      {formatTime(controller.expirySeconds)}
                    </span>
                  </p>
                  {controller.expirySeconds === 0 && (
                    <p className="otp-expired-text text-xs">Mã OTP đã hết hạn.</p>
                  )}
                </div>
              )}
              <Button
                type="submit"
                disabled={controller.verificationDisabled}
                className="otp-submit w-full h-12 rounded-xl bg-[var(--vv-accent)] hover:bg-[var(--vv-accent-strong)] vv-cta-text text-white font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {controller.verifying ? 'Đang xác thực...' : 'Xác nhận mã OTP'}
              </Button>
            </form>
            <div className="text-center space-y-2">
              <p className="otp-muted text-xs">Cần mã xác thực mới?</p>
              <Button
                type="button"
                disabled={controller.resendDisabled}
                onClick={controller.resend}
                className="text-sm font-semibold text-[var(--vv-accent)] disabled:text-[var(--vv-muted)] disabled:cursor-not-allowed"
              >
                {controller.resending
                  ? 'Đang gửi lại mã...'
                  : controller.resendSeconds > 0
                    ? `Gửi lại mã sau ${controller.resendSeconds}s`
                    : 'Gửi lại mã'}
              </Button>
            </div>
            <AppLink
              to="/dang-nhap?tab=register"
              className="otp-back-link flex justify-center items-center gap-1 text-sm"
            >
              <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </Icon>
              Quay lại đăng ký
            </AppLink>
          </div>
        </AuthFrame>
      </main>
    </PageShell>
  );
}
