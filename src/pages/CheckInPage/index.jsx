import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import Header from '../../components/layout/Header.jsx';
import Sidebar from '../../components/layout/Sidebar.jsx';
import PageShell from '../../components/layout/PageShell.jsx';
import { checkInTicket, fetchTicketSalesStatuses } from '../../services/organizerEvents.js';
import metadata from './metadata.json';
import css from '../../styles/generated/soat_ve.css?inline';

export default function CheckInPage() {
  const [params] = useSearchParams();
  const event = useMemo(
    () => ({ id: params.get('event'), title: params.get('eventName') || 'Sự kiện đang soát vé' }),
    [params],
  );
  const [shows, setShows] = useState([]);
  const [showId, setShowId] = useState('');
  const [code, setCode] = useState('');
  const [entrySource, setEntrySource] = useState('manual');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [camera, setCamera] = useState(false);
  const video = useRef(null);
  useEffect(() => {
    if (!event.id) return;
    fetchTicketSalesStatuses(event)
      .then((x) => {
        setShows(x.shows || []);
        if (x.shows?.length === 1) setShowId(String(x.shows[0].showId));
      })
      .catch((e) => setError(e.message));
  }, [event]);
  useEffect(() => {
    let stream, timer;
    if (!camera || !video.current) return;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        stream = s;
        video.current.srcObject = s;
        const Detector = window.BarcodeDetector;
        if (Detector) {
          const d = new Detector({ formats: ['qr_code'] });
          timer = setInterval(async () => {
            const codes = await d.detect(video.current);
            if (codes[0]?.rawValue) {
              setCode(codes[0].rawValue);
              setEntrySource('qr');
              setCamera(false);
            }
          }, 500);
        }
      })
      .catch(() => setError('Không thể mở camera. Hãy kiểm tra quyền truy cập camera.'));
    return () => {
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camera]);
  const submit = async (e) => {
    e.preventDefault();
    if (!event.id) return setError('Hãy mở Soát vé từ một sự kiện cụ thể.');
    if (!code.trim()) return setError('Vui lòng nhập mã vé hoặc quét mã QR.');
    try {
      setError('');
      const reference = code.trim();
      const r = await checkInTicket({
        eventId: Number(event.id),
        showId: showId ? Number(showId) : null,
        ...(entrySource === 'qr' ? { qrToken: reference } : { ticketCode: reference }),
      });
      setResult(r);
      setCode('');
      setEntrySource('manual');
    } catch (x) {
      setResult(null);
      setError(x.message || 'Không thể check-in vé.');
    }
  };
  return (
    <PageShell metadata={metadata} css={css}>
      <Header variant="soat_ve" />
      <Sidebar variant="soat_ve" />
      <main className="min-h-screen bg-[#070e1d] pt-20 lg:pl-64">
        <div className="mx-auto max-w-5xl space-y-5 p-4 lg:p-8">
          <section className="rounded-[24px] bg-white p-6">
            <p className="text-xs font-bold uppercase text-[#C94932]">Soát vé</p>
            <h1 className="mt-1 text-2xl font-bold">{event.title}</h1>
            {!event.id && (
              <p className="mt-3 text-sm text-red-700">Hãy mở chức năng Soát vé từ panel quản lý sự kiện.</p>
            )}
            <select
              value={showId}
              onChange={(e) => setShowId(e.target.value)}
          className="mt-4 w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option value="">Tất cả suất diễn</option>
              {shows.map((s) => (
                <option key={s.showId} value={s.showId}>
                  {s.showName}
                </option>
              ))}
            </select>
          </section>
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-2xl bg-[#101827] p-5">
              <h2 className="font-bold text-white">Quét mã QR</h2>
              <div className="mt-4 flex min-h-64 items-center justify-center overflow-hidden rounded-xl bg-black">
                {camera ? (
                  <video ref={video} autoPlay muted playsInline className="h-64 w-full object-cover" />
                ) : (
                  <Icon className="material-symbols-outlined text-5xl text-slate-500">qr_code_scanner</Icon>
                )}
              </div>
              <Button
                onClick={() => setCamera(!camera)}
                className="mt-4 rounded-xl border border-slate-600 px-4 py-2 text-sm text-white"
              >
                {camera ? 'Dừng camera' : 'Mở camera'}
              </Button>
            </section>
            <section className="rounded-2xl bg-white p-5">
              <h2 className="font-bold">Nhập mã vé</h2>
              <form onSubmit={submit} className="mt-4 space-y-3">
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    setEntrySource('manual');
                  }}
                  placeholder="Nhập mã vé"
                  className="w-full rounded-xl border px-3 py-3"
                />
                <Button className="w-full rounded-xl bg-[#C94932] py-3 font-bold text-white">
                  Xác nhận
                </Button>
              </form>
              {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
              {result && (
                <section className="mt-4 rounded-xl bg-emerald-50 p-4 text-emerald-900">
                  <p className="font-bold">Check-in thành công</p>
                  <p className="mt-1 text-sm">
                    {result.holderName} · {result.ticketTypeName}
                  </p>
                  <p className="text-sm">{result.showName}</p>
                </section>
              )}
            </section>
          </div>
        </div>
      </main>
    </PageShell>
  );
}
