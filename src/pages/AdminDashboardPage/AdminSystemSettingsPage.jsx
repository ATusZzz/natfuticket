import { useEffect, useState } from 'react';
import AdminModulePage from './AdminModulePage.jsx';
import { AdminPanel, AdminField, AdminFeedback } from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { saveSettings } from '../../services/adminSettings.js';

const FIELDS = [
  ['ticketHoldMinutes', 'Thời gian giữ vé (phút)', 'number', 5, 60],
  ['maxTicketsPerOrder', 'Số vé tối đa mỗi đơn', 'number', 1, 20],
  ['platformFeePercent', 'Phí nền tảng (%)', 'number', 0, 30],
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
      ...Object.fromEntries(FIELDS.map(([key]) => [key, form[key]])),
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
  return (
    <AdminModulePage activeVariant="cau_hinh_he_thong" title="Cấu hình hệ thống">
      <AdminPanel title="Tham số vận hành">
        <AdminFeedback {...resource} retry={resource.reload} />
        <AdminFeedback {...action} />
        {form && !resource.loading && (
          <form onSubmit={submit}>
            <fieldset disabled={action.busy}>
              <div className="admin-grid">
                {FIELDS.map(([key, label, type, min, max]) => (
                  <AdminField key={key} label={label}>
                    <input
                      type={type}
                      required
                      min={min}
                      max={max}
                      step={key === 'platformFeePercent' ? '0.01' : undefined}
                      maxLength={
                        key === 'platformName'
                          ? 150
                          : key === 'supportEmail'
                            ? 254
                            : key === 'supportPhone'
                              ? 20
                              : undefined
                      }
                      value={form[key]}
                      onChange={(event) =>
                        setForm({
                          ...form,
                          [key]:
                            type === 'number' ? Number(event.target.value) : event.target.value,
                        })
                      }
                    />
                  </AdminField>
                ))}
              </div>
              <section aria-label="Yêu cầu hoàn tiền của khách hàng">
                <h3>Yêu cầu hoàn tiền của khách hàng (chỉ đọc)</h3>
                <div className="admin-grid">
                  <AdminField label="Thời hạn yêu cầu hoàn tiền (giờ)">
                    <input type="number" readOnly value={snapshot.refundDeadlineHours} />
                  </AdminField>
                  <label>
                    <input type="checkbox" checked={snapshot.enableRefunds} disabled />{' '}
                    Cho phép khách hàng yêu cầu hoàn tiền
                  </label>
                </div>
                <p className="admin-muted">
                  Các giá trị này chưa áp dụng cho yêu cầu hoàn vé của khách hàng. Hệ thống vẫn xử lý
                  hoàn tiền tự động khi hủy sự kiện hoặc thanh toán trùng.
                </p>
              </section>
              <div className="admin-actions">
                <label>
                  <input
                    type="checkbox"
                    checked={form.maintenanceMode}
                    onChange={(event) =>
                      setForm({ ...form, maintenanceMode: event.target.checked })
                    }
                  />{' '}
                  Bật chế độ bảo trì
                </label>
              </div>
              <AdminField label="Lý do cập nhật">
                <textarea
                  required
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              </AdminField>
              <p className="admin-muted">
                Thay đổi cấu hình không làm thay đổi dữ liệu giao dịch đã ghi nhận.
              </p>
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
                <button type="button" className="secondary" onClick={resource.reload}>
                  Tải cấu hình mới nhất
                </button>
              </div>
            </fieldset>
          </form>
        )}
      </AdminPanel>
    </AdminModulePage>
  );
}
