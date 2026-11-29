package com.example.productservice.dto.response;

public record BrandResponse(
    Long id,
    String name,
    String slug,
    String description,
    String logo
){}
