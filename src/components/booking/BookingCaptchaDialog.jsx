import { useEffect, useId, useRef, useState } from 'react';
import { verifyBookingCaptcha } from '../../services/bookings.js';

const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const scriptUrl = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const retryMessage = 'Chưa thể xác minh. Vui lòng thử lại.';
let loadingTurnstile;

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loadingTurnstile ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const timer = window.setTimeout(fail, 12000);
    function fail() {
      window.clearTimeout(timer);
      script.remove();
      reject(new Error(retryMessage));
    }
    script.src = scriptUrl;
    script.async = true;
    script.onerror = fail;
    script.onload = () => {
      window.clearTimeout(timer);
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    document.head.append(script);
  }).catch((error) => {
    loadingTurnstile = undefined;
    throw error;
  });
  return loadingTurnstile;
}

export default function BookingCaptchaDialog({ showId, onVerified, onClose }) {
  const dialog = useRef(null);
  const container = useRef(null);
  const callbacks = useRef({ onVerified });
  const titleId = useId();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    callbacks.current = { onVerified };
  }, [onVerified]);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!siteKey) return;
    let stopped = false;
    let submitted = false;
    let widget;
    let api;
    function fail() {
      if (stopped) return;
      setError(retryMessage);
      setBusy(false);
    }
    loadTurnstile().then((turnstile) => {
      if (stopped) return;
      api = turnstile;
      widget = api.render(container.current, {
        sitekey: siteKey,
        action: 'book_tickets',
        language: 'vi',
        size: container.current.clientWidth < 300 ? 'compact' : 'flexible',
        retry: 'never',
        'refresh-expired': 'manual',
        'error-callback': fail,
        'expired-callback': fail,
        'timeout-callback': fail,
        callback: async (token) => {
          if (stopped || submitted) return;
          submitted = true;
          setBusy(true);
          try {
            const grant = await verifyBookingCaptcha(showId, token);
            if (!grant?.token || !(grant.expiresInSeconds > 0)) throw new Error(retryMessage);
            if (!stopped) {
              callbacks.current.onVerified({
                token: grant.token,
                expiresAt: Date.now() + grant.expiresInSeconds * 1000,
              });
            }
          } catch {
            fail();
          }
        },
      });
    }).catch(fail);
    return () => {
      stopped = true;
      if (widget != null) api.remove(widget);
    };
  }, [showId, attempt]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto w-[calc(100%-1rem)] max-w-md rounded-2xl border border-[#E2DED5] bg-white p-4 text-[#20252B] shadow-xl backdrop:bg-black/45 sm:p-6"
    >
      <h2 id={titleId} className="text-xl font-bold">Xác minh trước khi đặt vé</h2>
      <div ref={container} className="mt-4 min-w-0" />
      {busy && <p role="status" className="mt-3 text-sm">Đang xác minh…</p>}
      {(error || !siteKey) && (
        <p role="alert" className="mt-3 text-sm text-[#A93624]">
          {siteKey ? error : 'Hiện chưa thể xác minh. Vui lòng quay lại sau.'}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <button type="button" className="rounded-full border px-4 py-2" onClick={onClose}>Đóng</button>
        {error && siteKey && (
          <button type="button" className="rounded-full bg-[#A93624] px-4 py-2 text-white" onClick={() => {
            setError('');
            setAttempt((value) => value + 1);
          }}>
            Thử lại
          </button>
        )}
      </div>
    </dialog>
  );
}
