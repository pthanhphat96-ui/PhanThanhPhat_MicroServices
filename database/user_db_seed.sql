-- =====================================================
-- DỮ LIỆU MẪU CHO USER SERVICE (MySQL - user_db)
-- Chạy user-service trước để Hibernate tự tạo bảng,
-- sau đó chạy file SQL này trong MySQL / phpMyAdmin.
-- =====================================================

USE user_db;
SET NAMES utf8mb4;

ALTER DATABASE user_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE users CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

DELETE FROM users;
ALTER TABLE users AUTO_INCREMENT = 1;

INSERT IGNORE INTO users (name, username, email, password, phone, gender, address, avatar, role, active, lock_reason, unlocked_vouchers, used_vouchers) VALUES
('Phan Thanh Phát', 'admin', 'admin@qlshop.vn', '12345678', '0901234567', 'Nam', '123 Đường Lê Lợi, Quận 1, TP.HCM', NULL, 'admin', 1, NULL, 'WELCOME50K', NULL),
('Nguyễn Thị Mai', 'staff01', 'staff01@qlshop.vn', '12345678', '0902345678', 'Nữ', '45 Đường Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'staff', 1, NULL, 'WELCOME50K', NULL),
('Lê Quốc Bảo', 'staff02', 'staff02@qlshop.vn', '12345678', '0903456789', 'Nam', '18 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'staff', 1, NULL, 'WELCOME50K', NULL),
('Trần Văn An', 'nguyenvanan', 'an.tran@gmail.com', '12345678', '0911223344', 'Nam', '78 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K', NULL),
('Lê Thị Bích Ngọc', 'bichngoc', 'ngoc.le@gmail.com', '12345678', '0922334455', 'Nữ', '210 Võ Văn Tần, Quận 3, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K,FREESHIP', 'WELCOME50K'),
('Phạm Minh Tuấn', 'minhtuan', 'tuan.pham@gmail.com', '12345678', '0933445566', 'Nam', '15 Điện Biên Phủ, Bình Thạnh, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K', NULL),
('Võ Thảo Vy', 'thaovy', 'vy.vo@gmail.com', '12345678', '0944112233', 'Nữ', '89 Phan Xích Long, Phú Nhuận, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K,VIP100K', 'WELCOME50K'),
('Đặng Hữu Nghĩa', 'huunghia', 'nghia.dang@gmail.com', '12345678', '0955667788', 'Nam', '320 Nguyễn Văn Linh, Quận 7, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K', NULL),
('Bùi Khánh Linh', 'khanhlinh', 'linh.bui@gmail.com', '12345678', '0966778899', 'Nữ', '54 Quang Trung, Gò Vấp, TP.HCM', NULL, 'user', 1, NULL, 'WELCOME50K', NULL),
('Hoàng Gia Bảo', 'giabao_locked', 'bao.hoang@gmail.com', '12345678', '0944556677', 'Nam', '99 Lý Tự Trọng, Quận 1, TP.HCM', NULL, 'user', 0, 'Vi phạm chính sách bom hàng nhiều lần', 'WELCOME50K', NULL);
