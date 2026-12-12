import { useEffect, useState } from 'react';
import { Layers, Tag, Package, ClipboardList, Users, DollarSign } from 'lucide-react';
import { categoryService, brandService, productService } from '../../services/catalogService';
import { orderService, userService } from '../../services/managementService';

function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN').format(Number(amount || 0)) + ' ₫';
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    categories: 0,
    brands: 0,
    products: 0,
    orders: 0,
    users: 0,
    revenue: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    Promise.all([
      categoryService.getAll().catch(() => []),
      brandService.getAll().catch(() => []),
      productService.getAll(0, 100).catch(() => ({ content: [], totalElements: 0 })),
      orderService.getAll().catch(() => []),
      userService.getAll().catch(() => []),
    ]).then(([cats, brs, prods, ords, usrs]) => {
      const revenue = (ords || [])
        .filter((o) => o.status !== 'CANCELLED')
        .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

      setStats({
        categories: cats.length,
        brands: brs.length,
        products: prods.totalElements ?? prods.content?.length ?? 0,
        orders: ords.length,
        users: usrs.length,
        revenue,
      });
      setRecentOrders((ords || []).slice(0, 6));
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard Tổng Quan</h1>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Danh mục</div>
            <div className="stat-value">{stats.categories}</div>
          </div>
          <Layers size={28} color="#2563eb" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Thương hiệu</div>
            <div className="stat-value">{stats.brands}</div>
          </div>
          <Tag size={28} color="#7c3aed" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Sản phẩm</div>
            <div className="stat-value">{stats.products}</div>
          </div>
          <Package size={28} color="#0891b2" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Đơn hàng</div>
            <div className="stat-value">{stats.orders}</div>
          </div>
          <ClipboardList size={28} color="#d97706" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Người dùng</div>
            <div className="stat-value">{stats.users}</div>
          </div>
          <Users size={28} color="#4f46e5" />
        </div>
        <div className="card stat-card">
          <div>
            <div style={{ color: 'var(--muted)', fontSize: '0.84rem' }}>Doanh thu</div>
            <div className="stat-value" style={{ color: '#16a34a', fontSize: '1.25rem' }}>
              {formatVND(stats.revenue)}
            </div>
          </div>
          <DollarSign size={28} color="#16a34a" />
        </div>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.1rem', marginBottom: 14 }}>Đơn hàng gần đây</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Người nhận</th>
                <th>SĐT</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                    Chưa có đơn hàng nào
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.orderCode}</strong></td>
                    <td>{o.receiverName}</td>
                    <td>{o.receiverPhone}</td>
                    <td style={{ fontWeight: 700, color: '#dc2626' }}>{formatVND(o.totalAmount)}</td>
                    <td><span className="badge badge-blue">{o.status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
