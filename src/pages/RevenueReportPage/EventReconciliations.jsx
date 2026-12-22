import { useState } from 'react';
import { AdminMoney, AdminPagination, AdminPanel } from '../../components/admin/AdminControls.jsx';
import Icon from '../../components/common/Icon.jsx';

const statuses = {
  WAITING_EVENT_END: 'Chờ kết thúc',
  PENDING_PAYOUT: 'Chờ thanh toán',
  SETTLED: 'Cân bằng trong kỳ',
  NEGATIVE_BALANCE: 'Chênh lệch âm',
  CANCELLED: 'Đã hủy',
};
const pageSize = 10;
const moneyColumns = {
  netGmv: 'Net GMV',
  platformRevenue: 'Doanh thu nền tảng',
  paidToOrganizer: 'Đã chuyển Organizer',
  pendingPayout: 'Chênh lệch trong kỳ',
};

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

export default function EventReconciliations({ events = [] }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const term = normalize(search.trim());
  const results = events.filter(
    (row) =>
      (!status || row.status === status) &&
      (!term || normalize(row.eventName).includes(term) || normalize(row.organizerName).includes(term)),
  );
  const start = page * pageSize;

  return (
    <AdminPanel className="admin-panel report-events">
      <div className="report-event-heading">
        <h2>Doanh thu &amp; Đối soát theo sự kiện</h2>
        <div className="report-event-filters">
          <label>
            <Icon aria-hidden="true">search</Icon>
            <input
              aria-label="Tìm theo tên sự kiện hoặc Organizer"
              type="search"
              placeholder="Tìm sự kiện hoặc Organizer"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
            />
          </label>
          <select
            aria-label="Trạng thái đối soát"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(statuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {(term || status) && (
        <p className="admin-muted">Bộ lọc chỉ áp dụng cho bảng. Các chỉ số phía trên vẫn tính trên toàn kỳ.</p>
      )}
      {!results.length ? (
        <p role="status" className="admin-notice">
          {events.length
            ? 'Không tìm thấy sự kiện phù hợp với bộ lọc.'
            : 'Không có thanh toán, phí hoặc khoản chuyển tiền trong kỳ.'}
        </p>
      ) : (
        <div className="admin-table-scroll">
          <table aria-label="Doanh thu & Đối soát theo sự kiện">
            <thead>
              <tr>
                <th>Tên sự kiện &amp; Organizer</th>
                <th>Số vé bán</th>
                {Object.entries(moneyColumns).map(([key, label]) => (
                  <th key={key}>{label}</th>
                ))}
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {results.slice(start, start + pageSize).map((row) => (
                <tr key={row.eventId}>
                  <td>
                    <strong>{row.eventName}</strong>
                    <small>{row.organizerName}</small>
                  </td>
                  <td data-label="Số vé bán">{row.ticketsSold.toLocaleString('vi-VN')}</td>
                  {Object.entries(moneyColumns).map(([key, label]) => (
                    <td key={key} data-label={label}>
                      <AdminMoney value={row[key]} />
                    </td>
                  ))}
                  <td data-label="Trạng thái">
                    <span className="report-status" data-status={row.status}>
                      {statuses[row.status] ?? row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {results.length > pageSize && (
        <AdminPagination
          data={{ total: results.length, hasMore: start + pageSize < results.length }}
          page={page}
          onChange={setPage}
        />
      )}
    </AdminPanel>
  );
}
