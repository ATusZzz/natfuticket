import { useEffect, useState } from 'react';
import AdminModulePage from './AdminModulePage.jsx';
import { AdminPanel, AdminField, AdminFeedback } from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { saveSettings } from '../../services/adminSettings.js';
import './AdminSystemSettingsPage.css';

const OPERATIONS = [
  ['ticketHoldMinutes', 'Thời gian giữ vé (phút)', 'number', 5, 60],
  ['maxTicketsPerOrder', 'Số vé tối đa mỗi đơn', 'number', 1, 20],
  ['platformFeePercent', 'Phí nền tảng (%)', 'number', 0, 30],
];

const CONTACT = [
  ['platformName', 'Tên nền tảng', 'text'],
  ['supportEmail', 'Email hỗ trợ', 'email'],
  ['supportPhone', 'Hotline hỗ trợ', 'tel'],
];

export default function AdminSystemSettingsPage() {
  const resource = useAdminResource('/api/admin/settings');
  const action = useAdminAction();
  const [form, setForm] = useState(null);
  const [snapshot, setSnapshot] = useState(null);
  const [reason, setReason] = useState('');
  useEffect(() => {
    if (resource.data) {
      setForm(resource.data);
      setSnapshot(resource.data);
    }
  }, [resource.data]);
  async function submit(event) {
    event.preventDefault();
    const request = {
      ...Object.fromEntries(
        [...OPERATIONS, ...CONTACT].map(([key, , type]) => [
          key,
          type === 'number' ? Number(form[key]) : form[key],
        ]),
      ),
      maintenanceMode: form.maintenanceMode,
      version: snapshot.version,
      enableRefunds: snapshot.enableRefunds,
      refundDeadlineHours: snapshot.refundDeadlineHours,
      reason,
    };
    const result = await action.run(() => saveSettings(request));
    if (result.ok) {
      setForm(result.data);
      setSnapshot(result.data);
      setReason('');
    }
  }

  function fields(items) {
    return (
      <div className="settings-fields">
        {items.map(([key, label, type, min, max]) => (
          <AdminField key={key} label={label}>
            <input
              type={type}
              required
              min={min}
              max={max}
              step={key === 'platformFeePercent' ? '0.01' : undefined}
              maxLength={{ platformName: 150, supportEmail: 254, supportPhone: 20 }[key]}
              value={form[key]}
              onChange={(event) => setForm({ ...form, [key]: event.target.value })}
            />
          </AdminField>
        ))}
      </div>
    );
  }

  return (
    <AdminModulePage
      activeVariant="cau_hinh_he_thong"
      title="Cấu hình hệ thống"
      actions={
        <button
          type="button"
          disabled={resource.loading || action.busy}
          onClick={() => {
            setReason('');
            resource.reload();
          }}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            refresh
          </span>
          Tải cấu hình mới nhất
        </button>
      }
    >
      <AdminFeedback {...resource} retry={resource.reload} />
      {form && !resource.loading && !resource.error && (
        <form onSubmit={submit} className="admin-settings">
          <fieldset disabled={action.busy}>
            <AdminPanel title="Đặt vé và phí nền tảng">
              {fields(OPERATIONS)}
              <label className="settings-maintenance">
                <span>
                  <strong>Chế độ bảo trì</strong>
                  <small>
                    {form.maintenanceMode
                      ? 'Hạn chế truy cập khi lưu cấu hình'
                      : 'Hệ thống hoạt động bình thường'}
                  </small>
                </span>
                <input
                  type="checkbox"
                  aria-label="Bật chế độ bảo trì"
                  checked={form.maintenanceMode}
                  onChange={(event) => setForm({ ...form, maintenanceMode: event.target.checked })}
                />
              </label>
            </AdminPanel>
            <details
              className="admin-panel"
              onInvalidCapture={(event) => {
                event.currentTarget.open = true;
              }}
            >
              <summary>
                <span className="material-symbols-outlined" aria-hidden="true">
                  contact_support
                </span>
                <span>Thông tin liên hệ</span>
                <span className="material-symbols-outlined" aria-hidden="true">
                  expand_more
                </span>
              </summary>
              {fields(CONTACT)}
            </details>
            <AdminPanel>
              <AdminField label="Lý do cập nhật">
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  placeholder="Ví dụ: Tăng thời gian giữ vé lên 15 phút"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </AdminField>
              <AdminFeedback {...action} />
              <div className="admin-actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => {
                    setForm(snapshot);
                    setReason('');
                  }}
                >
                  Khôi phục giá trị đã tải
                </button>
                <button type="submit">{action.busy ? 'Đang lưu...' : 'Lưu cấu hình'}</button>
              </div>
            </AdminPanel>
          </fieldset>
        </form>
      )}
    </AdminModulePage>
  );
}
