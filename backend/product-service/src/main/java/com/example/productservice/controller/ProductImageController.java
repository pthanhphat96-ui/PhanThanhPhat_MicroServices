package com.example.productservice.controller;

import com.example.productservice.dto.request.ProductImageRequest;
import com.example.productservice.dto.response.ProductImageResponse;
import com.example.productservice.service.ProductImageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/product-images")
public class ProductImageController {

    private final ProductImageService productImageService;

    public ProductImageController(ProductImageService productImageService) {
        this.productImageService = productImageService;
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductImageResponse>> getByProductId(@PathVariable Long productId) {
        return ResponseEntity.ok(productImageService.getByProductId(productId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductImageResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productImageService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ProductImageResponse> create(@Valid @RequestBody ProductImageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productImageService.create(request));
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProductImageResponse> upload(
            @RequestParam Long productId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "false") Boolean isPrimary) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productImageService.upload(productId, file, isPrimary));
    }

    @PutMapping("/{id}/primary")
    public ResponseEntity<ProductImageResponse> setPrimary(@PathVariable Long id) {
        return ResponseEntity.ok(productImageService.setPrimary(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productImageService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
