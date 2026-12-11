package com.example.productservice.repository;

import com.example.productservice.entity.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {

    List<ProductVariant> findByProductId(Long productId);

    Optional<ProductVariant> findByProductIdAndColorAndSize(Long productId, String color, String size);

    boolean existsByProductIdAndColorAndSize(Long productId, String color, String size);

    void deleteByProductId(Long productId);
}
