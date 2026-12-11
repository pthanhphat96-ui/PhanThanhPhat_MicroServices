package com.example.productservice.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
public record ProductVariantRequest( 
    @NotNull(message="Product ID không được để trống")
    Long productId,
    @Size (max=50, message= "Màu sắc tối đa 50 ký tự")
    String color,

    @Size(max=30, message="Kích cỡ tối đa 30 ký tự")
    String size,

    @NotNull(message="Số lượng kho không được để trống")
    @PositiveOrZero(message=" Số lượng tồn kho không được âm")
    Integer stockQuantity,

    @PositiveOrZero(message="Giá vốn không được âm")
    BigDecimal costPrice

){}