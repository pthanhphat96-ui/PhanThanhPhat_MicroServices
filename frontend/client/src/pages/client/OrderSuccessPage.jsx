import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, ClipboardList, ShoppingBag } from 'lucide-react';
import { formatVND } from '../../utils/format';

export default function OrderSuccessPage() {
  const { state } = useLocation();
  const order = state?.order;

  return (
    <div className="card" style={{ maxWidth: 620, margin: '24px auto', padding: 36, textAlign: 'center' }}>
      <CheckCircle2 size={64} color="#16a34a" style={{ marginBottom: 14 }} />
      <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 8 }}>Đặt hàng thành công!</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
        Cảm ơn bạn đã mua sắm tại ShopOnline. Đơn hàng của bạn đã được ghi nhận vào hệ thống.
      </p>

      {order && (
        <div
          style={{
            background: '#f8fafc',
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 18,
            textAlign: 'left',
            marginBottom: 24,
            display: 'grid',
            gap: 8,
            fontSize: '0.93rem',
          }}
        >
          <div>
            <strong>Mã đơn hàng:</strong> {order.orderCode}
          </div>
          <div>
            <strong>Người nhận:</strong> {order.receiverName} — {order.receiverPhone}
          </div>
          <div>
            <strong>Địa chỉ:</strong> {order.shippingAddress}
          </div>
          <div>
            <strong>Trạng thái:</strong>{' '}
            <span className={`status-badge status-${order.status}`}>{order.status}</span>
          </div>
          <div>
            <strong>Tổng tiền:</strong>{' '}
            <span style={{ color: '#dc2626', fontWeight: 800 }}>{formatVND(order.totalAmount)}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/orders" className="btn btn-primary">
          <ClipboardList size={17} /> Xem lịch sử đơn hàng
        </Link>
        <Link to="/products" className="btn btn-outline">
          <ShoppingBag size={17} /> Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
