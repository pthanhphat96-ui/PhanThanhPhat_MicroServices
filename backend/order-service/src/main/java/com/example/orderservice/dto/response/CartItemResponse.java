package com.example.orderservice.dto.response;

public record CartItemResponse(
        Long id,
        Long productId,
        Integer quantity
) {}