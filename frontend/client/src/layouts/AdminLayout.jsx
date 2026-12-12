import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Tag,
  Package,
  ClipboardList,
  Users,
  Store,
  ArrowLeft,
} from 'lucide-react';

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Store size={22} color="#60a5fa" />
          <span>ShopOnline Admin</span>
        </div>

        <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/admin/categories" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Layers size={18} /> Danh mục
        </NavLink>
        <NavLink to="/admin/brands" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Tag size={18} /> Thương hiệu
        </NavLink>
        <NavLink to="/admin/products" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Package size={18} /> Sản phẩm
        </NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <ClipboardList size={18} /> Đơn hàng
        </NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Users size={18} /> Người dùng
        </NavLink>

        <Link
          to="/"
          className="sidebar-link"
          style={{ marginTop: 'auto', background: 'rgba(255,255,255,0.06)' }}
        >
          <ArrowLeft size={17} /> Về trang Client
        </Link>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
