import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Layers, Sparkles } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { productService } from '../../services/productService';
import { useShop } from '../../context/ShopContext';
import ProductCard from '../../components/ProductCard';

export default function HomePage() {
  const { addToCart } = useShop();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      categoryService.getActive().catch(() => []),
      brandService.getAll().catch(() => []),
      productService.getAll(0, 8).catch(() => ({ content: [] })),
    ])
      .then(([cats, brs, prodPage]) => {
        setCategories(cats || []);
        setBrands(brs || []);
        setProducts(prodPage?.content || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const hotProducts = products.filter((p) => p.isHot);
  const displayProducts = hotProducts.length > 0 ? hotProducts : products;

  return (
    <div>
      <section className="hero">
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.18)',
              padding: '5px 12px',
              borderRadius: 999,
              fontSize: '0.82rem',
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            <Sparkles size={14} /> Công nghệ chính hãng 2026
          </div>
          <h1>Mua sắm thông minh cùng ShopOnline</h1>
          <p>
            Khám phá laptop, điện thoại, tai nghe và phụ kiện chính hãng với giá tốt nhất. Đặt hàng
            nhanh chóng, đồng bộ tức thì giữa các Microservices.
          </p>
          <Link
            to="/products"
            className="btn"
            style={{ background: '#fff', color: '#1e3a8a', padding: '12px 22px' }}
          >
            Xem tất cả sản phẩm
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section style={{ marginBottom: 32 }}>
          <div className="section-header">
            <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Layers size={20} color="#1d4ed8" /> Danh mục nổi bật
            </h2>
          </div>
          <div className="pill-list">
            {categories.map((cat) => (
              <Link key={cat.id} to={`/products?category=${cat.id}`} className="pill">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section style={{ marginBottom: 36 }}>
        <div className="section-header">
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Flame size={22} color="#ef4444" /> Sản phẩm nổi bật
          </h2>
          <Link to="/products" style={{ color: '#1d4ed8', fontWeight: 600, fontSize: '0.92rem' }}>
            Xem tất cả →
          </Link>
        </div>

        {loading ? (
          <div className="card empty-box">Đang tải sản phẩm...</div>
        ) : displayProducts.length === 0 ? (
          <div className="card empty-box">
            Chưa có sản phẩm nào. Hãy kiểm tra `product-service` (port 8081) đã chạy và có dữ liệu chưa.
          </div>
        ) : (
          <div className="products-grid">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </section>

      {brands.length > 0 && (
        <section>
          <div className="section-header">
            <h2 className="section-title">Thương hiệu đồng hành</h2>
          </div>
          <div className="pill-list">
            {brands.map((brand) => (
              <Link key={brand.id} to={`/products?brand=${brand.id}`} className="pill">
                {brand.name}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
