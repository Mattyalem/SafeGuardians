-- Create the database
CREATE DATABASE IF NOT EXISTS safeguardians_db;
USE safeguardians_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('basic', 'premium', 'admin') DEFAULT 'basic',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Enhanced Guest Reports table
CREATE TABLE IF NOT EXISTS guest_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    
    -- Guest Information
    guest_name VARCHAR(100) NOT NULL,
    guest_email VARCHAR(120),
    guest_phone VARCHAR(20),
    guest_id_number VARCHAR(50),
    guest_address TEXT,
    
    -- Incident Details
    incident_date DATE NOT NULL,
    incident_location VARCHAR(200) NOT NULL,
    incident_type ENUM('safeguarding', 'fraud', 'criminal', 'other') NOT NULL,
    
    -- Enhanced Incident Categories
    safeguarding_category ENUM('child_protection', 'vulnerable_adult', 'domestic_abuse', 'harassment', 'other'),
    fraud_type ENUM('credit_card_fraud', 'booking_scam', 'identity_theft', 'payment_abuse', 'other'),
    criminal_category ENUM('theft', 'assault', 'drugs', 'damage_property', 'other'),
    
    -- Risk Assessment
    risk_level ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
    
    -- Incident Description
    incident_description TEXT NOT NULL,
    evidence_provided TEXT,
    police_reference VARCHAR(50),
    court_case_number VARCHAR(50),
    
    -- Financial Impact (for fraud cases)
    financial_loss DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'GBP',
    
    -- Status and Actions
    status ENUM('reported', 'investigating', 'confirmed', 'resolved', 'appealed') DEFAULT 'reported',
    actions_taken TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_guest_name (guest_name),
    INDEX idx_incident_type (incident_type),
    INDEX idx_risk_level (risk_level),
    INDEX idx_status (status),
    INDEX idx_incident_date (incident_date)
);

-- Subscriptions table
CREATE TABLE IF NOT EXISTS subscriptions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    plan_type ENUM('basic', 'premium') NOT NULL,
    status ENUM('active', 'cancelled', 'expired') DEFAULT 'active',
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Audit Logs table
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);


