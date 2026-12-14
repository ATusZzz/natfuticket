import { useEffect, useRef, useState } from 'react';
import { fetchTransactions, fetchTransaction } from '../services/payments.js';
export default function useTransactions() {
  const [status, setStatus] = useState(''),
    [page, setPage] = useState(0),
    [data, setData] = useState(null),
    [error, setError] = useState(''),
    [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null),
    [detail, setDetail] = useState(null),
    [detailError, setDetailError] = useState(''),
    [revision, setRevision] = useState(0);
  const detailAbort = useRef(null);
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
    openTransaction,
    closeTransaction,
  };
}
