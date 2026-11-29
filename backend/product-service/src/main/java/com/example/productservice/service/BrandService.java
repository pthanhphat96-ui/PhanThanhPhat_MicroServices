package com.example.productservice.service;

import com.example.productservice.dto.request.BrandRequest;
import com.example.productservice.dto.response.BrandResponse;
import com.example.productservice.entity.Brand;
import com.example.productservice.repository.BrandRepository;
import com.example.productservice.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.text.Normalizer;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class BrandService {

    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;

    public BrandService(BrandRepository brandRepository, ProductRepository productRepository) {
        this.brandRepository = brandRepository;
        this.productRepository = productRepository;
    }

    public List<BrandResponse> getAll() {
        return brandRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public BrandResponse getById(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy thương hiệu với ID: " + id));
        return toResponse(brand);
    }

    public BrandResponse getBySlug(String slug) {
        Brand brand = brandRepository.findBySlug(slug)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy thương hiệu với slug: " + slug));
        return toResponse(brand);
    }

    @Transactional
    public BrandResponse create(BrandRequest request) {
        if (brandRepository.existsByName(request.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên thương hiệu đã tồn tại");
        }

        String slug = (request.slug() != null && !request.slug().isBlank())
                ? request.slug().trim()
                : generateSlug(request.name());
        if (brandRepository.existsBySlug(slug)) {
            slug = slug + "-" + (System.currentTimeMillis() % 10000);
        }

        Brand brand = Brand.builder()
                .name(request.name())
                .slug(slug)
                .description(request.description())
                .logo(request.logo())
                .build();

        return toResponse(brandRepository.save(brand));
    }

    @Transactional
    public BrandResponse update(Long id, BrandRequest request) {
        Brand existing = brandRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy thương hiệu với ID: " + id));

        if (brandRepository.existsByName(request.name()) && !existing.getName().equals(request.name())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tên thương hiệu đã tồn tại");
        }

        String slug = (request.slug() != null && !request.slug().isBlank())
                ? request.slug().trim()
                : existing.getSlug();
        if (slug != null && brandRepository.existsBySlug(slug) && !slug.equals(existing.getSlug())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Slug thương hiệu đã tồn tại");
        }

        existing.setName(request.name());
        existing.setSlug(slug);
        existing.setDescription(request.description());
        existing.setLogo(request.logo());

        return toResponse(brandRepository.save(existing));
    }

    @Transactional
    public void delete(Long id) {
        if (!brandRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Không tìm thấy thương hiệu với ID: " + id);
        }
        if (productRepository.existsByBrandId(id)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Không thể xóa thương hiệu đang có sản phẩm");
        }
        brandRepository.deleteById(id);
    }

    private BrandResponse toResponse(Brand b) {
        return new BrandResponse(b.getId(), b.getName(), b.getSlug(), b.getDescription(), b.getLogo());
    }

    private String generateSlug(String text) {
        if (text == null || text.isBlank()) return "thuong-hieu-" + System.currentTimeMillis();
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