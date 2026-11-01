import { useLayoutEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import CheckoutSteps from './CheckoutSteps.jsx';
import TicketSelection from './TicketSelection.jsx';
import CustomerInformation from './CustomerInformation.jsx';
import PaymentMethods from './PaymentMethods.jsx';
import OrderSummary from './OrderSummary.jsx';
import useCheckout from '../../hooks/useCheckout.js';
import { PageControllerContext } from '../../hooks/PageControllerContext.jsx';
import metadata from './metadata.json';
import css from '../../styles/generated/thanh_toan.css?inline';

export default function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('event') || 'anh-trai';
  const controller = useCheckout(eventId);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [controller.step, eventId]);

  return (
    <PageShell metadata={metadata} css={css}>
      <PageControllerContext.Provider value={controller}>
        <Header variant="thanh_toan" />
        <main className="min-h-screen w-full bg-[#F6F4EF] pt-[72px] text-[#20252B]">
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-white">{controller.isAvailable ? 'Mua vé sự kiện' : 'Thông tin vé'}</h1>
              <AppLink
                to={controller.event ? `/chi-tiet-su-kien?event=${encodeURIComponent(eventId)}` : '/tim-kiem-su-kien'}
                className="text-sm text-primary hover:text-white"
              >
                Xem lại thông tin sự kiện
              </AppLink>
            </div>
            {controller.isAvailable ? (
              <>
                <CheckoutSteps step={controller.step} onRevisit={controller.revisitStep} />
                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                  <div className="min-w-0 space-y-4 lg:col-span-8">
                    {controller.step === 1 && <TicketSelection />}
                    {controller.step === 2 && <CustomerInformation />}
                    {controller.step === 3 && <PaymentMethods />}
                  </div>
                  <OrderSummary controller={controller} />
                </div>
                <p className="rounded-xl border border-[#334155] bg-[#141b2b] p-4 text-sm leading-6 text-[#94a3b8]">
                  Đây là giao diện trình diễn. Bước thanh toán chưa kết nối cổng thanh toán; không tạo đơn đã thanh toán hoặc vé điện tử.
                </p>
              </>
            ) : (
              <section className="mx-auto max-w-2xl rounded-2xl border border-[#334155] bg-[#141b2b] px-5 py-12 text-center" role="status">
                <Icon className="material-symbols-outlined text-5xl text-primary" aria-hidden="true">confirmation_number</Icon>
                <h2 className="mt-4 text-xl font-bold text-white">
                  {controller.event ? 'Chưa có hạng vé trong dữ liệu demo' : 'Không tìm thấy sự kiện'}
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#94a3b8]">
                  {controller.event
                    ? 'Trang chọn vé chỉ hiển thị khi dữ liệu trình diễn có khai báo loại vé. Sự kiện này hiện mới có thông tin cơ bản.'
                    : 'Sự kiện được yêu cầu không nằm trong danh sách dữ liệu trình diễn.'}
                </p>
                <AppLink
                  to={controller.event ? `/chi-tiet-su-kien?event=${encodeURIComponent(eventId)}` : '/tim-kiem-su-kien'}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-container"
                >
                  Quay lại sự kiện <Icon className="material-symbols-outlined text-lg" aria-hidden="true">arrow_forward</Icon>
                </AppLink>
              </section>
            )}
          </div>
        </main>
        <Footer variant="thanh_toan" />
      </PageControllerContext.Provider>
    </PageShell>
  );
}
