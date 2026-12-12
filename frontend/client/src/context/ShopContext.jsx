import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { productService } from '../services/productService';
import { userService } from '../services/userService';

const ShopContext = createContext(null);

export function ShopProvider({ children }) {
  const [userId, setUserId] = useState(1);
  const [users, setUsers] = useState([]);
  const [cart, setCart] = useState({ id: null, userId: 1, items: [] });
  const [productMap, setProductMap] = useState({});
  const [selectedVariants, setSelectedVariants] = useState(() => {
    try {
      const saved = localStorage.getItem('shop_selected_variants');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadProductsCache = useCallback(async () => {
    try {
      const data = await productService.getAll(0, 100);
      const list = data?.content || [];
      const map = {};
      list.forEach((p) => {
        map[p.id] = p;
      });
      setProductMap(map);
    } catch {
      // product-service có thể chưa bật
    }
  }, []);

  const refreshCart = useCallback(async (uid = userId) => {
    try {
      const data = await cartService.getByUser(uid);
      setCart(data);
    } catch {
      setCart({ id: null, userId: uid, items: [] });
    }
  }, [userId]);

  useEffect(() => {
    loadProductsCache();
    userService
      .getActive()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) {
          setUsers(list);
          setUserId(list[0].id);
        }
      })
      .catch(() => {});
  }, [loadProductsCache]);

  useEffect(() => {
    refreshCart(userId);
  }, [userId, refreshCart]);

  const selectVariant = useCallback((productId, variant) => {
    setSelectedVariants((prev) => {
      const next = { ...prev, [productId]: variant };
      try {
        localStorage.setItem('shop_selected_variants', JSON.stringify(next));
      } catch {
        // ignore storage error
      }
      return next;
    });
  }, []);

  const addToCart = async (productId, quantity = 1, variant = null) => {
    try {
      if (variant) {
        selectVariant(productId, variant);
      }
      const updated = await cartService.addItem(userId, productId, quantity, variant?.id ?? null);
      setCart(updated);
      showToast('Đã thêm sản phẩm vào giỏ hàng!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể thêm vào giỏ hàng', 'error');
    }
  };

  const updateItemVariant = async (itemId, variantId) => {
    try {
      const updated = await cartService.updateVariant(itemId, variantId);
      setCart(updated);
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể đổi màu sản phẩm', 'error');
    }
  };

  const updateItemQuantity = async (itemId, quantity) => {
    if (quantity < 1) return removeItem(itemId);
    try {
      const updated = await cartService.updateQuantity(itemId, quantity);
      setCart(updated);
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể cập nhật số lượng', 'error');
    }
  };

  const removeItem = async (itemId) => {
    try {
      const updated = await cartService.removeItem(itemId);
      setCart(updated);
      showToast('Đã xóa sản phẩm khỏi giỏ');
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể xóa sản phẩm', 'error');
    }
  };

  const clearCart = async () => {
    try {
      await cartService.clear(userId);
      setCart({ id: cart.id, userId, items: [] });
      showToast('Đã làm trống giỏ hàng');
    } catch (err) {
      showToast(err.response?.data?.message || 'Không thể xóa giỏ hàng', 'error');
    }
  };

  const totalItems = (cart.items || []).reduce((sum, item) => sum + item.quantity, 0);
  const currentUser = users.find((u) => u.id === Number(userId)) || null;

  return (
    <ShopContext.Provider
      value={{
        userId,
        setUserId,
        users,
        currentUser,
        cart,
        productMap,
        selectedVariants,
        selectVariant,
        totalItems,
        refreshCart,
        addToCart,
        updateItemQuantity,
        updateItemVariant,
        removeItem,
        clearCart,
        showToast,
      }}
    >
      {children}
      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </ShopContext.Provider>
  );
}

export function useShop() {
  return useContext(ShopContext);
}
