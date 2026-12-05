package com.example.orderservice.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record OrderRequest(
        @NotNull(message = "User ID không được để trống")
        Long userId,

        @NotBlank(message = "Tên người nhận không được để trống")
        String receiverName,

        @NotBlank(message = "Số điện thoại người nhận không được để trống")
        @Pattern(regexp = "^0[0-9]{8,10}$", message = "Số điện thoại phải bắt đầu bằng số 0 và dài 9-11 chữ số")
        String receiverPhone,

        @NotBlank(message = "Địa chỉ giao hàng không được để trống")
        @Size(min = 10, message = "Địa chỉ giao hàng phải có ít nhất 10 ký tự")
        String shippingAddress,

        String note,

        @PositiveOrZero(message = "Tiền giảm giá không được âm")
        BigDecimal discountAmount,

        @PositiveOrZero(message = "Phí vận chuyển không được âm")
        BigDecimal shippingFee,

        String voucherCode,

        String paymentMethod,

        @NotEmpty(message = "Đơn hàng phải có ít nhất 1 sản phẩm")
        @Valid
        List<OrderItemRequest> items
) {}