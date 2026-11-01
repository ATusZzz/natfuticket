import Icon from '../../components/common/Icon.jsx';
import { demoTransactions } from '../../services/mockAccountService.js';

const STATUS_MAP = {
  SUCCESS: { label: 'Thành công', style: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  PENDING: { label: 'Đang xử lý', style: 'border-amber-200 bg-amber-50 text-amber-800' },
  FAILED: { label: 'Thất bại', style: 'border-rose-200 bg-rose-50 text-rose-800' },
};

const METHOD_ICON = {
  VNPAY: 'payments',
  MoMo: 'account_balance_wallet',
  ZaloPay: 'account_balance_wallet',
};

function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date(value));
}

export default function TransactionsPanel() {
  const transactions = demoTransactions;
  return (
    <section aria-labelledby="transactions-title">
      <div className="rounded-[28px] border border-[#E7E2D8] bg-white p-5 shadow-[0_10px_36px_rgba(36,39,44,0.06)] sm:p-7 lg:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A93624]">Tài khoản</p>
        <h2 id="transactions-title" className="mt-1 text-2xl font-extrabold tracking-tight text-[#20252B] sm:text-3xl">
          Lịch sử giao dịch
        </h2>
        <p className="mt-1 text-sm text-[#68727C]">
          Theo dõi thanh toán và thông tin hoàn tiền liên quan đến các đơn đặt vé.
        </p>

        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#F0D7A0] bg-[#FFF8E9] px-4 py-3.5 text-sm leading-6 text-[#634B1D]" role="note">
          <Icon className="mt-0.5 shrink-0 text-[20px]" aria-hidden="true">info</Icon>
          <p>
            <strong className="font-bold">Dữ liệu minh họa.</strong> Các giao dịch dưới đây không phát sinh từ thanh toán thật và không đại diện trạng thái hệ thống hiện tại.
          </p>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E7E2D8]">
          <table className="w-full min-w-[640px] text-sm" aria-label="Danh sách giao dịch">
            <thead className="bg-[#F6F4EF] text-xs font-semibold uppercase tracking-wide text-[#68727C]">
              <tr>
                <th className="px-4 py-3.5 text-left">Mã giao dịch</th>
                <th className="px-4 py-3.5 text-left">Sự kiện</th>
                <th className="px-4 py-3.5 text-left">Phương thức</th>
                <th className="px-4 py-3.5 text-right">Số tiền</th>
                <th className="px-4 py-3.5 text-left">Thời gian</th>
                <th className="px-4 py-3.5 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE2]">
              {transactions.map((txn) => {
                const st = STATUS_MAP[txn.status] ?? STATUS_MAP.PENDING;
                return (
                  <>
                    <tr key={txn.id} className="bg-white transition-colors hover:bg-[#FCFBF9]">
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-semibold text-[#20252B]">
                          {txn.transactionCode}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-[#68727C]">
                          {txn.gatewayCode}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="line-clamp-1 max-w-[200px] font-medium text-[#20252B]">
                          {txn.eventTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[#68727C]">{txn.bookingCode}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="flex items-center gap-1.5 text-[#414A52]">
                          <Icon
                            className="material-symbols-outlined shrink-0 text-[16px] text-[#C94932]"
                            aria-hidden="true"
                          >
                            {METHOD_ICON[txn.method] ?? 'payments'}
                          </Icon>
                          {txn.method}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-bold text-[#20252B]">
                        {formatVND(txn.amount)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#68727C]">
                        {formatDateTime(txn.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${st.style}`}>
                          {st.label}
                        </span>
                      </td>
                    </tr>

                    {/* Hoàn tiền – nếu có */}
                    {txn.refund && (
                      <tr key={`${txn.id}-refund`} className="bg-sky-50/60">
                        <td colSpan={2} className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700">
                            <Icon className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              undo
                            </Icon>
                            Hoàn tiền liên kết
                          </span>
                        </td>
                        <td className="px-4 py-2.5" />
                        <td className="px-4 py-2.5 text-right text-xs font-bold text-sky-700">
                          - {formatVND(txn.refund.amount)}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-[#68727C]">
                          {formatDateTime(txn.refund.refundedAt)}
                        </td>
                        <td className="px-4 py-2.5 text-center">
                          <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800">
                            Đã hoàn
                          </span>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
