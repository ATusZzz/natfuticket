import { useCallback, useEffect, useRef, useState } from 'react';
import { checkInTicket } from '../../services/organizerEvents.js';

function Camera({ onRead, onError }) {
  const video = useRef(null);
  useEffect(() => {
    let stream,
      timer,
      disposed = false;
    const player = video.current;
    const stop = () => {
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    async function start() {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
      if (disposed) return stop();
      player.srcObject = stream;
      await player.play();
      const { default: readQR } = await import('jsqr');
      if (disposed) return;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      function scan() {
        if (disposed) return;
        try {
          if (player.readyState >= 2 && player.videoWidth > 0) {
            const scale = Math.min(1, 960 / Math.max(player.videoWidth, player.videoHeight));
            const width = Math.round(player.videoWidth * scale);
            const height = Math.round(player.videoHeight * scale);
            if (canvas.width !== width || canvas.height !== height) {
              canvas.width = width;
              canvas.height = height;
            }
            ctx.drawImage(player, 0, 0, width, height);
            const result = readQR(ctx.getImageData(0, 0, width, height).data, width, height);
            if (result?.data?.trim()) return onRead(result.data.trim());
          }
          timer = setTimeout(scan, 200);
        } catch {
          onError();
        }
      }
      scan();
    }
    start().catch(() => {
      if (!disposed) onError();
    });
    return () => {
      disposed = true;
      stop();
      player.srcObject = null;
    };
  }, [onRead, onError]);
  return (
    <video
      ref={video}
      muted
      playsInline
      className="h-full w-full object-contain"
      aria-label="Camera soát vé"
    />
  );
}

export default function TicketScanner({ eventId, showId, busy, setBusy, onSuccess, onDenied }) {
  const [camera, setCamera] = useState(false);
  const [code, setCode] = useState('');
  const [qr, setQr] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const pending = useRef(false);
  const handleRead = useCallback((value) => {
    setCamera(false);
    setCode('');
    setQr(value);
  }, []);
  const handleCameraError = useCallback(() => {
    setCamera(false);
    setError('Không thể đọc camera. Hãy kiểm tra quyền truy cập hoặc nhập mã vé.');
  }, []);
  const clearFeedback = () => {
    setResult(null);
    setError('');
  };
  const submit = async (e) => {
    e.preventDefault();
    if (pending.current || (!qr && !code.trim())) return;
    clearFeedback();
    pending.current = true;
    setBusy(true);
    setCamera(false);
    try {
      const response = await checkInTicket({
        eventId: Number(eventId),
        showId: showId ? Number(showId) : null,
        ...(qr ? { qrToken: qr } : { ticketCode: code.trim() }),
      });
      setResult(response);
      setCode('');
      onSuccess();
    } catch (failure) {
      if ([401, 403].includes(failure.status)) onDenied(failure.message);
      else setError(failure.message || 'Không thể check-in vé.');
    } finally {
      setQr('');
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <section className="rounded-2xl bg-[#101928] p-5 text-white">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Quét mã QR</h2>
          <span className="flex items-center gap-2 text-xs text-slate-300">
            <span
              className={camera ? 'h-2 w-2 rounded-full bg-emerald-400' : 'h-2 w-2 rounded-full bg-slate-500'}
            />
            {camera ? 'Đang quét' : 'Camera tắt'}
          </span>
        </div>
        <div className="relative mt-4 flex h-44 items-center justify-center overflow-hidden rounded-xl bg-[#080f1b] md:h-64">
          {camera ? (
            <Camera onRead={handleRead} onError={handleCameraError} />
          ) : (
            <svg
              aria-hidden="true"
              width="88"
              height="88"
              viewBox="0 0 88 88"
              fill="none"
              strokeWidth="3"
              strokeLinejoin="round"
            >
              <path
                stroke="#F28167"
                d="M6 25V10Q6 6 10 6H25M63 6H78Q82 6 82 10V25M82 63V78Q82 82 78 82H63M25 82H10Q6 82 6 78V63"
              />
              <path
                stroke="#9CAEC5"
                d="M23 23h15v15H23zM50 23h15v15H50zM23 50h15v15H23zM49 51h8v8h8m0-11v4m-16 7v7m8-1h4"
              />
            </svg>
          )}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            clearFeedback();
            setQr('');
            setCode('');
            setCamera(!camera);
          }}
          className="mt-4 w-full rounded-xl border border-slate-500 py-3 text-sm font-semibold hover:bg-slate-700 disabled:opacity-60"
        >
          {camera ? 'Dừng camera' : 'Mở camera'}
        </button>
      </section>
      <section className="rounded-2xl border border-[#E2DED5] bg-white p-5">
        <h2 className="text-lg font-bold">{qr ? 'Đã đọc mã QR' : 'Nhập mã vé'}</h2>
        <form onSubmit={submit} className="mt-3 space-y-3">
          {qr ? (
            <div className="flex items-center justify-between gap-2 text-sm">
              <span role="status">Chờ xác nhận vào cửa</span>
              <button
                type="button"
                className="font-semibold text-[#A93624]"
                disabled={busy}
                onClick={() => setQr('')}
              >
                Bỏ mã
              </button>
            </div>
          ) : (
            <input
              aria-label="Mã vé"
              value={code}
              disabled={busy}
              autoComplete="off"
              onChange={(e) => {
                setCamera(false);
                clearFeedback();
                setCode(e.target.value);
              }}
              placeholder="Nhập mã in trên vé"
              className="w-full rounded-xl border border-[#D6D2C9] px-3 py-3 focus:border-[#C94932] focus:ring-[#C94932]"
            />
          )}
          <button
            type="submit"
            disabled={busy || (!qr && !code.trim())}
            className="w-full rounded-xl bg-[#C94932] py-3 text-sm font-bold text-white hover:bg-[#A93624] disabled:cursor-not-allowed disabled:bg-[#EAE7E1] disabled:text-[#666D74]"
          >
            {busy ? 'Đang xác nhận…' : 'Xác nhận check-in'}
          </button>
        </form>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {result && (
          <div role="status" className="mt-4 space-y-1 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="font-bold">Check-in thành công</p>
            <p className="break-words">
              {result.holderName} · {result.ticketTypeName}
            </p>
            <p>
              {result.showName} ·{' '}
              {new Date(result.checkInTime).toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
