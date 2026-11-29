package com.example.productservice.repository;

import com.example.productservice.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
        boolean existsBySlug(String slug);

        boolean existsByName(String name);

        Optional<Product> findBySlug(String slug);

        Page<Product> searchByNameContainingIgnoreCase(String keyword, Pageable pageable);

        Page<Product> findByCategoryId(Long categoryId, Pageable pageable);

        Page<Product> findByBrandId(Long brandId, Pageable pageable);

        List<Product> findByIsHotTrue();

        boolean existsByBrandId(Long brandId);

        boolean existsByCategoryId(Long categoryId);
}