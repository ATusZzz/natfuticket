import { useLayoutEffect, useRef, useState } from 'react';
import Icon from '../../components/common/Icon.jsx';

const DEFAULT_PAGE_SIZE = 4;

export function AccountListHeader({ title, description, filterLabel, filters, status, onFilter, result, children }) {
  return (
    <header className="account-list-header">
      <div className="account-list-heading">
        <div className="space-y-1">
          <h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2>
          {description && <p className="text-sm text-[#414A52]">{description}</p>}
        </div>
        {children}
      </div>
      <div className="account-list-toolbar">
        <div role="group" aria-label={filterLabel} tabIndex={-1} className="account-filter-group">
          {filters.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => onFilter(value)}>
              {label}
            </button>
          ))}
        </div>
        {result && <p className="text-sm text-[#68727C]">{result}</p>}
      </div>
    </header>
  );
}

export function AccountListResults({ data, loading, children }) {
  const content = useRef(null);
  const [layout, setLayout] = useState(null);
  const size = data?.size || DEFAULT_PAGE_SIZE;
  const reserveSpace = Boolean(data?.items.length);
  const fullPage = reserveSpace && !loading && data.items.length === size;

  useLayoutEffect(() => {
    if (!reserveSpace) return;
    const element = content.current;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      setLayout((previous) => {
        const sameWidth = previous?.width === width;
        if (sameWidth) return previous;
        // Giữ chiều cao trang đủ thẻ đầu tiên cho các trang ngắn hơn ở cùng độ rộng.
        return fullPage ? { width, height } : null;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [reserveSpace, fullPage]);

  return (
    <div className={reserveSpace ? 'account-page-reserve' : undefined}
      style={reserveSpace && layout ? { '--account-page-measured': `${layout.height}px` } : undefined}>
      <div ref={content} className="space-y-5">{children}</div>
    </div>
  );
}

export function AccountPagination({ data, page, onChange, label, loading = false }) {
  if (!data?.items.length) return null;
  const last = Math.ceil(data.total / (data.size || DEFAULT_PAGE_SIZE)) - 1;
  const pages = [...new Set([0, page - 1, page, page + 1, last])]
    .filter((value) => value >= 0 && value <= last)
    .sort((a, b) => a - b);

  return (
    <nav aria-label={label} className="account-pagination">
      <button type="button" className="account-pagination-step" disabled={loading || page === 0}
        aria-label="Trang trước" onClick={() => onChange(page - 1)}>
        <Icon aria-hidden="true">chevron_left</Icon><span>Trang trước</span>
      </button>
      {pages.map((value, index) => (
        <span key={value} className="account-pagination-item">
          {index > 0 && value - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}
          <button type="button" aria-label={'Trang ' + (value + 1)}
            aria-current={value === page ? 'page' : undefined} disabled={loading} onClick={() => onChange(value)}>
            {value + 1}
          </button>
        </span>
      ))}
      <button type="button" className="account-pagination-step" disabled={loading || !data.hasMore}
        aria-label="Trang sau" onClick={() => onChange(page + 1)}>
        <span>Trang sau</span><Icon aria-hidden="true">chevron_right</Icon>
      </button>
    </nav>
  );
}
