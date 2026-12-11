package com.example.productservice.controller;

import com.example.productservice.dto.request.ProductVariantRequest;
import com.example.productservice.dto.response.ProductVariantResponse;
import com.example.productservice.service.ProductVariantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/product-variants")
public class ProductVariantController {

    private final ProductVariantService variantService;

    public ProductVariantController(ProductVariantService variantService) {
        this.variantService = variantService;
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductVariantResponse>> getByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(variantService.getByProductId(productId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductVariantResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(variantService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ProductVariantResponse> create(@Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(variantService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProductVariantResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductVariantRequest request) {
        return ResponseEntity.ok(variantService.update(id, request));
    }

    @PatchMapping("/{id}/stock")
    public ResponseEntity<ProductVariantResponse> updateStock(
            @PathVariable Long id,
            @RequestParam Integer stockQuantity) {
        return ResponseEntity.ok(variantService.updateStock(id, stockQuantity));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        variantService.delete(id);
        return ResponseEntity.noContent().build();
    }
}