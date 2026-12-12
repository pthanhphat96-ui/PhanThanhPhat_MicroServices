import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { userService } from '../../services/managementService';
import { extractErrorMessage } from '../../services/api';

const emptyForm = {
  name: '',
  username: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  role: 'user',
  active: true,
  lockReason: '',
};

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => userService.getAll().then(setUsers).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await userService.update(editingId, form);
        setSuccess('Cập nhật người dùng thành công');
      } else {
        await userService.create(form);
        setSuccess('Thêm người dùng thành công');
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleEdit = (u) => {
    setEditingId(u.id);
    setForm({
      name: u.name || '',
      username: u.username || '',
      email: u.email || '',
      password: '',
      phone: u.phone || '',
      address: u.address || '',
      role: u.role || 'user',
      active: u.active ?? true,
      lockReason: u.lockReason || '',
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa người dùng này?')) return;
    setError('');
    setSuccess('');
    try {
      await userService.remove(id);
      setSuccess('Đã xóa người dùng');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý Người dùng</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <form className="card" style={{ marginBottom: 20 }} onSubmit={handleSubmit}>
        <h3 style={{ marginBottom: 14 }}>
          {editingId ? `Sửa người dùng #${editingId}` : 'Thêm người dùng mới'}
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Họ tên *</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Username *</label>
            <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label>{editingId ? 'Mật khẩu mới (bỏ trống giữ nguyên)' : 'Mật khẩu *'}</label>
            <input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Số điện thoại</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Vai trò</label>
            <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="user">user</option>
              <option value="staff">staff</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div className="form-group">
            <label>Trạng thái</label>
            <select
              className="input"
              value={String(form.active)}
              onChange={(e) => setForm({ ...form, active: e.target.value === 'true' })}
            >
              <option value="true">Hoạt động</option>
              <option value="false">Đã khóa</option>
            </select>
          </div>
          <div className="form-group">
            <label>Lý do khóa (nếu khóa)</label>
            <input className="input" value={form.lockReason} onChange={(e) => setForm({ ...form, lockReason: e.target.value })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> {editingId ? 'Lưu cập nhật' : 'Thêm người dùng'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ tên</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td><strong>{u.name}</strong></td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td><span className="badge badge-blue">{u.role}</span></td>
                <td>
                  <span className={`badge ${u.active ? 'badge-green' : 'badge-red'}`}>
                    {u.active ? 'Hoạt động' : 'Đã khóa'}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline" onClick={() => handleEdit(u)}>
                    <Pencil size={14} /> Sửa
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(u.id)}>
                    <Trash2 size={14} /> Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
