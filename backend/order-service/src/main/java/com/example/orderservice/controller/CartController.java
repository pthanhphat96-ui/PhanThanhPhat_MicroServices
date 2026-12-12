package com.example.orderservice.controller;

import com.example.orderservice.dto.request.CartItemRequest;
import com.example.orderservice.dto.response.CartResponse;
import com.example.orderservice.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/carts")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // Lấy giỏ hàng theo userId
    @GetMapping("/user/{userId}")
    public ResponseEntity<CartResponse> getCartByUserId(@PathVariable Long userId) {
        return ResponseEntity.ok(cartService.getCartByUserId(userId));
    }

    // Thêm sản phẩm vào giỏ hàng
    @PostMapping("/items")
    public ResponseEntity<CartResponse> addToCart(@Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cartService.addToCart(request));
    }

    // Cập nhật số lượng của 1 item trong giỏ (vd: PUT /api/carts/items/1?quantity=3)
    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> updateItemQuantity(
            @PathVariable Long itemId,
            @RequestParam Integer quantity) {
        return ResponseEntity.ok(cartService.updateItemQuantity(itemId, quantity));
    }

    // Đổi biến thể (màu/size) của 1 item trong giỏ
    @PutMapping("/items/{itemId}/variant")
    public ResponseEntity<CartResponse> updateItemVariant(
            @PathVariable Long itemId,
            @RequestParam(required = false) Long variantId) {
        return ResponseEntity.ok(cartService.updateItemVariant(itemId, variantId));
    }

    // Xóa 1 item khỏi giỏ hàng
    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartResponse> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(cartService.removeItem(itemId));
    }

    // Xóa sạch toàn bộ giỏ hàng của user
    @DeleteMapping("/user/{userId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long userId) {
        cartService.clearCart(userId);
        return ResponseEntity.noContent().build();
    }
}