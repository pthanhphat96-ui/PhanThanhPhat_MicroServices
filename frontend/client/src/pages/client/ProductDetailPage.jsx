import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Star, Eye } from 'lucide-react';
import { productService } from '../../services/productService';
import { useShop } from '../../context/ShopContext';
import { formatVND, getProductImage, resolveImageUrl } from '../../utils/format';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart, selectedVariants, selectVariant } = useShop();
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [variants, setVariants] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      productService.getById(id),
      productService.getImages(id).catch(() => []),
      productService.getVariants(id).catch(() => []),
    ])
      .then(([prod, imgList, varList]) => {
        setProduct(prod);
        const safeImages = Array.isArray(imgList) ? imgList : [];
        setImages(safeImages);
        const primary = safeImages.find((img) => img.isPrimary) || safeImages[0];
        setActiveImage(resolveImageUrl(primary?.imageUrl) || getProductImage(prod));

        const safeVariants = Array.isArray(varList) ? varList : [];
        setVariants(safeVariants);
        const availableVariants = safeVariants.filter((v) => (v.stockQuantity ?? 0) > 0);
        const remembered = selectedVariants[prod.id];
        const initialVar =
          availableVariants.find((v) => v.id === remembered?.id) ||
          availableVariants[0] ||
          null;
        setSelectedVariant(initialVar);
        if (initialVar) {
          selectVariant(prod.id, initialVar);
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="card empty-box">Đang tải chi tiết sản phẩm...</div>;
  }

  if (!product) {
    return (
      <div className="card empty-box">
        <p style={{ marginBottom: 14 }}>Không tìm thấy sản phẩm.</p>
        <Link to="/products" className="btn btn-primary">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/products"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          color: 'var(--text-muted)',
          fontWeight: 600,
          marginBottom: 16,
        }}
      >
        <ArrowLeft size={16} /> Quay lại sản phẩm
      </Link>

      <div
        className="card"
        style={{
          padding: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 32,
          alignItems: 'start',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ borderRadius: 12, overflow: 'hidden', background: '#f1f5f9' }}>
            <img
              src={activeImage || getProductImage(product)}
              alt={product.name}
              style={{ width: '100%', height: 360, objectFit: 'cover', display: 'block' }}
            />
          </div>
          {images.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {images.map((img) => {
                const url = resolveImageUrl(img.imageUrl);
                const isActive = url === activeImage;
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImage(url)}
                    style={{
                      padding: 0,
                      border: isActive ? '2px solid #2563eb' : '2px solid transparent',
                      borderRadius: 8,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      background: '#f1f5f9',
                    }}
                  >
                    <img
                      src={url}
                      alt={product.name}
                      style={{ width: 64, height: 64, objectFit: 'cover', display: 'block' }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {product.categoryName && <span className="pill">{product.categoryName}</span>}
            {product.brandName && <span className="pill">{product.brandName}</span>}
            {product.isHot && <span className="status-badge status-CANCELLED">HOT</span>}
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{product.name}</h1>

          <div style={{ display: 'flex', gap: 18, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Star size={16} fill="#f59e0b" color="#f59e0b" />
              {product.rating ? product.rating.toFixed(1) : '5.0'} / 5.0
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Eye size={16} /> {product.views || 0} lượt xem
            </span>
          </div>

          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#dc2626' }}>
            {formatVND(product.price)}
          </div>

          <p style={{ color: '#334155', lineHeight: 1.7 }}>
            {product.description || 'Sản phẩm chính hãng, bảo hành đầy đủ theo tiêu chuẩn nhà sản xuất.'}
          </p>

          {variants.length > 0 && (() => {
            const availableVariants = variants.filter((v) => (v.stockQuantity ?? 0) > 0);
            if (availableVariants.length === 0) {
              return (
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: '#fee2e2',
                    color: '#991b1b',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  Sản phẩm hiện đã hết hàng tất cả các màu.
                </div>
              );
            }
            return (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#1e293b' }}>
                  Chọn màu / phiên bản (
                  {selectedVariant ? `Còn ${selectedVariant.stockQuantity} sản phẩm` : 'Vui lòng chọn'}):
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {availableVariants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    const label = [v.color, v.size].filter(Boolean).join(' - ') || `Biến thể #${v.id}`;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariant(v);
                          selectVariant(product.id, v);
                          setQty((q) => Math.min(q, v.stockQuantity || 1));
                        }}
                        className={active ? 'btn btn-primary' : 'btn btn-outline'}
                        style={{ padding: '6px 12px', fontSize: '0.85rem' }}
                      >
                        {label} ({v.stockQuantity})
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
            <div className="qty-box" style={{ height: 42 }}>
              <button
                type="button"
                style={{ width: 38, height: 42 }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span style={{ width: 42 }}>{qty}</span>
              <button
                type="button"
                style={{ width: 38, height: 42 }}
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ height: 42, padding: '0 24px' }}
              disabled={variants.length > 0 && (!selectedVariant || (selectedVariant.stockQuantity ?? 0) <= 0)}
              onClick={() => addToCart(product.id, qty, selectedVariant)}
            >
              <ShoppingCart size={18} />
              {variants.length > 0 && selectedVariant && (selectedVariant.stockQuantity ?? 0) <= 0
                ? 'Hết hàng'
                : 'Thêm vào giỏ hàng'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
