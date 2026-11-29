package com.example.productservice.repository;

import com.example.productservice.entity.Brand;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    boolean existsBySlug(String slug);

    boolean existsByName(String name);

    Optional<Brand> findBySlug(String slug);
}
