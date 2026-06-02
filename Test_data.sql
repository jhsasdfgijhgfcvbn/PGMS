-- OWNER (added directly)
INSERT INTO pgms.users (id, username, password, role)
VALUES (1, 'owner1', 'owner123', 'OWNER');

-- WARDEN (created by owner logically)
INSERT INTO pgms.users (id, username, password, role)
VALUES (2, 'warden1', 'warden123', 'WARDEN');

-- TENANT USERS
INSERT INTO pgms.users (id, username, password, role)
VALUES 
(3, 'tenant1', 'tenant123', 'TENANT'),
(4, 'tenant2', 'tenant123', 'TENANT');

INSERT INTO pgms.warden_profile (id, name, phone, user_id)
VALUES (1, 'Ramesh Rao', '9876543210', 2);

INSERT INTO pgms.rooms (id, room_number, sharing_capacity, rent_per_bed, status)
VALUES
(1, '101', 2, 6000, 'ACTIVE'),
(2, '102', 3, 5000, 'ACTIVE');

-- Room 101 (2 sharing)
INSERT INTO pgms.beds (id, bed_number, status, room_id)
VALUES
(1, 1, 'AVAILABLE', 1),
(2, 2, 'AVAILABLE', 1);

-- Room 102 (3 sharing)
INSERT INTO pgms.beds (id, bed_number, status, room_id)
VALUES
(3, 1, 'AVAILABLE', 2),
(4, 2, 'AVAILABLE', 2),
(5, 3, 'AVAILABLE', 2);

INSERT INTO pgms.tenants
(id, name, phone, join_date, status, user_id, bed_id)
VALUES
(1, 'Arun Kumar', '9000000001', '2024-12-01', 'ACTIVE', 3, 1),
(2, 'Suresh Kumar', '9000000002', '2024-12-01', 'ACTIVE', 4, 2);

UPDATE pgms.beds SET status = 'OCCUPIED' WHERE id IN (1, 2);

-- January Electricity Bill
INSERT INTO pgms.utility_bills
(id, billing_month, utility_type, units_consumed, price_per_unit, total_amount, room_id)
VALUES
(1, '2025-01', 'ELECTRICITY', 300, 6, 1800, 1);

-- Tenant1 went hometown for 5 days
INSERT INTO pgms.absences
(id, from_date, to_date, total_days, deduction_amount, tenant_id)
VALUES
(1, '2025-01-10', '2025-01-14', 5, 600, 1);

INSERT INTO pgms.complaints
(id, title, description, status, created_at, tenant_id, room_id)
VALUES
(1, 'Water Problem',
 'No water supply in bathroom',
 'OPEN',
 NOW(),
 1,
 1);




