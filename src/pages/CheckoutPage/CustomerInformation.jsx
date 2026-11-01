import Button from '../../components/common/Button.jsx';
import { usePageController } from '../../hooks/PageControllerContext.jsx';

const fieldClass =
  'w-full h-11 bg-[#0c1322] border border-[#334155] rounded-xl px-4 text-white placeholder:text-[#64748b] focus:border-primary-container focus:ring-primary-container';
export default function CustomerInformation() {
  const controller = usePageController();
  return (
    <section
      className="p-5 sm:p-6 bg-[#141b2b] border border-[#334155] rounded-2xl shadow-xl space-y-5"
      aria-labelledby="customer-title"
    >
      <div className="space-y-2">
        <h2 id="customer-title" className="font-headline-lg text-2xl text-white font-bold">
          Thông tin khách hàng
        </h2>
        <p className="text-sm text-[#94a3b8]">Nhập thông tin người nhận vé để tiếp tục thanh toán.</p>
      </div>
      <form onSubmit={controller.submitCustomer} className="space-y-5">
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Họ và tên
          <input
            name="fullName"
            autoComplete="name"
            required
            maxLength={100}
            value={controller.customer.fullName}
            onChange={(event) => controller.updateCustomer('fullName', event.target.value)}
            placeholder="Nhập họ và tên người nhận vé"
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Email nhận vé
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={controller.customer.email}
            onChange={(event) => controller.updateCustomer('email', event.target.value)}
            placeholder="Nhập email của bạn"
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-white">
          Số điện thoại
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            maxLength={20}
            value={controller.customer.phone}
            onChange={(event) => controller.updateCustomer('phone', event.target.value)}
            placeholder="Nhập số điện thoại liên hệ"
            className={fieldClass}
          />
        </label>
        {controller.error && (
          <p role="alert" className="text-sm text-[#ffb4a3]">
            {controller.error}
          </p>
        )}
        <div className="flex flex-wrap justify-between gap-3 pt-3">
          <Button
            type="button"
            onClick={controller.goBack}
            className="px-5 py-3 rounded-xl border border-[#334155] text-white hover:bg-[#1e293b] text-sm font-semibold"
          >
            Quay lại chọn vé
          </Button>
          <Button
            type="submit"
            className="px-5 py-3 rounded-xl bg-primary-container hover:bg-[#3b82f6] text-white text-sm font-semibold"
          >
            Tiếp tục thanh toán
          </Button>
        </div>
      </form>
    </section>
  );
}
