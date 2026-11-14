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
  ['refundDeadlineHours', 'Thời hạn yêu cầu hoàn tiền (giờ)', 'number', 0, 720],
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
    const request = Object.fromEntries(
      [...FIELDS.map(([key]) => key), 'version', 'enableRefunds', 'maintenanceMode'].map((key) => [
        key,
        form[key],
      ]),
    );
    const result = await action.run(() => saveSettings({ ...request, reason }));
    if (result.ok) {
      setForm(result.data);
      setSnapshot(result.data);
      setReason('');
    }
  }
  return (
    <AdminModulePage
      activeVariant="cau_hinh_he_thong"
      title="Cấu hình hệ thống"
      summary="Quản lý cấu hình vận hành được lưu trong database. Các thay đổi có kiểm tra phiên bản và lịch sử."
    >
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
              <div className="admin-actions">
                <label>
                  <input
                    type="checkbox"
                    checked={form.enableRefunds}
                    onChange={(event) => setForm({ ...form, enableRefunds: event.target.checked })}
                  />{' '}
                  Cho phép hoàn tiền
                </label>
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
                Lưu tham số vận hành dùng chung cho đặt vé, hoàn tiền và thông tin nền tảng. Các
                giao dịch đã ghi nhận giữ nguyên dữ liệu lịch sử.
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
