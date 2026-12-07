import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { useShop } from '../../context/ShopContext';
import { formatVND } from '../../utils/format';

export default function OrderHistoryPage() {
  const { userId, productMap } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    orderService
      .getByUser(userId)
      .then((data) => setOrders(data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [userId]);

  return (
    <div>
      <div className="section-header">
        <h1 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <ClipboardList size={22} color="#1d4ed8" /> Lịch sử đơn hàng
        </h1>
        <Link to="/products" className="btn btn-primary">
          Mua thêm sản phẩm
        </Link>
      </div>

      {loading ? (
        <div className="card empty-box">Đang tải danh sách đơn hàng...</div>
      ) : orders.length === 0 ? (
        <div className="card empty-box">Bạn chưa có đơn hàng nào.</div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {orders.map((order) => (
            <div key={order.id} className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--border)',
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong>Mã đơn: {order.orderCode}</strong>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    {order.receiverName} • {order.receiverPhone} • {order.shippingAddress}
                  </div>
                </div>
                <span className={`status-badge status-${order.status}`}>{order.status}</span>
              </div>

              <div style={{ display: 'grid', gap: 6, marginBottom: 12, fontSize: '0.92rem' }}>
                {(order.items || []).map((item) => {
                  const p = productMap[item.productId];
                  return (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>
                        {p ? p.name : `Sản phẩm #${item.productId}`} × {item.quantity}
                      </span>
                      <span style={{ fontWeight: 600 }}>
                        {formatVND(Number(item.price) * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', fontWeight: 800 }}>
                Tổng cộng:{' '}
                <span style={{ color: '#dc2626', marginLeft: 8 }}>{formatVND(order.totalAmount)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
