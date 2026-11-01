import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AdminModulePage from './AdminModulePage.jsx';

// ── Mock config data [43] Manage System Configuration ────────────────────────
const INITIAL_CONFIG = {
  // Vận hành chung
  ticketHoldMinutes: 15,
  maxTicketsPerOrder: 10,
  platformFeePercent: 5,
  enableRefunds: true,
  refundDeadlineHours: 48,
  // Thông tin nền tảng
  platformName: 'NATFU Ticket',
  supportEmail: 'support@natfu.ticket.vn',
  supportPhone: '1900 6868',
  maintenanceMode: false,
};

const CONFIG_GROUPS = [
  {
    id: 'booking',
    icon: 'confirmation_number',
    label: 'Đặt vé & Thanh toán',
    color: 'text-[#C94932] bg-[#FAE8E1]',
    fields: [
      { key: 'ticketHoldMinutes', label: 'Thời gian giữ vé (phút)', type: 'number', min: 5, max: 60, hint: 'Thời gian khách được giữ vé trước khi thanh toán.' },
      { key: 'maxTicketsPerOrder', label: 'Số vé tối đa mỗi đơn', type: 'number', min: 1, max: 20, hint: 'Giới hạn số lượng vé một người dùng có thể mua trong một giao dịch.' },
      { key: 'platformFeePercent', label: 'Phí nền tảng (%)', type: 'number', min: 0, max: 30, hint: 'Tỷ lệ phần trăm phí thu từ tổng doanh thu sự kiện.' },
    ],
  },
  {
    id: 'refund',
    icon: 'undo',
    label: 'Chính sách hoàn tiền',
    color: 'text-sky-700 bg-sky-50',
    fields: [
      { key: 'enableRefunds', label: 'Cho phép hoàn tiền', type: 'toggle', hint: 'Bật/tắt toàn bộ tính năng hoàn tiền trên hệ thống.' },
      { key: 'refundDeadlineHours', label: 'Thời hạn yêu cầu hoàn tiền (giờ)', type: 'number', min: 0, max: 720, hint: 'Số giờ tối đa từ khi đặt vé đến khi yêu cầu hoàn tiền còn hợp lệ.' },
    ],
  },
  {
    id: 'platform',
    icon: 'settings',
    label: 'Thông tin nền tảng',
    color: 'text-violet-700 bg-violet-50',
    fields: [
      { key: 'platformName', label: 'Tên nền tảng', type: 'text', hint: 'Tên hiển thị chính thức của nền tảng.' },
      { key: 'supportEmail', label: 'Email hỗ trợ', type: 'email', hint: 'Địa chỉ email nhận yêu cầu hỗ trợ từ khách hàng.' },
      { key: 'supportPhone', label: 'Hotline hỗ trợ', type: 'text', hint: 'Số điện thoại hỗ trợ hiển thị trên hệ thống.' },
      { key: 'maintenanceMode', label: 'Chế độ bảo trì', type: 'toggle', hint: 'Khi bật, người dùng thường không truy cập được hệ thống.' },
    ],
  },
];

function validate(config) {
  // Exception Flow [43]: nếu giá trị không hợp lệ
  const errors = {};
  if (config.ticketHoldMinutes < 5 || config.ticketHoldMinutes > 60)
    errors.ticketHoldMinutes = 'Giá trị phải từ 5 đến 60 phút.';
  if (config.maxTicketsPerOrder < 1 || config.maxTicketsPerOrder > 20)
    errors.maxTicketsPerOrder = 'Giá trị phải từ 1 đến 20 vé.';
  if (config.platformFeePercent < 0 || config.platformFeePercent > 30)
    errors.platformFeePercent = 'Phí nền tảng phải từ 0% đến 30%.';
  if (!config.platformName.trim())
    errors.platformName = 'Tên nền tảng không được để trống.';
  if (config.supportEmail && !/^[^@]+@[^@]+\.[^@]+$/.test(config.supportEmail))
    errors.supportEmail = 'Email không đúng định dạng.';
  return errors;
}

const inputBase =
  'h-10 w-full rounded-xl border border-[#E1DDD4] bg-[#F6F4EF] px-3 text-sm text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15 transition';

export default function AdminSystemSettingsPage() {
  const [config, setConfig] = useState(INITIAL_CONFIG);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  function handleChange(key, value) {
    setSaved(false);
    setErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });
    setConfig((prev) => ({ ...prev, [key]: value }));
  }

  function handleSave(e) {
    e.preventDefault();
    const errs = validate(config);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSaved(true);
    setErrors({});
  }

  function handleReset() {
    setConfig(INITIAL_CONFIG);
    setErrors({});
    setSaved(false);
  }

  return (
    <AdminModulePage
      activeVariant="cau_hinh_he_thong"
      title="Cấu hình hệ thống"
      summary="Quản lý các tham số vận hành chung như thời gian giữ vé, phí nền tảng và thông tin cấu hình được hệ thống cho phép. Sau khi lưu, tham số có hiệu lực ngay."
    >
      <form onSubmit={handleSave} noValidate className="space-y-4">
        {CONFIG_GROUPS.map((group) => (
          <section
            key={group.id}
            className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-sm"
            aria-labelledby={`group-${group.id}-title`}
          >
            {/* Group header */}
            <div className="flex items-center gap-3 border-b border-[#E7E2D8] px-5 py-4">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${group.color}`}>
                <Icon className="material-symbols-outlined text-[20px]" aria-hidden="true">{group.icon}</Icon>
              </span>
              <h3 id={`group-${group.id}-title`} className="text-base font-extrabold text-[#20252B]">
                {group.label}
              </h3>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
              {group.fields.map((field) => (
                <div key={field.key} className={field.type === 'toggle' ? 'sm:col-span-2' : ''}>
                  {field.type === 'toggle' ? (
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E7E2D8] bg-[#F6F4EF] px-4 py-3">
                      <div>
                        <p className="text-sm font-semibold text-[#20252B]">{field.label}</p>
                        <p className="mt-0.5 text-xs text-[#68727C]">{field.hint}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={config[field.key]}
                        aria-label={field.label}
                        onClick={() => handleChange(field.key, !config[field.key])}
                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C94932] ${
                          config[field.key] ? 'bg-[#C94932]' : 'bg-[#D1C9BC]'
                        }`}
                      >
                        <span
                          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                            config[field.key] ? 'translate-x-6' : 'translate-x-1'
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </label>
                  ) : (
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#414A52]">{field.label}</span>
                      <input
                        type={field.type}
                        value={config[field.key]}
                        min={field.min}
                        max={field.max}
                        onChange={(e) =>
                          handleChange(
                            field.key,
                            field.type === 'number' ? Number(e.target.value) : e.target.value,
                          )
                        }
                        className={`${inputBase} ${errors[field.key] ? 'border-rose-400 ring-2 ring-rose-200' : ''}`}
                        aria-describedby={errors[field.key] ? `err-${field.key}` : `hint-${field.key}`}
                      />
                      {errors[field.key] ? (
                        <p id={`err-${field.key}`} className="flex items-center gap-1 text-xs font-medium text-rose-700" role="alert">
                          <Icon className="material-symbols-outlined text-[14px]" aria-hidden="true">error</Icon>
                          {errors[field.key]}
                        </p>
                      ) : (
                        <p id={`hint-${field.key}`} className="text-xs text-[#68727C]">{field.hint}</p>
                      )}
                    </label>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Success banner */}
        {saved && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4" role="status">
            <Icon className="material-symbols-outlined text-[22px] text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">check_circle</Icon>
            <div>
              <p className="font-bold text-emerald-800">Cấu hình đã được lưu thành công!</p>
              <p className="text-xs text-emerald-700">Tham số mới có hiệu lực ngay lập tức trên toàn hệ thống.</p>
            </div>
          </div>
        )}

        {/* Global error */}
        {Object.keys(errors).length > 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4" role="alert">
            <Icon className="material-symbols-outlined text-[22px] text-rose-600" aria-hidden="true">error</Icon>
            <div>
              <p className="font-bold text-rose-800">Có {Object.keys(errors).length} lỗi cần sửa trước khi lưu.</p>
              <p className="text-xs text-rose-700">Hệ thống giữ nguyên cấu hình hiện tại cho đến khi tất cả lỗi được khắc phục.</p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-[#E7E2D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#414A52] transition hover:bg-[#F6F4EF]"
          >
            Đặt lại mặc định
          </Button>
          <Button
            type="submit"
            className="vv-cta-text rounded-xl bg-[#C94932] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#A93624] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A93624]"
          >
            Lưu cấu hình
          </Button>
        </div>
      </form>
    </AdminModulePage>
  );
}
