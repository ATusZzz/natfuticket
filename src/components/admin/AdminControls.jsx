import { useEffect, useRef } from 'react';
import Icon from '../common/Icon.jsx';
const fieldLabels = {
  reason: 'Lý do',
  version: 'Phiên bản dữ liệu',
  title: 'Tiêu đề',
  imageUrl: 'Ảnh',
  targetUrl: 'Liên kết',
  ticketHoldMinutes: 'Thời gian giữ vé',
  maxTicketsPerOrder: 'Số vé mỗi đơn',
  platformFeePercent: 'Phí nền tảng',
  refundDeadlineHours: 'Thời hạn hoàn tiền',
  platformName: 'Tên nền tảng',
  supportEmail: 'Email hỗ trợ',
  supportPhone: 'Số điện thoại',
  active: 'Trạng thái',
  role: 'Vai trò',
  sortOrder: 'Thứ tự',
  file: 'Ảnh tải lên',
};

export function AdminPanel({ title, children, ...props }) {
  return (
    <section className="admin-panel" {...props}>
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
export function AdminField({ label, children }) {
  return (
    <label className="admin-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function AdminFeedback({ loading, error, notice, retry }) {
  return (
    <>
      {loading && (
        <p role="status" className="admin-notice">
          Đang tải dữ liệu...
        </p>
      )}
      {error && (
        <div role="alert" className="admin-error">
          <p>
            {error.status === 401
              ? 'Phiên đăng nhập hết hiệu lực. Vui lòng đăng nhập lại.'
              : error.message}
          </p>
          {error.validationErrors && (
            <ul>
              {Object.entries(error.validationErrors).map(([field, value]) => (
                <li key={field}>
                  {fieldLabels[field] || field}: {value}
                </li>
              ))}
            </ul>
          )}
          {retry && (
            <button type="button" onClick={retry}>
              Tải lại
            </button>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="admin-success">
          {notice}
        </p>
      )}
    </>
  );
}
export function AdminPagination({ data, page, onChange }) {
  if (!data) return null;
  return (
    <div className="admin-pagination">
      <span>
        {data.total} kết quả · Trang {page + 1}
      </span>
      <button type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>
        Trang trước
      </button>
      <button type="button" disabled={!data.hasMore} onClick={() => onChange(page + 1)}>
        Trang sau
      </button>
    </div>
  );
}
export function AdminDialog({ title, onClose, busy, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="admin-dialog"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="admin-dialog-title">
        <h2>{title}</h2>
        <button type="button" disabled={busy} onClick={onClose} aria-label="Đóng hộp thoại">
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function AdminMetric({ icon, label, amount, count }) {
  return (
    <div className="admin-metric">
      <Icon className="admin-metric-icon" aria-hidden="true">
        {icon}
      </Icon>
      <span className="admin-metric-label">{label}</span>
      <strong>{count ?? <AdminMoney value={amount} />}</strong>
    </div>
  );
}
export function AdminMoney({ value }) {
  return (
    <>
      {new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 2,
      }).format(value ?? 0)}
    </>
  );
}
export function AdminDate({ value }) {
  return (
    <>
      {value
        ? new Intl.DateTimeFormat('vi-VN', {
            dateStyle: 'short',
            timeStyle: 'short',
            timeZone: 'Asia/Ho_Chi_Minh',
          }).format(new Date(value))
        : '—'}
    </>
  );
}
