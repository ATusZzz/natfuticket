import { useState } from 'react';
import AdminModulePage from './AdminModulePage.jsx';
import PayoutDialog from './PayoutDialog.jsx';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminMoney,
  AdminMetric,
  AdminDate,
  AdminPagination,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { adminQuery } from '../../services/adminApi.js';
import { payoutsPath, exportPayouts } from '../../services/adminPayouts.js';
import './AdminPayoutPage.css';

const statuses = {
  READY: 'Có thể lập phiếu',
  BLOCKED: 'Chưa đủ điều kiện',
  PENDING: 'Chờ thanh toán',
  PROCESSING: 'Đang xử lý',
  REJECTED: 'Đã từ chối',
  COMPLETED: 'Đã thanh toán',
};
const tabs = { '': 'Tất cả', CANDIDATE: 'Chờ đối soát', OPEN: 'Phiếu thanh toán', COMPLETED: 'Lịch sử' };
const initial = { q: '', from: '', to: '', status: '' };

export default function AdminPayoutPage() {
  const [filters, setFilters] = useState(initial);
  const [query, setQuery] = useState(initial);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const resource = useAdminResource(payoutsPath + '?' + adminQuery({ ...query, page, size: 10 }));
  const csv = useAdminAction();
  const { results, pending, processing, completed, blocked } = resource.data || {};
  function apply(next) {
    setPage(0);
    setQuery(next);
    setFilters(next);
  }
  function field(name) {
    return { value: filters[name], onChange: (e) => setFilters({ ...filters, [name]: e.target.value }) };
  }
  return (
    <AdminModulePage
      activeVariant="doi_soat_thanh_toan"
      title="Đối soát & thanh toán"
      actions={
        <div className="payout-buttons">
          <button type="button" onClick={resource.reload} disabled={resource.loading}>
            Làm mới
          </button>
          <button
            type="button"
            disabled={!results?.total || csv.busy}
            onClick={() => csv.run(() => exportPayouts(query), '')}
          >
            Xuất CSV
          </button>
        </div>
      }
    >
      <AdminFeedback {...csv} />
      {results && (
        <div className="payout-metrics">
          <AdminMetric icon="schedule" label="Chờ thanh toán" amount={pending} />
          <AdminMetric icon="sync" label="Đang xử lý" amount={processing} />
          <AdminMetric icon="account_balance" label="Đã thanh toán" amount={completed} />
          <AdminMetric icon="fact_check" label="Cần kiểm tra" count={blocked} />
        </div>
      )}
      <AdminPanel>
        <div className="payout-buttons">
          {Object.entries(tabs).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={query.status === key}
              className={query.status === key ? '' : 'secondary'}
              onClick={() => apply({ ...query, status: key })}
            >
              {label}
            </button>
          ))}
        </div>
        <form
          className="admin-toolbar"
          onSubmit={(e) => {
            e.preventDefault();
            apply(filters);
          }}
        >
          <AdminField label="Tìm kiếm">
            <input {...field('q')} maxLength={160} placeholder="Sự kiện, BTC, mã phiếu…" />
          </AdminField>
          <AdminField label="Trạng thái">
            <select {...field('status')}>
              {Object.entries({ ...tabs, ...statuses }).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Kết thúc từ ngày">
            <input type="date" {...field('from')} />
          </AdminField>
          <AdminField label="Đến ngày">
            <input type="date" {...field('to')} />
          </AdminField>
          <button>Lọc</button>
          <button type="button" className="secondary" onClick={() => apply(initial)}>
            Đặt lại
          </button>
        </form>
        <AdminFeedback {...resource} retry={resource.reload} />
        {results &&
          (results.total === 0 ? (
            <p className="admin-muted">Không có sự kiện phù hợp.</p>
          ) : (
            <>
              <div className="admin-table-scroll">
                <table className="payout-table">
                  <thead>
                    <tr>
                      <th>Sự kiện / BTC</th>
                      <th>Kết thúc</th>
                      <th>Mã phiếu</th>
                      <th>Tiền BTC</th>
                      <th>Trạng thái</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.items.map((row) => (
                      <tr key={row.eventId}>
                        <td>
                          <strong>{row.eventName}</strong>
                          <br />
                          {row.organizerName}
                        </td>
                        <td>
                          <AdminDate value={row.endedAt} />
                        </td>
                        <td>{row.payoutCode || '—'}</td>
                        <td>
                          <AdminMoney value={row.netAmount} />
                        </td>
                        <td>
                          <span className="payout-status" data-state={row.status}>
                            {statuses[row.status]}
                          </span>
                        </td>
                        <td>
                          <button className="secondary" onClick={() => setSelected(row.eventId)}>
                            Chi tiết
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <AdminPagination data={results} page={results.page} onChange={setPage} />
            </>
          ))}
      </AdminPanel>
      {selected && (
        <PayoutDialog
          eventId={selected}
          statuses={statuses}
          onClose={() => setSelected(null)}
          refresh={resource.reload}
        />
      )}
    </AdminModulePage>
  );
}
