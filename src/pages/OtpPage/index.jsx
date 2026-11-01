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
      <main className="w-full bg-[#070e1d] min-h-screen">
        <AuthFrame title="Xác thực tài khoản">
          {controller.status === 'success' ? (
            <div className="text-center space-y-5">
              <Icon className="material-symbols-outlined text-tertiary text-[48px]" aria-hidden="true">
                check_circle
              </Icon>
              <h2 className="text-white text-lg font-bold">Đã hoàn tất xác thực thử nghiệm</h2>
              <p className="text-sm text-slate-400">
                Bạn đã hoàn tất luồng nhập OTP. Tài khoản chưa được tạo thật trong chế độ thử nghiệm.
              </p>
              <AppLink
                to="/dang-nhap"
                className="inline-flex justify-center w-full py-3 rounded-xl bg-primary-container hover:bg-[#3b82f6] text-white font-semibold text-sm"
              >
                Đăng nhập
              </AppLink>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="text-center space-y-2 text-sm">
                <p className="text-slate-400">Nhập mã 6 số để xác thực email đăng ký.</p>
                {controller.pending && (
                  <p className="text-white font-semibold break-all">{controller.pending.email}</p>
                )}
              </div>
              <form onSubmit={controller.submit} className="space-y-4" aria-label="Xác thực OTP">
                <OtpInputs controller={controller} />
                {controller.error && (
                  <p id="otp-error" role="alert" className="text-sm text-secondary">
                    {controller.error}
                  </p>
                )}
                <div className="text-center space-y-2">
                  <p className="flex items-center justify-center gap-2 text-sm text-slate-400">
                    <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      schedule
                    </Icon>
                    Hiệu lực mã:
                    <span
                      role="timer"
                      aria-live="off"
                      aria-label="Thời gian hiệu lực mã OTP"
                      data-testid="otp-expiry"
                      className="font-semibold text-primary tabular-nums"
                    >
                      {formatTime(controller.expirySeconds)}
                    </span>
                  </p>
                  {controller.expirySeconds === 0 && (
                    <p className="text-xs text-secondary">Mã đã hết hạn. Vui lòng gửi lại mã.</p>
                  )}
                </div>
                <Button
                  type="submit"
                  disabled={controller.busy}
                  className="w-full h-12 rounded-xl bg-primary-container hover:bg-[#3b82f6] text-white font-semibold text-sm disabled:opacity-60 disabled:cursor-wait shadow-[0_4px_20px_rgba(77,142,255,0.4)]"
                >
                  {controller.status === 'verifying' ? 'Đang kiểm tra...' : 'Xác nhận mã OTP'}
                </Button>
              </form>
              <div className="text-center space-y-2">
                <p className="text-xs text-slate-400">Cần mã xác thực mới?</p>
                <Button
                  type="button"
                  onClick={controller.resend}
                  disabled={!controller.pending || controller.busy || controller.resendSeconds > 0}
                  className="text-sm font-semibold text-primary hover:text-white disabled:text-slate-500 disabled:cursor-not-allowed"
                >
                  {controller.status === 'resending'
                    ? 'Đang tạo lại mã...'
                    : controller.resendSeconds
                      ? `Gửi lại mã sau ${controller.resendSeconds}s`
                      : 'Gửi lại mã'}
                </Button>
                {controller.notice && (
                  <p role="status" className="text-xs text-tertiary">
                    {controller.notice}
                  </p>
                )}
              </div>
              <AppLink
                to="/dang-nhap?tab=register"
                className="flex justify-center items-center gap-1 text-sm text-slate-400 hover:text-white"
              >
                <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_back
                </Icon>
                Quay lại đăng ký
              </AppLink>
            </div>
          )}
        </AuthFrame>
      </main>
    </PageShell>
  );
}
