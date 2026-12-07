package com.example.orderservice.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record OrderItemRequest(
                @NotNull(message = "Product ID không được để trống") Long productId,

                Long variantId,

                @NotNull(message = "Số lượng không được để trống") @Positive(message = "Số lượng phải lớn hơn 0") Integer quantity

) {
}