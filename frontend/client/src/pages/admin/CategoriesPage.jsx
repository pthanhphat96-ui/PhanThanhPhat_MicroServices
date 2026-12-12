import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { categoryService } from '../../services/catalogService';
import { extractErrorMessage } from '../../services/api';

const emptyForm = { name: '', slug: '', description: '', image: '', isActive: true };

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => categoryService.getAll().then(setItems).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await categoryService.update(editingId, form);
        setSuccess('Cập nhật danh mục thành công');
      } else {
        await categoryService.create(form);
        setSuccess('Thêm danh mục thành công');
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name || '',
      slug: item.slug || '',
      description: item.description || '',
      image: item.image || '',
      isActive: item.isActive ?? true,
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa danh mục này?')) return;
    setError('');
    setSuccess('');
    try {
      await categoryService.remove(id);
      setSuccess('Đã xóa danh mục');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý Danh mục</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <form className="card" style={{ marginBottom: 20 }} onSubmit={handleSubmit}>
        <h3 style={{ marginBottom: 14 }}>
          {editingId ? `Sửa danh mục #${editingId}` : 'Thêm danh mục mới'}
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên danh mục *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ví dụ: Laptop"
            />
          </div>
          <div className="form-group">
            <label>Slug (để trống tự tạo)</label>
            <input
              className="input"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="laptop"
            />
          </div>
          <div className="form-group">
            <label>Link ảnh</label>
            <input
              className="input"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Trạng thái</label>
            <select
              className="input"
              value={String(form.isActive)}
              onChange={(e) => setForm({ ...form, isActive: e.target.value === 'true' })}
            >
              <option value="true">Đang hoạt động</option>
              <option value="false">Tạm ẩn</option>
            </select>
          </div>
        </div>
        <div className="form-group" style={{ marginBottom: 14 }}>
          <label>Mô tả</label>
          <input
            className="input"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="submit" className="btn btn-primary">
            <Plus size={16} /> {editingId ? 'Lưu cập nhật' : 'Thêm danh mục'}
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
              <th>Tên</th>
              <th>Slug</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td><strong>{item.name}</strong></td>
                <td>{item.slug}</td>
                <td>
                  <span className={`badge ${item.isActive ? 'badge-green' : 'badge-red'}`}>
                    {item.isActive ? 'Hoạt động' : 'Ẩn'}
                  </span>
                </td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline" onClick={() => handleEdit(item)}>
                    <Pencil size={14} /> Sửa
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(item.id)}>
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
