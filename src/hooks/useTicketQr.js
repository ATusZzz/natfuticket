import { useEffect, useState } from 'react';
import { fetchTicketQr } from '../services/tickets.js';
export default function useTicketQr(ticket) {
  const code = ticket?.ticketCode,
    status = ticket?.status;
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(false),
    [now, setNow] = useState(Date.now),
    [version, setVersion] = useState(0);
  useEffect(() => {
    if (!code || status !== 'VALID') {
      setData(null);
      return;
    }
    const a = new AbortController();
    let expirationTimer;
    setData(null);
    setError('');
    setLoading(true);
    // Chỉ lấy QR khi mở vé; mã cũ bị ẩn ngay khi hết hạn.
    fetchTicketQr(code, a.signal)
      .then((d) => {
        if (a.signal.aborted) return;
        const offset = Date.parse(d.serverTime) - Date.now();
        setData({ ...d, offset });
        setNow(Date.now());
        expirationTimer = setTimeout(
          () => {
            setData(null);
            setVersion((v) => v + 1);
          },
          Math.max(0, Date.parse(d.expiresAt) - Date.now() - offset),
        );
      })
      .catch((e) => {
        if (!a.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!a.signal.aborted) setLoading(false);
      });
    const tick = setInterval(() => setNow(Date.now()), 1000);
    const visible = () => {
      if (document.visibilityState === 'visible') setVersion((v) => v + 1);
    };
    document.addEventListener('visibilitychange', visible);
    return () => {
      a.abort();
      clearTimeout(expirationTimer);
      clearInterval(tick);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [code, status, version]);
  const remaining = data
    ? Math.max(0, Math.ceil((Date.parse(data.expiresAt) - now - data.offset) / 1000))
    : 0;
  return {
    data: remaining > 0 ? data : null,
    remaining,
    error,
    loading,
    reload: () => setVersion((v) => v + 1),
  };
}
