package com.example.productservice.messaging;

import com.example.productservice.config.RabbitMQConfig;
import com.example.productservice.dto.request.OrderInventoryMessage;
import com.example.productservice.entity.ProductVariant;
import com.example.productservice.repository.ProductVariantRepository;
import org.springframework.amqp.AmqpRejectAndDontRequeueException;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class OrderInventoryConsumer {

    private final ProductVariantRepository variantRepository;

    public OrderInventoryConsumer(ProductVariantRepository variantRepository) {
        this.variantRepository = variantRepository;
    }

    @RabbitListener(queues = RabbitMQConfig.INVENTORY_QUEUE)
    @Transactional
    public void handleOrderInventory(OrderInventoryMessage message) {
        if (message == null || message.orderCode() == null || message.orderCode().isBlank()
                || message.items() == null || message.items().isEmpty()) {
            System.err.println("ProductService Consumer - [LOI DU LIEU] Message rong hoac thieu thong tin don hang");
            throw new AmqpRejectAndDontRequeueException("Message khong hop le");
        }

        System.out.println("ProductService Consumer - Nhan yeu cau tru ton kho cho don: " + message.orderCode()
                + " | Thread: " + Thread.currentThread().getName());

        for (OrderInventoryMessage.OrderInventoryItem item : message.items()) {
            if (item == null || item.productId() == null || item.productId() <= 0
                    || item.quantity() == null || item.quantity() <= 0) {
                System.err.println("ProductService Consumer - [LOI DU LIEU] Item khong hop le trong don "
                        + message.orderCode() + ": " + item);
                throw new AmqpRejectAndDontRequeueException("Du lieu san pham/so luong khong hop le");
            }

            ProductVariant variant = resolveVariant(item);

            int currentStock = variant.getStockQuantity() != null ? variant.getStockQuantity() : 0;
            if (currentStock < item.quantity()) {
                System.err.println("ProductService Consumer - [LOI TON KHO] Bien the ID " + variant.getId()
                        + " chi con " + currentStock + ", khong du tru " + item.quantity());
                throw new AmqpRejectAndDontRequeueException("Ton kho khong du");
            }

            int updatedStock = currentStock - item.quantity();
            variant.setStockQuantity(updatedStock);
            variantRepository.save(variant);

            System.out.println("ProductService Consumer - Da tru ton kho bien the ID " + variant.getId()
                    + " (" + variant.getColor() + " - " + variant.getSize() + "): "
                    + currentStock + " -> " + updatedStock);
        }
    }

    private ProductVariant resolveVariant(OrderInventoryMessage.OrderInventoryItem item) {
        if (item.variantId() != null) {
            ProductVariant variant = variantRepository.findById(item.variantId())
                    .orElseThrow(() -> {
                        System.err.println("ProductService Consumer - [LOI DU LIEU] Khong tim thay bien the ID: "
                                + item.variantId());
                        return new AmqpRejectAndDontRequeueException("Khong tim thay bien the");
                    });

            if (!variant.getProduct().getId().equals(item.productId())) {
                System.err.println("ProductService Consumer - [LOI DU LIEU] Bien the ID " + item.variantId()
                        + " khong thuoc san pham ID " + item.productId());
                throw new AmqpRejectAndDontRequeueException("Bien the khong khop san pham");
            }
            return variant;
        }

        List<ProductVariant> variants = variantRepository.findByProductId(item.productId());
        if (variants.isEmpty()) {
            System.err.println("ProductService Consumer - [LOI DU LIEU] San pham ID " + item.productId()
                    + " chua co bien the nao trong kho");
            throw new AmqpRejectAndDontRequeueException("San pham khong co bien the");
        }

        return variants.stream()
                .filter(v -> (v.getStockQuantity() != null ? v.getStockQuantity() : 0) >= item.quantity())
                .findFirst()
                .orElse(variants.get(0));
    }
}
