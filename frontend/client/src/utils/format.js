const PRODUCT_ORIGIN = (import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:8081/api').replace(/\/api\/?$/, '');

export function formatVND(amount) {
  if (amount == null) return '0 ₫';
  return new Intl.NumberFormat('vi-VN').format(Number(amount)) + ' ₫';
}

export function resolveImageUrl(url) {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${PRODUCT_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function getProductImage(product) {
  const raw = product?.imageUrl || product?.image;
  const resolved = resolveImageUrl(raw);
  if (resolved) return resolved;
  const seed = product?.slug || product?.id || 'tech';
  return `https://picsum.photos/seed/product-${seed}/480/360`;
}
