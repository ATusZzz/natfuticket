import { useRef, useState } from 'react';
import Icon from '../../components/common/Icon.jsx';
import { eventTimestamp } from '../../data/eventCreation.js';
import FormField from './FormField.jsx';

const displayTime = (value) =>
  value.replace(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})$/, '$3/$2/$1 $4');

function readTime(input) {
  let text = input.value;
  // Add separators only while appending digits, so editing the middle keeps the caret.
  if (input.selectionStart === text.length && /^\d{2}\/?\d{0,2}\/?\d{0,4} ?\d{0,2}:?\d{0,2}$/.test(text)) {
    text = text.replace(/^(\d{2})(\d)/, '$1/$2')
      .replace(/^(\d{2}\/\d{2})(\d)/, '$1/$2')
      .replace(/^(\d{2}\/\d{2}\/\d{4})(\d)/, '$1 $2')
      .replace(/^(\d{2}\/\d{2}\/\d{4} \d{2})(\d)/, '$1:$2');
  }
  // Keep partial entries in the local draft. Only complete dates reach the API.
  return text.replace(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}:\d{2})$/, '$3-$2-$1T$4');
}

function DateTimeInput({ value, onChange, className, pickerLabel, ...props }) {
  const picker = useRef(null);
  const [expanded, setExpanded] = useState(false);
  function openPicker() {
    if (!picker.current.showPicker) {
      setExpanded(!expanded);
      return;
    }
    try {
      picker.current.showPicker();
    } catch {
      setExpanded(true);
    }
  }

  return (
    <div className="relative">
      <input
        {...props}
        className={className + ' !pr-12'}
        type="text"
        inputMode="numeric"
        placeholder="dd/mm/yyyy HH:mm"
        autoComplete="off"
        value={displayTime(value)}
        onChange={(event) => onChange({ target: { value: readTime(event.target) } })}
      />
      <button
        type="button"
        aria-label={pickerLabel}
        title={pickerLabel}
        className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-lg text-[#A93624] hover:bg-[#FAE8E1]"
        onClick={openPicker}
      >
        <Icon className="material-symbols-outlined text-xl" aria-hidden="true">calendar_month</Icon>
      </button>
      <input
        ref={picker}
        type="datetime-local"
        aria-label={pickerLabel + ' bằng bộ chọn'}
        aria-hidden={!expanded}
        tabIndex={expanded ? 0 : -1}
        className={expanded ? 'creation-input mt-2' : 'pointer-events-none absolute bottom-0 right-0 w-1 opacity-0'}
        value={Number.isFinite(eventTimestamp(value)) ? value : ''}
        onChange={onChange}
      />
    </div>
  );
}

export default function DateTimeField({ label, value, error, ...props }) {
  const [blurred, setBlurred] = useState(false);
  const invalid = value && !Number.isFinite(eventTimestamp(value));
  return (
    <FormField
      {...props}
      as={DateTimeInput}
      label={label}
      pickerLabel={'Chọn ngày giờ: ' + label}
      value={value}
      onBlur={() => setBlurred(true)}
      onFocus={() => setBlurred(false)}
      error={invalid && (blurred || error) ? 'Nhập ngày giờ hợp lệ theo dạng dd/mm/yyyy HH:mm.' : error}
    />
  );
}
