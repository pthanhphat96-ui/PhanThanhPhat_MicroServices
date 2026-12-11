package com.example.productservice.service;

import com.example.productservice.dto.request.ProductVariantRequest;
import com.example.productservice.dto.response.ProductVariantResponse;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductVariant;
import com.example.productservice.exception.ResourceNotFoundException;
import com.example.productservice.repository.ProductRepository;
import com.example.productservice.repository.ProductVariantRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
 
@Service
@Transactional(readOnly = true)
public class ProductVariantService {

    private final ProductVariantRepository variantRepository;
    private final ProductRepository productRepository;

    public ProductVariantService(ProductVariantRepository variantRepository,
            ProductRepository productRepository) {
        this.variantRepository = variantRepository;
        this.productRepository = productRepository;
    }

    public List<ProductVariantResponse> getByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResourceNotFoundException("Không tìm thấy sản phẩm với ID: " + productId);
        }
        return variantRepository.findByProductId(productId).stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductVariantResponse getById(Long id) {
        ProductVariant variant = variantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy biến thể với ID: " + id));
        return toResponse(variant);
    }

    @Transactional
    public ProductVariantResponse create(ProductVariantRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Không tìm thấy sản phẩm với ID: " + request.productId()));

        String color = request.color() != null ? request.color().trim() : null;
        String size = request.size() != null ? request.size().trim().toUpperCase() : null;

        if (variantRepository.existsByProductIdAndColorAndSize(product.getId(), color, size)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Biến thể màu " + color + " - size " + size + " đã tồn tại");
        }

        int stock = request.stockQuantity() != null ? request.stockQuantity() : 0;
        BigDecimal costPrice = request.costPrice() != null
                ? request.costPrice()
                : (product.getCostPrice() != null ? product.getCostPrice() : BigDecimal.ZERO);

        ProductVariant variant = ProductVariant.builder()
                .product(product)
                .color(color)
                .size(size)
                .stockQuantity(stock)
                .costPrice(costPrice)
                .build();

        return toResponse(variantRepository.save(variant));
    }

    @Transactional
    public ProductVariantResponse update(Long id, ProductVariantRequest request) {
        ProductVariant existing = variantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy biến thể với ID: " + id));

        String color = request.color() != null ? request.color().trim() : null;
        String size = request.size() != null ? request.size().trim().toUpperCase() : null;

        variantRepository.findByProductIdAndColorAndSize(existing.getProduct().getId(), color, size)
                .ifPresent(other -> {
                    if (!other.getId().equals(id)) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Biến thể màu " + color + " - size " + size + " đã tồn tại");
                    }
                });

        existing.setColor(color);
        existing.setSize(size);
        if (request.stockQuantity() != null) {
            existing.setStockQuantity(request.stockQuantity());
        }
        if (request.costPrice() != null) {
            existing.setCostPrice(request.costPrice());
        }

        return toResponse(variantRepository.save(existing));
    }

    @Transactional
    public ProductVariantResponse updateStock(Long id, Integer stockQuantity) {
        if (stockQuantity == null || stockQuantity < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tồn kho không hợp lệ");
        }
        ProductVariant existing = variantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy biến thể với ID: " + id));
        existing.setStockQuantity(stockQuantity);
        return toResponse(variantRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!variantRepository.existsById(id)) {
            throw new ResourceNotFoundException("Không tìm thấy biến thể với ID: " + id);
        }
        variantRepository.deleteById(id);
    }

    private ProductVariantResponse toResponse(ProductVariant v) {
        return new ProductVariantResponse(
                v.getId(),
                v.getProduct().getId(),
                v.getColor(),
                v.getSize(),
                v.getStockQuantity(),
                v.getCostPrice());
    }
}