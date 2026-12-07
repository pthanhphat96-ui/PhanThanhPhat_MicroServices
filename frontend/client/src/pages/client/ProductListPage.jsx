import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { brandService } from '../../services/brandService';
import { useShop } from '../../context/ShopContext';
import ProductCard from '../../components/ProductCard';
import Cart from '../../components/Cart';

export default function ProductListPage() {
  const { addToCart } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get('category');
  const selectedBrand = searchParams.get('brand');

  useEffect(() => {
    categoryService.getActive().then(setCategories).catch(() => {});
    brandService.getAll().then(setBrands).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    let req;
    if (keyword.trim()) {
      req = productService.search(keyword.trim(), 0, 24);
    } else if (selectedCategory) {
      req = productService.getByCategory(selectedCategory, 0, 24);
    } else if (selectedBrand) {
      req = productService.getByBrand(selectedBrand, 0, 24);
    } else {
      req = productService.getAll(0, 24);
    }

    req
      .then((data) => setProducts(data?.content || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedBrand, keyword]);

  const handleSelectCategory = (id) => {
    setKeyword('');
    if (!id) {
      setSearchParams({});
    } else {
      setSearchParams({ category: id });
    }
  };

  const handleSelectBrand = (id) => {
    setKeyword('');
    if (!id) {
      setSearchParams({});
    } else {
      setSearchParams({ brand: id });
    }
  };

  return (
    <div className="shop-layout">
      <div>
        <div className="section-header">
          <h1 className="section-title">Danh sách sản phẩm</h1>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            {products.length} sản phẩm
          </span>
        </div>

        <div className="search-bar">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={18}
              color="#64748b"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Tìm kiếm sản phẩm theo tên..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        <div className="pill-list">
          <button
            type="button"
            className={`pill ${!selectedCategory && !selectedBrand ? 'active' : ''}`}
            onClick={() => handleSelectCategory(null)}
          >
            Tất cả
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill ${String(selectedCategory) === String(cat.id) ? 'active' : ''}`}
              onClick={() => handleSelectCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
          {brands.map((brand) => (
            <button
              key={`b-${brand.id}`}
              type="button"
              className={`pill ${String(selectedBrand) === String(brand.id) ? 'active' : ''}`}
              onClick={() => handleSelectBrand(brand.id)}
            >
              {brand.name}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="card empty-box">Đang tải danh sách sản phẩm...</div>
        ) : products.length === 0 ? (
          <div className="card empty-box">Không tìm thấy sản phẩm phù hợp.</div>
        ) : (
          <div className="products-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
            ))}
          </div>
        )}
      </div>

      <Cart />
    </div>
  );
}
