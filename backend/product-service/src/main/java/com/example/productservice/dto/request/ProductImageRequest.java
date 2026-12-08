package com.example.productservice.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductImageRequest(
        @NotNull(message = "Product ID không được để trống")
        Long productId,

        @NotBlank(message = "Đường dẫn ảnh không được để trống")
        @Size(max = 500, message = "Đường dẫn ảnh tối đa 500 ký tự")
        String imageUrl,

        Boolean isPrimary
) {}
