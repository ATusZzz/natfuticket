import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function WalletToast() {
  const { walletVisible, closeWalletToast } = usePageController();

  return (
    <div
      id="wallet-toast"
      role="status"
      aria-live="polite"
      className={`fixed right-5 top-20 z-[90] max-w-sm transition-all duration-300 ${
        walletVisible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none -translate-y-4 opacity-0'
      }`}
    >
      <div className="flex items-start gap-3 rounded-2xl border border-[#2A3A4F] bg-[#0F1D2E]/95 p-4 shadow-2xl backdrop-blur-xl">
        {/* Icon */}
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1D6F4E] text-emerald-300">
          <Icon className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
            wallet
          </Icon>
        </span>

        <div className="min-w-0 flex-1">
          <p className="font-bold text-white text-sm">Thêm vào Wallet</p>
          <p className="mt-0.5 text-xs leading-5 text-[#94A3B8]">
            Tính năng xuất Pass cho Apple Wallet / Google Wallet sẽ khả dụng khi Backend đi vào hoạt động.
          </p>
        </div>

        <Button
          type="button"
          aria-label="Đóng thông báo"
          onClick={closeWalletToast}
          className="shrink-0 rounded-lg p-1 text-[#64748B] transition hover:text-white"
        >
          <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">close</Icon>
        </Button>
      </div>
    </div>
  );
}
