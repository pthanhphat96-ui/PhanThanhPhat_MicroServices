package com.example.orderservice.dto.response;

import java.math.BigDecimal;

public record OrderItemResponse(
        Long id,
        Long productId,
        Long variantId,
        Integer quantity,
        BigDecimal price
) {}