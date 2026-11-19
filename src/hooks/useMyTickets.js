import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchTickets, fetchTicket } from '../services/tickets.js';
export default function useMyTickets(active = true) {
  const [status, setStatus] = useState('VALID'),
    [query, setQuery] = useState(''),
    [page, setPage] = useState(0),
    [data, setData] = useState(null),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(''),
    [revision, setRevision] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState(null),
    [ticketError, setTicketError] = useState(''),
    [ticketLoading, setTicketLoading] = useState(false);
  const detailAbort = useRef(null);
  useEffect(() => {
    if (!active) return;
    const a = new AbortController();
    const timer = setTimeout(
      () => {
        setLoading(true);
        setError('');
        fetchTickets(status, query, page, a.signal)
          .then((d) => {
            if (!a.signal.aborted) setData(d);
          })
          .catch((e) => {
            if (!a.signal.aborted) setError(e.message);
          })
          .finally(() => {
            if (!a.signal.aborted) setLoading(false);
          });
      },
      query ? 250 : 0,
    );
    return () => {
      clearTimeout(timer);
      a.abort();
    };
  }, [active, status, query, page, revision]);
  useEffect(() => () => detailAbort.current?.abort(), []);
  const closeTicket = useCallback(() => {
    detailAbort.current?.abort();
    setSelectedTicket(null);
    setTicketError('');
  }, []);
  async function openTicket(ticket) {
    detailAbort.current?.abort();
    const a = new AbortController();
    detailAbort.current = a;
    setSelectedTicket({ ticket });
    setTicketLoading(true);
    setTicketError('');
    try {
      const d = await fetchTicket(ticket.ticketCode, a.signal);
      if (!a.signal.aborted) setSelectedTicket(d);
    } catch (e) {
      if (!a.signal.aborted) setTicketError(e.message);
    } finally {
      if (!a.signal.aborted) setTicketLoading(false);
    }
  }
  return {
    status,
    setStatus: (s) => {
      setStatus(s);
      setPage(0);
    },
    query,
    setQuery: (q) => {
      setQuery(q);
      setPage(0);
    },
    page,
    setPage,
    data,
    loading,
    error,
    loadTickets: () => setRevision((x) => x + 1),
    selectedTicket,
    ticketError,
    ticketLoading,
    openTicket,
    closeTicket,
  };
}
