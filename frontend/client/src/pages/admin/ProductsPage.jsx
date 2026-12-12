import { useEffect, useState } from 'react';
import { Image as ImageIcon, Layers, Pencil, Plus, Star, Trash2, Upload, X } from 'lucide-react';
import {
  brandService,
  categoryService,
  productImageService,
  productService,
  productVariantService,
  resolveImageUrl,
} from '../../services/catalogService';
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

  // State cho panel Ảnh & Biến thể của sản phẩm đang chọn
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadPrimary, setUploadPrimary] = useState(false);
  const [variants, setVariants] = useState([]);
  const [variantForm, setVariantForm] = useState({ color: '', size: '', stockQuantity: 10, costPrice: '' });
  const [stockDrafts, setStockDrafts] = useState({});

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
      if (selectedProduct?.id === id) {
        setSelectedProduct(null);
      }
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const openDetailsPanel = async (p) => {
    setSelectedProduct(p);
    setError('');
    setSuccess('');
    try {
      const [imgList, varList] = await Promise.all([
        productImageService.getByProductId(p.id),
        productVariantService.getByProductId(p.id),
      ]);
      setImages(Array.isArray(imgList) ? imgList : []);
      const safeVars = Array.isArray(varList) ? varList : [];
      setVariants(safeVars);
      const drafts = {};
      safeVars.forEach((v) => {
        drafts[v.id] = v.stockQuantity ?? 0;
      });
      setStockDrafts(drafts);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleUploadImage = async (e) => {
    e.preventDefault();
    if (!selectedProduct || !uploadFile) {
      setError('Vui lòng chọn file ảnh để tải lên');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await productImageService.upload(selectedProduct.id, uploadFile, uploadPrimary);
      setUploadFile(null);
      setUploadPrimary(false);
      setSuccess('Tải ảnh sản phẩm thành công');
      await openDetailsPanel(selectedProduct);
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleSetPrimary = async (imageId) => {
    setError('');
    setSuccess('');
    try {
      await productImageService.setPrimary(imageId);
      setSuccess('Đã đặt ảnh chính');
      await openDetailsPanel(selectedProduct);
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Xóa ảnh này?')) return;
    setError('');
    setSuccess('');
    try {
      await productImageService.remove(imageId);
      setSuccess('Đã xóa ảnh');
      await openDetailsPanel(selectedProduct);
      loadAll();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCreateVariant = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setError('');
    setSuccess('');
    try {
      await productVariantService.create({
        productId: selectedProduct.id,
        color: variantForm.color,
        size: variantForm.size,
        stockQuantity: Number(variantForm.stockQuantity || 0),
        costPrice: variantForm.costPrice ? Number(variantForm.costPrice) : null,
      });
      setVariantForm({ color: '', size: '', stockQuantity: 10, costPrice: '' });
      setSuccess('Thêm biến thể thành công');
      await openDetailsPanel(selectedProduct);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleUpdateStock = async (variantId) => {
    setError('');
    setSuccess('');
    try {
      await productVariantService.updateStock(variantId, Number(stockDrafts[variantId] ?? 0));
      setSuccess('Đã cập nhật tồn kho');
      await openDetailsPanel(selectedProduct);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDeleteVariant = async (variantId) => {
    if (!window.confirm('Xóa biến thể này?')) return;
    setError('');
    setSuccess('');
    try {
      await productVariantService.remove(variantId);
      setSuccess('Đã xóa biến thể');
      await openDetailsPanel(selectedProduct);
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
              <th>Ảnh</th>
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
                <td>
                  {p.imageUrl ? (
                    <img
                      src={resolveImageUrl(p.imageUrl)}
                      alt={p.name}
                      style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6 }}
                    />
                  ) : (
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Chưa có</span>
                  )}
                </td>
                <td><strong>{p.name}</strong></td>
                <td>{p.categoryName || '-'}</td>
                <td>{p.brandName || '-'}</td>
                <td style={{ fontWeight: 700, color: '#dc2626' }}>{formatVND(p.price)}</td>
                <td>
                  {p.isHot ? <span className="badge badge-red">HOT</span> : '-'}
                </td>
                <td style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn-outline" onClick={() => openDetailsPanel(p)}>
                    <Layers size={14} /> Ảnh & Biến thể
                  </button>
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

      {selectedProduct && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3>
              Quản lý Ảnh & Biến thể: <span style={{ color: '#2563eb' }}>{selectedProduct.name} (#{selectedProduct.id})</span>
            </h3>
            <button type="button" className="btn btn-outline" onClick={() => setSelectedProduct(null)}>
              <X size={15} /> Đóng
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <ImageIcon size={16} /> Ảnh sản phẩm ({images.length})
              </h4>
              <form onSubmit={handleUploadImage} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                />
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.85rem' }}>
                  <input
                    type="checkbox"
                    checked={uploadPrimary}
                    onChange={(e) => setUploadPrimary(e.target.checked)}
                  />
                  Ảnh chính
                </label>
                <button type="submit" className="btn btn-primary">
                  <Upload size={14} /> Tải lên
                </button>
              </form>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {images.map((img) => (
                  <div
                    key={img.id}
                    style={{
                      border: img.isPrimary ? '2px solid #2563eb' : '1px solid #e2e8f0',
                      borderRadius: 8,
                      padding: 6,
                      width: 120,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    <img
                      src={resolveImageUrl(img.imageUrl)}
                      alt="product"
                      style={{ width: '100%', height: 84, objectFit: 'cover', borderRadius: 6 }}
                    />
                    <div style={{ display: 'flex', gap: 4, justifyContent: 'space-between' }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{ padding: '4px 6px', fontSize: '0.75rem', flex: 1 }}
                        disabled={img.isPrimary}
                        onClick={() => handleSetPrimary(img.id)}
                        title="Đặt làm ảnh chính"
                      >
                        <Star size={12} fill={img.isPrimary ? '#f59e0b' : 'none'} />
                        {img.isPrimary ? 'Chính' : 'Đặt chính'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ padding: '4px 6px' }}
                        onClick={() => handleDeleteImage(img.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
                {images.length === 0 && (
                  <p style={{ color: '#64748b', fontSize: '0.88rem' }}>Chưa có ảnh nào.</p>
                )}
              </div>
            </div>

            <div>
              <h4 style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <Layers size={16} /> Biến thể & Tồn kho ({variants.length})
              </h4>
              <form onSubmit={handleCreateVariant} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <input
                  className="input"
                  placeholder="Màu (VD: Đen)"
                  style={{ width: 110 }}
                  value={variantForm.color}
                  onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Size (VD: M)"
                  style={{ width: 90 }}
                  value={variantForm.size}
                  onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                />
                <input
                  type="number"
                  className="input"
                  placeholder="Tồn kho"
                  style={{ width: 90 }}
                  value={variantForm.stockQuantity}
                  onChange={(e) => setVariantForm({ ...variantForm, stockQuantity: e.target.value })}
                />
                <button type="submit" className="btn btn-primary">
                  <Plus size={14} /> Thêm biến thể
                </button>
              </form>

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Màu</th>
                      <th>Size</th>
                      <th>Tồn kho</th>
                      <th>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((v) => (
                      <tr key={v.id}>
                        <td>{v.id}</td>
                        <td>{v.color || '-'}</td>
                        <td>{v.size || '-'}</td>
                        <td>
                          <input
                            type="number"
                            className="input"
                            style={{ width: 78, padding: '4px 8px' }}
                            value={stockDrafts[v.id] ?? v.stockQuantity}
                            onChange={(e) =>
                              setStockDrafts({ ...stockDrafts, [v.id]: e.target.value })
                            }
                          />
                        </td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            onClick={() => handleUpdateStock(v.id)}
                          >
                            Lưu kho
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => handleDeleteVariant(v.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {variants.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: '#64748b' }}>
                          Chưa có biến thể nào.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
