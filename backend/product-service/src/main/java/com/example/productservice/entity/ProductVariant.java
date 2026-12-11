package com.example.productservice.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductVariant {
    @Id
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn (name="product_id", nullable = false)
    private Product product;

    @Column (length=50)
    private String color;

    @Column(length=30)
    private String size;

    @Builder.Default
    @Column(name="stock_quantity",nullable = false)
    private Integer stockQuantity=0;

    @Builder.Default
    @Column(name="cost_price",precision = 15,scale=2)
    private BigDecimal costPrice=BigDecimal.ZERO;
}
