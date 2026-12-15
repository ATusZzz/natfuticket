import Icon from '../../components/common/Icon.jsx';
import CopyableCode from '../../components/common/CopyableCode.jsx';
import { formatVND } from '../../utils/classes.js';
import { formatShowTime } from '../../utils/eventDetails.js';
import { transactionStatuses } from '../../services/payments.js';

const tones = { SUCCESS: 'success', PENDING: 'warning', FAILED: 'danger', REVIEW_REQUIRED: 'warning' };

export default function TransactionCard({ transaction: t, onOpen }) {
  return (
    <article className="account-record account-transaction-card">
      <div className="account-record-header">
        <div className="account-record-meta">
          <CopyableCode code={t.transactionCode} label="mã giao dịch" />
          {t.paidAt && <time dateTime={t.paidAt}>{formatShowTime(t.paidAt)}</time>}
        </div>
        <span className="account-status" data-tone={tones[t.status]}>{transactionStatuses[t.status] || t.status}</span>
      </div>
      <div className="account-record-body">
        <div className="account-event account-transaction-event">
          <span className="account-transaction-icon"><Icon aria-hidden="true">receipt_long</Icon></span>
          <div className="min-w-0">
            <h4 className="account-event-title">{t.eventTitle}</h4>
            <p className="account-event-subtitle">Phương thức: <strong>{t.method === 'FREE' ? 'Miễn phí' : t.method}</strong></p>
          </div>
        </div>
        <div className="account-record-actions">
          <div>
            <p className="account-record-label">Số tiền giao dịch</p>
            <p className="account-record-amount">{formatVND(t.amount)}</p>
          </div>
          <button type="button" className="account-action" onClick={() => onOpen(t)}>Xem chi tiết</button>
        </div>
      </div>
    </article>
  );
}
