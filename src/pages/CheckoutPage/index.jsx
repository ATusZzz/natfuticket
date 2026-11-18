import { useLayoutEffect } from 'react';
import AppLink from '../../components/common/AppLink.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Footer from '../../components/layout/Footer.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import BookingDetails from '../../components/booking/BookingDetails.jsx';
import BookingTicketCard from './BookingTicketCard.jsx';
import useCheckout from '../../hooks/useCheckout.js';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime, ticketSaleStatus } from '../../utils/eventDetails.js';
import metadata from './metadata.json';
import css from '../../styles/generated/thanh_toan.css?inline';

const inputClass =
  'mt-2 w-full rounded-xl border border-[#D8D2C8] bg-white px-3 py-3 text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-[#C94932]';
const buttonClass =
  'vv-cta-text inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#C94932] px-7 py-3 font-semibold text-white transition-colors hover:bg-[#A93624] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C94932] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#899199] sm:w-auto';

function ShowInformation({ show, stacked = false }) {
  return (
    <dl
      className={`mt-4 grid gap-4 rounded-xl bg-[#F6F4EF] p-4 ${stacked ? '' : 'sm:grid-cols-2'}`}
      aria-label="Thông tin suất diễn"
    >
      <div className="flex gap-3">
        <Icon className="mt-0.5 text-xl text-[#C94932]" aria-hidden="true">
          calendar_month
        </Icon>
        <div className="min-w-0">
          <dt className="text-xs text-[#68727C]">Thời gian</dt>
          <dd className="mt-1 text-sm font-semibold">
            {formatShowTime(show.startTime)} – {formatShowTime(show.endTime)}
          </dd>
        </div>
      </div>
      <div className="flex gap-3">
        <Icon className="mt-0.5 text-xl text-[#C94932]" aria-hidden="true">
          location_on
        </Icon>
        <div className="min-w-0">
          <dt className="text-xs text-[#68727C]">Địa điểm</dt>
          <dd className="mt-1 break-words text-sm font-semibold">{show.venue.name}</dd>
          <dd className="mt-1 break-words text-sm text-[#68727C]">
            {[show.venue.address, show.venue.city].filter(Boolean).join(', ')}
          </dd>
        </div>
      </div>
    </dl>
  );
}

function BuyerFields({ customer, onChange }) {
  return (
    <div className="mx-auto w-full max-w-xl space-y-5" aria-labelledby="buyer-heading">
      <h2 id="buyer-heading" className="text-lg font-bold">
        Thông tin người mua
      </h2>
      <div className="space-y-5">
        {[
          ['contactName', 'Họ và tên', 'text', 'Nhập họ và tên người mua', 'name'],
          ['contactEmail', 'Email liên hệ', 'email', 'Nhập email nhận xác nhận', 'email'],
          ['contactPhone', 'Số điện thoại', 'tel', 'Nhập số điện thoại liên hệ', 'tel'],
        ].map(([field, label, type, placeholder, autoComplete]) => (
          <label key={field} className="block text-sm font-semibold">
            {label}
            <input
              className={inputClass}
              required
              type={type}
              autoComplete={autoComplete}
              maxLength={field === 'contactName' ? 150 : field === 'contactEmail' ? 254 : 20}
              pattern={field === 'contactPhone' ? '(0[0-9]{9}|\\+84[0-9]{9})' : undefined}
              placeholder={placeholder}
              value={customer[field]}
              onChange={(e) => onChange((old) => ({ ...old, [field]: e.target.value }))}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function CheckoutFooter({ checkout: c }) {
  return (
    <div
      className="space-y-5 border-t border-[#E2DED5] bg-[#FCFBF8] px-4 py-5 sm:px-7 sm:py-6"
      aria-label="Chi phí dự kiến"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <p role="status" className="text-sm font-semibold text-[#414A52]">
            Đã chọn {c.count}/{c.maxTickets} vé
          </p>
          <p className="text-xs leading-5 text-[#68727C]">
            Tối đa {c.maxTickets} vé cho toàn bộ đơn, tính chung các loại vé.
          </p>
          {c.count >= c.maxTickets && c.maxTickets > 0 && (
            <p className="text-sm font-semibold text-[#A93624]">Đã đạt giới hạn số vé của đơn.</p>
          )}
        </div>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[#68727C]">Tiền vé</dt>
            <dd className="font-semibold">{formatVND(c.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[#68727C]">Phí nền tảng ({c.config?.platformFeePercent}%)</dt>
            <dd className="font-semibold">{formatVND(c.fee)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-[#E2DED5] pt-3">
            <dt className="font-bold">Tổng thanh toán</dt>
            <dd className="text-xl font-extrabold text-[#A93624]" data-testid="checkout-total">
              {formatVND(c.total)}
            </dd>
          </div>
        </dl>
      </div>
      <div className="flex flex-col gap-4 border-t border-[#E2DED5] pt-5 sm:flex-row sm:items-center sm:justify-between">
        {c.step === 2 ? (
          <button
            type="button"
            onClick={() => c.setStep(1)}
            className="inline-flex min-h-11 items-center justify-center gap-2 text-sm font-semibold text-[#414A52] hover:text-[#A93624]"
          >
            <Icon className="text-lg" aria-hidden="true">
              arrow_back
            </Icon>
            Quay lại chọn vé
          </button>
        ) : (
          <p className="text-xs leading-5 text-[#68727C]">
            Chọn vé xong, nhấn Tiếp tục để điền thông tin người mua.
          </p>
        )}
        <button type="submit" className={buttonClass} disabled={!c.canContinue || c.busy || c.uncertain}>
          {c.busy ? 'Đang xử lý…' : c.step === 1 ? 'Tiếp tục' : 'Thanh toán'}
          <Icon className="text-lg" aria-hidden="true">
            arrow_forward
          </Icon>
        </button>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const c = useCheckout();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [c.step, c.booking?.bookingCode]);
  function continueToInformation(e) {
    e.preventDefault();
    if (c.canContinue) c.setStep(2);
  }
  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="thanh_toan" />
      <main className="min-h-screen bg-[#F6F4EF] px-4 pb-12 pt-24 text-[#20252B] sm:pt-28">
        <div className="mx-auto max-w-5xl space-y-5">
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              {c.booking ? (c.booking.status === 'PENDING' ? 'Chờ thanh toán' : 'Đơn đặt vé') : 'Mua vé'}
            </h1>
            {c.event && c.step === 1 && (
              <AppLink
                to={'/chi-tiet-su-kien?slug=' + encodeURIComponent(c.event.slug)}
                className="inline-block break-words font-semibold text-[#A93624]"
              >
                {c.event.title}
              </AppLink>
            )}
          </div>
          {c.error && (
            <p role="alert" className="rounded-xl bg-[#FAE8E1] p-4 text-[#A93624]">
              {c.error}{' '}
              <AppLink to="/ve-cua-toi?tab=bookings" className="font-semibold underline">
                Xem đơn đặt vé
              </AppLink>
            </p>
          )}
          {c.loading ? (
            <p role="status">Đang tải…</p>
          ) : c.booking ? (
            <BookingDetails booking={c.booking} onChange={c.setBooking} />
          ) : (
            c.event && (
              <>
                <form
                  onSubmit={c.step === 1 ? continueToInformation : c.submit}
                  className="overflow-hidden rounded-2xl border border-[#E2DED5] bg-white"
                  aria-label={c.step === 1 ? 'Chọn vé' : 'Thông tin người mua'}
                >
                  <fieldset disabled={c.busy || c.uncertain} className="min-w-0">
                    <div className="space-y-6 p-4 sm:p-7">
                      {c.step === 1 ? (
                        <>
                          <section aria-labelledby="show-heading">
                            <h2 id="show-heading" className="text-lg font-bold">
                              Chọn suất diễn
                            </h2>
                            <label className="mt-3 block text-sm font-semibold">
                              Suất diễn
                              <select
                                aria-label="Suất diễn"
                                className={inputClass + ' truncate pr-10'}
                                value={c.showId}
                                onChange={(e) => c.setShowId(e.target.value)}
                              >
                                <option value="">Chọn suất diễn</option>
                                {c.event.shows.map((show) => (
                                  <option key={show.id} value={show.id}>
                                    {show.name} · {formatShowTime(show.startTime)}
                                  </option>
                                ))}
                              </select>
                            </label>
                            {c.show && <ShowInformation show={c.show} />}
                          </section>
                          <section aria-labelledby="tickets-heading">
                            <div className="space-y-2">
                              <h2 id="tickets-heading" className="text-lg font-bold">
                                Chọn loại vé
                              </h2>
                              <p className="text-sm text-[#68727C]">
                                Mỗi đơn tối đa <strong className="text-[#414A52]">{c.maxTickets} vé</strong>.
                                Giới hạn từng loại vé được ghi trên mỗi thẻ.
                              </p>
                              <p className="text-xs leading-5 text-[#68727C]">
                                Mỗi tài khoản chỉ được có một đơn chờ thanh toán tại một thời điểm.
                              </p>
                            </div>
                            <div className="mt-4 space-y-3">
                              {c.show?.ticketTypes.map((ticket) => {
                                const available = c.canBuy(ticket);
                                const saleStatus = ticketSaleStatus(c.event.status, c.show, ticket);
                                return (
                                  <BookingTicketCard
                                    key={ticket.id}
                                    ticket={ticket}
                                    quantity={c.quantities[ticket.id] || 0}
                                    maxQuantity={c.ticketLimit(ticket)}
                                    available={available}
                                    status={saleStatus === 'Đang mở bán' ? 'Tạm ngừng bán' : saleStatus}
                                    onChange={(value) => c.updateQuantity(ticket, value)}
                                  />
                                );
                              })}
                            </div>
                            {!c.show && (
                              <p className="mt-4 text-sm text-[#68727C]">
                                Chọn suất diễn để xem các loại vé.
                              </p>
                            )}
                            {c.show && !c.show.ticketTypes.length && (
                              <p className="mt-4 text-sm text-[#68727C]">Chưa có loại vé.</p>
                            )}
                          </section>
                        </>
                      ) : (
                        <>
                          <section aria-label="Sự kiện đã chọn" className="border-b border-[#E2DED5] pb-6">
                            <AppLink
                              to={'/chi-tiet-su-kien?slug=' + encodeURIComponent(c.event.slug)}
                              className="break-words text-xl font-extrabold leading-snug text-[#20252B] hover:text-[#A93624] sm:text-2xl"
                            >
                              {c.event.title}
                            </AppLink>
                            {c.show && <ShowInformation show={c.show} stacked />}
                          </section>
                          <BuyerFields customer={c.customer} onChange={c.setCustomer} />
                        </>
                      )}
                    </div>
                    <CheckoutFooter checkout={c} />
                  </fieldset>
                </form>
                {c.uncertain && (
                  <button type="button" className={buttonClass} disabled={c.busy} onClick={() => c.submit()}>
                    Kiểm tra lại đơn
                  </button>
                )}
              </>
            )
          )}
        </div>
      </main>
      <Footer variant="thanh_toan" />
    </PageShell>
  );
}
