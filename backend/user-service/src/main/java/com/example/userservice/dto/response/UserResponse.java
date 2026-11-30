package com.example.userservice.dto.response;

import com.example.userservice.entity.enums.Role;

public record UserResponse(
                Long id,
                String name,
                String username,
                String email,
                String phone,
                String gender,
                String address,
                String avatar,
                Role role,
                Boolean active,
                String lockReason,
                String unlockedVouchers,
                String usedVouchers) {
}