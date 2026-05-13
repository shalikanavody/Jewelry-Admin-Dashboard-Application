-- ============================================================
-- Jewelry Admin Database Schema
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- Users (admin staff)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('SUPER_ADMIN','ADMIN') NOT NULL DEFAULT 'ADMIN',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Products
CREATE TABLE IF NOT EXISTS products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT,
  price DECIMAL(12,2) NOT NULL,
  stock_quantity INT NOT NULL DEFAULT 0,
  image_url VARCHAR(500),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Customers
CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(30),
  address TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Orders
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  status ENUM('PENDING','PROCESSING','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  total_amount DECIMAL(12,2) NOT NULL,
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Order Items
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(12,2) NOT NULL,
  CONSTRAINT fk_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_product FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status ENUM('PENDING','COMPLETED','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  mock_transaction_id VARCHAR(100),
  payment_method VARCHAR(50) NOT NULL DEFAULT 'CREDIT_CARD',
  processed_by BIGINT UNSIGNED,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES orders(id),
  CONSTRAINT fk_payment_user FOREIGN KEY (processed_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Refunds
CREATE TABLE IF NOT EXISTS refunds (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  payment_id BIGINT UNSIGNED NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  reason TEXT,
  status ENUM('PENDING','COMPLETED','FAILED') NOT NULL DEFAULT 'PENDING',
  processed_by BIGINT UNSIGNED,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_refund_payment FOREIGN KEY (payment_id) REFERENCES payments(id),
  CONSTRAINT fk_refund_user FOREIGN KEY (processed_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Messages
CREATE TABLE IF NOT EXISTS messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(150) NOT NULL,
  subject VARCHAR(255),
  body TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  reply_body TEXT,
  replied_by BIGINT UNSIGNED,
  replied_at DATETIME,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_message_user FOREIGN KEY (replied_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(80),
  entity_id BIGINT UNSIGNED,
  details JSON,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- System Settings
CREATE TABLE IF NOT EXISTS system_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL UNIQUE,
  setting_value TEXT,
  updated_by BIGINT UNSIGNED,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_setting_user FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Users
-- Passwords are BCrypt hash of 'Admin@123' (strength 12)
INSERT INTO users (name, email, password_hash, role) VALUES
('Alexandra Thornton', 'superadmin@jewelryadmin.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LwKFpKSHBqFw.fDGu', 'SUPER_ADMIN'),
('Marcus Webb', 'admin@jewelryadmin.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LwKFpKSHBqFw.fDGu', 'ADMIN');

-- Products
INSERT INTO products (name, category, description, price, stock_quantity, image_url) VALUES
('Diamond Solitaire Ring', 'Rings', 'Brilliant-cut 1.5ct diamond in 18k white gold setting', 4999.99, 8, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400'),
('Pearl Drop Earrings', 'Earrings', 'South Sea pearl drops with 14k yellow gold fixtures', 899.00, 24, 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400'),
('Sapphire Tennis Bracelet', 'Bracelets', 'Blue sapphire and diamond alternating bracelet, 7 inches', 3200.00, 5, 'https://images.unsplash.com/photo-1573408301185-9519f94816b5?w=400'),
('Rose Gold Choker', 'Necklaces', 'Delicate diamond-set choker in 18k rose gold', 1450.00, 12, 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400'),
('Emerald Halo Ring', 'Rings', 'Natural Colombian emerald with pavé diamond halo, 18k gold', 6800.00, 3, 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400'),
('Gold Bangle Set', 'Bracelets', 'Set of 3 interlocking 22k gold bangles', 780.00, 18, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400'),
('Diamond Stud Earrings', 'Earrings', 'Classic 0.5ct each diamond studs in platinum', 2100.00, 15, 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=400'),
('Ruby Pendant Necklace', 'Necklaces', 'Pigeon blood ruby pendant with diamond surround on 18k chain', 5500.00, 4, 'https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=400'),
('Vintage Filigree Brooch', 'Accessories', 'Art Deco inspired platinum and diamond filigree brooch', 2850.00, 6, 'https://images.unsplash.com/photo-1601121141461-9d6647bef0e2?w=400'),
('Infinity Diamond Band', 'Rings', 'Eternity band with channel-set round diamonds, 18k white gold', 3650.00, 9, 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400');

-- Customers
INSERT INTO customers (name, email, phone, address) VALUES
('Isabella Montgomery', 'isabella.m@email.com', '+1-212-555-0101', '42 Park Avenue, New York, NY 10016'),
('James Harrington', 'j.harrington@email.com', '+1-310-555-0202', '1600 Sunset Blvd, Los Angeles, CA 90028'),
('Sophia Chen', 'sophia.chen@email.com', '+1-415-555-0303', '88 Market St, San Francisco, CA 94102'),
('William Bradford', 'w.bradford@email.com', '+1-312-555-0404', '200 N Michigan Ave, Chicago, IL 60601'),
('Olivia Kensington', 'olivia.k@email.com', '+1-617-555-0505', '500 Boylston St, Boston, MA 02116'),
('Alexander Petrov', 'alex.petrov@email.com', '+1-702-555-0606', '3600 Las Vegas Blvd, Las Vegas, NV 89109'),
('Charlotte Dubois', 'charlotte.d@email.com', '+1-305-555-0707', '100 Ocean Drive, Miami, FL 33139'),
('Edward Blackwood', 'e.blackwood@email.com', '+1-206-555-0808', '1400 Pike Place, Seattle, WA 98101'),
('Victoria Ashford', 'v.ashford@email.com', '+1-214-555-0909', '2100 Ross Ave, Dallas, TX 75201'),
('Thomas Whitmore', 'thomas.w@email.com', '+1-404-555-1010', '191 Peachtree St, Atlanta, GA 30303');

-- Orders (spread over last 60 days)
INSERT INTO orders (customer_id, status, total_amount, created_at, updated_at) VALUES
(1, 'DELIVERED', 4999.99, DATE_SUB(NOW(), INTERVAL 55 DAY), DATE_SUB(NOW(), INTERVAL 50 DAY)),
(2, 'DELIVERED', 3200.00, DATE_SUB(NOW(), INTERVAL 52 DAY), DATE_SUB(NOW(), INTERVAL 48 DAY)),
(3, 'DELIVERED', 899.00, DATE_SUB(NOW(), INTERVAL 49 DAY), DATE_SUB(NOW(), INTERVAL 45 DAY)),
(4, 'DELIVERED', 6800.00, DATE_SUB(NOW(), INTERVAL 46 DAY), DATE_SUB(NOW(), INTERVAL 42 DAY)),
(5, 'DELIVERED', 2100.00, DATE_SUB(NOW(), INTERVAL 43 DAY), DATE_SUB(NOW(), INTERVAL 39 DAY)),
(6, 'DELIVERED', 5500.00, DATE_SUB(NOW(), INTERVAL 40 DAY), DATE_SUB(NOW(), INTERVAL 36 DAY)),
(7, 'SHIPPED', 1450.00, DATE_SUB(NOW(), INTERVAL 37 DAY), DATE_SUB(NOW(), INTERVAL 33 DAY)),
(8, 'SHIPPED', 780.00, DATE_SUB(NOW(), INTERVAL 34 DAY), DATE_SUB(NOW(), INTERVAL 30 DAY)),
(9, 'SHIPPED', 2850.00, DATE_SUB(NOW(), INTERVAL 28 DAY), DATE_SUB(NOW(), INTERVAL 24 DAY)),
(10, 'PROCESSING', 3650.00, DATE_SUB(NOW(), INTERVAL 21 DAY), DATE_SUB(NOW(), INTERVAL 20 DAY)),
(1, 'PROCESSING', 899.00, DATE_SUB(NOW(), INTERVAL 18 DAY), DATE_SUB(NOW(), INTERVAL 17 DAY)),
(2, 'PROCESSING', 4999.99, DATE_SUB(NOW(), INTERVAL 15 DAY), DATE_SUB(NOW(), INTERVAL 14 DAY)),
(3, 'PENDING', 780.00, DATE_SUB(NOW(), INTERVAL 12 DAY), DATE_SUB(NOW(), INTERVAL 12 DAY)),
(4, 'PENDING', 2100.00, DATE_SUB(NOW(), INTERVAL 9 DAY), DATE_SUB(NOW(), INTERVAL 9 DAY)),
(5, 'PENDING', 6800.00, DATE_SUB(NOW(), INTERVAL 7 DAY), DATE_SUB(NOW(), INTERVAL 7 DAY)),
(6, 'CANCELLED', 1450.00, DATE_SUB(NOW(), INTERVAL 30 DAY), DATE_SUB(NOW(), INTERVAL 28 DAY)),
(7, 'CANCELLED', 3200.00, DATE_SUB(NOW(), INTERVAL 25 DAY), DATE_SUB(NOW(), INTERVAL 23 DAY)),
(8, 'DELIVERED', 5500.00, DATE_SUB(NOW(), INTERVAL 20 DAY), DATE_SUB(NOW(), INTERVAL 16 DAY)),
(9, 'SHIPPED', 2850.00, DATE_SUB(NOW(), INTERVAL 10 DAY), DATE_SUB(NOW(), INTERVAL 8 DAY)),
(10, 'PENDING', 899.00, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY));

-- Order Items
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 4999.99),(2, 3, 1, 3200.00),(3, 2, 1, 899.00),
(4, 5, 1, 6800.00),(5, 7, 1, 2100.00),(6, 8, 1, 5500.00),
(7, 4, 1, 1450.00),(8, 6, 1, 780.00),(9, 9, 1, 2850.00),
(10, 10, 1, 3650.00),(11, 2, 1, 899.00),(12, 1, 1, 4999.99),
(13, 6, 1, 780.00),(14, 7, 1, 2100.00),(15, 5, 1, 6800.00),
(16, 4, 1, 1450.00),(17, 3, 1, 3200.00),(18, 8, 1, 5500.00),
(19, 9, 1, 2850.00),(20, 2, 1, 899.00);

-- Payments
INSERT INTO payments (order_id, amount, status, mock_transaction_id, payment_method, processed_by, created_at) VALUES
(1, 4999.99, 'COMPLETED', 'TXN-2024-001-A1B2', 'CREDIT_CARD', 1, DATE_SUB(NOW(), INTERVAL 55 DAY)),
(2, 3200.00, 'COMPLETED', 'TXN-2024-002-C3D4', 'DEBIT_CARD', 1, DATE_SUB(NOW(), INTERVAL 52 DAY)),
(3, 899.00, 'COMPLETED', 'TXN-2024-003-E5F6', 'CREDIT_CARD', 2, DATE_SUB(NOW(), INTERVAL 49 DAY)),
(4, 6800.00, 'COMPLETED', 'TXN-2024-004-G7H8', 'BANK_TRANSFER', 1, DATE_SUB(NOW(), INTERVAL 46 DAY)),
(5, 2100.00, 'COMPLETED', 'TXN-2024-005-I9J0', 'CREDIT_CARD', 2, DATE_SUB(NOW(), INTERVAL 43 DAY)),
(6, 5500.00, 'COMPLETED', 'TXN-2024-006-K1L2', 'CREDIT_CARD', 1, DATE_SUB(NOW(), INTERVAL 40 DAY)),
(7, 1450.00, 'COMPLETED', 'TXN-2024-007-M3N4', 'DEBIT_CARD', 2, DATE_SUB(NOW(), INTERVAL 37 DAY)),
(8, 780.00, 'COMPLETED', 'TXN-2024-008-O5P6', 'CREDIT_CARD', 1, DATE_SUB(NOW(), INTERVAL 34 DAY)),
(9, 2850.00, 'COMPLETED', 'TXN-2024-009-Q7R8', 'BANK_TRANSFER', 2, DATE_SUB(NOW(), INTERVAL 28 DAY)),
(10, 3650.00, 'PENDING', NULL, 'CREDIT_CARD', NULL, DATE_SUB(NOW(), INTERVAL 21 DAY)),
(11, 899.00, 'PENDING', NULL, 'DEBIT_CARD', NULL, DATE_SUB(NOW(), INTERVAL 18 DAY)),
(12, 4999.99, 'PENDING', NULL, 'CREDIT_CARD', NULL, DATE_SUB(NOW(), INTERVAL 15 DAY)),
(16, 1450.00, 'REFUNDED', 'TXN-2024-016-S9T0', 'CREDIT_CARD', 1, DATE_SUB(NOW(), INTERVAL 30 DAY)),
(18, 5500.00, 'COMPLETED', 'TXN-2024-018-U1V2', 'BANK_TRANSFER', 1, DATE_SUB(NOW(), INTERVAL 20 DAY));

-- Refunds
INSERT INTO refunds (payment_id, amount, reason, status, processed_by, created_at) VALUES
(13, 1450.00, 'Customer requested cancellation before shipment', 'COMPLETED', 1, DATE_SUB(NOW(), INTERVAL 27 DAY));

-- Messages
INSERT INTO messages (customer_name, customer_email, subject, body, is_read, reply_body, replied_by, replied_at, created_at) VALUES
('Isabella Montgomery', 'isabella.m@email.com', 'Ring sizing question', 'I recently purchased the Diamond Solitaire Ring. Could I get it resized from a 6 to a 6.5? The ring is beautiful but slightly tight.', TRUE, 'Dear Isabella, thank you for your purchase! Ring resizing takes 3-5 business days and is complimentary for purchases within 30 days. Please bring the ring to our store.', 1, DATE_SUB(NOW(), INTERVAL 53 DAY), DATE_SUB(NOW(), INTERVAL 54 DAY)),
('James Harrington', 'j.harrington@email.com', 'Certificate of authenticity', 'I purchased the Sapphire Tennis Bracelet and noticed there was no certificate of authenticity included in the package.', TRUE, 'Dear James, we sincerely apologize for the oversight. Your certificate has been mailed and should arrive within 2-3 business days.', 1, DATE_SUB(NOW(), INTERVAL 50 DAY), DATE_SUB(NOW(), INTERVAL 51 DAY)),
('Sophia Chen', 'sophia.chen@email.com', 'Gift wrapping request', 'Is it possible to add gift wrapping to my order #3? This is a birthday gift for my mother.', TRUE, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 47 DAY)),
('William Bradford', 'w.bradford@email.com', 'Custom engraving inquiry', 'I would like to know if you offer engraving services for the Emerald Halo Ring. I would like to engrave a date on the inside band.', FALSE, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 8 DAY)),
('Olivia Kensington', 'olivia.k@email.com', 'Shipping delay concern', 'My order was placed 5 days ago and I have not received any shipping updates. Order #5 for the Diamond Stud Earrings.', FALSE, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 5 DAY)),
('Alexander Petrov', 'alex.petrov@email.com', 'Wholesale inquiry', 'We are a luxury boutique in Las Vegas interested in stocking your collections. Could you provide information about wholesale pricing?', FALSE, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 3 DAY)),
('Charlotte Dubois', 'charlotte.d@email.com', 'Return policy question', 'I would like to understand your return policy. I received the Ruby Pendant Necklace and it is slightly different from the website photos.', FALSE, NULL, NULL, NULL, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- System Settings
INSERT INTO system_settings (setting_key, setting_value, updated_by) VALUES
('shop_name', 'Jayalath Jewelry', 1),
('shop_email', 'contact@jayalathjewelry.com', 1),
('shop_phone', '+1-800-900', 1),
('shop_address', '500 Fifth Avenue, New York, NY 10036', 1),
('currency', 'USD', 1),
('tax_rate', '8.875', 1),
('shipping_fee_standard', '0.00', 1),
('shipping_fee_express', '25.00', 1),
('low_stock_threshold', '5', 1),
('notifications_email', 'true', 1),
('notifications_orders', 'true', 1),
('maintenance_mode', 'false', 1);

-- Audit Log seeds
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details, created_at) VALUES
(1, 'USER_LOGIN', 'User', 1, '{"ip": "192.168.1.1", "browser": "Chrome"}', DATE_SUB(NOW(), INTERVAL 1 HOUR)),
(2, 'PRODUCT_UPDATE', 'Product', 3, '{"field": "price", "old": "3100.00", "new": "3200.00"}', DATE_SUB(NOW(), INTERVAL 2 HOUR)),
(1, 'ORDER_STATUS_CHANGE', 'Order', 18, '{"old": "PROCESSING", "new": "DELIVERED"}', DATE_SUB(NOW(), INTERVAL 3 HOUR)),
(1, 'PAYMENT_PROCESSED', 'Payment', 14, '{"transaction_id": "TXN-2024-018-U1V2", "amount": "5500.00"}', DATE_SUB(NOW(), INTERVAL 4 HOUR)),
(2, 'USER_LOGIN', 'User', 2, '{"ip": "192.168.1.5", "browser": "Firefox"}', DATE_SUB(NOW(), INTERVAL 5 HOUR)),
(1, 'PRODUCT_CREATE', 'Product', 10, '{"name": "Infinity Diamond Band"}', DATE_SUB(NOW(), INTERVAL 6 HOUR)),
(1, 'REFUND_PROCESSED', 'Refund', 1, '{"amount": "1450.00", "reason": "Customer cancellation"}', DATE_SUB(NOW(), INTERVAL 7 HOUR)),
(2, 'ORDER_STATUS_CHANGE', 'Order', 9, '{"old": "PROCESSING", "new": "SHIPPED"}', DATE_SUB(NOW(), INTERVAL 8 HOUR)),
(1, 'MESSAGE_REPLY', 'Message', 2, '{"customer": "James Harrington"}', DATE_SUB(NOW(), INTERVAL 9 HOUR)),
(1, 'SETTINGS_UPDATE', 'SystemSetting', NULL, '{"key": "tax_rate", "new": "8.875"}', DATE_SUB(NOW(), INTERVAL 10 HOUR));
