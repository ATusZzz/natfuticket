import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import {
  fetchEventPaymentInfo,
  getPayoutStatusMeta,
  updateEventPaymentInfo,
} from '../../services/organizerEvents.js';
import { formatVND } from '../../utils/classes.js';

const ACCOUNT_NUMBER_REGEX = /^[0-9]{1,50}$/;

function formatVietnamDateTime(isoValue) {
  if (!isoValue) return '—';
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return String(isoValue);
  const timePart = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(parsed);
  const datePart = new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsed);
  return `${timePart} - ${datePart}`;
}

function maskAccountNumber(accountNumber) {
  const raw = String(accountNumber || '');
  if (!raw) return '—';
  if (raw.length <= 4) {
    return '•'.repeat(raw.length);
  }
  const hiddenCount = Math.min(Math.max(4, raw.length - 4), 12);
  return `${'•'.repeat(hiddenCount)}${raw.slice(-4)}`;
}

function validatePaymentForm(values) {
  const errors = {};
  const bankName = String(values.bankName ?? '').trim();
  const accountHolderName = String(values.accountHolderName ?? '').trim();
  const accountNumber = String(values.accountNumber ?? '').trim();

  if (!bankName) {
    errors.bankName = 'Vui lòng nhập tên ngân hàng.';
  } else if (bankName.length > 150) {
    errors.bankName = 'Tên ngân hàng tối đa 150 ký tự.';
  }

  if (!accountHolderName) {
    errors.accountHolderName = 'Vui lòng nhập tên chủ tài khoản.';
  } else if (accountHolderName.length > 150) {
    errors.accountHolderName = 'Tên chủ tài khoản tối đa 150 ký tự.';
  }

  if (!accountNumber) {
    errors.accountNumber = 'Vui lòng nhập số tài khoản.';
  } else if (!ACCOUNT_NUMBER_REGEX.test(accountNumber)) {
    errors.accountNumber = 'Số tài khoản chỉ gồm chữ số 0-9, độ dài từ 1 đến 50 ký tự.';
  }

  return errors;
}

function getPayoutAmountLabel(status) {
  if (status === 'COMPLETED') return 'Số tiền đã thanh toán';
  if (status === 'REJECTED') return 'Số tiền phiếu cần kiểm tra lại';
  return 'Số tiền dự kiến thanh toán';
}

export default function EventPaymentInfoModal({ event, onClose, onSync }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(false);
  const [showAccountNumber, setShowAccountNumber] = useState(false);
  const [formValues, setFormValues] = useState({
    bankName: '',
    accountHolderName: '',
    accountNumber: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dialogRef = useRef(null);
  const submittingRef = useRef(false);
  const activeEventIdRef = useRef(event?.id);
  const requestSeqRef = useRef(0);

  const applyResponseState = useCallback((response, { autoEditWhenMissing = true } = {}) => {
    setData(response);
    const info = response?.paymentInfo || null;
    setFormValues({
      bankName: info?.bankName ?? '',
      accountHolderName: info?.accountHolderName ?? '',
      accountNumber: info?.accountNumber ?? '',
    });
    setShowAccountNumber(false);
    setFieldErrors({});
    if (autoEditWhenMissing && !info && response?.editable) {
      setEditing(true);
    } else if (!response?.editable) {
      setEditing(false);
    }
  }, []);

  const loadPaymentInfo = useCallback(
    async (signal, { autoEditWhenMissing = true } = {}) => {
      const targetId = event?.id;
      const seq = ++requestSeqRef.current;
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetchEventPaymentInfo(targetId, { signal });
        if (signal?.aborted || seq !== requestSeqRef.current || activeEventIdRef.current !== targetId) {
          return null;
        }
        applyResponseState(response, { autoEditWhenMissing });
        onSync(response);
        return response;
      } catch (error) {
        if (
          signal?.aborted ||
          error?.name === 'AbortError' ||
          seq !== requestSeqRef.current ||
          activeEventIdRef.current !== targetId
        ) {
          return null;
        }
        setLoadError(error?.message || 'Không thể tải thông tin nhận tiền và đối soát.');
        return null;
      } finally {
        if (!signal?.aborted && seq === requestSeqRef.current && activeEventIdRef.current === targetId) {
          setLoading(false);
        }
      }
    },
    [event?.id, applyResponseState, onSync],
  );

  useEffect(() => {
    activeEventIdRef.current = event?.id;
    const controller = new AbortController();
    setData(null);
    setEditing(false);
    setShowAccountNumber(false);
    setFieldErrors({});
    setSubmitError('');
    setSuccessMessage('');
    setFormValues({ bankName: '', accountHolderName: '', accountNumber: '' });
    void loadPaymentInfo(controller.signal, { autoEditWhenMissing: true });
    return () => {
      controller.abort();
    };
  }, [event?.id, loadPaymentInfo]);

  useLayoutEffect(() => {
    const previous = document.activeElement;
    const dialog = dialogRef.current;
    dialog.focus();
    return () => {
      const trigger = previous?.isConnected && previous !== document.body
        ? previous
        : document.querySelector('[data-testid="panel-payment-info-btn"]');
      trigger?.focus();
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(keyboardEvent) {
      if (keyboardEvent.key === 'Tab') {
        const dialog = dialogRef.current;
        const controls = Array.from(dialog.querySelectorAll(
          'button:enabled, input:enabled, a[href], [tabindex="0"]',
        )).filter((element) => element.getClientRects().length);
        const first = controls[0] || dialog;
        const last = controls.at(-1) || dialog;
        const active = document.activeElement;
        if (!dialog.contains(active) || active === dialog ||
            active === (keyboardEvent.shiftKey ? first : last)) {
          keyboardEvent.preventDefault();
          (keyboardEvent.shiftKey ? last : first).focus();
        }
        return;
      }
      if (keyboardEvent.key === 'Escape' && !submittingRef.current) {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [onClose]);

  function startEditing() {
    if (!data?.editable || submitting) return;
    setFormValues({
      bankName: data.paymentInfo?.bankName ?? '',
      accountHolderName: data.paymentInfo?.accountHolderName ?? '',
      accountNumber: data.paymentInfo?.accountNumber ?? '',
    });
    setFieldErrors({});
    setSubmitError('');
    setSuccessMessage('');
    setEditing(true);
  }

  function cancelEditing() {
    if (submitting) return;
    setFieldErrors({});
    setSubmitError('');
    if (!data?.paymentInfo) {
      onClose();
      return;
    }
    setFormValues({
      bankName: data.paymentInfo.bankName ?? '',
      accountHolderName: data.paymentInfo.accountHolderName ?? '',
      accountNumber: data.paymentInfo.accountNumber ?? '',
    });
    setEditing(false);
  }

  function handleFieldChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: '' } : prev));
    if (submitError) setSubmitError('');
  }

  async function handleSubmit(formEvent) {
    formEvent.preventDefault();
    if (submittingRef.current || !data?.editable) return;

    const validationErrors = validatePaymentForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setSubmitError('Vui lòng kiểm tra lại các thông tin tài khoản ngân hàng.');
      return;
    }

    const targetId = event?.id;
    submittingRef.current = true;
    setSubmitting(true);
    setSubmitError('');
    setSuccessMessage('');
    setFieldErrors({});

    try {
      const updated = await updateEventPaymentInfo(targetId, formValues);
      if (activeEventIdRef.current !== targetId) return;
      applyResponseState(updated, { autoEditWhenMissing: false });
      setEditing(false);
      setSuccessMessage('Đã lưu thông tin tài khoản nhận tiền thành công.');
      onSync(updated);
    } catch (error) {
      if (activeEventIdRef.current !== targetId) return;
      const errorMessage = error?.message || 'Không thể lưu thông tin nhận tiền. Vui lòng thử lại.';
      setSubmitError(errorMessage);
      if (error?.validationErrors && typeof error.validationErrors === 'object') {
        setFieldErrors(error.validationErrors);
      }
      if (error?.status === 409) {
        const refreshed = await loadPaymentInfo(undefined, { autoEditWhenMissing: false });
        if (refreshed && !refreshed.editable) setEditing(false);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const paymentInfo = data?.paymentInfo || null;
  const payout = data?.payout || null;
  const payoutMeta = getPayoutStatusMeta(payout?.status || null);
  const editable = Boolean(data?.editable);
  const isLockedByPayout =
    !editable && payout && ['PENDING', 'PROCESSING', 'COMPLETED'].includes(payout.status);

  return (
    <div
      data-testid="payment-info-modal-backdrop"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#20252B]/55 p-4 backdrop-blur-[2px]"
      onMouseDown={(mouseEvent) => {
        if (mouseEvent.target === mouseEvent.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        tabIndex={-1}
        id="event-payment-info-modal"
        data-testid="event-payment-info-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-payment-info-title"
        className="flex max-h-[88vh] w-full max-w-[780px] flex-col overflow-hidden rounded-[24px] border border-[#E2DED5] bg-white shadow-2xl"
      >
        {/* PHẦN ĐẦU */}
        <header className="flex items-start justify-between gap-4 border-b border-[#E2DED5] bg-[#F6F4EF] px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FAE8E1] text-[#C94932]">
              <Icon className="material-symbols-outlined text-2xl" aria-hidden="true">
                account_balance_wallet
              </Icon>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C94932]">
                Thông tin nhận tiền và đối soát
              </p>
              <h2
                id="event-payment-info-title"
                className="mt-1 break-words text-lg font-bold leading-snug text-[#20252B] sm:text-xl"
              >
                {event?.title || 'Sự kiện'}
              </h2>
            </div>
          </div>

          <Button
            type="button"
            data-testid="payment-info-close-btn"
            aria-label="Đóng thông tin nhận tiền và đối soát"
            disabled={submitting}
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E2DED5] bg-white px-3 py-2 text-xs font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932] disabled:opacity-60"
          >
            <Icon className="material-symbols-outlined text-base" aria-hidden="true">
              close
            </Icon>
            <span>Đóng</span>
          </Button>
        </header>

        {/* NỘI DUNG CUỘN */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {loading && (
            <div
              role="status"
              className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] px-4 py-10 text-center text-sm text-[#68727C]"
            >
              Đang tải thông tin nhận tiền và trạng thái đối soát...
            </div>
          )}

          {!loading && loadError && (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="font-medium">{loadError}</p>
              <Button
                type="button"
                onClick={() => void loadPaymentInfo(undefined, { autoEditWhenMissing: true })}
                className="shrink-0 rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-800 hover:bg-red-100"
              >
                Thử lại
              </Button>
            </div>
          )}

          {!loading && !loadError && data && (
            <>
              {successMessage && (
                <div
                  role="status"
                  data-testid="payment-info-success"
                  className="flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                >
                  <Icon className="material-symbols-outlined mt-0.5 text-lg text-emerald-700" aria-hidden="true">
                    check_circle
                  </Icon>
                  <span>{successMessage}</span>
                </div>
              )}

              {submitError && (
                <div
                  role="alert"
                  data-testid="payment-info-error"
                  className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  <Icon className="material-symbols-outlined mt-0.5 text-lg text-red-700" aria-hidden="true">
                    error
                  </Icon>
                  <span>{submitError}</span>
                </div>
              )}

              {/* PHẦN 1: THÔNG TIN TÀI KHOẢN NGÂN HÀNG */}
              <section
                aria-labelledby="bank-info-section-title"
                className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DED5] pb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="material-symbols-outlined text-xl text-[#C94932]" aria-hidden="true">
                      account_balance
                    </Icon>
                    <h3 id="bank-info-section-title" className="text-base font-bold text-[#20252B]">
                      Thông tin tài khoản ngân hàng
                    </h3>
                  </div>

                  {!editing && editable && (
                    <Button
                      type="button"
                      data-testid="payment-info-edit-btn"
                      onClick={startEditing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#C94932]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[#C94932] hover:bg-[#FAE8E1]"
                    >
                      <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                        {paymentInfo ? 'edit' : 'add'}
                      </Icon>
                      <span>{paymentInfo ? 'Chỉnh sửa' : 'Thêm thông tin'}</span>
                    </Button>
                  )}
                </div>

                {editing ? (
                  <form
                    id="event-payment-info-form"
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-4 space-y-4"
                  >
                    {!paymentInfo && (
                      <p className="rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 text-xs leading-5 text-[#414A52]">
                        Vui lòng nhập chính xác thông tin tài khoản ngân hàng để NATFU Ticket thực hiện đối soát và thanh toán doanh thu cho sự kiện này.
                      </p>
                    )}

                    {payout?.status === 'REJECTED' && (
                      <p className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs leading-5 text-amber-900">
                        Phiếu đối soát hiện cần kiểm tra lại. Sau khi bạn cập nhật thông tin tài khoản, bộ phận quản trị sẽ xem xét và mở lại phiếu.
                      </p>
                    )}

                    <div>
                      <label
                        htmlFor="payment-bank-name"
                        className="block text-sm font-semibold text-[#20252B]"
                      >
                        Tên ngân hàng <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="payment-bank-name"
                        name="bankName"
                        type="text"
                        maxLength={150}
                        value={formValues.bankName}
                        onChange={(e) => handleFieldChange('bankName', e.target.value)}
                        placeholder="Ví dụ: Vietcombank, Techcombank, BIDV..."
                        disabled={submitting}
                        aria-invalid={Boolean(fieldErrors.bankName)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 text-sm text-[#20252B] placeholder:text-[#68727C] focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-[#C94932]"
                      />
                      {fieldErrors.bankName && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                          {fieldErrors.bankName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="payment-account-holder"
                        className="block text-sm font-semibold text-[#20252B]"
                      >
                        Tên chủ tài khoản <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="payment-account-holder"
                        name="accountHolderName"
                        type="text"
                        maxLength={150}
                        value={formValues.accountHolderName}
                        onChange={(e) => handleFieldChange('accountHolderName', e.target.value)}
                        placeholder="Ví dụ: NGUYỄN VĂN A hoặc Công ty TNHH..."
                        disabled={submitting}
                        aria-invalid={Boolean(fieldErrors.accountHolderName)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 text-sm text-[#20252B] placeholder:text-[#68727C] focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-[#C94932]"
                      />
                      <p className="mt-1 text-xs text-[#68727C]">
                        Nhập đúng tên chủ tài khoản ngân hàng (hỗ trợ tiếng Việt có dấu).
                      </p>
                      {fieldErrors.accountHolderName && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                          {fieldErrors.accountHolderName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="payment-account-number"
                        className="block text-sm font-semibold text-[#20252B]"
                      >
                        Số tài khoản <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="payment-account-number"
                        name="accountNumber"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        maxLength={50}
                        value={formValues.accountNumber}
                        onChange={(e) => handleFieldChange('accountNumber', e.target.value)}
                        placeholder="Ví dụ: 001234567890"
                        disabled={submitting}
                        aria-invalid={Boolean(fieldErrors.accountNumber)}
                        className="mt-1.5 w-full rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 font-mono text-sm text-[#20252B] placeholder:font-sans placeholder:text-[#68727C] focus:border-[#C94932] focus:outline-none focus:ring-1 focus:ring-[#C94932]"
                      />
                      <p className="mt-1 text-xs text-[#68727C]">
                        Chỉ nhập chữ số 0-9, không khoảng trắng hoặc ký tự đặc biệt (giữ nguyên số 0 ở đầu nếu có).
                      </p>
                      {fieldErrors.accountNumber && (
                        <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                          {fieldErrors.accountNumber}
                        </p>
                      )}
                    </div>
                  </form>
                ) : paymentInfo ? (
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                        Tên ngân hàng
                      </dt>
                      <dd
                        data-testid="payment-info-bank-name"
                        className="mt-1 break-words text-sm font-bold text-[#20252B]"
                      >
                        {paymentInfo.bankName}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                        Tên chủ tài khoản
                      </dt>
                      <dd
                        data-testid="payment-info-account-holder"
                        className="mt-1 break-words text-sm font-bold text-[#20252B]"
                      >
                        {paymentInfo.accountHolderName}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                        Số tài khoản
                      </dt>
                      <dd className="mt-1 flex items-center justify-between gap-2">
                        <span
                          data-testid="payment-info-account-number"
                          className="break-all font-mono text-sm font-bold text-[#20252B]"
                        >
                          {showAccountNumber
                            ? paymentInfo.accountNumber
                            : maskAccountNumber(paymentInfo.accountNumber)}
                        </span>
                        <button
                          type="button"
                          data-testid="toggle-account-number-visibility"
                          aria-label={showAccountNumber ? 'Ẩn số tài khoản' : 'Hiện số tài khoản'}
                          aria-pressed={showAccountNumber}
                          onClick={() => setShowAccountNumber((prev) => !prev)}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2DED5] bg-[#F6F4EF] text-[#414A52] hover:border-[#C94932] hover:text-[#C94932]"
                        >
                          <Icon className="material-symbols-outlined text-lg" aria-hidden="true">
                            {showAccountNumber ? 'visibility_off' : 'visibility'}
                          </Icon>
                        </button>
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                      <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                        Cập nhật gần nhất
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[#20252B]">
                        {formatVietnamDateTime(paymentInfo.updatedAt)}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-[#D5CFC2] bg-white px-4 py-6 text-center text-sm text-[#68727C]">
                    Chưa có thông tin tài khoản ngân hàng cho sự kiện này.
                  </div>
                )}

                {isLockedByPayout && (
                  <div
                    data-testid="payment-info-lock-notice"
                    className="mt-4 flex items-start gap-2 rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 text-xs leading-5 text-[#414A52]"
                  >
                    <Icon className="material-symbols-outlined mt-0.5 text-base text-[#68727C]" aria-hidden="true">
                      lock
                    </Icon>
                    <span>
                      Thông tin tài khoản ngân hàng đã được khóa chỉnh sửa vì phiếu đối soát hiện ở trạng thái{' '}
                      <strong>{payoutMeta.label}</strong>.
                    </span>
                  </div>
                )}
              </section>

              {/* PHẦN 2: TRẠNG THÁI ĐỐI SOÁT */}
              <section
                aria-labelledby="payout-status-section-title"
                className="rounded-2xl border border-[#E2DED5] bg-[#F6F4EF] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DED5] pb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="material-symbols-outlined text-xl text-[#C94932]" aria-hidden="true">
                      receipt_long
                    </Icon>
                    <h3 id="payout-status-section-title" className="text-base font-bold text-[#20252B]">
                      Trạng thái đối soát
                    </h3>
                  </div>

                  <span
                    data-testid="payout-status-badge"
                    data-payout-status={payout?.status || 'NONE'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${payoutMeta.badgeClass}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${payoutMeta.dotClass}`} />
                    <span>{payoutMeta.label}</span>
                  </span>
                </div>

                {!payout ? (
                  <div className="mt-4 space-y-3">
                    <dl className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                          Thời gian kết thúc sự kiện
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-[#20252B]">
                          {formatVietnamDateTime(data.endedAt)}
                        </dd>
                      </div>
                      <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                          Thời điểm sớm nhất có thể lập phiếu
                        </dt>
                        <dd
                          data-testid="eligible-payout-at"
                          className="mt-1 text-sm font-bold text-[#20252B]"
                        >
                          {formatVietnamDateTime(data.eligiblePayoutAt)}
                        </dd>
                      </div>
                    </dl>
                    <p className="rounded-xl border border-[#E2DED5] bg-white px-3.5 py-2.5 text-xs leading-5 text-[#414A52]">
                      Quản trị viên có thể lập phiếu từ thời điểm trên nếu sự kiện đáp ứng đủ điều kiện thanh toán.
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {payout.status === 'REJECTED' && (
                      <div
                        data-testid="payout-rejected-notice"
                        className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs leading-5 text-red-900"
                      >
                        <Icon className="material-symbols-outlined mt-0.5 text-base text-red-700" aria-hidden="true">
                          warning
                        </Icon>
                        <span>
                          Phiếu đối soát cần kiểm tra lại. Vui lòng rà soát và cập nhật lại thông tin tài khoản ngân hàng chính xác để bộ phận quản trị xử lý lại.
                        </span>
                      </div>
                    )}

                    <dl className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                          Mã phiếu đối soát
                        </dt>
                        <dd
                          data-testid="payout-code"
                          className="mt-1 font-mono text-sm font-bold text-[#20252B]"
                        >
                          {payout.payoutCode || '—'}
                        </dd>
                      </div>

                      <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5">
                        <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                          {getPayoutAmountLabel(payout.status)}
                        </dt>
                        <dd
                          data-testid="payout-net-amount"
                          className={`mt-1 text-base font-extrabold tabular-nums ${
                            payout.status === 'COMPLETED' ? 'text-emerald-700' : 'text-[#A93624]'
                          }`}
                        >
                          {payout.netAmount != null ? formatVND(Number(payout.netAmount)) : '—'}
                        </dd>
                      </div>

                      {payout.status === 'COMPLETED' && (
                        <div className="rounded-xl border border-[#E2DED5] bg-white p-3.5 sm:col-span-2">
                          <dt className="text-xs font-semibold uppercase tracking-wide text-[#68727C]">
                            Thời gian chuyển khoản
                          </dt>
                          <dd
                            data-testid="payout-transferred-at"
                            className="mt-1 text-sm font-bold text-emerald-800"
                          >
                            {formatVietnamDateTime(payout.transferredAt)}
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                )}
              </section>
            </>
          )}
        </div>

        {/* PHẦN 3: CÁC NÚT THAO TÁC */}
        <footer className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#E2DED5] bg-[#F6F4EF] px-5 py-3.5 sm:px-6">
          {editing ? (
            <>
              <Button
                type="button"
                data-testid="payment-info-cancel-edit-btn"
                disabled={submitting}
                onClick={cancelEditing}
                className="rounded-xl border border-[#E2DED5] bg-white px-4 py-2.5 text-sm font-semibold text-[#414A52] hover:bg-[#F0EEE8] disabled:opacity-60"
              >
                Hủy
              </Button>
              <Button
                type="submit"
                form="event-payment-info-form"
                data-testid="payment-info-save-btn"
                disabled={submitting}
                className="vv-cta-text inline-flex items-center gap-2 rounded-xl bg-[#C94932] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#A93624] disabled:opacity-60"
              >
                <Icon className="material-symbols-outlined text-base" aria-hidden="true">
                  save
                </Icon>
                <span>{submitting ? 'Đang lưu...' : 'Lưu thông tin'}</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E2DED5] bg-white px-5 py-2.5 text-sm font-semibold text-[#20252B] hover:border-[#C94932] hover:text-[#C94932]"
            >
              Đóng
            </Button>
          )}
        </footer>
      </section>
    </div>
  );
}
