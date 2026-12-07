import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Star, Eye } from 'lucide-react';
import { productService } from '../../services/productService';
import { useShop } from '../../context/ShopContext';
import { formatVND, getProductImage } from '../../utils/format';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useShop();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    productService
      .getById(id)
      .then(setProduct)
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
        <div style={{ borderRadius: 12, overflow: 'hidden', background: '#f1f5f9' }}>
          <img
            src={getProductImage(product)}
            alt={product.name}
            style={{ width: '100%', height: 360, objectFit: 'cover', display: 'block' }}
          />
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
              onClick={() => addToCart(product.id, qty)}
            >
              <ShoppingCart size={18} />
              Thêm vào giỏ hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
