-- =====================================================
-- DỮ LIỆU MẪU CHO PRODUCT SERVICE (MySQL - product_db)
-- Chạy product-service trước để Hibernate tự tạo bảng,
-- sau đó chạy file SQL này trong MySQL / phpMyAdmin.
-- =====================================================

USE product_db;
SET NAMES utf8mb4;

ALTER DATABASE product_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE products CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE categories CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
ALTER TABLE brands CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

DELETE FROM products;
DELETE FROM categories;
DELETE FROM brands;

ALTER TABLE products AUTO_INCREMENT = 1;
ALTER TABLE categories AUTO_INCREMENT = 1;
ALTER TABLE brands AUTO_INCREMENT = 1;

-- 1. Danh mục sản phẩm (8 bản ghi)
INSERT IGNORE INTO categories (name, slug, description, image, active) VALUES
('Laptop', 'laptop', 'Laptop văn phòng, học tập và gaming chính hãng', 'https://picsum.photos/seed/cat-laptop/400/300', 1),
('Điện thoại', 'dien-thoai', 'Smartphone mới nhất từ các thương hiệu lớn', 'https://picsum.photos/seed/cat-phone/400/300', 1),
('Tai nghe & Âm thanh', 'tai-nghe-am-thanh', 'Tai nghe không dây, loa Bluetooth chống ồn', 'https://picsum.photos/seed/cat-audio/400/300', 1),
('Phụ kiện máy tính', 'phu-kien-may-tinh', 'Chuột, bàn phím cơ, balo và cáp sạc', 'https://picsum.photos/seed/cat-accessory/400/300', 1),
('Đồng hồ thông minh', 'dong-ho-thong-minh', 'Smartwatch theo dõi sức khỏe và thể thao', 'https://picsum.photos/seed/cat-watch/400/300', 1),
('Máy tính bảng', 'may-tinh-bang', 'Tablet phục vụ học tập, giải trí và thiết kế', 'https://picsum.photos/seed/cat-tablet/400/300', 1),
('Màn hình', 'man-hinh', 'Màn hình đồ họa, văn phòng và gaming tần số quét cao', 'https://picsum.photos/seed/cat-monitor/400/300', 1),
('Thiết bị mạng', 'thiet-bi-mang', 'Router Wi-Fi 6, bộ kích sóng và switch mạng', 'https://picsum.photos/seed/cat-network/400/300', 1);

-- 2. Thương hiệu (8 bản ghi)
INSERT IGNORE INTO brands (name, slug, description, logo) VALUES
('Apple', 'apple', 'Thương hiệu công nghệ cao cấp từ Mỹ', 'https://picsum.photos/seed/brand-apple/200/200'),
('Dell', 'dell', 'Thương hiệu laptop và máy tính bền bỉ', 'https://picsum.photos/seed/brand-dell/200/200'),
('Sony', 'sony', 'Thương hiệu âm thanh và điện tử Nhật Bản', 'https://picsum.photos/seed/brand-sony/200/200'),
('Logitech', 'logitech', 'Thiết bị ngoại vi và phụ kiện máy tính hàng đầu', 'https://picsum.photos/seed/brand-logitech/200/200'),
('Samsung', 'samsung', 'Tập đoàn điện tử hàng đầu Hàn Quốc', 'https://picsum.photos/seed/brand-samsung/200/200'),
('ASUS', 'asus', 'Thương hiệu laptop gaming ROG và linh kiện phần cứng', 'https://picsum.photos/seed/brand-asus/200/200'),
('LG', 'lg', 'Thương hiệu màn hình UltraGear và điện tử gia dụng', 'https://picsum.photos/seed/brand-lg/200/200'),
('Xiaomi', 'xiaomi', 'Hệ sinh thái công nghệ thông minh giá tốt', 'https://picsum.photos/seed/brand-xiaomi/200/200');

-- 3. Sản phẩm (20 bản ghi)
INSERT IGNORE INTO products (name, price, cost_price, description, rating, slug, views, is_hot, category_id, brand_id) VALUES
('Laptop Dell Inspiron 15 3530', 15990000.00, 12500000.00, 'Laptop Dell Inspiron 15 Intel Core i5 Gen 13, RAM 16GB, SSD 512GB phù hợp học tập và văn phòng.', 4.8, 'laptop-dell-inspiron-15-3530', 320, 1, 1, 2),
('MacBook Air M3 13 inch 256GB', 27990000.00, 23500000.00, 'MacBook Air chip Apple M3 siêu mỏng nhẹ, pin 18 tiếng, màn hình Liquid Retina sắc nét.', 4.9, 'macbook-air-m3-13-inch', 540, 1, 1, 1),
('Laptop ASUS ROG Strix G16', 32990000.00, 27500000.00, 'Laptop Gaming Intel Core i7-13650HX, RTX 4060 8GB, màn hình 165Hz mượt mà.', 4.9, 'laptop-asus-rog-strix-g16', 460, 1, 1, 6),
('Laptop Dell XPS 13 9340', 38990000.00, 33000000.00, 'Ultrabook cao cấp vỏ nhôm nguyên khối, màn hình InfinityEdge 3K cảm ứng.', 4.8, 'laptop-dell-xps-13-9340', 210, 0, 1, 2),
('iPhone 16 Pro Max 256GB', 33990000.00, 29000000.00, 'iPhone 16 Pro Max khung viền Titan, chip A18 Pro mạnh mẽ, camera 48MP chuyên nghiệp.', 4.9, 'iphone-16-pro-max-256gb', 810, 1, 2, 1),
('Samsung Galaxy S24 Ultra 256GB', 29990000.00, 24800000.00, 'Galaxy S24 Ultra tích hợp Galaxy AI, bút S-Pen tiện lợi, camera zoom quang học 5x.', 4.7, 'samsung-galaxy-s24-ultra-256gb', 430, 1, 2, 5),
('Xiaomi 14T Pro 512GB', 16990000.00, 13800000.00, 'Hợp tác ống kính Leica, sạc nhanh HyperCharge 120W, màn hình AMOLED 144Hz.', 4.6, 'xiaomi-14t-pro-512gb', 275, 0, 2, 8),
('Samsung Galaxy A55 5G 128GB', 9490000.00, 7600000.00, 'Smartphone tầm trung khung kim loại, chống nước IP67, pin 5000mAh bền bỉ.', 4.5, 'samsung-galaxy-a55-5g', 310, 0, 2, 5),
('Tai nghe Sony WH-1000XM5', 7990000.00, 6200000.00, 'Tai nghe chụp tai chống ồn chủ động hàng đầu, thời lượng pin lên đến 30 giờ.', 4.9, 'tai-nghe-sony-wh-1000xm5', 290, 1, 3, 3),
('Tai nghe Apple AirPods Pro 2', 5990000.00, 4800000.00, 'AirPods Pro thế hệ 2 cổng USB-C, chống ồn chủ động gấp đôi và âm thanh không gian.', 4.8, 'tai-nghe-apple-airpods-pro-2', 410, 1, 3, 1),
('Loa Bluetooth Sony SRS-XB23', 2290000.00, 1700000.00, 'Loa di động Extra Bass chống nước IP67, nhỏ gọn mang đi du lịch.', 4.5, 'loa-bluetooth-sony-srs-xb23', 145, 0, 3, 3),
('Chuột Logitech G102 Lightsync', 590000.00, 380000.00, 'Chuột gaming Logitech G102 cảm biến 8000 DPI, LED RGB 16.8 triệu màu.', 4.7, 'chuot-logitech-g102-lightsync', 620, 1, 4, 4),
('Chuột không dây Logitech MX Master 3S', 2490000.00, 1900000.00, 'Chuột công thái học dành cho lập trình viên và designer, cuộn MagSpeed siêu êm.', 4.9, 'chuot-logitech-mx-master-3s', 385, 1, 4, 4),
('Bàn phím cơ Logitech G Pro X', 2890000.00, 2150000.00, 'Bàn phím cơ Tenkeyless chuyên game, hỗ trợ hot-swap switch tiện lợi.', 4.6, 'ban-phim-co-logitech-g-pro-x', 195, 0, 4, 4),
('Samsung Galaxy Watch 6 40mm', 5490000.00, 4200000.00, 'Đồng hồ thông minh theo dõi giấc ngủ, nhịp tim và luyện tập thể thao hàng ngày.', 4.6, 'samsung-galaxy-watch-6-40mm', 175, 0, 5, 5),
('Apple Watch Series 10 42mm', 10990000.00, 9100000.00, 'Màn hình OLED góc rộng sáng hơn, đo điện tâm đồ ECG và phát hiện ngã.', 4.9, 'apple-watch-series-10-42mm', 340, 1, 5, 1),
('iPad Air M2 11 inch WiFi 128GB', 16490000.00, 13900000.00, 'Chip Apple M2 mạnh mẽ, hỗ trợ Apple Pencil Pro và Magic Keyboard.', 4.8, 'ipad-air-m2-11-inch', 260, 0, 6, 1),
('Samsung Galaxy Tab S9 FE', 9990000.00, 7900000.00, 'Tặng kèm bút S-Pen, chống nước IP68, màn hình 90Hz sắc nét.', 4.6, 'samsung-galaxy-tab-s9-fe', 190, 0, 6, 5),
('Màn hình LG UltraGear 27 inch 180Hz', 6490000.00, 5100000.00, 'Tấm nền Nano IPS 1ms, hỗ trợ NVIDIA G-Sync và AMD FreeSync.', 4.8, 'man-hinh-lg-ultragear-27', 230, 1, 7, 7),
('Router Wi-Fi 6 Xiaomi AX3000T', 1190000.00, 820000.00, 'Băng tần kép tốc độ 3000Mbps, hỗ trợ Mesh phủ sóng toàn bộ căn hộ.', 4.7, 'router-wifi-6-xiaomi-ax3000t', 165, 0, 8, 8);
