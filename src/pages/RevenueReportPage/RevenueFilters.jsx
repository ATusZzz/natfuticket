import { useEffect, useRef, useState } from 'react';
import { AdminFeedback, AdminField, AdminPanel } from '../../components/admin/AdminControls.jsx';
import Icon from '../../components/common/Icon.jsx';
import { exportRevenueCsv } from '../../services/adminReports.js';
import { formatDate } from './revenuePeriods.js';

const exportsByType = {
  summary_by_event: 'Tổng hợp theo sự kiện (.csv)',
  transaction_details: 'Chi tiết giao dịch (.csv)',
};

// Keep the calendar native while text entry always uses day/month/year.
function ReportDate({ label, value, onChange }) {
  const [draft, setDraft] = useState(null);
  const field = useRef(null);

  function enterDate(input) {
    const text = input.value;
    const match = /^(\d{2})(\/?)(\d{2})\2(\d{4})$/.exec(text);
    const iso = match && match[4] + '-' + match[3] + '-' + match[1];
    const valid =
      iso &&
      match[4] !== '0000' &&
      Number.isFinite(Date.parse(iso)) &&
      new Date(iso).toISOString().startsWith(iso);
    input.setCustomValidity(valid || !text ? '' : 'Nhập ngày hợp lệ theo định dạng DD/MM/YYYY.');
    setDraft(valid && text.length === 8 ? formatDate(iso) : text);
    onChange(valid ? iso : '');
  }

  return (
    <div className="report-date">
      <AdminField label={label}>
        <input
          type="text"
          ref={field}
          required
          placeholder="DD/MM/YYYY"
          inputMode="numeric"
          maxLength={10}
          autoComplete="off"
          value={draft ?? formatDate(value)}
          onChange={(event) => enterDate(event.currentTarget)}
          onBlur={(event) => {
            if (event.currentTarget.validity.valid) setDraft(null);
          }}
        />
      </AdminField>
      <span className="report-calendar">
        <Icon aria-hidden="true">calendar_month</Icon>
        <input
          aria-label={'Mở lịch chọn ' + label.toLowerCase()}
          type="date"
          value={value}
          onChange={(event) => {
            field.current.setCustomValidity('');
            setDraft(null);
            onChange(event.target.value);
          }}
        />
      </span>
    </div>
  );
}

function ReportExport({ report, onError }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  const download = useRef(null);
  useEffect(() => () => download.current?.abort(), []);
  useEffect(() => {
    if (!open) return;
    function close(event) {
      if (!menu.current.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  async function run(type) {
    setOpen(false);
    setBusy(true);
    onError(null);
    const controller = new AbortController();
    download.current = controller;
    try {
      await exportRevenueCsv(report, type, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        onError(
          error instanceof TypeError || error.name === 'TimeoutError'
            ? { message: 'Không tải được tệp CSV. Vui lòng kiểm tra kết nối và thử lại.' }
            : error,
        );
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div
      className="report-export"
      ref={menu}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false);
          trigger.current.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        disabled={!report || busy}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="report-export-trigger"
      >
        <Icon aria-hidden="true">download</Icon>
        {busy ? 'Đang tải…' : 'Xuất báo cáo'}
        <Icon aria-hidden="true">chevron_right</Icon>
      </button>
      {open && (
        <div className="report-export-options" role="group" aria-label="Loại báo cáo">
          {Object.entries(exportsByType).map(([key, label]) => (
            <button type="button" key={key} onClick={() => run(key)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function RevenueFilters({ source, onSource, dates, setDates, resource, onSubmit }) {
  const [error, setError] = useState(null);
  return (
    <AdminPanel>
      <div className="report-source" role="group" aria-label="Nguồn giao dịch">
        {Object.entries({ all: 'Tất cả', live: 'Không gắn DEMO', demo: 'Dữ liệu demo' }).map(
          ([value, label]) => (
            <button type="button" key={value} aria-pressed={source === value} onClick={() => onSource(value)}>
              {label}
            </button>
          ),
        )}
        <small>Phân loại theo chữ DEMO trong mã giao dịch.</small>
      </div>
      <form
        className="admin-report-filter"
        aria-label="Kỳ báo cáo"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          onSubmit();
        }}
      >
        <ReportDate label="Từ ngày" value={dates.from} onChange={(from) => setDates({ ...dates, from })} />
        <ReportDate label="Đến ngày" value={dates.to} onChange={(to) => setDates({ ...dates, to })} />
        <button type="submit">Xem báo cáo</button>
        <ReportExport report={resource.data && { ...resource.data, source }} onError={setError} />
      </form>
      <AdminFeedback {...resource} retry={resource.reload} />
      {resource.data && error && <AdminFeedback error={error} />}
    </AdminPanel>
  );
}
