package com.example.orderservice.dto.response;

public record CartItemResponse(
        Long id,
        Long productId,
        Long variantId,
        Integer quantity
) {}