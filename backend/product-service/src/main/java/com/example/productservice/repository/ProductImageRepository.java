package com.example.productservice.repository;

import com.example.productservice.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {

    List<ProductImage> findByProductIdOrderByIsPrimaryDescIdAsc(Long productId);

    Optional<ProductImage> findFirstByProductIdAndIsPrimaryTrue(Long productId);

    long countByProductId(Long productId);

    void deleteByProductId(Long productId);
}
