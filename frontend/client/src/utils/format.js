export function formatVND(amount) {
  if (amount == null) return '0 ₫';
  return new Intl.NumberFormat('vi-VN').format(Number(amount)) + ' ₫';
}

export function getProductImage(product) {
  if (product?.image) return product.image;
  const seed = product?.slug || product?.id || 'tech';
  return `https://picsum.photos/seed/product-${seed}/480/360`;
}
