import { useState } from 'react';
import AdminModulePage from './AdminModulePage.jsx';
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
import useAuthSession from '../../hooks/useAuthSession.js';
import { adminQuery } from '../../services/adminApi.js';
import { changeUserRole, changeUserStatus } from '../../services/adminUsers.js';

const ROLES = ['CUSTOMER', 'ORGANIZER', 'STAFF', 'ADMIN'];
function UserActionDialog({ target, onClose, onSaved }) {
  const action = useAdminAction();
  const [role, setRole] = useState(target.user.role);
  const [reason, setReason] = useState('');
  async function submit(event) {
    event.preventDefault();
    const result = await action.run(() =>
      target.kind === 'role'
        ? changeUserRole(target.user.id, { role, reason })
        : changeUserStatus(target.user.id, { active: !target.user.active, reason }),
    );
    if (result.ok) {
      onSaved();
      onClose();
    }
  }
  return (
    <AdminDialog
      title={
        target.kind === 'role'
          ? 'Đổi vai trò'
          : target.user.active
            ? 'Khóa tài khoản'
            : 'Mở khóa tài khoản'
      }
      busy={action.busy}
      onClose={onClose}
    >
      <p>
        {target.user.fullName || target.user.email} · {target.user.email}
      </p>
      <form onSubmit={submit}>
        <fieldset disabled={action.busy}>
          {target.kind === 'role' && (
            <AdminField label="Vai trò mới">
              <select value={role} onChange={(event) => setRole(event.target.value)}>
                {ROLES.filter((value) => value !== 'STAFF').map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </AdminField>
          )}
          <AdminField label="Lý do thay đổi">
            <textarea
              required
              maxLength={500}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
            />
          </AdminField>
          <p className="admin-muted">
            Thay đổi thành công sẽ thu hồi các phiên đăng nhập hiện có của tài khoản này.
          </p>
        </fieldset>
        <AdminFeedback error={action.error} />
        <div className="admin-actions">
          <button type="button" className="secondary" disabled={action.busy} onClick={onClose}>
            Hủy
          </button>
          <button
            type="submit"
            disabled={action.busy || (target.kind === 'role' && role === target.user.role)}
          >
            {action.busy ? 'Đang lưu...' : 'Xác nhận'}
          </button>
        </div>
      </form>
    </AdminDialog>
  );
}
export default function AdminUsersPage() {
  const { user: currentUser } = useAuthSession();
  const [filters, setFilters] = useState({ q: '', role: '', active: '' });
  const [query, setQuery] = useState(filters);
  const [page, setPage] = useState(0);
  const [target, setTarget] = useState(null);
  const [notice, setNotice] = useState('');
  const resource = useAdminResource('/api/admin/users?' + adminQuery({ ...query, page, size: 10 }));
  return (
    <AdminModulePage activeVariant="quan_ly_nguoi_dung" title="Quản lý người dùng & vai trò">
      <AdminPanel title="Danh sách tài khoản">
        <form
          className="admin-toolbar"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(0);
            setQuery({ ...filters });
          }}
        >
          <AdminField label="Tìm tên hoặc email">
            <input
              value={filters.q}
              maxLength={160}
              onChange={(event) => setFilters({ ...filters, q: event.target.value })}
            />
          </AdminField>
          <AdminField label="Vai trò">
            <select
              value={filters.role}
              onChange={(event) => setFilters({ ...filters, role: event.target.value })}
            >
              <option value="">Tất cả vai trò</option>
              {ROLES.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Trạng thái">
            <select
              value={filters.active}
              onChange={(event) => setFilters({ ...filters, active: event.target.value })}
            >
              <option value="">Tất cả trạng thái</option>
              <option value="true">Hoạt động</option>
              <option value="false">Đã khóa</option>
            </select>
          </AdminField>
          <button type="submit">Tìm kiếm</button>
          <button type="button" className="secondary" onClick={resource.reload}>
            Tải lại
          </button>
        </form>
        <AdminFeedback {...resource} notice={notice} retry={resource.reload} />
        {resource.data && (
          <>
            <div className="admin-table-scroll">
              <table aria-label="Danh sách người dùng">
                <thead>
                  <tr>
                    <th>Tài khoản</th>
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <th>Ngày tạo</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {resource.data.items.map((user) => (
                    <tr key={user.id}>
                      <td>
                        <strong>{user.fullName || 'Chưa có hồ sơ'}</strong>
                        <small>{user.email}</small>
                        <small>
                          #{user.id} · {user.phone || 'Chưa có số điện thoại'}
                        </small>
                      </td>
                      <td>{user.role}</td>
                      <td>
                        {user.active ? 'Hoạt động' : 'Đã khóa'}
                        <small>
                          {user.emailVerified ? 'Đã xác thực email' : 'Chưa xác thực email'}
                        </small>
                      </td>
                      <td>
                        <AdminDate value={user.createdAt} />
                      </td>
                      <td>
                        <div className="admin-actions">
                          <button
                            type="button"
                            className="secondary"
                            disabled={user.id === currentUser.accountId || user.role === 'STAFF'}
                            title={user.role === 'STAFF' ? 'Tài khoản nhân viên gắn với một sự kiện' : undefined}
                            onClick={() => setTarget({ user, kind: 'role' })}
                          >
                            Đổi vai trò
                          </button>
                          <button
                            type="button"
                            className={user.active ? 'danger' : ''}
                            disabled={user.id === currentUser.accountId}
                            onClick={() => setTarget({ user, kind: 'status' })}
                          >
                            {user.active ? 'Khóa' : 'Mở khóa'}
                          </button>
                        </div>
                        {user.id === currentUser.accountId && <small>Tài khoản đang sử dụng</small>}
                      </td>
                    </tr>
                  ))}
                  {!resource.data.items.length && (
                    <tr>
                      <td colSpan={5}>Không có tài khoản phù hợp.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <AdminPagination data={resource.data} page={page} onChange={setPage} />
          </>
        )}
      </AdminPanel>
      {target && (
        <UserActionDialog
          target={target}
          onClose={() => setTarget(null)}
          onSaved={() => {
            setNotice('Đã cập nhật tài khoản và thu hồi phiên đăng nhập.');
            resource.reload();
          }}
        />
      )}
    </AdminModulePage>
  );
}
