import { useEffect, useRef, useState } from 'react';
import { fetchTransactions, fetchTransaction, resendConfirmationEmail } from '../services/payments.js';
export default function useTransactions() {
  const [status, setStatus] = useState(''),
    [page, setPage] = useState(0),
    [data, setData] = useState(null),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null),
    [detail, setDetail] = useState(null),
    [detailError, setDetailError] = useState(''),
    [message, setMessage] = useState(''),
    [sending, setSending] = useState(false),
    [revision, setRevision] = useState(0);
  const detailAbort = useRef(null);
  const transactionCode = selected?.transactionCode;
  const emailStatus = detail?.emailStatus;
  const bookingStatus = detail?.booking?.status;
  useEffect(() => {
    if (!transactionCode || bookingStatus !== 'CONFIRMED' || !['PENDING', 'SENDING'].includes(emailStatus))
      return;
    const abort = new AbortController();
    let timer;
    // Chỉ cập nhật trạng thái email khi popup đang mở; không gửi lại email.
    async function refreshEmailStatus() {
      try {
        const updated = await fetchTransaction(transactionCode, abort.signal);
        if (abort.signal.aborted) return;
        setDetail(updated);
        setDetailError('');
        if (updated.emailStatus === 'SENT') {
          setMessage('Đã gửi email xác nhận.');
        } else if (updated.emailStatus === 'FAILED') {
          setMessage('Chưa thể gửi email xác nhận. Bạn có thể gửi lại sau.');
        } else {
          timer = setTimeout(refreshEmailStatus, 2000);
        }
      } catch (e) {
        if (!abort.signal.aborted) {
          setDetailError(e.message);
          timer = setTimeout(refreshEmailStatus, 5000);
        }
      }
    }
    timer = setTimeout(refreshEmailStatus, 2000);
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [transactionCode, emailStatus, bookingStatus]);
  useEffect(() => {
    const a = new AbortController();
    setLoading(true);
    setError('');
    fetchTransactions(status, page, a.signal)
      .then((d) => {
        if (!a.signal.aborted) setData(d);
      })
      .catch((e) => {
        if (!a.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!a.signal.aborted) setLoading(false);
      });
    return () => a.abort();
  }, [status, page, revision]);
  useEffect(() => () => detailAbort.current?.abort(), []);
  async function openTransaction(row) {
    detailAbort.current?.abort();
    const a = new AbortController();
    detailAbort.current = a;
    setSelected(row);
    setDetail(null);
    setDetailError('');
    setMessage('');
    try {
      const d = await fetchTransaction(row.transactionCode, a.signal);
      if (!a.signal.aborted) setDetail(d);
    } catch (e) {
      if (!a.signal.aborted) setDetailError(e.message);
    }
  }
  function closeTransaction() {
    detailAbort.current?.abort();
    setSelected(null);
    setDetail(null);
  }
  async function resendEmail() {
    if (sending || !detail) return;
    const currentRequest = detailAbort.current;
    setSending(true);
    setMessage('');
    try {
      const r = await resendConfirmationEmail(detail.booking.bookingCode);
      if (currentRequest?.signal.aborted) return;
      setDetail((current) => ({ ...current, emailStatus: 'SENDING' }));
      setMessage(r.message);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setSending(false);
    }
  }
  return {
    status,
    setStatus: (s) => {
      setStatus(s);
      setPage(0);
    },
    page,
    setPage,
    data,
    error,
    loading,
    loadTransactions: () => setRevision((x) => x + 1),
    selected,
    detail,
    detailError,
    message,
    sending,
    openTransaction,
    closeTransaction,
    resendEmail,
  };
}
