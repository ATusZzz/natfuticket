import { useState } from 'react';
import {
  AdminDialog,
  AdminFeedback,
  AdminField,
  AdminMoney,
  AdminDate,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { payoutsPath, updatePayout } from '../../services/adminPayouts.js';

const actions = {
  create: 'Tạo phiếu đối soát',
  start: 'Bắt đầu chuyển khoản',
  reject: 'Từ chối',
  reopen: 'Mở lại phiếu',
  reset: 'Trả về chờ thanh toán',
  confirm: 'Xác nhận đã thanh toán',
};

function TransferInfo({ data }) {
  const [notice, setNotice] = useState('');
  async function copy(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('Đã sao chép ' + label.toLowerCase() + '.');
    } catch {
      setNotice('Không thể sao chép tự động. Hãy chọn và sao chép nội dung bên trên.');
    }
  }
  return (
    <section className="payout-transfer">
      <h3>Thông tin chuyển khoản</h3>
      <p>
        Chuyển tiền trong ứng dụng ngân hàng. Nếu chưa rõ kết quả, hãy kiểm tra sao kê và tránh chuyển lại.
      </p>
      {[
        ['Ngân hàng', data.bankName],
        ['Chủ tài khoản', data.accountHolderName],
        ['Số tài khoản', data.accountNumber],
        ['Nội dung', data.item.payoutCode],
        ['Số tiền (VND)', String(data.item.netAmount)],
      ].map(([label, value]) => (
        <div className="payout-line" key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
          <button
            type="button"
            className="secondary"
            aria-label={'Sao chép ' + label.toLowerCase()}
            onClick={() => copy(label, value)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              content_copy
            </span>
          </button>
        </div>
      ))}
      <span role="status">{notice}</span>
    </section>
  );
}

export default function PayoutDialog({ eventId, statuses, onClose, refresh }) {
  const resource = useAdminResource(payoutsPath + '/events/' + eventId);
  const [mode, setMode] = useState('');
  const action = useAdminAction();
  const data = resource.data;
  const item = data?.item;
  const status = item?.status;
  const allowed = item && !item.blockedReason;
  const [uncertain, setUncertain] = useState(false);
  async function run(op, values = {}) {
    const result = await action.run(
      () => updatePayout(data, op, values),
      op === 'confirm' ? 'Đã ghi nhận thanh toán.' : 'Đã cập nhật phiếu.',
    );
    if (result.ok) {
      resource.setData(result.data);
      setMode('');
      refresh();
    } else {
      setUncertain(true);
      refresh();
    }
  }
  function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (mode === 'confirm') {
      body.transferredAt = body.transferredAt + ':00+07:00';
      body.actualAmount = Number(body.actualAmount);
    }
    if (mode === 'confirm' || mode === 'reset') body.verified = body.verified === 'on';
    run(mode, body);
  }
  return (
    <AdminDialog title="Chi tiết đối soát" busy={action.busy} onClose={onClose}>
      <AdminFeedback {...resource} retry={resource.reload} />
      {item && (
        <div className="payout-detail">
          <h3>{item.eventName}</h3>
          {status === 'REJECTED' && <p>Số liệu bên dưới được tính lại để mở phiếu.</p>}
          <p>
            {item.organizerName} · {item.payoutCode || 'Chưa lập phiếu'} · {statuses[status]}
          </p>
          <div className="payout-breakdown">
            <div>
              Số vé hợp lệ<strong>{data.ticketsSold}</strong>
            </div>
            <div>
              Đơn đã hoàn
              <strong>
                <AdminMoney value={data.refunded} />
              </strong>
            </div>
            <div>
              Tổng tiền hợp lệ
              <strong>
                <AdminMoney value={item.totalRevenue} />
              </strong>
            </div>
            <div>
              Phí nền tảng
              <strong>
                <AdminMoney value={item.platformFee} />
              </strong>
            </div>
            <div>
              {status === 'BLOCKED' ? 'Dự tính, chưa thể chuyển' : 'Ban tổ chức nhận'}
              <strong>
                <AdminMoney value={item.netAmount} />
              </strong>
            </div>
          </div>
          {item.blockedReason && <p className="admin-error">{item.blockedReason}</p>}
          {status === 'COMPLETED' && (
            <p>
              Mã giao dịch {data.bankTransactionCode || '—'} · <AdminDate value={item.transferredAt} />
            </p>
          )}
          {status === 'PROCESSING' && data.canProcess && allowed && !uncertain && (
            <TransferInfo data={data} />
          )}
          <AdminFeedback {...action} />
          {uncertain ? (
            <p>
              Hãy đóng và mở lại chi tiết để kiểm tra trạng thái. Nếu đã chuyển tiền, không chuyển lần nữa.
            </p>
          ) : (
            <fieldset disabled={action.busy}>
              {!mode ? (
                <div className="admin-actions">
                  {status === 'READY' && allowed && (
                    <button onClick={() => run('create')}>{actions.create}</button>
                  )}
                  {status === 'PENDING' && (
                    <>
                      <button disabled={!allowed} onClick={() => run('start')}>
                        {actions.start}
                      </button>
                      <button className="secondary" onClick={() => setMode('reject')}>
                        {actions.reject}
                      </button>
                    </>
                  )}
                  {status === 'REJECTED' && (
                    <button disabled={!allowed} onClick={() => setMode('reopen')}>
                      {actions.reopen}
                    </button>
                  )}
                  {status === 'PROCESSING' && data.canProcess && (
                    <>
                      <button disabled={!allowed} onClick={() => setMode('confirm')}>
                        Đối chiếu sao kê
                      </button>
                      <button className="secondary" onClick={() => setMode('reset')}>
                        Chưa chuyển tiền
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <form key={mode} className="payout-form" onSubmit={submit}>
                  {mode === 'confirm' ? (
                    <>
                      <AdminField label="Mã giao dịch ngân hàng">
                        <input
                          name="bankTransactionCode"
                          required
                          maxLength={100}
                          pattern={String.raw`[a-zA-Z0-9._\/\-]+`}
                        />
                      </AdminField>
                      <AdminField label="Thời gian chuyển (giờ Việt Nam)">
                        <input type="datetime-local" name="transferredAt" required />
                      </AdminField>
                      <AdminField label="Số tiền thực chuyển (VND)">
                        <input
                          type="number"
                          name="actualAmount"
                          required
                          min="1"
                          step="1"
                          onChange={(e) =>
                            e.target.setCustomValidity(
                              Number(e.target.value) === item.netAmount
                                ? ''
                                : 'Số tiền không khớp với phiếu.',
                            )
                          }
                        />
                      </AdminField>
                      <AdminField label="Ghi chú">
                        <textarea name="notes" maxLength={500} rows={2} />
                      </AdminField>
                      <label>
                        <input type="checkbox" name="verified" required /> Tôi đã kiểm tra sao kê, đúng người
                        nhận, nội dung và số tiền.
                      </label>
                    </>
                  ) : (
                    <>
                      <AdminField label="Lý do">
                        <textarea name="reason" required maxLength={500} rows={2} />
                      </AdminField>
                      {mode === 'reset' && (
                        <label>
                          <input type="checkbox" name="verified" required /> Tôi đã xác minh tiền chưa bị trừ
                          và không còn giao dịch đang chờ ngân hàng xử lý.
                        </label>
                      )}
                    </>
                  )}
                  <div className="admin-actions">
                    <button type="button" className="secondary" onClick={() => setMode('')}>
                      Quay lại
                    </button>
                    <button type="submit">{actions[mode]}</button>
                  </div>
                </form>
              )}
            </fieldset>
          )}
          {data.history.length > 0 && (
            <details>
              <summary>Lịch sử xử lý</summary>
              {data.history.map((h, i) => (
                <p key={i}>
                  <AdminDate value={h.createdAt} /> · Admin #{h.actorId} · {actions[h.action.toLowerCase()]} —{' '}
                  {h.reason}
                </p>
              ))}
            </details>
          )}
        </div>
      )}
    </AdminDialog>
  );
}
