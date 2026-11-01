import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

export default function PaymentMethods() {
  const controller = usePageController();
  return (
    <section
      className="p-5 sm:p-6 bg-[#141b2b] border border-[#334155] rounded-2xl shadow-xl space-y-6"
      aria-labelledby="payment-title"
    >
      <h2 id="payment-title" className="font-headline-lg text-2xl text-white font-bold">
        Phương thức thanh toán
      </h2>
      <div
        className="flex items-center gap-4 rounded-xl border-2 border-primary-container bg-[#1a253a] p-5"
        data-testid="vnpay-method"
      >
        <span className="inline-flex items-center justify-center rounded-full w-5 h-5 bg-primary-container text-white shrink-0">
          <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
            check
          </Icon>
        </span>
        <div className="space-y-1">
          <p className="font-headline-sm text-2xl font-extrabold text-[#4d8eff]">
            VN<span className="text-[#fe5d39]">Pay</span>
          </p>
          <p className="text-sm text-[#94a3b8]">Thanh toán qua cổng VNPay</p>
        </div>
      </div>
      <div className="rounded-xl border border-[#334155] bg-[#0c1322] p-4 space-y-3">
        <h3 className="font-semibold text-white">Thông tin nhận vé</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm break-words">
          <dt className="text-[#94a3b8]">Họ và tên</dt>
          <dd className="text-white">{controller.customer.fullName}</dd>
          <dt className="text-[#94a3b8]">Email</dt>
          <dd className="text-white break-all">{controller.customer.email}</dd>
          <dt className="text-[#94a3b8]">Số điện thoại</dt>
          <dd className="text-white">{controller.customer.phone}</dd>
        </dl>
      </div>
      {controller.paymentNotice && (
        <p
          role="status"
          className="p-4 rounded-xl bg-primary-container/10 border border-primary-container/40 text-sm text-primary"
        >
          {controller.paymentNotice}
        </p>
      )}
      <div className="flex flex-wrap justify-between gap-3">
        <Button
          type="button"
          onClick={controller.goBack}
          className="px-5 py-3 rounded-xl border border-[#334155] text-white hover:bg-[#1e293b] text-sm font-semibold"
        >
          Sửa thông tin
        </Button>
        <Button
          id="btn-pay"
          type="button"
          onClick={controller.prepareVNPay}
          className="px-5 py-3 rounded-xl bg-[#fe5d39] hover:bg-[#ea4a27] text-white text-sm font-semibold"
        >
          Thanh toán qua VNPay
        </Button>
      </div>
    </section>
  );
}
