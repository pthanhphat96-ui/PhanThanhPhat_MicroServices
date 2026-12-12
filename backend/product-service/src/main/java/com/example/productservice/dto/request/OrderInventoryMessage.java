package com.example.productservice.dto.request;

import java.util.List;

public record OrderInventoryMessage(
        Long orderId,
        String orderCode,
        List<OrderInventoryItem> items
) {
    public record OrderInventoryItem(
            Long productId,
            Long variantId,
            Integer quantity
    ) {
    }
}
