import { useState } from 'react';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminPagination,
  AdminDialog,
  AdminDate,
  AdminMoney,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import { adminQuery } from '../../services/adminApi.js';

function TransactionDialog({ id, onClose }) {
  const resource = useAdminResource(`/api/admin/transactions/${id}`);
  return (
    <AdminDialog title="Chi tiết giao dịch" onClose={onClose}>
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && (
        <>
          <p>
            <strong>{resource.data.transaction.transactionCode}</strong> ·{' '}
            {resource.data.transaction.status}
          </p>
          <p>
            Đơn {resource.data.transaction.bookingCode} · {resource.data.transaction.bookingStatus}
          </p>
          <p>
            {resource.data.transaction.customerName} · {resource.data.transaction.customerEmail}
          </p>
          <p>
            {resource.data.transaction.method} ·{' '}
            <AdminMoney value={resource.data.transaction.amount} /> ·{' '}
            <AdminDate value={resource.data.transaction.paymentTime} />
          </p>
          <p className="admin-muted">
            Mã cổng thanh toán: {resource.data.transaction.gatewayTransactionId || 'Chưa có'}
          </p>
          <div className="admin-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Sự kiện / Loại vé</th>
                  <th>Số lượng</th>
                  <th>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {resource.data.items.map((item, index) => (
                  <tr key={index}>
                    <td>
                      {item.eventTitle}
                      <br />
                      {item.ticketType}
                    </td>
                    <td>{item.quantity}</td>
                    <td>
                      <AdminMoney value={item.subtotal} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminDialog>
  );
}
export default function LiveTransactions() {
  const [filters, setFilters] = useState({ q: '', status: '', method: '', from: '', to: '' });
  const [query, setQuery] = useState(filters);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const resource = useAdminResource(
    '/api/admin/transactions?' + adminQuery({ ...query, page, size: 10 }),
  );
  const set = (key, value) => setFilters({ ...filters, [key]: value });
  return (
    <AdminPanel id="live-transactions" title="Giao dịch hệ thống">
      <form
        className="admin-toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(0);
          setQuery({ ...filters });
        }}
      >
        <AdminField label="Mã giao dịch hoặc đơn">
          <input
            value={filters.q}
            maxLength={160}
            onChange={(event) => set('q', event.target.value)}
          />
        </AdminField>
        <AdminField label="Trạng thái thanh toán">
          <select value={filters.status} onChange={(event) => set('status', event.target.value)}>
            <option value="">Tất cả</option>
            {['PENDING', 'SUCCESS', 'FAILED'].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </AdminField>
        <AdminField label="Cổng thanh toán">
          <input
            value={filters.method}
            maxLength={30}
            placeholder="VNPAY"
            onChange={(event) => set('method', event.target.value)}
          />
        </AdminField>
        <AdminField label="Từ ngày thanh toán">
          <input
            type="date"
            value={filters.from}
            onChange={(event) => set('from', event.target.value)}
          />
        </AdminField>
        <AdminField label="Đến ngày thanh toán">
          <input
            type="date"
            value={filters.to}
            onChange={(event) => set('to', event.target.value)}
          />
        </AdminField>
        <button type="submit">Lọc giao dịch</button>
      </form>
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && (
        <>
          <div className="admin-table-scroll">
            <table aria-label="Giao dịch hệ thống">
              <thead>
                <tr>
                  <th>Mã giao dịch</th>
                  <th>Khách hàng</th>
                  <th>Cổng</th>
                  <th>Số tiền</th>
                  <th>Trạng thái</th>
                  <th>Thời gian</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {resource.data.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.transactionCode}
                      <small>{item.bookingCode}</small>
                    </td>
                    <td>
                      {item.customerName}
                      <small>{item.customerEmail}</small>
                    </td>
                    <td>{item.method}</td>
                    <td>
                      <AdminMoney value={item.amount} />
                    </td>
                    <td>{item.status}</td>
                    <td>
                      <AdminDate value={item.paymentTime} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => setSelected(item.id)}
                      >
                        Chi tiết
                      </button>
                    </td>
                  </tr>
                ))}
                {!resource.data.items.length && (
                  <tr>
                    <td colSpan={7}>Không có giao dịch phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination data={resource.data} page={page} onChange={setPage} />
        </>
      )}
      <p className="admin-muted">
        Tra cứu kết quả do luồng thanh toán ghi nhận. Khi lọc theo ngày, giao dịch chưa có thời điểm
        thanh toán sẽ không được tính trong khoảng ngày.
      </p>
      {selected && <TransactionDialog id={selected} onClose={() => setSelected(null)} />}
    </AdminPanel>
  );
}
