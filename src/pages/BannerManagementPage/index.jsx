import { useState } from 'react';
import AdminModulePage from '../AdminDashboardPage/AdminModulePage.jsx';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminPagination,
  AdminDialog,
  AdminDate,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { saveBanner, deleteBanner, uploadBanner } from '../../services/adminBanners.js';

const localTime = (value) =>
  value ? new Date(Date.parse(value) + 7 * 3600000).toISOString().slice(0, 16) : '';
const serverTime = (value) => (value ? new Date(value + ':00+07:00').toISOString() : null);
function BannerDialog({ banner, onClose, onSaved }) {
  const action = useAdminAction();
  const upload = useAdminAction();
  const [form, setForm] = useState({
    title: banner?.title || '',
    imageUrl: banner?.imageUrl || '',
    targetUrl: banner?.targetUrl || '/',
    enabled: banner?.enabled ?? false,
    sortOrder: banner?.sortOrder ?? 0,
    startsAt: localTime(banner?.startsAt),
    endsAt: localTime(banner?.endsAt),
    reason: '',
  });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    const result = await action.run(() =>
      saveBanner(banner?.id, {
        ...form,
        version: banner?.version ?? null,
        startsAt: serverTime(form.startsAt),
        endsAt: serverTime(form.endsAt),
      }),
    );
    if (result.ok) {
      onSaved();
      onClose();
    }
  }
  async function fileSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const result = await upload.run(() => uploadBanner(file), 'Đã tải ảnh lên máy chủ.');
    if (result.ok) set('imageUrl', result.data.imageUrl);
    event.target.value = '';
  }
  const busy = action.busy || upload.busy;
  return (
    <AdminDialog title={banner ? 'Chỉnh sửa banner' : 'Thêm banner'} busy={busy} onClose={onClose}>
      <form onSubmit={submit}>
        <fieldset disabled={busy}>
          <AdminField label="Tiêu đề banner">
            <input
              required
              maxLength={160}
              value={form.title}
              onChange={(event) => set('title', event.target.value)}
            />
          </AdminField>
          <AdminField label="URL ảnh HTTPS hoặc ảnh đã tải lên">
            <input
              required
              maxLength={1024}
              value={form.imageUrl}
              onChange={(event) => set('imageUrl', event.target.value)}
            />
          </AdminField>
          <AdminField label="Tải ảnh PNG/JPEG (tối đa 5 MB)">
            <input type="file" accept="image/png,image/jpeg" onChange={fileSelected} />
          </AdminField>
          {form.imageUrl && (
            <img className="admin-banner-preview" src={form.imageUrl} alt="Xem trước banner" />
          )}
          <AdminField label="Liên kết khi bấm banner">
            <input
              required
              maxLength={1024}
              value={form.targetUrl}
              onChange={(event) => set('targetUrl', event.target.value)}
            />
          </AdminField>
          <AdminField label="Thứ tự hiển thị">
            <input
              type="number"
              required
              min={0}
              max={10000}
              value={form.sortOrder}
              onChange={(event) => set('sortOrder', Number(event.target.value))}
            />
          </AdminField>
          <AdminField label="Bắt đầu (giờ Việt Nam)">
            <input
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) => set('startsAt', event.target.value)}
            />
          </AdminField>
          <AdminField label="Kết thúc (giờ Việt Nam)">
            <input
              type="datetime-local"
              value={form.endsAt}
              onChange={(event) => set('endsAt', event.target.value)}
            />
          </AdminField>
          <label>
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(event) => set('enabled', event.target.checked)}
            />{' '}
            Bật hiển thị trên trang chủ
          </label>
          <AdminField label="Lý do thay đổi">
            <textarea
              required
              rows={3}
              maxLength={500}
              value={form.reason}
              onChange={(event) => set('reason', event.target.value)}
            />
          </AdminField>
        </fieldset>
        <AdminFeedback {...action} />
        <AdminFeedback {...upload} />
        <div className="admin-actions">
          <button type="button" className="secondary" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <button type="submit" disabled={busy}>
            {busy ? 'Đang xử lý...' : 'Lưu banner'}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
function DeleteDialog({ banner, onClose, onSaved }) {
  const action = useAdminAction();
  const [reason, setReason] = useState('');
  async function submit(event) {
    event.preventDefault();
    const result = await action.run(() =>
      deleteBanner(banner.id, { version: banner.version, reason }),
    );
    if (result.ok) {
      onSaved();
      onClose();
    }
  }
  return (
    <AdminDialog title="Xóa banner" busy={action.busy} onClose={onClose}>
      <p>{banner.title}</p>
      <form onSubmit={submit}>
        <AdminField label="Lý do xóa">
          <textarea
            required
            maxLength={500}
            value={reason}
            disabled={action.busy}
            onChange={(event) => setReason(event.target.value)}
          />
        </AdminField>
        <AdminFeedback {...action} />
        <div className="admin-actions">
          <button type="button" className="secondary" disabled={action.busy} onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="danger" disabled={action.busy}>
            Xác nhận xóa
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
export default function BannerManagementPage() {
  const [page, setPage] = useState(0);
  const [editor, setEditor] = useState(null);
  const [remove, setRemove] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useAdminResource(`/api/admin/banners?page=${page}&size=10`);
  const saved = () => {
    resource.reload();
    setNotice('Đã cập nhật danh sách banner.');
  };
  return (
    <AdminModulePage
      activeVariant="quan_ly_banner"
      title="Quản lý banner"
      summary="Quản lý banner trang chủ, thứ tự và khoảng thời gian hiển thị. Chỉ banner đã bật và trong lịch được công khai."
    >
      <AdminPanel title="Banner trang chủ">
        <div className="admin-actions">
          <button type="button" onClick={() => setEditor({})}>
            Thêm banner
          </button>
          <button type="button" className="secondary" onClick={resource.reload}>
            Tải lại
          </button>
        </div>
        <AdminFeedback {...resource} notice={notice} retry={resource.reload} />
        {resource.data && (
          <>
            <div className="admin-table-scroll">
              <table aria-label="Danh sách banner">
                <thead>
                  <tr>
                    <th>Ảnh</th>
                    <th>Banner / Liên kết</th>
                    <th>Lịch hiển thị</th>
                    <th>Thứ tự</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {resource.data.items.map((banner) => (
                    <tr key={banner.id}>
                      <td>
                        <img className="admin-thumbnail" src={banner.imageUrl} alt={banner.title} />
                      </td>
                      <td>
                        <strong>{banner.title}</strong>
                        <small>{banner.targetUrl}</small>
                        <span className="admin-badge">{banner.enabled ? 'Đã bật' : 'Đã tắt'}</span>
                      </td>
                      <td>
                        <AdminDate value={banner.startsAt} />
                        <br />
                        <AdminDate value={banner.endsAt} />
                      </td>
                      <td>{banner.sortOrder}</td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="secondary"
                            onClick={() => setEditor(banner)}
                          >
                            Chỉnh sửa
                          </button>
                          <button
                            type="button"
                            className="danger"
                            onClick={() => setRemove(banner)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!resource.data.items.length && (
                    <tr>
                      <td colSpan={5}>
                        Chưa có banner. Trang chủ tiếp tục hiển thị banner mặc định.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination data={resource.data} page={page} onChange={setPage} />
          </>
        )}
      </AdminPanel>
      {editor && (
        <BannerDialog
          banner={editor.id ? editor : null}
          onClose={() => setEditor(null)}
          onSaved={saved}
        />
      )}
      {remove && <DeleteDialog banner={remove} onClose={() => setRemove(null)} onSaved={saved} />}
    </AdminModulePage>
  );
}
