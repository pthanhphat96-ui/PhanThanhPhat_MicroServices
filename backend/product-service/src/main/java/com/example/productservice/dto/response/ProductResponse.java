package com.example.productservice.dto.response;

import java.math.BigDecimal;
public record ProductResponse(
        Long id,
        String name,
        BigDecimal price,
        BigDecimal costPrice,
        String description,
        double rating,
        String slug,
        int views,
        Boolean isHot,
        Long categoryId,
        String categoryName,
        Long brandId,
        String brandName,
        String imageUrl
) {}