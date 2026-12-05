package com.example.orderservice.dto.response;

import com.example.orderservice.entity.enums.OrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        Long id,
        Long userId,
        String orderCode,
        String receiverName,
        String receiverPhone,
        String shippingAddress,
        String note,
        BigDecimal totalAmount,
        BigDecimal discountAmount,
        BigDecimal shippingFee,
        String voucherCode,
        String paymentMethod,
        String paymentStatus,
        OrderStatus status,
        String cancelReason,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<OrderItemResponse> items
) {}