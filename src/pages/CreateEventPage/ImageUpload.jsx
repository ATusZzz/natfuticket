import { useEffect, useRef, useState } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';

export default function ImageUpload({
  id,
  label,
  caption,
  value,
  onChange,
  onBusyChange,
  error,
  required,
  contain = false,
  aspectRatio = '16 / 9',
  compact = false,
  naturalPreview = false,
}) {
  const [uploadError, setUploadError] = useState('');
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);
  const requestVersion = useRef(0);
  useEffect(
    () => () => {
      requestVersion.current += 1;
      onBusyChange?.(id, false);
    },
    [id, onBusyChange],
  );
  const message = uploadError || error;

  async function selectImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const currentRequest = ++requestVersion.current;
    setUploadError('');
    setBusy(false);
    onBusyChange?.(id, false);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setUploadError('Chọn ảnh PNG, JPG hoặc WEBP không quá 10 MB.');
      return;
    }
    setBusy(true);
    onBusyChange?.(id, true);
    try {
      const url = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
      });
      await new Promise((resolve, reject) => {
        const preview = new Image();
        preview.onload = resolve;
        preview.onerror = reject;
        preview.src = url;
      });
      if (currentRequest === requestVersion.current) onChange({ name: file.name, url });
    } catch {
      if (currentRequest === requestVersion.current)
        setUploadError('Không đọc được ảnh này. Vui lòng chọn ảnh khác.');
    } finally {
      if (currentRequest === requestVersion.current) {
        setBusy(false);
        onBusyChange?.(id, false);
      }
    }
  }

  return (
    <div className="min-w-0 space-y-2">
      <div>
        <p className="text-[13px] font-semibold text-slate-200">
          {label}
          {required && <span className="ml-1 text-[#FF8C75]">*</span>}
        </p>
        {caption && (
          <p id={`${id}-caption`} className="mt-1 text-xs font-normal text-slate-400">
            {caption}
          </p>
        )}
      </div>
      <label
        htmlFor={id}
        tabIndex={message ? -1 : undefined}
        data-validation-focus={message ? '' : undefined}
        className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-dashed bg-white transition-colors hover:border-[#C94932] focus-within:ring-2 focus-within:ring-[#C94932] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C94932] ${message ? 'border-[#A93624]' : 'border-[#E2DED5]'}`}
        style={naturalPreview && value ? undefined : { aspectRatio }}
      >
        {value ? (
          <img
            src={value.url}
            alt={`Xem trước ${label.toLocaleLowerCase('vi-VN')}`}
            className={naturalPreview ? 'block w-full' : `absolute inset-0 h-full w-full ${contain ? 'object-contain' : 'object-cover'}`}
            style={naturalPreview ? { height: 'auto' } : undefined}
          />
        ) : (
          <span className={`flex flex-col items-center text-center text-slate-400 ${compact ? 'gap-1 p-2' : 'gap-2 p-4'}`}>
            <Icon className={`material-symbols-outlined ${compact ? 'text-xl' : 'text-[30px]'}`} aria-hidden="true">
              add_photo_alternate
            </Icon>
            <span className={compact ? 'text-xs' : 'text-sm'}>{busy ? 'Đang đọc ảnh…' : 'Chọn ảnh từ thiết bị'}</span>
          </span>
        )}
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          aria-label={label}
          aria-required={required}
          aria-invalid={Boolean(message)}
          aria-describedby={[caption ? `${id}-caption` : null, message ? `${id}-error` : `${id}-hint`]
            .filter(Boolean)
            .join(' ')}
          disabled={busy}
          onChange={selectImage}
          className="sr-only"
        />
      </label>
      <div
        className={`flex gap-2 ${caption ? 'flex-col items-center' : 'flex-wrap items-center justify-between'}`}
      >
        <p id={`${id}-hint`} className="text-xs text-slate-400">
          PNG, JPG, WEBP · Tối đa 10 MB
        </p>
        {value && (
          <div className="flex gap-3">
            <Button
              type="button"
              disabled={busy}
              className="creation-link"
              onClick={() => inputRef.current?.click()}
            >
              Đổi ảnh
            </Button>
            <Button
              type="button"
              disabled={busy}
              className="text-xs text-[#68727C] hover:text-[#A93624]"
              aria-label={`Xóa ${label.toLocaleLowerCase('vi-VN')}`}
              onClick={() => {
                requestVersion.current += 1;
                setUploadError('');
                onChange(null);
              }}
            >
              Xóa
            </Button>
          </div>
        )}
      </div>
      {value && (
        <p className="truncate text-xs text-slate-500" title={value.name}>
          {value.name}
        </p>
      )}
      {message && (
        <p id={`${id}-error`} className="text-xs text-[#A93624]">
          {message}
        </p>
      )}
    </div>
  );
}
