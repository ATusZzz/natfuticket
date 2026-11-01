import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function PasswordRecoveryForm({ controller }) {
  return (
    <form onSubmit={controller.submit} className="space-y-4" aria-label="Khôi phục mật khẩu">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="recovery-email" className="font-label-md text-label-md text-slate-200 font-semibold">
          Địa chỉ Email
        </label>
        <div className="relative flex items-center">
          <Icon
            className="material-symbols-outlined absolute left-3.5 text-slate-400 text-[20px] pointer-events-none"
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
            aria-invalid={controller.errorField === 'email'}
            aria-describedby={controller.errorField === 'email' ? 'recovery-error' : 'recovery-instructions'}
            placeholder="Nhập email đã đăng ký"
            className="w-full h-11 pl-11 pr-4 bg-[#0f172a] border border-slate-700/80 rounded-xl font-body-md text-body-md text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary/20 transition-all shadow-inner disabled:opacity-60"
          />
        </div>
      </div>
      {controller.error && (
        <p id="recovery-error" role="alert" className="text-sm text-secondary">
          {controller.error}
        </p>
      )}
      {controller.status === 'sent' && (
        <p role="status" className="text-sm text-tertiary">
          Nếu email đã đăng ký, bạn sẽ nhận được hướng dẫn đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.
        </p>
      )}
      <Button
        type="submit"
        disabled={controller.busy || controller.status === 'sent'}
        className="w-full h-12 rounded-xl bg-primary-container hover:bg-[#3b82f6] text-white font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed shadow-[0_4px_20px_rgba(77,142,255,0.4)] transition-colors"
      >
        {controller.busy ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu khôi phục'}
      </Button>
    </form>
  );
}
