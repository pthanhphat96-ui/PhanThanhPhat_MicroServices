import { Link } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { formatVND, getProductImage } from '../utils/format';

export default function Cart() {
  const { cart, productMap, totalItems, updateItemQuantity, removeItem } = useShop();
  const items = cart.items || [];

  const totalAmount = items.reduce((sum, item) => {
    const p = productMap[item.productId];
    return sum + (p ? Number(p.price) * item.quantity : 0);
  }, 0);

  return (
    <aside className="card cart-panel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.08rem' }}>
          <ShoppingCart size={20} color="#1d4ed8" />
          Giỏ hàng ({totalItems})
        </h3>
        {items.length > 0 && (
          <Link to="/cart" style={{ fontSize: '0.84rem', color: '#1d4ed8', fontWeight: 600 }}>
            Xem chi tiết
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="empty-box" style={{ padding: '24px 10px' }}>
          Giỏ hàng đang trống. Hãy chọn sản phẩm bên cạnh!
        </div>
      ) : (
        <>
          <div style={{ maxHeight: 330, overflowY: 'auto', marginBottom: 14 }}>
            {items.map((item) => {
              const product = productMap[item.productId];
              return (
                <div key={item.id} className="cart-item-row">
                  <img src={getProductImage(product)} alt={product?.name || 'SP'} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {product ? product.name : `Sản phẩm #${item.productId}`}
                    </div>
                    <div style={{ color: '#dc2626', fontWeight: 700, fontSize: '0.85rem' }}>
                      {product ? formatVND(product.price) : '---'}
                    </div>
                    <div className="qty-box" style={{ marginTop: 6 }}>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    onClick={() => removeItem(item.id)}
                    title="Xóa sản phẩm"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 14,
              fontWeight: 700,
            }}
          >
            <span>Tổng tạm tính:</span>
            <span style={{ color: '#dc2626', fontSize: '1.1rem' }}>{formatVND(totalAmount)}</span>
          </div>

          <Link to="/cart" className="btn btn-success" style={{ width: '100%' }}>
            Tiến hành đặt hàng
            <ArrowRight size={16} />
          </Link>
        </>
      )}
    </aside>
  );
}
