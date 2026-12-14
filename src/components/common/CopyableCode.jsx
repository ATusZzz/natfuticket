import { useEffect, useState } from 'react';
import Icon from './Icon.jsx';

export default function CopyableCode({ code, label, showLabel = false }) {
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 1000);
    return () => clearTimeout(timer);
  }, [feedback]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setFeedback({ copied: true, message: 'Đã sao chép ' + label + '.' });
    } catch {
      setFeedback({ copied: false, message: 'Không thể sao chép ' + label + '. Bạn có thể chọn và sao chép mã.' });
    }
  }

  return (
    <div className="account-booking-code">
      {showLabel && <span className="shrink-0">{label[0].toUpperCase() + label.slice(1)}</span>}
      <span className="account-code" title={code}>{code}</span>
      <button type="button" aria-label={`Sao chép ${label} ${code}`} title={'Sao chép ' + label}
        data-copied={feedback?.copied || undefined} onClick={copyCode}>
        <Icon aria-hidden="true">{feedback?.copied ? 'check' : 'content_copy'}</Icon>
      </button>
      {feedback && <span role="status" className="account-copy-notice">{feedback.message}</span>}
    </div>
  );
}
