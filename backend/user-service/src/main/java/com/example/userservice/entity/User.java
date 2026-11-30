package com.example.userservice.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDateTime;

import com.example.userservice.entity.enums.Role;

@Entity
@Table(name = "users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor

public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    private String phone;
    private String gender;
    private String address;
    private String avatar;

    @Builder.Default
    @Enumerated(EnumType.STRING) // cái này giúp lưu role vào DB dạng chữ nè
    @Column(nullable = false)
    private Role role = Role.user;

    @Builder.Default
    @Column(nullable = false)
    private Boolean active = true;

    @Column(name = "lock_reason")
    private String lockReason;

    @Builder.Default
    @Column(name = "unlocked_vouchers")
    private String unlockedVouchers = "WELCOME50K";
    @Column(name = "used_vouchers")
    private String usedVouchers;
    @Column(name = "reset_password_token")
    private String resetPasswordToken;
    @Column(name = "reset_password_token_expiry")
    private LocalDateTime resetPasswordTokenExpiry;
}
