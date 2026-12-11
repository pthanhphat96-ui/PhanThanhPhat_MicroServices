package com.example.productservice.service;

import com.example.productservice.dto.request.ProductRequest;
import com.example.productservice.dto.response.ProductResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.entity.Category;
import com.example.productservice.entity.Product;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.CategoryRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.example.productservice.entity.ProductImage;
import com.example.productservice.repository.ProductImageRepository;
import java.math.BigDecimal;
import java.text.Normalizer;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductImageRepository productImageRepository;

    public ProductService(ProductRepository productRepository,
            CategoryRepository categoryRepository,
            BrandRepository brandRepository,
            ProductImageRepository productImageRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.brandRepository = brandRepository;
        this.productImageRepository = productImageRepository;
    }

    public Page<ProductResponse> getAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return productRepository.findAll(pageable).map(this::toResponse);
    }

    public ProductResponse getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm với ID: " + id));
        return toResponse(product);
    }

    public ProductResponse getBySlug(String slug) {
        Product product = productRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm với slug: " + slug));
        return toResponse(product);
    }

    public Page<ProductResponse> search(String keyword, int page, int size) {
        return productRepository.searchByNameContainingIgnoreCase(keyword, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    public Page<ProductResponse> getByCategory(Long categoryId, int page, int size) {
        return productRepository.findByCategoryId(categoryId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    public Page<ProductResponse> getByBrand(Long brandId, int page, int size) {
        return productRepository.findByBrandId(brandId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsByName(request.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên sản phẩm đã tồn tại");
        }

        String slug = (request.slug() != null && !request.slug().isBlank())
                ? request.slug().trim()
                : generateSlug(request.name());
        if (productRepository.existsBySlug(slug)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Slug sản phẩm đã tồn tại");
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy danh mục"));
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thương hiệu"));

        BigDecimal costPrice = request.costPrice() != null
                ? request.costPrice()
                : request.price().multiply(BigDecimal.valueOf(0.6));

        Product product = Product.builder()
                .name(request.name())
                .price(request.price())
                .costPrice(costPrice)
                .description(request.description())
                .rating(request.rating())
                .slug(slug)
                .views(request.views())
                .isHot(Boolean.TRUE.equals(request.isHot()))
                .category(category)
                .brand(brand)
                .build();

        return toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product existing = productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy sản phẩm với ID: " + id));

        if (productRepository.existsByName(request.name()) && !existing.getName().equals(request.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên sản phẩm đã tồn tại");
        }

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy danh mục"));
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thương hiệu"));

        existing.setName(request.name());
        existing.setPrice(request.price());
        if (request.costPrice() != null) {
            existing.setCostPrice(request.costPrice());
        }
        existing.setDescription(request.description());
        existing.setRating(request.rating());
        existing.setViews(request.views());
        if (request.isHot() != null) {
            existing.setIsHot(request.isHot());
        }
        if (request.slug() != null && !request.slug().isBlank()) {
            existing.setSlug(request.slug().trim());
        }
        existing.setCategory(category);
        existing.setBrand(brand);

        return toResponse(productRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy sản phẩm với ID: " + id);
        }
        productImageRepository.deleteByProductId(id);
        productRepository.deleteById(id);
    }

    private ProductResponse toResponse(Product p) {
        String imageUrl = productImageRepository.findFirstByProductIdAndIsPrimaryTrue(p.getId())
                .map(ProductImage::getImageUrl)
                .orElse(null);
        return new ProductResponse(
                p.getId(),
                p.getName(),
                p.getPrice(),
                p.getCostPrice(),
                p.getDescription(),
                p.getRating(),
                p.getSlug(),
                p.getViews(),
                p.getIsHot(),
                p.getCategory() != null ? p.getCategory().getId() : null,
                p.getCategory() != null ? p.getCategory().getName() : null,
                p.getBrand() != null ? p.getBrand().getId() : null,
                p.getBrand() != null ? p.getBrand().getName() : null,
                imageUrl);
    }

    private String generateSlug(String text) {
        if (text == null || text.isBlank())
            return "san-pham-" + System.currentTimeMillis();
        String normalized = Normalizer.normalize(text.trim().toLowerCase(), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");
        return normalized.length() >= 3 ? normalized : normalized + "-" + System.currentTimeMillis();
    }
}