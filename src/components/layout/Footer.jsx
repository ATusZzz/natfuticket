import { useEffect, useRef, useState } from 'react';
import AppLink from '../common/AppLink.jsx';
import { getJson } from '../../services/api.js';
import './Footer.css';

export default function Footer({ config, loading = false }) {
  const footer = useRef(null);
  const [contact, setContact] = useState(null);

  useEffect(() => {
    if (config || loading) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        getJson('/api/platform-config', { signal: controller.signal, allowRefresh: false })
          .then((data) => {
            if (!controller.signal.aborted) setContact(data);
          })
          .catch(() => {
            // Giữ tên mặc định nếu chưa lấy được thông tin hỗ trợ.
          });
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(footer.current);
    return () => {
      observer.disconnect();
      controller.abort();
    };
  }, [config, loading]);

  const settings = config ?? contact;
  const name = settings?.platformName?.trim() || 'NATFU Ticket';
  const email = settings?.supportEmail?.trim();
  const phone = settings?.supportPhone?.trim();

  return (
    <footer ref={footer} className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <AppLink to="/" data-path="kham-pha" aria-label={name + ' — Trang chủ'}>
            {name}
          </AppLink>
          <p>© 2026 {name}. Tất cả quyền được bảo lưu.</p>
        </div>
        {email && (
          <div className="site-footer-contact">
            <span className="material-symbols-outlined" aria-hidden="true">
              mail
            </span>
            <span>
              <small>Email hỗ trợ</small>
              {email}
            </span>
          </div>
        )}
        {phone && (
          <div className="site-footer-contact">
            <span className="material-symbols-outlined" aria-hidden="true">
              call
            </span>
            <span>
              <small>Hotline hỗ trợ</small>
              {phone}
            </span>
          </div>
        )}
      </div>
    </footer>
  );
}
