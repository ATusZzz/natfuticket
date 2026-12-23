import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import useEventCategories from '../../hooks/useEventCategories.js';
import { cities } from '../../data/categories.js';
import { provinceCode } from '../../services/provinces.js';
import { dateFilterLabel } from '../../utils/eventDates.js';
import EventDatePicker from './EventDatePicker.jsx';

const selectClass =
  'h-11 w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-sm text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/20 transition';

const ticketTypes = [
  { id: 'all', label: 'Tất cả' },
  { id: 'free', label: 'Miễn phí' },
  { id: 'fee', label: 'Có phí' },
];

export default function ResultsToolbar({
  filters,
  total,
  onChange,
  onClear,
  provinces,
  provinceError,
  retryProvinces,
}) {
  const [expanded, setExpanded] = useState(false);

  const { categories, loading, error, retry } = useEventCategories();
  const category = categories.find((item) => item.id === filters.category);
  const categoryLabel = category?.label ?? filters.category;
  const province = provinces.find((item) => item.id === filters.city);
  const cityLabel = cities.find(({ id }) => provinceCode(id) === filters.city)?.label || province?.label;
  const price = ticketTypes.find((item) => item.id === filters.price);
  const chips = [
    filters.upcoming && { key: 'upcoming', label: 'Sự kiện sắp tới' },
    filters.featured && {
      key: 'featured',
      label: filters.featured === 'true' ? 'Sự kiện nổi bật' : 'Sự kiện không nổi bật',
    },
    filters.q && { key: 'q', label: '"' + filters.q + '"' },
    filters.city !== 'all' && { key: 'city', label: cityLabel || 'Khu vực ' + filters.city },
    filters.category !== 'all' && { key: 'category', label: categoryLabel },
    filters.price !== 'all' && { key: 'price', label: price.label },
    filters.date !== 'all' && { key: 'date', label: dateFilterLabel(filters) },
  ].filter(Boolean);
  const activeFilterCount = [filters.city, filters.category, filters.price].filter(
    (value) => value !== 'all',
  ).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 space-y-1">
          <h2 className="font-headline-md text-headline-md font-bold break-words text-[#20252B]">
            {filters.q ? (
              <>
                Kết quả tìm kiếm: <span className="text-[#C94932]">{filters.q}</span>
              </>
            ) : (
              'Khám phá sự kiện'
            )}
          </h2>
          <p className="text-sm text-[#68727C]" aria-live="polite">
            {total === null ? null : total > 0 ? (
              <>
                <span className="font-semibold text-[#20252B]">{total}</span> sự kiện phù hợp
                {filters.category !== 'all' ? ' · ' + categoryLabel : ''}
              </>
            ) : (
              'Không tìm thấy sự kiện phù hợp'
            )}
          </p>
        </div>

        <div className="relative flex w-full items-center justify-end gap-2 lg:w-auto lg:shrink-0">
          <EventDatePicker filters={filters} onChange={onChange} />
          <Button
            type="button"
            aria-expanded={expanded}
            aria-controls="event-filter-panel"
            onClick={() => setExpanded((previous) => !previous)}
            className="vv-cta-text relative inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#C94932] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#A93624]"
          >
            <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </Icon>
            <span>Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-[#E7C2B7] bg-[#FAE8E1] text-[10px] font-bold text-[#A93624]"
              >
                {activeFilterCount}
              </span>
            )}
            <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {expanded ? 'expand_less' : 'expand_more'}
            </Icon>
          </Button>
        </div>
      </div>

      {expanded && (
        <div
          id="event-filter-panel"
          role="group"
          aria-label="Bộ lọc nâng cao"
          className="grid grid-cols-2 items-end gap-3 rounded-2xl border border-[#E2DED5] bg-white p-4 shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <label className="col-span-2 flex min-w-0 flex-col gap-2 text-sm font-medium text-[#414A52] lg:col-span-1">
            Khu vực
            <select
              value={filters.city}
              onChange={(event) => onChange({ city: event.target.value })}
              className={selectClass}
              aria-busy={!provinceError && provinces.length === 0}
            >
              <option value="all">Toàn quốc</option>
              {filters.city !== 'all' && !province && (
                <option value={filters.city}>{cityLabel || 'Khu vực ' + filters.city}</option>
              )}
              {provinces.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[#414A52]">
            Danh mục
            <select
              aria-busy={loading}
              value={filters.category}
              onChange={(event) => onChange({ category: event.target.value })}
              className={selectClass}
            >
              {!category && <option value={filters.category}>{categoryLabel}</option>}
              {categories.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-2 text-sm font-medium text-[#414A52]">
            Loại vé
            <select
              value={filters.price}
              onChange={(event) => onChange({ price: event.target.value })}
              className={selectClass}
            >
              {ticketTypes.map(({ id, label }) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <Button
            type="button"
            onClick={onClear}
            disabled={!chips.length}
            className="col-span-2 inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E2DED5] px-4 text-sm font-semibold text-[#68727C] hover:border-[#C94932]/40 hover:text-[#A93624] disabled:cursor-not-allowed disabled:opacity-50 lg:col-span-1"
          >
            <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
              filter_alt_off
            </Icon>
            Xóa bộ lọc
          </Button>

          {error && (
            <button type="button" className="col-span-full text-sm text-[#A93624] underline" onClick={retry}>
              Tải lại danh mục
            </button>
          )}
          {provinces.length === 0 && (
            <p className="col-span-full text-xs text-[#68727C]" role="status">
              {provinceError ? (
                <>
                  Không tải được danh sách tỉnh thành.{' '}
                  <button
                    type="button"
                    className="font-semibold text-[#A93624] underline"
                    onClick={retryProvinces}
                  >
                    Thử lại
                  </button>
                </>
              ) : (
                'Đang tải danh sách tỉnh thành…'
              )}
            </p>
          )}
        </div>
      )}

      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chips.map(({ key, label }) => (
            <div
              key={key}
              className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-[#E7C2B7] bg-[#FAE8E1] pl-3 pr-2 text-xs text-[#A93624]"
            >
              <span className="max-w-[180px] truncate">{label}</span>
              <Button
                type="button"
                aria-label={'Xóa bộ lọc ' + (key === 'q' ? filters.q : label)}
                onClick={() => onChange({ [key]: '' })}
                className="inline-flex rounded-full p-0.5 hover:bg-[#E7C2B7]"
              >
                <Icon className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </Icon>
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
