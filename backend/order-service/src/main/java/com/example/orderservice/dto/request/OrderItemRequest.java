package com.example.orderservice.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record OrderItemRequest(
        @NotNull(message = "Product ID không được để trống")
        Long productId,

        Long variantId,

        @NotNull(message = "Số lượng không được để trống")
        @Positive(message = "Số lượng phải lớn hơn 0")
        Integer quantity,

        @NotNull(message = "Giá sản phẩm không được để trống")
        @Positive(message = "Giá sản phẩm phải lớn hơn 0")
        BigDecimal price,

        @PositiveOrZero(message = "Giá vốn không được âm")
        BigDecimal costPrice
) {}