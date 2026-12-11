package com.example.productservice.dto.response;
import java.math.BigDecimal;
public record ProductVariantResponse(
    Long id,
    Long productId,
    String color,
    String size,
    Integer stockQuantity,
    BigDecimal costPrice
) {}
