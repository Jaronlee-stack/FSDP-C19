-- Admin accounts for the office portal. Safe to re-run: existing accounts are left as they are.
-- Every account's password is "password123" (the same demo bcrypt hash used in seed.sql).
BEGIN;

INSERT INTO users (id, role, email, password_hash, created_at) VALUES
('ADM-001', 'admin', 'grace.lim@askdojo.example',   '$2b$10$T88/9UZzmA2kWCyjDC44VObKDgRfr0bt1x5Fk0u3gqnD4Q8Q5UBTu', '2025-11-07 09:00+08'),
('ADM-002', 'admin', 'nur.hakim@askdojo.example',   '$2b$10$T88/9UZzmA2kWCyjDC44VObKDgRfr0bt1x5Fk0u3gqnD4Q8Q5UBTu', '2025-11-07 10:00+08'),
('ADM-101', 'admin', 'daniel.ong@askdojo.example',  '$2b$10$T88/9UZzmA2kWCyjDC44VObKDgRfr0bt1x5Fk0u3gqnD4Q8Q5UBTu', '2025-11-07 09:00+08'),
('ADM-102', 'admin', 'farah.yusof@askdojo.example', '$2b$10$T88/9UZzmA2kWCyjDC44VObKDgRfr0bt1x5Fk0u3gqnD4Q8Q5UBTu', '2025-11-07 09:00+08'),
('ADM-103', 'admin', 'ben.teo@askdojo.example',     '$2b$10$T88/9UZzmA2kWCyjDC44VObKDgRfr0bt1x5Fk0u3gqnD4Q8Q5UBTu', '2025-11-07 10:00+08')
ON CONFLICT DO NOTHING;

INSERT INTO staff_profile (user_id, role, full_name, admin_type, status) VALUES
('ADM-001', 'admin', 'Grace Lim',   'business',  'active'),
('ADM-002', 'admin', 'Nur Hakim',   'business',  'active'),
('ADM-101', 'admin', 'Daniel Ong',  'frontdesk', 'active'),
('ADM-102', 'admin', 'Farah Yusof', 'frontdesk', 'inactive'),
('ADM-103', 'admin', 'Ben Teo',     'frontdesk', 'active')
ON CONFLICT DO NOTHING;

COMMIT;

-- Check:   
-- SELECT u.id, u.email, s.full_name, s.admin_type, s.status FROM users u JOIN staff_profile s ON s.user_id = u.id WHERE u.role = 'admin' ORDER BY u.id;
