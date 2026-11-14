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
import useAdminAction from '../../hooks/useAdminAction.js';
import { adminQuery } from '../../services/adminApi.js';
import { reviewEvent } from '../../services/adminEvents.js';

function EventReviewDialog({ id, onClose, onSaved }) {
  const resource = useAdminResource(`/api/admin/events/${id}`);
  const action = useAdminAction();
  const [decision, setDecision] = useState('PUBLISHED');
  const [reason, setReason] = useState('');
  async function submit(event) {
    event.preventDefault();
    const result = await action.run(() => reviewEvent(id, { decision, reason }));
    if (result.ok) {
      onSaved();
      onClose();
    }
  }
  return (
    <AdminDialog title="Chi tiết và duyệt sự kiện" busy={action.busy} onClose={onClose}>
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && (
        <>
          <h3>
            <strong>{resource.data.event.title}</strong>
          </h3>
          <p>
            {resource.data.event.organizerName} · {resource.data.event.organizerEmail}
          </p>
          <p className="admin-muted">
            {resource.data.event.categoryName} · {resource.data.event.status}
          </p>
          {resource.data.event.thumbnailUrl && (
            <img src={resource.data.event.thumbnailUrl} alt="Ảnh sự kiện" />
          )}
          {resource.data.event.descriptionUrl && (
            <p>
              <a href={resource.data.event.descriptionUrl} target="_blank" rel="noreferrer">
                Mở ảnh giới thiệu sự kiện
              </a>
            </p>
          )}
          {resource.data.shows.map((show) => (
            <div key={show.id}>
              <h3>
                <strong>{show.name}</strong>
              </h3>
              <p>
                <AdminDate value={show.startsAt} /> — <AdminDate value={show.endsAt} />
              </p>
              <p>
                {show.venue} · {show.address}
              </p>
              <ul>
                {show.ticketTypes.map((ticket) => (
                  <li key={ticket.id}>
                    {ticket.name}: <AdminMoney value={ticket.price} /> · {ticket.totalQuantity} vé
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {!resource.data.shows.length && <p className="admin-muted">Chưa có suất diễn.</p>}
          {resource.data.event.status === 'PENDING_REVIEW' && (
            <form onSubmit={submit}>
              <fieldset disabled={action.busy}>
                <AdminField label="Quyết định">
                  <select value={decision} onChange={(event) => setDecision(event.target.value)}>
                    <option value="PUBLISHED">Phê duyệt</option>
                    <option value="REJECTED">Từ chối</option>
                  </select>
                </AdminField>
                <AdminField label="Lý do xử lý">
                  <textarea
                    required
                    maxLength={500}
                    rows={3}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                  />
                </AdminField>
              </fieldset>
              <AdminFeedback error={action.error} />
              <div className="admin-actions">
                <button type="submit" disabled={action.busy}>
                  {action.busy ? 'Đang xử lý...' : 'Xác nhận quyết định'}
                </button>
                <button
                  type="button"
                  className="secondary"
                  disabled={action.busy}
                  onClick={resource.reload}
                >
                  Tải lại hồ sơ
                </button>
              </div>
            </form>
          )}
          <h3>
            <strong>Lịch sử xử lý</strong>
          </h3>
          {resource.data.history.length ? (
            <ul>
              {resource.data.history.map((entry, index) => (
                <li key={index}>
                  <AdminDate value={entry.createdAt} /> · Admin #{entry.actorId} · {entry.decision}:{' '}
                  {entry.reason}
                </li>
              ))}
            </ul>
          ) : (
            <p className="admin-muted">Chưa có quyết định quản trị.</p>
          )}
        </>
      )}
    </AdminDialog>
  );
}
export default function PendingApprovals({ onChanged }) {
  const [status, setStatus] = useState('PENDING_REVIEW');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState({ status: 'PENDING_REVIEW', q: '' });
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useAdminResource(
    '/api/admin/events?' + adminQuery({ ...query, page, size: 10 }),
  );
  return (
    <AdminPanel id="pending-approvals" title="Yêu cầu sự kiện">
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
            {['PENDING_REVIEW', 'DRAFT', 'PUBLISHED', 'REJECTED', 'CANCELLED', 'COMPLETED'].map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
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
                      <strong>{event.title}</strong>
                      <small>{event.categoryName}</small>
                    </td>
                    <td>{event.organizerName}</td>
                    <td>
                      <AdminDate value={event.startsAt} />
                    </td>
                    <td>{event.status}</td>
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
