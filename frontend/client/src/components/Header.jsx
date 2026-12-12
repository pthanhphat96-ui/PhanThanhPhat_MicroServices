import { NavLink, Link } from 'react-router-dom';
import { ShoppingBag, ShoppingCart, Store, ClipboardList, Shield } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function Header() {
  const { userId, setUserId, users, totalItems } = useShop();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo">
          <Store size={24} />
          <span>ShopOnline</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Trang chủ
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShoppingBag size={16} /> Sản phẩm
            </span>
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ClipboardList size={16} /> Đơn hàng
            </span>
          </NavLink>
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Shield size={16} /> Quản trị
            </span>
          </NavLink>
        </nav>

        <div className="nav-actions">
          {users.length > 0 && (
            <select
              className="user-select"
              value={userId}
              onChange={(e) => setUserId(Number(e.target.value))}
              title="Chọn tài khoản mua hàng"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.username})
                </option>
              ))}
            </select>
          )}

          <Link to="/cart" className="cart-btn">
            <ShoppingCart size={18} />
            <span>Giỏ hàng</span>
            <span className="cart-badge">{totalItems}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
