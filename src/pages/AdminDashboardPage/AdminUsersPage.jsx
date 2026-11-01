import { useState, useMemo } from 'react';
import Button from '../../components/common/Button.jsx';
import Icon from '../../components/common/Icon.jsx';
import AdminModulePage from './AdminModulePage.jsx';

// ── Mock data [36] Manage User + [37] Manage User Roles ──────────────────────
const ROLES = ['CUSTOMER', 'ORGANIZER', 'STAFF', 'ADMIN'];

const ROLE_STYLE = {
  CUSTOMER: 'border-sky-200 bg-sky-50 text-sky-800',
  ORGANIZER: 'border-violet-200 bg-violet-50 text-violet-800',
  STAFF: 'border-amber-200 bg-amber-50 text-amber-800',
  ADMIN: 'border-rose-200 bg-rose-50 text-rose-800',
};

const STATUS_STYLE = {
  ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  LOCKED: 'border-rose-200 bg-rose-50 text-rose-800',
};

const MOCK_USERS = [
  { id: 'USR-0001', name: 'Nguyễn Thị Mai Anh', email: 'maianh.nguyen@email.vn', phone: '0901 234 567', role: 'CUSTOMER', status: 'ACTIVE', verified: true, createdAt: '2024-03-12' },
  { id: 'USR-0002', name: 'Trần Văn Minh', email: 'tvminh.btc@organizer.vn', phone: '0912 456 789', role: 'ORGANIZER', status: 'ACTIVE', verified: true, createdAt: '2024-05-20' },
  { id: 'USR-0003', name: 'Lê Thị Bảo Châu', email: 'bauchau.staff@natfu.vn', phone: '0933 111 222', role: 'STAFF', status: 'ACTIVE', verified: true, createdAt: '2024-07-01' },
  { id: 'USR-0004', name: 'Phạm Quốc Khánh', email: 'pqkhanh@natfu.vn', phone: '0977 888 000', role: 'ADMIN', status: 'ACTIVE', verified: true, createdAt: '2023-11-05' },
  { id: 'USR-0005', name: 'Đặng Thị Hương', email: 'dthuong.cus@gmail.com', phone: '0908 765 432', role: 'CUSTOMER', status: 'LOCKED', verified: true, createdAt: '2024-08-14' },
  { id: 'USR-0006', name: 'Hoàng Tuấn Anh', email: 'hta.btc2@event.vn', phone: '0923 321 456', role: 'ORGANIZER', status: 'ACTIVE', verified: false, createdAt: '2024-09-30' },
  { id: 'USR-0007', name: 'Ngô Thị Lan', email: 'ngothilan@customer.com', phone: '0901 999 888', role: 'CUSTOMER', status: 'ACTIVE', verified: true, createdAt: '2025-01-18' },
  { id: 'USR-0008', name: 'Bùi Văn Sơn', email: 'bvson.staff@natfu.vn', phone: '0911 222 333', role: 'STAFF', status: 'ACTIVE', verified: true, createdAt: '2024-12-02' },
];

function normalize(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Modal đổi vai trò [37]
function RoleModal({ user, onClose, onConfirm }) {
  const [selected, setSelected] = useState(user.role);
  const [error, setError] = useState('');

  function handleConfirm() {
    // Exception Flow [37]: ADMIN không được tự chuyển vai trò cho chính mình nếu vi phạm quy định
    if (selected === user.role) { onClose(); return; }
    if (user.role === 'ADMIN' && selected !== 'ADMIN') {
      setError('Không thể hạ quyền tài khoản Admin đang hoạt động theo quy định hệ thống.');
      return;
    }
    onConfirm(user.id, selected);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      role="presentation"
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="role-modal-title"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-2xl"
      >
        <div className="border-b border-[#E7E2D8] px-6 py-4">
          <h3 id="role-modal-title" className="text-base font-bold text-[#20252B]">
            Quản lý vai trò — {user.name}
          </h3>
          <p className="mt-0.5 text-xs text-[#68727C]">{user.email}</p>
        </div>

        <div className="space-y-2 p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#68727C]">Chọn vai trò mới</p>
          {ROLES.map((role) => (
            <label
              key={role}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                selected === role ? 'border-[#C94932] bg-[#FAE8E1]' : 'border-[#E7E2D8] bg-white hover:bg-[#F6F4EF]'
              }`}
            >
              <input
                type="radio"
                name="role"
                value={role}
                checked={selected === role}
                onChange={() => { setSelected(role); setError(''); }}
                className="accent-[#C94932]"
              />
              <span className="flex-1 text-sm font-semibold text-[#20252B]">{role}</span>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_STYLE[role]}`}>{role}</span>
            </label>
          ))}

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-800" role="alert">
              <Icon className="material-symbols-outlined shrink-0 text-[16px]" aria-hidden="true">error</Icon>
              {error}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-[#E7E2D8] px-6 py-4">
          <Button type="button" onClick={onClose} className="rounded-xl border border-[#E7E2D8] bg-white px-4 py-2 text-sm font-semibold text-[#414A52] transition hover:bg-[#F6F4EF]">
            Hủy
          </Button>
          <Button type="button" onClick={handleConfirm} className="rounded-xl bg-[#C94932] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#A93624]">
            Xác nhận thay đổi
          </Button>
        </div>
      </section>
    </div>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleModalUser, setRoleModalUser] = useState(null);
  const [toast, setToast] = useState('');

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (statusFilter && u.status !== statusFilter) return false;
      return !q || normalize(u.name).includes(q) || normalize(u.email).includes(q) || u.id.toLowerCase().includes(q);
    });
  }, [users, query, roleFilter, statusFilter]);

  function toggleLock(userId) {
    // Exception Flow [36]: không tự khóa tài khoản đang sử dụng (ADMIN)
    const user = users.find((u) => u.id === userId);
    if (user?.role === 'ADMIN') {
      setToast('Không được khóa tài khoản Admin đang sử dụng theo quy định hệ thống.');
      setTimeout(() => setToast(''), 4000);
      return;
    }
    setUsers((prev) =>
      prev.map((u) => u.id === userId ? { ...u, status: u.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE' } : u)
    );
    setToast('Cập nhật trạng thái tài khoản thành công.');
    setTimeout(() => setToast(''), 3000);
  }

  function handleRoleChange(userId, newRole) {
    setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
    setToast('Cập nhật vai trò thành công.');
    setTimeout(() => setToast(''), 3000);
  }

  return (
    <AdminModulePage
      activeVariant="quan_ly_nguoi_dung"
      title="Quản lý người dùng & vai trò"
      summary="Xem, tìm kiếm và quản lý trạng thái tài khoản. Admin có thể khóa/mở khóa tài khoản và thay đổi vai trò theo quy định hệ thống."
    >
      {/* Toast */}
      {toast && (
        <div className="fixed right-5 top-20 z-[90] max-w-sm rounded-2xl border border-[#E7E2D8] bg-white px-5 py-3.5 shadow-xl" role="status">
          <div className="flex items-center gap-2">
            <Icon className="material-symbols-outlined text-[18px] text-emerald-600" aria-hidden="true">check_circle</Icon>
            <span className="text-sm font-semibold text-[#20252B]">{toast}</span>
          </div>
        </div>
      )}

      {/* Stats summary */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Tổng tài khoản', value: users.length, icon: 'group', color: 'text-[#C94932] bg-[#FAE8E1]' },
          { label: 'Đang hoạt động', value: users.filter(u => u.status === 'ACTIVE').length, icon: 'check_circle', color: 'text-emerald-700 bg-emerald-50' },
          { label: 'Đã khóa', value: users.filter(u => u.status === 'LOCKED').length, icon: 'lock', color: 'text-rose-700 bg-rose-50' },
          { label: 'Organizer', value: users.filter(u => u.role === 'ORGANIZER').length, icon: 'event', color: 'text-violet-700 bg-violet-50' },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-[#E7E2D8] bg-white px-4 py-3 shadow-sm">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.color}`}>
              <Icon className="material-symbols-outlined text-[22px]" aria-hidden="true">{stat.icon}</Icon>
            </span>
            <div>
              <p className="text-xl font-extrabold text-[#20252B]">{stat.value}</p>
              <p className="text-xs text-[#68727C]">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Bảng người dùng */}
      <section className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-sm" aria-labelledby="users-table-title">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-[#E7E2D8] p-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 id="users-table-title" className="text-base font-bold text-[#20252B]">
            Danh sách tài khoản
          </h3>
          <div className="flex flex-wrap gap-2">
            {/* Search */}
            <label className="relative block">
              <span className="sr-only">Tìm người dùng</span>
              <Icon className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-[#68727C]" aria-hidden="true">search</Icon>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên hoặc email"
                className="h-10 w-48 rounded-xl border border-[#E1DDD4] bg-[#F6F4EF] pl-9 pr-3 text-sm text-[#20252B] focus:border-[#C94932] focus:outline-none focus:ring-2 focus:ring-[#C94932]/15"
              />
            </label>
            {/* Role filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E1DDD4] bg-[#F6F4EF] px-3 text-sm text-[#414A52] focus:border-[#C94932] focus:outline-none"
              aria-label="Lọc theo vai trò"
            >
              <option value="">Tất cả vai trò</option>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-xl border border-[#E1DDD4] bg-[#F6F4EF] px-3 text-sm text-[#414A52] focus:border-[#C94932] focus:outline-none"
              aria-label="Lọc theo trạng thái"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="ACTIVE">Hoạt động</option>
              <option value="LOCKED">Đã khóa</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm" aria-label="Danh sách người dùng">
            <thead className="bg-[#F6F4EF] text-xs font-semibold uppercase tracking-wide text-[#68727C]">
              <tr>
                <th className="px-5 py-3.5 text-left">Mã / Họ tên</th>
                <th className="px-5 py-3.5 text-left">Email</th>
                <th className="px-5 py-3.5 text-left">Điện thoại</th>
                <th className="px-5 py-3.5 text-center">Vai trò</th>
                <th className="px-5 py-3.5 text-center">Trạng thái</th>
                <th className="px-5 py-3.5 text-center">Email xác thực</th>
                <th className="px-5 py-3.5 text-left">Ngày tạo</th>
                <th className="px-5 py-3.5 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEAE2]">
              {filtered.length > 0 ? filtered.map((user) => (
                <tr key={user.id} className={`transition hover:bg-[#FCFBF9] ${user.status === 'LOCKED' ? 'opacity-60' : ''}`}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-[#20252B]">{user.name}</p>
                    <p className="font-mono text-xs text-[#68727C]">{user.id}</p>
                  </td>
                  <td className="px-5 py-3.5 text-[#414A52]">{user.email}</td>
                  <td className="px-5 py-3.5 text-[#414A52]">{user.phone}</td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${ROLE_STYLE[user.role]}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[user.status]}`}>
                      {user.status === 'ACTIVE' ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    <Icon
                      className={`material-symbols-outlined text-[20px] ${user.verified ? 'text-emerald-600' : 'text-[#68727C]'}`}
                      style={user.verified ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-label={user.verified ? 'Đã xác thực' : 'Chưa xác thực'}
                    >
                      {user.verified ? 'verified' : 'unpublished'}
                    </Icon>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[#68727C]">{user.createdAt}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-center gap-1.5">
                      {/* Đổi vai trò [37] */}
                      <Button
                        type="button"
                        aria-label={`Đổi vai trò cho ${user.name}`}
                        onClick={() => setRoleModalUser(user)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E2D8] bg-white text-[#414A52] transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"
                      >
                        <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">manage_accounts</Icon>
                      </Button>
                      {/* Khóa / mở khóa [36] */}
                      <Button
                        type="button"
                        aria-label={user.status === 'ACTIVE' ? `Khóa tài khoản ${user.name}` : `Mở khóa tài khoản ${user.name}`}
                        onClick={() => toggleLock(user.id)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          user.status === 'ACTIVE'
                            ? 'border-[#E7E2D8] bg-white text-[#414A52] hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <Icon className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          {user.status === 'ACTIVE' ? 'lock' : 'lock_open'}
                        </Icon>
                      </Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <Icon className="material-symbols-outlined mx-auto text-[40px] text-[#68727C]" aria-hidden="true">group_off</Icon>
                    <p className="mt-3 font-bold text-[#20252B]">Không tìm thấy người dùng phù hợp</p>
                    <p className="mt-1 text-sm text-[#68727C]">Thử thay đổi từ khóa hoặc bộ lọc.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="border-t border-[#E7E2D8] px-5 py-3">
          <p className="text-xs text-[#68727C]">
            Hiển thị <strong className="text-[#20252B]">{filtered.length}</strong> / {users.length} tài khoản
          </p>
        </div>
      </section>

      {/* Modal đổi vai trò */}
      {roleModalUser && (
        <RoleModal
          user={roleModalUser}
          onClose={() => setRoleModalUser(null)}
          onConfirm={handleRoleChange}
        />
      )}
    </AdminModulePage>
  );
}
