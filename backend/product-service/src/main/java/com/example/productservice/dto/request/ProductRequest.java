package com.example.productservice.dto.request;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "Tên sản phẩm không được để trống") String name,

        @NotNull(message = "Giá bán không được để trống")
        @Positive(message = "Giá bán phải lớn hơn 0") BigDecimal price,

        @PositiveOrZero(message = "Giá vốn không được âm") BigDecimal costPrice,

        String description,

        @DecimalMin(value = "0.0", message = "Đánh giá tối thiểu là 0")
        @DecimalMax(value = "5.0", message = "Đánh giá tối đa là 5") double rating,

        String slug,

        @PositiveOrZero(message = "Lượt xem không được âm") int views,

        Boolean isHot,

        @NotNull(message = "Danh mục không được để trống") Long categoryId,

        @NotNull(message = "Thương hiệu không được để trống") Long brandId
) {}