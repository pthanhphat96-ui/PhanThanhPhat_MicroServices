package com.example.productservice.dto.request;
import jakarta.validation.constraints.NotBlank;

public record CategoryRequest(
        @NotBlank(message = "Tên danh mục không được để trống") String name,
        String slug,
        String description,
        String image,
        Boolean isActive
) {}