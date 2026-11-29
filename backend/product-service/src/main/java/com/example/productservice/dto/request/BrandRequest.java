package com.example.productservice.dto.request;
import jakarta.validation.constraints.NotBlank;
public record BrandRequest( 
    @NotBlank(message = "Tên thương hiệu không được để trống") String name,
    String slug,
    String description,
    String logo
){}
