import { useState } from 'react';
import SelectedBannerList from './SelectedBannerList.jsx';
import AdminModulePage from '../AdminDashboardPage/AdminModulePage.jsx';
import {
  AdminPanel,
  AdminField,
  AdminFeedback,
  AdminPagination,
  AdminDate,
} from '../../components/admin/AdminControls.jsx';
import useAdminResource from '../../hooks/useAdminResource.js';
import useAdminAction from '../../hooks/useAdminAction.js';
import { adminQuery } from '../../services/adminApi.js';
import { selectEvent, removeEvent, reorderEvents } from '../../services/adminBanners.js';

export default function BannerManagementPage() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const events = useAdminResource('/api/admin/banners/events?' + adminQuery({ q: query, page, size: 10 }));
  const selection = useAdminResource('/api/admin/banners/selection');
  const action = useAdminAction();
  const selected = selection.data ?? [];
  const selectedIds = new Set(selected.map((item) => item.eventId));
  const limit = 20;

  function filter(event) {
    event.preventDefault();
    setPage(0);
    setQuery(search.trim());
  }
  async function update(operation, message) {
    const result = await action.run(operation, message);
    if (result.ok || result.error?.status === 409) {
      selection.reload();
      events.reload();
    }
  }
  async function reorder(from, to) {
    const next = [...selected];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    // Keep the list mounted while saving. The order endpoint returns 204 on success.
    selection.setData(next);
    const result = await action.run(
      () =>
        reorderEvents(
          selected.map((item) => item.id),
          next.map((item) => item.id),
        ),
      'Đã cập nhật thứ tự trình chiếu.',
    );
    if (!result.ok) {
      selection.setData(selected);
      if (result.error?.status === 409) selection.reload();
    }
  }
  return (
    <AdminModulePage
      activeVariant="quan_ly_banner"
      title="Quản lý banner"
      summary="Chọn ảnh bìa của sự kiện sắp diễn ra để hiển thị trên trang chủ."
    >
      <AdminFeedback error={action.error} />
      <AdminPanel
        title={
          <span className="selected-banner-heading">
            {selection.data ? `Đã chọn (${selected.length}/${limit})` : 'Sự kiện đã chọn'}
            <span role="status">{action.busy ? 'Đang lưu…' : action.notice}</span>
          </span>
        }
      >
        <AdminFeedback {...selection} retry={selection.reload} />
        {selection.data && !selected.length && <p>Chưa chọn sự kiện cho trang chủ.</p>}
        {selection.data && !selected.length && (
          <p>Trang chủ tự hiển thị sự kiện sắp diễn ra gần nhất có ảnh bìa.</p>
        )}
        {selected.length > 0 && (
          <SelectedBannerList
            items={selected}
            busy={action.busy}
            onReorder={reorder}
            onRemove={(id) => update(() => removeEvent(id), 'Đã gỡ sự kiện khỏi trang chủ.')}
          />
        )}
      </AdminPanel>
      <AdminPanel title="Sự kiện sắp diễn ra">
        <form className="admin-actions" onSubmit={filter}>
          <AdminField label="Tên sự kiện">
            <input
              value={search}
              maxLength={160}
              type="search"
              onChange={(event) => setSearch(event.target.value)}
            />
          </AdminField>
          <button type="submit">Tìm kiếm</button>
        </form>
        {selected.length >= limit && <p>Đã chọn đủ 20 sự kiện. Gỡ một sự kiện để chọn sự kiện khác.</p>}
        <AdminFeedback {...events} retry={events.reload} />
        {events.data && (
          <>
            <div className="admin-table-scroll">
              <table aria-label="Sự kiện sắp diễn ra">
                <thead>
                  <tr>
                    <th>Ảnh bìa</th>
                    <th>Sự kiện</th>
                    <th>Suất diễn kế tiếp</th>
                    <th>Trang chủ</th>
                  </tr>
                </thead>
                <tbody>
                  {events.data.items.map((item) => (
                    <tr key={item.eventId}>
                      <td>
                        {item.imageUrl ? (
                          <img className="admin-thumbnail" src={item.imageUrl} alt="" />
                        ) : (
                          'Thiếu ảnh bìa'
                        )}
                      </td>
                      <td>{item.title}</td>
                      <td>
                        <AdminDate value={item.nextShow} />
                      </td>
                      <td>
                        {selectedIds.has(item.eventId) ? (
                          'Đã chọn'
                        ) : (
                          <div className="admin-actions">
                            <button
                              type="button"
                              disabled={
                                action.busy || !selection.data || !item.imageUrl || selected.length >= limit
                              }
                              onClick={() =>
                                update(() => selectEvent(item.eventId), 'Đã đưa sự kiện lên trang chủ.')
                              }
                            >
                              Đưa lên trang chủ
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!events.data.items.length && <p>Không có sự kiện phù hợp.</p>}
            <AdminPagination data={events.data} page={page} onChange={setPage} />
          </>
        )}
      </AdminPanel>
    </AdminModulePage>
  );
}
