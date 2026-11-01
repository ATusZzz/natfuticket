export default function LiveTransactions() {
  return (
    <section
      id="live-transactions"
      aria-labelledby="live-transactions-title"
      className="flex flex-col gap-4 rounded-xl border border-[#222f43] bg-[#0c1322] p-4 shadow-sm lg:p-6"
    >
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 id="live-transactions-title" className="text-base font-bold text-slate-100 lg:text-lg">
            Giao dịch
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Khu vực giao diện quản lý giao dịch; chưa kết nối dữ liệu thanh toán.
          </p>
        </div>
        <span className="w-fit rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200">
          Chưa có dữ liệu
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#1e293b]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#222f43] bg-[#070e1d]/50 text-left uppercase text-slate-400">
              <th className="px-3 py-3">Mã giao dịch</th>
              <th className="px-3 py-3">Khách hàng</th>
              <th className="px-3 py-3">Đơn đặt vé</th>
              <th className="px-3 py-3">Cổng thanh toán</th>
              <th className="px-3 py-3 text-right">Số tiền</th>
              <th className="px-3 py-3 text-center">Trạng thái</th>
              <th className="px-3 py-3 text-right">Thời gian</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={7} className="px-4 py-12 text-center">
                <p className="font-semibold text-slate-200">Chưa có giao dịch để hiển thị</p>
                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Bản demo không tạo giao dịch hoặc mô phỏng kết quả thanh toán. Bảng sẽ hiển thị dữ liệu
                  khi được nối với Backend.
                </p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
