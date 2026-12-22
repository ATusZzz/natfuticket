import { useState } from 'react';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminPagination,
  AdminDate,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import { statuses } from './eventReviewStatus.js';
import EventReviewDialog, { EventStatus } from './EventReviewDialog.jsx';
import { adminQuery } from '../../services/adminApi.js';

export default function PendingApprovals({ onChanged }) {
  const [status, setStatus] = useState('PENDING_REVIEW');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState({ status: 'PENDING_REVIEW', q: '' });
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useAdminResource('/api/admin/events?' + adminQuery({ ...query, page, size: 10 }));
  return (
    <AdminPanel id="pending-approvals" title="Yêu cầu sự kiện">
      <div className="review-tabs" role="group" aria-label="Lọc nhanh">
        {['PENDING_REVIEW', 'PUBLISHED', 'REJECTED', ''].map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={query.status === key}
            onClick={() => {
              setStatus(key);
              setPage(0);
              setQuery({ status: key, q });
            }}
          >
            {statuses[key]}
          </button>
        ))}
      </div>
      <form
        className="admin-toolbar"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(0);
          setQuery({ status, q });
        }}
      >
        <AdminField label="Tên sự kiện">
          <input value={q} maxLength={160} onChange={(event) => setQ(event.target.value)} />
        </AdminField>
        <AdminField label="Trạng thái sự kiện">
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Tất cả</option>
            {['PENDING_REVIEW', 'DRAFT', 'PUBLISHED', 'REJECTED', 'CANCELLED', 'COMPLETED'].map((value) => (
              <option key={value} value={value}>
                {statuses[value]}
              </option>
            ))}
          </select>
        </AdminField>
        <button type="submit">Lọc sự kiện</button>
        <button type="button" className="secondary" onClick={resource.reload}>
          Tải lại
        </button>
      </form>
      <AdminFeedback {...resource} notice={notice} retry={resource.reload} />
      {resource.data && (
        <>
          <div className="admin-table-scroll">
            <table aria-label="Sự kiện cần quản trị">
              <thead>
                <tr>
                  <th>Sự kiện</th>
                  <th>Ban tổ chức</th>
                  <th>Thời gian</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {resource.data.items.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <div className="review-row">
                        {event.thumbnailUrl && <img alt="" src={event.thumbnailUrl} />}
                        <div>
                          <strong>{event.title}</strong>
                          <small>{event.categoryName}</small>
                        </div>
                      </div>
                    </td>
                    <td>{event.organizerName}</td>
                    <td>
                      <AdminDate value={event.startsAt} />
                    </td>
                    <td>
                      <EventStatus value={event.status} />
                    </td>
                    <td>
                      <button type="button" onClick={() => setSelected(event.id)}>
                        Xem hồ sơ
                      </button>
                    </td>
                  </tr>
                ))}
                {!resource.data.items.length && (
                  <tr>
                    <td colSpan={5}>Không có sự kiện phù hợp.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <AdminPagination data={resource.data} page={page} onChange={setPage} />
        </>
      )}
      {selected && (
        <EventReviewDialog
          id={selected}
          onClose={() => setSelected(null)}
          onSaved={() => {
            resource.reload();
            onChanged?.();
            setNotice('Đã lưu quyết định duyệt sự kiện.');
          }}
        />
      )}
    </AdminPanel>
  );
}
