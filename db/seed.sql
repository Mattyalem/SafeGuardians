USE safeguardians_db;

-- Insert sample users
INSERT INTO users (email, password_hash, role) VALUES
('admin@safeguardians.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4tbQJmHhOe', 'admin'),
('hotel1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4tbQJmHhOe', 'premium'),
('hostel1@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4tbQJmHhOe', 'basic'),
('hotel2@example.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4tbQJmHhOe', 'premium');

-- Insert sample subscriptions
INSERT INTO subscriptions (user_id, plan_type, status, start_date, end_date) VALUES
(2, 'premium', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)),
(3, 'basic', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)),
(4, 'premium', 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR));

-- Insert sample guest reports with enhanced data
INSERT INTO guest_reports (
    user_id, guest_name, guest_email, guest_phone, guest_id_number, guest_address,
    incident_date, incident_location, incident_type, safeguarding_category, fraud_type, criminal_category,
    risk_level, incident_description, evidence_provided, police_reference, court_case_number,
    financial_loss, currency, status, actions_taken, follow_up_required
) VALUES
-- Safeguarding incident
(2, 'John Smith', 'john.smith@email.com', '+44 7911 123456', 'AB123456C', '123 Main St, London',
 '2024-08-15', 'Grand Hotel, London', 'safeguarding', 'child_protection', NULL, NULL,
 'high', 'Guest was found in possession of inappropriate materials involving minors. Staff immediately reported to authorities.',
 'Security camera footage, witness statements from housekeeping staff', 'LON-2024-001234', NULL,
 NULL, 'GBP', 'confirmed', 'Guest was escorted from premises, police notified, incident logged', TRUE),

-- Fraud incident
(3, 'Sarah Johnson', 'sarah.j@email.com', '+44 7922 654321', 'XY987654Z', '456 Oak Ave, Manchester',
 '2024-08-20', 'City Hostel, Manchester', 'fraud', NULL, 'credit_card_fraud', NULL,
 'medium', 'Guest used stolen credit card for booking. Card was declined after multiple attempts.',
 'Failed transaction logs, CCTV footage of guest at reception', NULL, NULL,
 150.00, 'GBP', 'investigating', 'Booking cancelled, guest details shared with local hotels', FALSE),

-- Criminal incident
(4, 'Mike Wilson', 'mike.w@email.com', '+44 7933 111222', 'CD555666E', '789 Pine Rd, Birmingham',
 '2024-08-18', 'Riverside Hotel, Birmingham', 'criminal', NULL, NULL, 'theft',
 'high', 'Guest stole valuable items from hotel room including electronics and jewelry.',
 'Missing items report, security footage showing guest leaving with bags', 'BIR-2024-005678', 'CC-2024-789',
 2500.00, 'GBP', 'confirmed', 'Police report filed, guest blacklisted, insurance claim initiated', TRUE),

-- Other incident
(2, 'Lisa Brown', 'lisa.b@email.com', '+44 7944 333444', 'FG777888H', '321 Elm St, Liverpool',
 '2024-08-22', 'Grand Hotel, London', 'other', NULL, NULL, NULL,
 'low', 'Guest caused minor damage to room furniture during stay.',
 'Damage assessment photos, maintenance report', NULL, NULL,
 75.00, 'GBP', 'resolved', 'Damage charges added to final bill, guest paid in full', FALSE);


