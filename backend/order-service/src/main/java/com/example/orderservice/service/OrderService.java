package com.example.orderservice.service;

import com.example.orderservice.client.ProductClient;
import com.example.orderservice.dto.request.OrderInventoryMessage;
import com.example.orderservice.dto.request.OrderItemRequest;
import com.example.orderservice.dto.request.OrderRequest;
import com.example.orderservice.dto.response.OrderItemResponse;
import com.example.orderservice.dto.response.OrderResponse;
import com.example.orderservice.dto.response.ProductResponse;
import com.example.orderservice.entity.Order;
import com.example.orderservice.entity.OrderItem;
import com.example.orderservice.entity.enums.OrderStatus;
import com.example.orderservice.messaging.OrderInventoryProducer;
import com.example.orderservice.repository.CartItemRepository;
import com.example.orderservice.repository.CartRepository;
import com.example.orderservice.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductClient productClient;
    private final OrderInventoryProducer orderInventoryProducer;

    public OrderService(OrderRepository orderRepository,
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductClient productClient,
            OrderInventoryProducer orderInventoryProducer) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productClient = productClient;
        this.orderInventoryProducer = orderInventoryProducer;
    }

    public ProductResponse getProduct(Long productId) {
        return productClient.getById(productId);
    }

    public List<OrderResponse> getAll() {
        return orderRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public OrderResponse getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn hàng với ID: " + id));
        return toResponse(order);
    }

    public OrderResponse getByOrderCode(String orderCode) {
        Order order = orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn hàng với mã: " + orderCode));
        return toResponse(order);
    }

    public List<OrderResponse> getByUserId(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<OrderResponse> getByStatus(String statusStr) {
        OrderStatus status = parseStatus(statusStr);
        return orderRepository.findByStatusOrderByCreatedAtDesc(status).stream()
                .map(this::toResponse)
                .toList();
    }

    public boolean existsByUserId(Long userId) {
        return orderRepository.existsByUserId(userId);
    }

    @Transactional
    public OrderResponse create(OrderRequest request) {
        BigDecimal discount = request.discountAmount() != null ? request.discountAmount() : BigDecimal.ZERO;
        BigDecimal shippingFee = request.shippingFee() != null ? request.shippingFee() : BigDecimal.ZERO;

        Order order = Order.builder()
                .userId(request.userId())
                .receiverName(request.receiverName())
                .receiverPhone(request.receiverPhone())
                .shippingAddress(request.shippingAddress())
                .note(request.note())
                .totalAmount(BigDecimal.ZERO)
                .discountAmount(discount)
                .shippingFee(shippingFee)
                .voucherCode(request.voucherCode())
                .paymentMethod(request.paymentMethod() != null && !request.paymentMethod().isBlank()
                        ? request.paymentMethod().trim().toUpperCase()
                        : "COD")
                .build();

        BigDecimal subTotal = BigDecimal.ZERO;
        for (OrderItemRequest itemReq : request.items()) {
            // Gọi sang product-service để lấy giá thật của sản phẩm
            ProductResponse product = productClient.getById(itemReq.productId());
            if (product == null || product.price() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Không lấy được giá sản phẩm ID: " + itemReq.productId());
            }

            BigDecimal lineTotal = product.price().multiply(BigDecimal.valueOf(itemReq.quantity()));
            subTotal = subTotal.add(lineTotal);

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .productId(itemReq.productId())
                    .variantId(itemReq.variantId())
                    .quantity(itemReq.quantity())
                    .price(product.price())
                    .costPrice(BigDecimal.ZERO)
                    .build();
            order.getOrderItems().add(item);
        }

        BigDecimal totalAmount = subTotal.subtract(discount).add(shippingFee).max(BigDecimal.ZERO);
        order.setTotalAmount(totalAmount);

        Order savedOrder = orderRepository.save(order);

        // Xóa giỏ hàng của user sau khi đặt hàng thành công (nếu có giỏ)
        cartRepository.findByUserId(request.userId()).ifPresent(cart -> {
            cart.getCartItems().clear();
            cartRepository.save(cart);
        });

        // Gửi yêu cầu trừ tồn kho bất đồng bộ sang product-service qua RabbitMQ
        List<OrderInventoryMessage.OrderInventoryItem> inventoryItems = savedOrder.getOrderItems().stream()
                .map(item -> new OrderInventoryMessage.OrderInventoryItem(
                        item.getProductId(),
                        item.getVariantId(),
                        item.getQuantity()))
                .toList();
        orderInventoryProducer.sendInventoryDeduction(
                new OrderInventoryMessage(savedOrder.getId(), savedOrder.getOrderCode(), inventoryItems));

        return toResponse(savedOrder);
    }

    @Transactional
    public OrderResponse updateStatus(Long id, String statusStr, String cancelReason) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn hàng với ID: " + id));

        OrderStatus newStatus = parseStatus(statusStr);
        order.setStatus(newStatus);

        if ((newStatus == OrderStatus.CANCELLED || newStatus == OrderStatus.CANCEL_REQUESTED)
                && cancelReason != null && !cancelReason.isBlank()) {
            order.setCancelReason(cancelReason.trim());
        }
        if (newStatus == OrderStatus.COMPLETED) {
            order.setPaymentStatus("PAID");
        }

        return toResponse(orderRepository.save(order));
    }

    @Transactional
    public void delete(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy đơn hàng với ID: " + id));
        orderRepository.delete(order);
    }

    private OrderStatus parseStatus(String statusStr) {
        if (statusStr == null || statusStr.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Trạng thái không được để trống");
        }
        try {
            return OrderStatus.valueOf(statusStr.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Trạng thái không hợp lệ (PENDING, CONFIRMED, SHIPPING, COMPLETED, CANCELLED, CANCEL_REQUESTED)");
        }
    }

    private OrderResponse toResponse(Order order) {
        List<OrderItemResponse> items = order.getOrderItems().stream()
                .map(item -> new OrderItemResponse(
                        item.getId(),
                        item.getProductId(),
                        item.getVariantId(),
                        item.getQuantity(),
                        item.getPrice()))
                .toList();

        return new OrderResponse(
                order.getId(),
                order.getUserId(),
                order.getOrderCode(),
                order.getReceiverName(),
                order.getReceiverPhone(),
                order.getShippingAddress(),
                order.getNote(),
                order.getTotalAmount(),
                order.getDiscountAmount(),
                order.getShippingFee(),
                order.getVoucherCode(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getStatus(),
                order.getCancelReason(),
                order.getCreatedAt(),
                order.getUpdatedAt(),
                items);
    }
}
