import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { brandService, categoryService, productService } from '../../services/catalogService';
import { extractErrorMessage } from '../../services/api';

const emptyForm = {
  name: '',
  price: '',
  costPrice: '',
  description: '',
  rating: 5,
  slug: '',
  views: 0,
  isHot: false,
  categoryId: '',
  brandId: '',
};

function formatVND(v) {
  return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + ' ₫';
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadAll = () => {
    productService.getAll(0, 100).then((d) => setProducts(d?.content || [])).catch(() => {});
    categoryService.getAll().then(setCategories).catch(() => {});
    brandService.getAll().then(setBrands).catch(() => {});
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const payload = {
      name: form.name,
      price: form.price ? Number(form.price) : null,
      costPrice: form.costPrice ? Number(form.costPrice) : null,
      description: form.description,
      rating: Number(form.rating || 0),
      slug: form.slug,
      views: Number(form.views || 0),
      isHot: Boolean(form.isHot),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      brandId: form.brandId ? Number(form.brandId) : null,
    };

    try {
      if (editingId) {
        await productService.update(editingId, payload);
        setSuccess('Cập nhật sản phẩm thành công');
      } else {
        await productService.create(payload);
        setSuccess('Thêm sản phẩm thành công');
      }
      setForm(emptyForm);
      setEditingId(null);
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name || '',
      price: p.price ?? '',
      costPrice: p.costPrice ?? '',
      description: p.description || '',
      rating: p.rating ?? 5,
      slug: p.slug || '',
      views: p.views ?? 0,
      isHot: Boolean(p.isHot),
      categoryId: p.categoryId ?? '',
      brandId: p.brandId ?? '',
    });
    setError('');
    setSuccess('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa sản phẩm này?')) return;
    setError('');
    setSuccess('');
    try {
      await productService.remove(id);
      setSuccess('Đã xóa sản phẩm');
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý Sản phẩm</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <form className="card" style={{ marginBottom: 20 }} onSubmit={handleSubmit}>
        <h3 style={{ marginBottom: 14 }}>
          {editingId ? `Sửa sản phẩm #${editingId}` : 'Thêm sản phẩm mới'}
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label>Tên sản phẩm *</label>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Giá bán *</label>
            <input
              type="number"
              className="input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Giá vốn</label>
            <input
              type="number"
              className="input"
              value={form.costPrice}
              onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Danh mục *</label>
            <select
              className="input"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Thương hiệu *</label>
            <select
              className="input"
              value={form.brandId}
              onChange={(e) => setForm({ ...form, brandId: e.target.value })}
            >
              <option value="">-- Chọn thương hiệu --</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Sản phẩm nổi bật (HOT)</label>
            <select
              className="input"
              value={String(form.isHot)}
              onChange={(e) => setForm({ ...form, isHot: e.target.value === 'true' })}
            >
              <option value="false">Bình thường</option>
              <option value="true">Nổi bật (HOT)</option>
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
            <Plus size={16} /> {editingId ? 'Lưu cập nhật' : 'Thêm sản phẩm'}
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
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Thương hiệu</th>
              <th>Giá bán</th>
              <th>HOT</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td><strong>{p.name}</strong></td>
                <td>{p.categoryName || '-'}</td>
                <td>{p.brandName || '-'}</td>
                <td style={{ fontWeight: 700, color: '#dc2626' }}>{formatVND(p.price)}</td>
                <td>
                  {p.isHot ? <span className="badge badge-red">HOT</span> : '-'}
                </td>
                <td style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-outline" onClick={() => handleEdit(p)}>
                    <Pencil size={14} /> Sửa
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(p.id)}>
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
