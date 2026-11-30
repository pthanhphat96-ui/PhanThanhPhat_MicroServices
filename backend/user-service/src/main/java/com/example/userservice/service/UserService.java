package com.example.userservice.service;

import com.example.userservice.dto.request.UserRequest;
import com.example.userservice.dto.response.UserResponse;
import com.example.userservice.entity.User;
import com.example.userservice.entity.enums.Role;
import com.example.userservice.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserResponse> getAll() {
        return userRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<UserResponse> getActiveUsers() {
        return userRepository.findByActiveTrue().stream()
                .map(this::toResponse)
                .toList();
    }

    public List<UserResponse> getByRole(String roleStr) {
        Role role = parseRole(roleStr);
        return userRepository.findByRole(role).stream()
                .map(this::toResponse)
                .toList();
    }

    public UserResponse getById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy user với ID: " + id));
        return toResponse(user);
    }

    public UserResponse getByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy user với username: " + username));
        return toResponse(user);
    }

    public UserResponse getByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy user với email: " + email));
        return toResponse(user);
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        if (request.password() == null || request.password().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu không được để trống");
        }
        if (userRepository.existsByUsername(request.username())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username đã tồn tại");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email đã tồn tại");
        }

        Role role = (request.role() != null && !request.role().isBlank())
                ? parseRole(request.role())
                : Role.user;

        User user = User.builder()
                .name(request.name())
                .username(request.username().trim())
                .email(request.email().trim())
                .password(request.password())
                .phone(request.phone())
                .gender(request.gender())
                .address(request.address())
                .avatar(request.avatar())
                .role(role)
                .active(request.active() != null ? request.active() : true)
                .lockReason(request.lockReason())
                .build();

        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse update(Long id, UserRequest request) {
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy user với ID: " + id));

        String newUsername = request.username().trim();
        if (!existing.getUsername().equals(newUsername) && userRepository.existsByUsername(newUsername)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username đã tồn tại");
        }

        String newEmail = request.email().trim();
        if (!existing.getEmail().equals(newEmail) && userRepository.existsByEmail(newEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email đã tồn tại");
        }

        existing.setName(request.name());
        existing.setUsername(newUsername);
        existing.setEmail(newEmail);
        if (request.password() != null && !request.password().isBlank()) {
            existing.setPassword(request.password());
        }
        existing.setPhone(request.phone());
        existing.setGender(request.gender());
        existing.setAddress(request.address());
        existing.setAvatar(request.avatar());
        if (request.role() != null && !request.role().isBlank()) {
            existing.setRole(parseRole(request.role()));
        }
        if (request.active() != null) {
            existing.setActive(request.active());
        }
        existing.setLockReason(request.lockReason());

        return toResponse(userRepository.save(existing));
    }

    @Transactional
    public UserResponse uploadAvatar(Long id, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file ảnh");
        }
        User existing = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy user với ID: " + id));

        try {
            Path uploadDir = Paths.get("uploads", "avatars");
            Files.createDirectories(uploadDir);

            // Xóa file avatar cũ nếu đang lưu local trong uploads/avatars/
            String oldAvatar = existing.getAvatar();
            if (oldAvatar != null && oldAvatar.startsWith("/uploads/avatars/")) {
                String oldFileName = oldAvatar.substring("/uploads/avatars/".length());
                Files.deleteIfExists(uploadDir.resolve(oldFileName));
            }

            String originalName = StringUtils.cleanPath(
                    file.getOriginalFilename() != null ? file.getOriginalFilename() : "avatar.png");
            String fileName = UUID.randomUUID() + "_" + originalName;
            Path targetPath = uploadDir.resolve(fileName);

            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            existing.setAvatar("/uploads/avatars/" + fileName);
            return toResponse(userRepository.save(existing));
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu file ảnh", e);
        }
    }

    @Transactional
    public void delete(Long id) {
        if (!userRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Không tìm thấy user với ID: " + id);
        }
        // TODO: Khi order-service (port 8082) hoàn thành, gọi REST API (RestClient/Feign)
        // sang GET http://localhost:8082/api/orders/exists/user/{id} để kiểm tra;
        // nếu user đã có đơn hàng thì ném 400 BAD_REQUEST không cho xóa.
        userRepository.deleteById(id);
    }

    private Role parseRole(String roleStr) {
        try {
            return Role.valueOf(roleStr.trim().toLowerCase());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Role không hợp lệ (chỉ nhận: admin, user, staff)");
        }
    }

    private UserResponse toResponse(User u) {
        return new UserResponse(
                u.getId(),
                u.getName(),
                u.getUsername(),
                u.getEmail(),
                u.getPhone(),
                u.getGender(),
                u.getAddress(),
                u.getAvatar(),
                u.getRole(),
                u.getActive(),
                u.getLockReason(),
                u.getUnlockedVouchers(),
                u.getUsedVouchers()
        );
    }
}
