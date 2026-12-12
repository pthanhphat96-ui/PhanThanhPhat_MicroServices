import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ShoppingBag, Trash2 } from 'lucide-react';
import { useShop } from '../../context/ShopContext';
import { orderService } from '../../services/orderService';
import { productService } from '../../services/productService';
import { formatVND, getProductImage } from '../../utils/format';

export default function CartPage() {
  const navigate = useNavigate();
  const {
    userId,
    currentUser,
    cart,
    productMap,
    selectedVariants,
    selectVariant,
    updateItemQuantity,
    updateItemVariant,
    removeItem,
    clearCart,
    refreshCart,
    showToast,
  } = useShop();

  const [receiverName, setReceiverName] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);
  const [variantsByProduct, setVariantsByProduct] = useState({});

  useEffect(() => {
    if (currentUser) {
      setReceiverName(currentUser.name || '');
      setReceiverPhone(currentUser.phone || '');
      setShippingAddress(currentUser.address || '');
    }
  }, [currentUser]);

  const items = cart.items || [];

  useEffect(() => {
    const productIds = [...new Set(items.map((item) => item.productId))];
    if (productIds.length === 0) return;
    Promise.all(
      productIds.map((pid) =>
        productService
          .getVariants(pid)
          .then((list) => [pid, Array.isArray(list) ? list : []])
          .catch(() => [pid, []])
      )
    ).then((entries) => {
      const map = Object.fromEntries(entries);
      setVariantsByProduct(map);
    });
  }, [cart.items]);

  const getItemVariantState = (item) => {
    const allVars = variantsByProduct[item.productId] || [];
    const inStockVars = allVars.filter((v) => (v.stockQuantity ?? 0) > 0);
    if (allVars.length === 0) {
      return { hasVariants: false, inStockVars: [], liveChosen: null, isOutOfStock: false, errorMsg: '' };
    }
    const targetVariantId = item.variantId ?? selectedVariants?.[item.productId]?.id ?? null;
    const liveChosen = allVars.find((v) => v.id === targetVariantId) || null;
    if (inStockVars.length === 0) {
      return {
        hasVariants: true,
        inStockVars,
        liveChosen,
        isOutOfStock: true,
        errorMsg: 'Sản phẩm đã hết hàng tất cả các màu.',
      };
    }
    if (!liveChosen || (liveChosen.stockQuantity ?? 0) <= 0) {
      const oldLabel = liveChosen ? [liveChosen.color, liveChosen.size].filter(Boolean).join(' - ') : '';
      return {
        hasVariants: true,
        inStockVars,
        liveChosen: null,
        isOutOfStock: true,
        errorMsg: oldLabel
          ? `Sản phẩm đã hết màu (${oldLabel}), vui lòng chọn màu khác.`
          : 'Vui lòng chọn màu sắc còn hàng.',
      };
    }
    if (item.quantity > (liveChosen.stockQuantity ?? 0)) {
      return {
        hasVariants: true,
        inStockVars,
        liveChosen,
        isOutOfStock: true,
        errorMsg: `Màu này chỉ còn ${liveChosen.stockQuantity} sản phẩm trong kho.`,
      };
    }
    return { hasVariants: true, inStockVars, liveChosen, isOutOfStock: false, errorMsg: '' };
  };

  const hasInvalidCartItem = items.some((item) => getItemVariantState(item).isOutOfStock);

  const subTotal = items.reduce((sum, item) => {
    const p = productMap[item.productId];
    return sum + (p ? Number(p.price) * item.quantity : 0);
  }, 0);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      showToast('Giỏ hàng đang trống!', 'error');
      return;
    }
    if (hasInvalidCartItem) {
      showToast('Có sản phẩm hết màu hoặc vượt tồn kho, vui lòng chọn màu khác!', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        userId,
        receiverName,
        receiverPhone,
        shippingAddress,
        note,
        discountAmount: 0,
        shippingFee: 0,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId ?? selectedVariants?.[item.productId]?.id ?? null,
          quantity: item.quantity,
        })),
      };

      const createdOrder = await orderService.create(payload);
      await refreshCart(userId);
      showToast('Đặt hàng thành công!');
      navigate('/order-success', { state: { order: createdOrder } });
    } catch (err) {
      const data = err.response?.data;
      const detail = data?.errors ? Object.values(data.errors).join(', ') : null;
      showToast(detail || data?.message || 'Không thể đặt hàng!', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="card empty-box" style={{ padding: '56px 20px' }}>
        <ShoppingBag size={44} color="#94a3b8" style={{ marginBottom: 12 }} />
        <h2 style={{ marginBottom: 8 }}>Giỏ hàng của bạn đang trống</h2>
        <p style={{ marginBottom: 20 }}>Hãy chọn thêm sản phẩm để tiến hành đặt hàng nhé.</p>
        <Link to="/products" className="btn btn-primary">
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="shop-layout">
      <div className="card" style={{ padding: 22 }}>
        <div className="section-header">
          <h1 className="section-title">Giỏ hàng của bạn</h1>
          <button type="button" className="btn btn-outline" onClick={clearCart}>
            Xóa sạch giỏ
          </button>
        </div>

        {items.map((item) => {
          const product = productMap[item.productId];
          const lineTotal = product ? Number(product.price) * item.quantity : 0;
          const vState = getItemVariantState(item);
          return (
            <div key={item.id} className="cart-item-row" style={{ padding: '14px 0' }}>
              <img
                src={getProductImage(product)}
                alt={product?.name || 'SP'}
                style={{ width: 68, height: 68 }}
              />
              <div style={{ flex: 1 }}>
                <Link
                  to={`/products/${item.productId}`}
                  style={{ fontWeight: 700, fontSize: '1rem' }}
                >
                  {product ? product.name : `Sản phẩm #${item.productId}`}
                </Link>
                <div style={{ color: '#64748b', fontSize: '0.88rem', marginTop: 2 }}>
                  Đơn giá: {product ? formatVND(product.price) : '---'}
                </div>

                {vState.hasVariants && (
                  <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {vState.inStockVars.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 600 }}>
                          Màu sắc:
                        </span>
                        <select
                          className="input"
                          style={{ width: 'auto', padding: '4px 8px', fontSize: '0.82rem' }}
                          value={vState.liveChosen?.id || ''}
                          onChange={(e) => {
                            const picked = vState.inStockVars.find(
                              (v) => v.id === Number(e.target.value)
                            );
                            if (picked) {
                              updateItemVariant(item.id, picked.id);
                              selectVariant(item.productId, picked);
                            }
                          }}
                        >
                          {!vState.liveChosen && (
                            <option value="">-- Chọn màu khác --</option>
                          )}
                          {vState.inStockVars.map((v) => {
                            const label = [v.color, v.size].filter(Boolean).join(' - ') || `Biến thể #${v.id}`;
                            return (
                              <option key={v.id} value={v.id}>
                                {label} (Còn {v.stockQuantity})
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                    {vState.isOutOfStock && (
                      <div style={{ color: '#dc2626', fontSize: '0.82rem', fontWeight: 700 }}>
                        {vState.errorMsg}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="qty-box">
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

              <div style={{ width: 120, textAlign: 'right', fontWeight: 700, color: '#dc2626' }}>
                {formatVND(lineTotal)}
              </div>

              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => removeItem(item.id)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          );
        })}
      </div>

      <form className="card cart-panel" onSubmit={handleCheckout}>
        <h2 style={{ fontSize: '1.15rem', marginBottom: 16 }}>Thông tin giao hàng</h2>

        <div className="form-group">
          <label>Họ tên người nhận</label>
          <input
            className="input"
            required
            value={receiverName}
            onChange={(e) => setReceiverName(e.target.value)}
            placeholder="Nguyễn Văn A"
          />
        </div>

        <div className="form-group">
          <label>Số điện thoại</label>
          <input
            className="input"
            required
            value={receiverPhone}
            onChange={(e) => setReceiverPhone(e.target.value)}
            placeholder="0901234567"
          />
        </div>

        <div className="form-group">
          <label>Địa chỉ nhận hàng (tối thiểu 10 ký tự)</label>
          <textarea
            className="input"
            rows={2}
            required
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            placeholder="123 Đường Lê Lợi, Quận 1, TP.HCM"
          />
        </div>

        <div className="form-group">
          <label>Phương thức thanh toán</label>
          <select
            className="input"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="COD">Thanh toán khi nhận hàng (COD)</option>
            <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
          </select>
        </div>

        <div className="form-group">
          <label>Ghi chú</label>
          <input
            className="input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Giao giờ hành chính..."
          />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 0',
            borderTop: '1px solid var(--border)',
            marginTop: 8,
            fontWeight: 700,
          }}
        >
          <span>Tổng thanh toán:</span>
          <span style={{ color: '#dc2626', fontSize: '1.2rem' }}>{formatVND(subTotal)}</span>
        </div>

        <button
          type="submit"
          className="btn btn-success"
          style={{ width: '100%' }}
          disabled={submitting || hasInvalidCartItem}
        >
          <CheckCircle2 size={18} />
          {submitting
            ? 'Đang tạo đơn hàng...'
            : hasInvalidCartItem
              ? 'Vui lòng chọn màu còn hàng'
              : 'Xác nhận đặt hàng'}
        </button>
      </form>
    </div>
  );
}
