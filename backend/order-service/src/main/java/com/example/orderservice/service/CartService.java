package com.example.orderservice.service;

import com.example.orderservice.dto.request.CartItemRequest;
import com.example.orderservice.dto.response.CartItemResponse;
import com.example.orderservice.dto.response.CartResponse;
import com.example.orderservice.entity.Cart;
import com.example.orderservice.entity.CartItem;
import com.example.orderservice.repository.CartItemRepository;
import com.example.orderservice.repository.CartRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;

    public CartService(CartRepository cartRepository, CartItemRepository cartItemRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
    }

    // Lấy giỏ hàng theo userId (nếu user chưa có giỏ thì tự tạo giỏ mới)
    @Transactional
    public CartResponse getCartByUserId(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return toResponse(cart);
    }

    // Thêm sản phẩm vào giỏ (chỉ cộng dồn nếu trùng cả productId và variantId)
    @Transactional
    public CartResponse addToCart(CartItemRequest request) {
        Cart cart = getOrCreateCart(request.userId());

        CartItem item = (request.variantId() != null
                ? cartItemRepository.findByCartIdAndProductIdAndVariantId(
                        cart.getId(), request.productId(), request.variantId())
                : cartItemRepository.findByCartIdAndProductIdAndVariantIdIsNull(
                        cart.getId(), request.productId()))
                .orElse(null);

        if (item != null) {
            item.setQuantity(item.getQuantity() + request.quantity());
            cartItemRepository.save(item);
        } else {
            CartItem newItem = CartItem.builder()
                    .cart(cart)
                    .productId(request.productId())
                    .variantId(request.variantId())
                    .quantity(request.quantity())
                    .build();
            cart.getCartItems().add(newItem);
            cartItemRepository.save(newItem);
        }

        return toResponse(cart);
    }

    // Đổi biến thể (màu/size) của 1 item trong giỏ
    @Transactional
    public CartResponse updateItemVariant(Long itemId, Long variantId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm trong giỏ với ID: " + itemId));

        Cart cart = item.getCart();
        CartItem duplicate = (variantId != null
                ? cartItemRepository.findByCartIdAndProductIdAndVariantId(
                        cart.getId(), item.getProductId(), variantId)
                : cartItemRepository.findByCartIdAndProductIdAndVariantIdIsNull(
                        cart.getId(), item.getProductId()))
                .orElse(null);

        if (duplicate != null && !duplicate.getId().equals(item.getId())) {
            duplicate.setQuantity(duplicate.getQuantity() + item.getQuantity());
            cartItemRepository.save(duplicate);
            cart.getCartItems().remove(item);
            cartItemRepository.delete(item);
        } else {
            item.setVariantId(variantId);
            cartItemRepository.save(item);
        }

        return toResponse(cart);
    }

    // Cập nhật số lượng của 1 item trong giỏ
    @Transactional
    public CartResponse updateItemQuantity(Long itemId, Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Số lượng phải lớn hơn 0");
        }

        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm trong giỏ với ID: " + itemId));

        item.setQuantity(quantity);
        cartItemRepository.save(item);

        return toResponse(item.getCart());
    }

    // Xóa 1 item khỏi giỏ
    @Transactional
    public CartResponse removeItem(Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm trong giỏ với ID: " + itemId));

        Cart cart = item.getCart();
        cart.getCartItems().remove(item);
        cartItemRepository.delete(item);

        return toResponse(cart);
    }

    // Xóa sạch giỏ hàng của user (dùng khi dọn giỏ hoặc sau khi đặt hàng)
    @Transactional
    public void clearCart(Long userId) {
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy giỏ hàng của userId: " + userId));

        cart.getCartItems().clear();
        cartItemRepository.deleteByCartId(cart.getId());
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId)
                .orElseGet(() -> cartRepository.save(
                        Cart.builder().userId(userId).build()
                ));
    }

    private CartResponse toResponse(Cart cart) {
        List<CartItemResponse> items = cart.getCartItems().stream()
                .map(item -> new CartItemResponse(
                        item.getId(),
                        item.getProductId(),
                        item.getVariantId(),
                        item.getQuantity()
                ))
                .toList();

        return new CartResponse(cart.getId(), cart.getUserId(), items);
    }
}