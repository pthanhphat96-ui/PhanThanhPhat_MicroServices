package com.example.productservice.service;

import com.example.productservice.dto.request.ProductImageRequest;
import com.example.productservice.dto.response.ProductImageResponse;
import com.example.productservice.entity.Product;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.repository.ProductImageRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProductImageService {

    private final ProductImageRepository productImageRepository;
    private final ProductRepository productRepository;

    public ProductImageService(ProductImageRepository productImageRepository,
                               ProductRepository productRepository) {
        this.productImageRepository = productImageRepository;
        this.productRepository = productRepository;
    }

    public List<ProductImageResponse> getByProductId(Long productId) {
        if (!productRepository.existsById(productId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Không tìm thấy sản phẩm với ID: " + productId);
        }
        return productImageRepository.findByProductIdOrderByIsPrimaryDescIdAsc(productId).stream()
                .map(this::toResponse)
                .toList();
    }

    public ProductImageResponse getById(Long id) {
        ProductImage image = productImageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy hình ảnh với ID: " + id));
        return toResponse(image);
    }

    @Transactional
    public ProductImageResponse create(ProductImageRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm với ID: " + request.productId()));

        boolean isPrimary = resolvePrimaryFlag(product.getId(), request.isPrimary());

        ProductImage image = ProductImage.builder()
                .product(product)
                .imageUrl(request.imageUrl().trim())
                .isPrimary(isPrimary)
                .build();

        return toResponse(productImageRepository.save(image));
    }

    @Transactional
    public ProductImageResponse upload(Long productId, MultipartFile file, Boolean isPrimary) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file ảnh");
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm với ID: " + productId));

        boolean primary = resolvePrimaryFlag(product.getId(), isPrimary);

        try {
            Path uploadDir = Paths.get("uploads", "products");
            Files.createDirectories(uploadDir);

            String originalName = StringUtils.cleanPath(
                    file.getOriginalFilename() != null ? file.getOriginalFilename() : "product.png");
            String fileName = UUID.randomUUID() + "_" + originalName;
            Path targetPath = uploadDir.resolve(fileName);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            ProductImage image = ProductImage.builder()
                    .product(product)
                    .imageUrl("/uploads/products/" + fileName)
                    .isPrimary(primary)
                    .build();

            return toResponse(productImageRepository.save(image));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu file ảnh", e);
        }
    }

    @Transactional
    public ProductImageResponse setPrimary(Long id) {
        ProductImage image = productImageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy hình ảnh với ID: " + id));

        clearPrimaryFlag(image.getProduct().getId());
        image.setIsPrimary(true);
        return toResponse(productImageRepository.save(image));
    }

    @Transactional
    public void delete(Long id) {
        ProductImage image = productImageRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy hình ảnh với ID: " + id));

        String url = image.getImageUrl();
        if (url != null && url.startsWith("/uploads/products/")) {
            try {
                String fileName = url.substring("/uploads/products/".length());
                Files.deleteIfExists(Paths.get("uploads", "products", fileName));
            } catch (IOException ignored) {
            }
        }

        productImageRepository.delete(image);
    }

    private boolean resolvePrimaryFlag(Long productId, Boolean requestedPrimary) {
        boolean makePrimary = Boolean.TRUE.equals(requestedPrimary);
        if (!makePrimary && productImageRepository.countByProductId(productId) == 0) {
            makePrimary = true;
        }
        if (makePrimary) {
            clearPrimaryFlag(productId);
        }
        return makePrimary;
    }

    private void clearPrimaryFlag(Long productId) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderByIsPrimaryDescIdAsc(productId);
        for (ProductImage img : images) {
            if (Boolean.TRUE.equals(img.getIsPrimary())) {
                img.setIsPrimary(false);
            }
        }
        productImageRepository.saveAll(images);
    }

    private ProductImageResponse toResponse(ProductImage image) {
        return new ProductImageResponse(
                image.getId(),
                image.getProduct().getId(),
                image.getImageUrl(),
                image.getIsPrimary(),
                image.getCreatedAt()
        );
    }
}
