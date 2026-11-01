import { useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import { categories, cities } from '../../data/categories.js';

const selectClass =
  'h-11 w-full rounded-xl border border-[#E2DED5] bg-white px-3 text-sm text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/20 transition';

const prices = [
  { id: 'all', label: 'Tất cả mức giá' },
  { id: 'free', label: 'Miễn phí' },
  { id: 'under-500k', label: 'Dưới 500.000đ' },
  { id: '500k-1m', label: '500.000đ – 1.000.000đ' },
  { id: 'over-1m', label: 'Trên 1.000.000đ' },
];

const sorts = [
  { id: 'date-asc', label: 'Ngày diễn ra gần nhất' },
  { id: 'price-asc', label: 'Giá: Thấp đến cao' },
  { id: 'price-desc', label: 'Giá: Cao đến thấp' },
];

export default function ResultsToolbar({ filters, total, onChange, onClear }) {
  const [expanded, setExpanded] = useState(false);

  const category = categories.find((c) => c.id === filters.category);
  const city = cities.find((c) => c.id === filters.city);
  const price = prices.find((p) => p.id === filters.price);

  const chips = [
    filters.q && { key: 'q', label: `"${filters.q}"` },
    filters.category !== 'all' && { key: 'category', label: category?.label },
    filters.city !== 'all' && { key: 'city', label: city?.label },
    filters.price !== 'all' && { key: 'price', label: price?.label },
    filters.date !== 'all' && {
      key: 'date',
      label:
        filters.date === 'week'
          ? '7 ngày tới'
          : filters.date === 'month'
            ? '30 ngày tới'
            : 'Khoảng ngày tùy chọn',
    },
  ].filter(Boolean);

  const activeFilterCount = [
    filters.category !== 'all',
    filters.city !== 'all',
    filters.price !== 'all',
    filters.date !== 'all',
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Header thanh kết quả */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="space-y-1">
          <h1 className="font-headline-md text-headline-md font-bold text-[#20252B]">
            {filters.q ? (
              <>
                Kết quả tìm kiếm:{' '}
                <span className="text-[#C94932]">{filters.q}</span>
              </>
            ) : (
              'Khám phá sự kiện'
            )}
          </h1>
          <p className="text-sm text-[#68727C]" aria-live="polite">
            {total > 0 ? (
              <>
                <span className="font-semibold text-[#20252B]">{total}</span> sự kiện phù hợp
                {filters.category !== 'all' ? ` · ${category?.label}` : ''}
              </>
            ) : (
              'Không tìm thấy sự kiện phù hợp'
            )}
          </p>
        </div>

        {/* Bộ điều khiển filter nhanh */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Lọc theo thời gian nhanh */}
          <div className="relative">
            <Icon
              className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#68727C]"
              aria-hidden="true"
            >
              calendar_today
            </Icon>
            <select
              aria-label="Thời gian diễn ra"
              value={filters.date}
              onChange={(e) => onChange({ date: e.target.value })}
              className="h-10 cursor-pointer rounded-full border border-[#E2DED5] bg-white pl-9 pr-8 text-xs text-[#414A52] focus:border-[#C94932] focus:outline-none sm:text-sm"
            >
              <option value="all">Tất cả các ngày</option>
              <option value="week">7 ngày tới</option>
              <option value="month">30 ngày tới</option>
              <option value="custom">Chọn khoảng ngày</option>
            </select>
          </div>

          {/* Nút mở/đóng bộ lọc nâng cao */}
          <Button
            type="button"
            aria-expanded={expanded}
            aria-controls="event-filter-panel"
            onClick={() => setExpanded((prev) => !prev)}
            className="vv-cta-text relative inline-flex h-10 items-center gap-1.5 rounded-full bg-[#C94932] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#A93624]"
          >
            <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </Icon>
            <span>Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#20252B] text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
            <Icon className="material-symbols-outlined text-[18px]" aria-hidden="true">
              {expanded ? 'expand_less' : 'expand_more'}
            </Icon>
          </Button>

          {/* Nút xóa tất cả nếu có filter đang bật */}
          {chips.length > 0 && (
            <Button
              type="button"
              onClick={onClear}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#E2DED5] bg-white px-4 text-sm font-semibold text-[#68727C] transition-colors hover:border-[#C94932]/40 hover:bg-[#FAE8E1] hover:text-[#A93624]"
            >
              <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                filter_alt_off
              </Icon>
              Xóa bộ lọc
            </Button>
          )}
        </div>
      </div>

      {/* Chips bộ lọc đang bật */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <div
              key={chip.key}
              className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border border-[#E7C2B7] bg-[#FAE8E1] pl-3 pr-2 text-xs text-[#A93624]"
            >
              <span className="max-w-[180px] truncate">{chip.label}</span>
              <Button
                type="button"
                aria-label={`Xóa bộ lọc ${chip.label}`}
                onClick={() => onChange({ [chip.key]: '' })}
                className="inline-flex rounded-full p-0.5 hover:bg-[#C94932]/20"
              >
                <Icon className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  close
                </Icon>
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Picker khoảng ngày tùy chọn */}
      {filters.date === 'custom' && (
        <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E2DED5] bg-white p-4">
          <label className="flex flex-col gap-1 text-sm text-[#414A52]">
            Từ ngày
            <input
              type="date"
              value={filters.from}
              max={filters.to || undefined}
              onChange={(e) => onChange({ from: e.target.value })}
              className={selectClass}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm text-[#414A52]">
            Đến ngày
            <input
              type="date"
              value={filters.to}
              min={filters.from || undefined}
              onChange={(e) => onChange({ to: e.target.value })}
              className={selectClass}
            />
          </label>
        </div>
      )}

      {/* Panel bộ lọc nâng cao */}
      {expanded && (
        <div
          id="event-filter-panel"
          role="group"
          aria-label="Bộ lọc nâng cao"
          className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E2DED5] bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <label className="flex flex-col gap-2 text-sm font-medium text-[#414A52]">
            Danh mục
            <select
              value={filters.category}
              onChange={(e) => onChange({ category: e.target.value })}
              className={selectClass}
              aria-label="Lọc theo danh mục"
            >
              {categories.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-[#414A52]">
            Khu vực
            <select
              value={filters.city}
              onChange={(e) => onChange({ city: e.target.value })}
              className={selectClass}
              aria-label="Lọc theo khu vực"
            >
              {cities.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-[#414A52]">
            Giá vé
            <select
              value={filters.price}
              onChange={(e) => onChange({ price: e.target.value })}
              className={selectClass}
              aria-label="Lọc theo giá vé"
            >
              {prices.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-[#414A52]">
            Sắp xếp
            <select
              value={filters.sort}
              onChange={(e) => onChange({ sort: e.target.value })}
              className={selectClass}
              aria-label="Thứ tự sắp xếp"
            >
              {sorts.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <Button
              type="button"
              className="text-sm font-semibold text-[#A93624] transition-colors hover:text-[#20252B]"
              onClick={onClear}
            >
              Xóa tất cả bộ lọc
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
