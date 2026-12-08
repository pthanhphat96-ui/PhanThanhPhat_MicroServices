package com.example.productservice.dto.response;

import java.time.LocalDateTime;

public record ProductImageResponse(
        Long id,
        Long productId,
        String imageUrl,
        Boolean isPrimary,
        LocalDateTime createdAt
) {}
