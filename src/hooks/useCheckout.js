import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import useAuthSession from './useAuthSession.js';
import { fetchEventDetail } from '../services/eventDetails.js';
import { getJson } from '../services/api.js';
import { canBuyTicket, findBookableShow } from '../utils/eventDetails.js';
import { createBooking, fetchBooking, findBookingRequest } from '../services/bookings.js';

export default function useCheckout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { user, authLoading } = useAuthSession();
  const slug = params.get('slug') || '';
  const code = params.get('booking') || '';
  const [event, setEvent] = useState(null);
  const [config, setConfig] = useState(null);
  const [showId, setShowId] = useState('');
  const [quantities, setQuantities] = useState({});
  const [customer, setCustomer] = useState({ contactName: '', contactEmail: '', contactPhone: '' });
  const [booking, setBooking] = useState(null);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const [localGrant, setLocalGrant] = useState(null);
  const [captchaOpen, setCaptchaOpen] = useState(false);
  const sending = useRef(false);
  const storageKey = 'natfu.booking-attempt.' + user?.accountId;
  const [now, setNow] = useState(Date.now);
  const grant = [localGrant, state?.captchaGrant].find(
    (item) => item?.slug === slug && item.accountId === user?.accountId,
  );
  function verifyCaptcha(nextGrant) {
    setLocalGrant({ ...nextGrant, slug, accountId: user.accountId });
    setCaptchaOpen(false);
    setError('');
  }
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/dang-nhap', { replace: true, state: { returnTo: '/thanh-toan?' + params } });
      return;
    }
    if (user.role !== 'CUSTOMER') {
      setError('Chỉ khách hàng được đặt vé.');
      setLoading(false);
      return;
    }
    const abort = new AbortController();
    setLoading(true);
    setError('');
    setBooking(null);
    setEvent(null);
    async function load() {
      if (code) {
        setBooking(await fetchBooking(code, abort.signal));
        return;
      }
      if (!slug) throw new Error('Vui lòng chọn sự kiện để đặt vé.');
      const [detail, settings] = await Promise.all([
        fetchEventDetail(slug, abort.signal),
        getJson('/api/platform-config', { signal: abort.signal }),
      ]);
      if (abort.signal.aborted) return;
      setEvent(detail);
      setConfig(settings);
      setShowId(String((findBookableShow(detail) ?? detail.shows[0])?.id || ''));
      setCustomer({
        contactName: user.fullName || '',
        contactEmail: user.email || '',
        contactPhone: user.phone || '',
      });
      let attempt;
      try {
        attempt = JSON.parse(sessionStorage.getItem(storageKey));
      } catch {
        /* Storage không khả dụng. */
      }
      if (attempt) {
        try {
          const saved = await findBookingRequest(attempt.key);
          navigate('/thanh-toan?booking=' + encodeURIComponent(saved.bookingCode), { replace: true });
        } catch (e) {
          if (e.status !== 404) {
            setUncertain(true);
            throw e;
          }
          if (detail.shows.some((show) => show.id === attempt.request.showId)) {
            setShowId(String(attempt.request.showId));
            setQuantities(
              Object.fromEntries(attempt.request.items.map((item) => [item.ticketTypeId, item.quantity])),
            );
            setCustomer(({ contactName, contactEmail, contactPhone }) => ({
              ...attempt.request,
              contactName: attempt.request.contactName || contactName,
              contactEmail: attempt.request.contactEmail || contactEmail,
              contactPhone: attempt.request.contactPhone || contactPhone,
            }));
          }
        }
      }
    }
    load()
      .catch((e) => {
        if (!abort.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [slug, code, user, authLoading, navigate, params, storageKey]);
  const show = event?.shows.find((item) => String(item.id) === showId);
  const selected = (show?.ticketTypes || []).filter((ticket) => quantities[ticket.id] > 0);
  const count = selected.reduce((sum, ticket) => sum + quantities[ticket.id], 0);
  const subtotal = selected.reduce((sum, ticket) => sum + ticket.price * quantities[ticket.id], 0);
  const fee = Math.round((subtotal * (config?.platformFeePercent || 0)) / 100);
  const total = subtotal + fee;
  const maxTickets = config?.maxTicketsPerOrder || 0;
  function canBuy(ticket) {
    return canBuyTicket(event, show, ticket, now);
  }
  function quantityLimit(ticket, values) {
    const otherTickets = (show?.ticketTypes || []).reduce(
      (sum, item) => sum + (item.id === ticket.id ? 0 : values[item.id] || 0),
      0,
    );
    return Math.max(0, Math.min(ticket.maxPerOrder, ticket.remainingQuantity, maxTickets - otherTickets));
  }
  function updateQuantity(ticket, value) {
    const requested = Number(value);
    const quantity = Number.isFinite(requested) ? Math.max(0, Math.floor(requested)) : 0;
    setQuantities((previous) => ({
      ...previous,
      [ticket.id]: Math.min(quantity, quantityLimit(ticket, previous)),
    }));
  }
  const canContinue =
    count > 0 &&
    count <= maxTickets &&
    selected.every(
      (ticket) =>
        canBuy(ticket) && quantities[ticket.id] <= Math.min(ticket.maxPerOrder, ticket.remainingQuantity),
    );
  async function submit(e) {
    e?.preventDefault();
    if (sending.current) return;
    if (!uncertain && !canContinue) {
      setError('Vui lòng chọn vé đang mở bán và trong giới hạn cho phép.');
      return;
    }
    sending.current = true;
    setBusy(true);
    setError('');
    try {
      let attempt;
      try {
        attempt = JSON.parse(sessionStorage.getItem(storageKey));
      } catch {
        /* Dùng request mới khi không có bản lưu. */
      }
      if (!uncertain) {
        if (!count || selected.some((ticket) => !canBuy(ticket)))
          throw new Error('Vui lòng chọn vé đang mở bán.');
        const request = {
          showId: Number(showId),
          contactName: customer.contactName.trim(),
          contactEmail: customer.contactEmail.trim(),
          contactPhone: customer.contactPhone.trim(),
          items: selected
            .map((ticket) => ({ ticketTypeId: ticket.id, quantity: quantities[ticket.id] }))
            .sort((a, b) => a.ticketTypeId - b.ticketTypeId),
          expectedTotalAmount: total,
        };
        if (!attempt || JSON.stringify(attempt.request) !== JSON.stringify(request))
          attempt = { key: crypto.randomUUID(), request };
        sessionStorage.setItem(storageKey, JSON.stringify(attempt));
      }
      if (!attempt) throw new Error('Không tìm thấy yêu cầu cũ. Vui lòng tải lại trang.');
      let result;
      try {
        result = await findBookingRequest(attempt.key);
      } catch (e) {
        if (e.status !== 404) throw e;
        if (!grant || grant.expiresAt <= Date.now()) {
          setCaptchaOpen(true);
          return;
        }
        result = await createBooking(attempt.key, attempt.request, grant.token);
      }
      sessionStorage.removeItem(storageKey);
      setUncertain(false);
      navigate('/thanh-toan?booking=' + encodeURIComponent(result.bookingCode), { replace: true });
    } catch (e) {
      if (e.status === 422) {
        setCaptchaOpen(true);
        return;
      }
      setError(e.message);
      setUncertain(!e.status || e.status >= 500);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  return {
    event,
    config,
    show,
    showId,
    setShowId: (id) => {
      setShowId(id);
      setQuantities({});
      setStep(1);
    },
    quantities,
    setQuantities,
    customer,
    setCustomer,
    booking,
    setBooking,
    step,
    setStep,
    busy,
    loading: loading || authLoading,
    error,
    count,
    subtotal,
    fee,
    total,
    canBuy,
    maxTickets,
    canContinue,
    ticketLimit: (ticket) => quantityLimit(ticket, quantities),
    updateQuantity,
    submit,
    uncertain,
    user,
    needsCaptcha: !grant && !uncertain,
    captchaOpen,
    closeCaptcha: () => setCaptchaOpen(false),
    verifyCaptcha,
  };
}
