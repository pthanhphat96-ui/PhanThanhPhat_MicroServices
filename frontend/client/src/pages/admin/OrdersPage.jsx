import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { orderService } from '../../services/managementService';
import { extractErrorMessage } from '../../services/api';

const STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPING', 'COMPLETED', 'CANCELLED', 'CANCEL_REQUESTED'];

function formatVND(v) {
  return new Intl.NumberFormat('vi-VN').format(Number(v || 0)) + ' ₫';
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = () => orderService.getAll().then(setOrders).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    setError('');
    setSuccess('');
    let cancelReason;
    if (status === 'CANCELLED') {
      cancelReason = window.prompt('Nhập lý do hủy đơn (tùy chọn):') || undefined;
    }
    try {
      await orderService.updateStatus(id, status, cancelReason);
      setSuccess(`Đã cập nhật trạng thái đơn #${id} → ${status}`);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Xóa đơn hàng này?')) return;
    setError('');
    setSuccess('');
    try {
      await orderService.remove(id);
      setSuccess('Đã xóa đơn hàng');
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Quản lý Đơn hàng</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Địa chỉ</th>
              <th>Số món</th>
              <th>Tổng tiền</th>
              <th>Thanh toán</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td><strong>{o.orderCode}</strong></td>
                <td>
                  <div>{o.receiverName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{o.receiverPhone}</div>
                </td>
                <td style={{ maxWidth: 220 }}>{o.shippingAddress}</td>
                <td>{(o.items || []).length}</td>
                <td style={{ fontWeight: 700, color: '#dc2626' }}>{formatVND(o.totalAmount)}</td>
                <td>
                  <span className={`badge ${o.paymentStatus === 'PAID' ? 'badge-green' : 'badge-yellow'}`}>
                    {o.paymentMethod} / {o.paymentStatus}
                  </span>
                </td>
                <td>
                  <select
                    className="input"
                    style={{ width: 155, padding: '5px 8px' }}
                    value={o.status}
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(o.id)}>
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
