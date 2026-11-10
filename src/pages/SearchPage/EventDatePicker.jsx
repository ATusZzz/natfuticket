import { useEffect, useRef, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import {
  dateFilterLabel,
  datePresets,
  eventDateRange,
  formatEventDate,
  moveDay,
  moveMonth,
  todayInVietnam,
  utcDate,
} from '../../utils/eventDates.js';

const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const dayClass = 'h-9 rounded-lg text-sm focus-visible:outline focus-visible:outline-[#C94932]';
const monthTitle = new Intl.DateTimeFormat('vi-VN', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function CalendarMonth({ month, today, range, onSelect, className = '' }) {
  const firstWeekday = (utcDate(month).getUTCDay() + 6) % 7;
  const firstCell = moveDay(month, -firstWeekday);
  const end = range.to || range.from;

  return (
    <div className={className}>
      <h3 className="mb-3 text-center text-sm font-semibold capitalize text-[#20252B]">
        {monthTitle.format(utcDate(month))}
      </h3>
      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdays.map((day) => (
          <span key={day} className="py-1 text-xs font-medium text-[#68727C]">
            {day}
          </span>
        ))}
        {Array.from({ length: 42 }, (_, index) => {
          const day = moveDay(firstCell, index);
          if (day.slice(0, 7) !== month.slice(0, 7)) {
            return <span key={day} aria-hidden="true" className="h-9" />;
          }
          const selected = range.from && end && day >= range.from && day <= end;
          const edge = selected && (day === range.from || day === end);
          return (
            <button
              key={day}
              type="button"
              aria-label={formatEventDate(day)}
              aria-current={day === today ? 'date' : undefined}
              aria-pressed={Boolean(selected)}
              onClick={() => onSelect(day)}
              className={`${dayClass} ${
                edge
                  ? 'bg-[#C94932] font-semibold text-white'
                  : selected
                    ? 'bg-[#FAE8E1] text-[#A93624]'
                    : 'text-[#20252B] hover:bg-[#F6F4EF]'
              } ${day === today && !selected ? 'border border-[#C94932] font-semibold' : ''}`}
            >
              {Number(day.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function EventDatePicker({ filters, onChange }) {
  const [draft, setDraft] = useState(null);
  const [month, setMonth] = useState('');
  const root = useRef(null);
  const trigger = useRef(null);
  const today = todayInVietnam();
  const open = draft !== null;
  const incompleteRange = draft?.date === 'custom' && (!draft.from || !draft.to);

  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!root.current?.contains(event.target)) setDraft(null);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setDraft(null);
        trigger.current?.focus();
      }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function choosePreset(date) {
    const range = eventDateRange({ date }, today);
    setMonth((range.from || today).slice(0, 7) + '-01');
    setDraft({ date, from: '', to: '' });
  }

  function selectDay(day) {
    if (draft.date !== 'custom' || !draft.from || draft.to) {
      setDraft({ date: 'custom', from: day, to: '' });
      return;
    }
    const [from, to] = [draft.from, day].sort();
    setDraft({ date: 'custom', from, to });
  }

  return (
    <div ref={root} className="min-w-0 flex-1 sm:flex-none lg:relative">
      <Button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="event-date-picker"
        aria-label={`Thời gian diễn ra, ${dateFilterLabel(filters)}`}
        onClick={() => {
          if (open) {
            setDraft(null);
            return;
          }
          const range = eventDateRange(filters, today);
          setMonth((range.from || range.to || today).slice(0, 7) + '-01');
          setDraft({ date: filters.date, from: filters.from, to: filters.to });
        }}
        className="inline-flex h-10 w-full items-center gap-2 rounded-full border border-[#E2DED5] bg-white px-3 text-sm font-medium text-[#414A52] hover:border-[#C94932]/40"
      >
        <Icon className="material-symbols-outlined shrink-0 text-[18px]" aria-hidden="true">
          calendar_today
        </Icon>
        <span className="truncate">{dateFilterLabel(filters)}</span>
        <Icon className="material-symbols-outlined ml-auto shrink-0 text-[18px]" aria-hidden="true">
          {open ? 'close' : 'expand_more'}
        </Icon>
      </Button>
      {open && (
        <section
          id="event-date-picker"
          aria-label="Lọc theo ngày"
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl border border-[#E2DED5] bg-white p-3 shadow-lg sm:p-4 lg:left-auto lg:w-[680px]"
        >
          <div className="flex flex-wrap gap-2 border-b border-[#E2DED5] pb-3">
            {datePresets.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={draft.date === id}
                onClick={() => choosePreset(id)}
                className={`rounded-lg border px-3 py-2 text-xs font-medium sm:text-sm ${
                  draft.date === id
                    ? 'border-[#C94932] bg-[#FAE8E1] text-[#A93624]'
                    : 'border-[#E2DED5] text-[#414A52] hover:bg-[#F6F4EF]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="relative py-3">
            {[-1, 1].map((direction) => (
              <Button
                key={direction}
                type="button"
                aria-label={direction < 0 ? 'Tháng trước' : 'Tháng sau'}
                onClick={() => setMonth((current) => moveMonth(current, direction))}
                className={`absolute top-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A93624] hover:bg-[#FAE8E1] ${direction < 0 ? 'left-0' : 'right-0'}`}
              >
                <Icon className="material-symbols-outlined text-xl" aria-hidden="true">
                  {direction < 0 ? 'chevron_left' : 'chevron_right'}
                </Icon>
              </Button>
            ))}
            <div className="grid gap-4 md:grid-cols-2">
              <CalendarMonth
                month={month}
                today={today}
                range={eventDateRange(draft, today)}
                onSelect={selectDay}
              />
              <CalendarMonth
                className="hidden md:block"
                month={moveMonth(month, 1)}
                today={today}
                range={eventDateRange(draft, today)}
                onSelect={selectDay}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-[#E2DED5] pt-3">
            <Button
              type="button"
              onClick={() => choosePreset('all')}
              className="rounded-xl border border-[#C94932] px-3 py-2.5 text-sm font-semibold text-[#A93624] hover:bg-[#FAE8E1]"
            >
              Thiết lập lại
            </Button>
            <Button
              type="button"
              disabled={incompleteRange}
              onClick={() => {
                onChange(draft);
                setDraft(null);
                trigger.current?.focus();
              }}
              className="vv-cta-text rounded-xl bg-[#C94932] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#A93624] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Áp dụng
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}
