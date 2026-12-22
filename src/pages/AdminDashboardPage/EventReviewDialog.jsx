import { useState } from 'react';
import {
  AdminDate,
  AdminMoney,
  AdminDialog,
  AdminFeedback,
  AdminField,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { reviewEvent } from '../../services/adminEvents.js';
import './EventReview.css';

import { statuses } from './eventReviewStatus.js';

export function EventStatus({ value }) {
  return (
    <span className="review-status" data-state={value}>
      {statuses[value] || value}
    </span>
  );
}
const reasons = [
  'Hình ảnh không phù hợp',
  'Thông tin sự kiện chưa đầy đủ',
  'Thời gian tổ chức không hợp lệ',
  'Thông tin vé chưa hợp lý',
  'Nội dung vi phạm quy định nền tảng',
];
const tabs = ['Giới thiệu', 'Suất diễn & vé', 'Lịch sử'];
function Photo({ url, label }) {
  const [failed, setFailed] = useState(false);
  if (!url || failed)
    return (
      <p className="admin-muted">
        {label} · {failed ? 'Không tải được ảnh' : 'Chưa cung cấp'}
      </p>
    );
  return (
    <a
      className="review-photo"
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={'Mở ảnh gốc: ' + label}
    >
      <img alt={label} src={url} onError={() => setFailed(true)} />
    </a>
  );
}
function Show({ show }) {
  return (
    <details open className="review-card">
      <summary>
        {show.name} · {quantity(show)} vé
      </summary>
      <p>
        <AdminDate value={show.startsAt} /> – <AdminDate value={show.endsAt} />
      </p>
      <p>
        {[show.venue, show.address].filter(Boolean).join(' · ') || 'Chưa có địa điểm'}
        {show.capacity > 0 && ' · Sức chứa ' + show.capacity}
      </p>
      {show.ticketTypes.length ? (
        <div className="admin-table-scroll">
          <table aria-label={'Vé ' + show.name}>
            <thead>
              <tr>
                {['Loại vé', 'Giá vé', 'Số lượng', 'Mở bán', 'Kết thúc bán'].map((label) => (
                  <th key={label}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {show.ticketTypes.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td>
                    <AdminMoney value={t.price} />
                  </td>
                  <td>{t.totalQuantity}</td>
                  <td>
                    <AdminDate value={t.saleStartsAt} />
                  </td>
                  <td>
                    <AdminDate value={t.saleEndsAt} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>Chưa có loại vé.</p>
      )}
    </details>
  );
}
function quantity(show) {
  return show.ticketTypes.reduce((n, t) => n + t.totalQuantity, 0);
}
function warnings(event, shows, now) {
  const result = [];
  const add = (message) => result.push(message);
  if (!event.thumbnailUrl) add('Thiếu ảnh bìa');
  if (!event.descriptionUrl) add('Thiếu ảnh giới thiệu');
  if (!shows.length) add('Chưa có suất diễn');
  if (event.status === 'COMPLETED' || Date.parse(event.endsAt) <= now) add('Sự kiện đã kết thúc');
  else if (Date.parse(event.startsAt) >= now && Date.parse(event.startsAt) - now <= 86400000)
    add('Sự kiện bắt đầu trong 24 giờ tới');
  shows.forEach((s, i) => {
    const flag = (msg) => add(s.name + ' · ' + msg);
    if (!s.venue || !s.address) flag('Thiếu địa điểm hoặc địa chỉ');
    if (!s.ticketTypes.length) flag('Chưa có loại vé');
    if (s.capacity > 0 && quantity(s) > s.capacity) flag('Số vé vượt sức chứa');
    if (Date.parse(s.startsAt) >= Date.parse(s.endsAt)) flag('Kiểm tra thời gian diễn');
    if (
      s.ticketTypes.some(
        (t) =>
          !t.saleStartsAt ||
          !t.saleEndsAt ||
          Date.parse(t.saleStartsAt) >= Date.parse(t.saleEndsAt) ||
          Date.parse(t.saleEndsAt) > Date.parse(s.endsAt),
      )
    )
      flag('Kiểm tra thời gian bán vé');
    const other = shows
      .slice(0, i)
      .find(
        (o) =>
          s.venueId != null &&
          s.venueId === o.venueId &&
          Date.parse(s.startsAt) < Date.parse(o.endsAt) &&
          Date.parse(s.endsAt) > Date.parse(o.startsAt),
      );
    if (other) flag('Trùng giờ và địa điểm với ' + other.name);
  });
  return result;
}
function Profile({ data: { event, shows, history, organizer } }) {
  const [tab, setTab] = useState(0);
  const [now] = useState(Date.now);
  const notes = warnings(event, shows, now);
  const tickets = shows.flatMap((s) => s.ticketTypes);
  const prices = tickets.map((t) => Number(t.price));
  return (
    <div className="review-body">
      <section>
        <div className="review-row">
          <EventStatus value={event.status} /> #{event.id} · {event.categoryName}
        </div>
        <h2>{event.title}</h2>
        <p>
          <AdminDate value={event.startsAt} />
          {event.endsAt && (
            <>
              {' '}
              – <AdminDate value={event.endsAt} />
            </>
          )}
        </p>
        <p>
          {[
            ...new Set(shows.map((s) => [s.venue, s.address].filter(Boolean).join(', ')).filter(Boolean)),
          ].join(' • ')}
        </p>
        <div className="review-tabs">
          {tabs.map((label, i) => (
            <button type="button" key={label} aria-pressed={tab === i} onClick={() => setTab(i)}>
              {label}
            </button>
          ))}
        </div>
        {tab === 0 && (
          <>
            <Photo label="Ảnh bìa" url={event.thumbnailUrl} />
            <h3>Ảnh giới thiệu</h3>
            <Photo label="Ảnh giới thiệu sự kiện" url={event.descriptionUrl} />
          </>
        )}
        {tab === 1 &&
          (shows.length ? (
            shows.map((show) => <Show key={show.id} show={show} />)
          ) : (
            <p>Chưa có suất diễn.</p>
          ))}
        {tab === 2 &&
          (history.length ? (
            <ol className="review-log">
              {history.map((h, i) => (
                <li key={i}>
                  <EventStatus value={h.decision} /> <AdminDate value={h.createdAt} />
                  <p>
                    {h.actorName || 'Admin #' + h.actorId} · {h.reason}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p>Chưa có quyết định quản trị.</p>
          ))}
      </section>
      <aside>
        <div className="review-card">
          <h3>Ban tổ chức</h3>
          <strong>{event.organizerName}</strong>
          <p>{event.organizerEmail}</p>
          {organizer && (
            <>
              <p>{organizer.phone || 'Chưa có số điện thoại'}</p>
              <p>
                Tham gia từ <AdminDate value={organizer.joinedAt} />
              </p>
              <p className="admin-muted">Các sự kiện khác của BTC</p>
              <p>
                {organizer.completed} đã kết thúc · {organizer.cancelled} đã hủy · {organizer.rejected} bị từ
                chối
              </p>
            </>
          )}
        </div>
        <div className="review-card">
          <h3>Kiểm tra hồ sơ</h3>
          {notes.length ? (
            <ul>
              {notes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          ) : (
            <p>Không phát hiện bất thường qua kiểm tra sơ bộ.</p>
          )}
          {event.updatedAt && (
            <p className="admin-muted">
              Cập nhật lần cuối · <AdminDate value={event.updatedAt} />
            </p>
          )}
        </div>
        <div className="review-card">
          <h3>Quy mô sự kiện</h3>
          <dl>
            {[
              ['Suất diễn', shows.length],
              ['Loại vé theo suất', tickets.length],
              ['Tổng số vé', shows.reduce((n, s) => n + quantity(s), 0).toLocaleString('vi-VN')],
              ['Giá thấp nhất', prices.length ? <AdminMoney value={Math.min(...prices)} /> : '—'],
            ].map(([key, val]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>
    </div>
  );
}
function Decision({ decision, onBack, onSubmit, busy, error, reload, title }) {
  const [reason, setReason] = useState('');
  const approve = decision === 'PUBLISHED';
  return (
    <form
      className="review-decision"
      onSubmit={(e) => {
        e.preventDefault();
        if (reason.trim()) onSubmit(reason.trim());
      }}
    >
      <fieldset disabled={busy}>
        <h3>
          {approve ? 'Phê duyệt và xuất bản' : 'Từ chối'} · {title}
        </h3>
        {!approve && (
          <AdminField label="Lý do thường gặp">
            <select defaultValue="" onChange={(e) => setReason(e.target.value)}>
              <option value="">Lý do khác</option>
              {reasons.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </AdminField>
        )}
        <AdminField label="Lý do xử lý">
          <textarea
            required
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </AdminField>
        <AdminFeedback error={error} />
        <div className="admin-actions">
          <button className="secondary" type="button" onClick={onBack}>
            Quay lại
          </button>
          <button type="button" className="secondary" onClick={reload}>
            Tải lại hồ sơ
          </button>
          <button type="submit" className={approve ? '' : 'danger'} disabled={!reason.trim() || busy}>
            {busy ? 'Đang xử lý...' : 'Xác nhận quyết định'}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
export default function EventReviewDialog({ id, onClose, onSaved }) {
  const resource = useAdminResource('/api/admin/events/' + id);
  const action = useAdminAction();
  const [decision, setDecision] = useState(null);
  const [showError, setShowError] = useState(false);
  async function submit(reason) {
    setShowError(true);
    const result = await action.run(() => reviewEvent(id, { decision, reason }));
    if (result.ok) {
      onSaved();
      onClose();
    }
  }
  const data = resource.data;
  return (
    <AdminDialog title="Chi tiết và duyệt sự kiện" busy={action.busy} onClose={onClose}>
      <div className="review-shell">
        <AdminFeedback {...resource} retry={resource.reload} />
        {data &&
          (decision && data.event.status === 'PENDING_REVIEW' ? (
            <Decision
              decision={decision}
              title={data.event.title}
              busy={action.busy}
              error={showError ? action.error : null}
              onSubmit={submit}
              onBack={() => {
                setShowError(false);
                setDecision(null);
              }}
              reload={() => {
                setShowError(false);
                setDecision(null);
                resource.reload();
              }}
            />
          ) : (
            <>
              <Profile data={data} />
              <footer>
                <button type="button" className="secondary" onClick={onClose}>
                  Đóng
                </button>
                {data.event.status === 'PENDING_REVIEW' && (
                  <>
                    <button type="button" className="secondary" onClick={resource.reload}>
                      Tải lại hồ sơ
                    </button>
                    <button type="button" className="danger" onClick={() => setDecision('REJECTED')}>
                      Từ chối
                    </button>
                    <button type="button" onClick={() => setDecision('PUBLISHED')}>
                      Phê duyệt
                    </button>
                  </>
                )}
              </footer>
            </>
          ))}
      </div>
    </AdminDialog>
  );
}
