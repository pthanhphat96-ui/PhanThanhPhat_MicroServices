import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { formatVND, getProductImage } from '../utils/format';

export default function ProductCard({ product, onAddToCart }) {
  const [qty, setQty] = useState(1);

  return (
    <div className="card product-card">
      <Link to={`/products/${product.id}`} className="product-img-wrap">
        <img src={getProductImage(product)} alt={product.name} />
        {product.isHot && <span className="badge-hot">HOT</span>}
      </Link>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.categoryName || 'Sản phẩm'}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Star size={13} fill="#f59e0b" color="#f59e0b" />
            {product.rating ? product.rating.toFixed(1) : '5.0'}
          </span>
        </div>

        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>

        <div className="product-price">{formatVND(product.price)}</div>

        <div className="qty-row">
          <div className="qty-box">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              -
            </button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => q + 1)}>
              +
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1, padding: '8px 10px', fontSize: '0.84rem' }}
            onClick={() => onAddToCart(product.id, qty)}
          >
            <ShoppingCart size={15} />
            Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
}
