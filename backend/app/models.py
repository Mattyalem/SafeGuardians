from datetime import datetime
from app.extensions import db
from sqlalchemy import DECIMAL

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum('basic', 'premium', 'admin', name='role_enum'), default='basic')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class GuestReport(db.Model):
    __tablename__ = 'guest_reports'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    
    # Guest Information
    guest_name = db.Column(db.String(100), nullable=False)
    guest_email = db.Column(db.String(120))
    guest_phone = db.Column(db.String(20))
    guest_id_number = db.Column(db.String(50))  # Passport, Driver's License, etc.
    guest_address = db.Column(db.Text)
    
    # Incident Details
    incident_date = db.Column(db.Date, nullable=False)
    incident_location = db.Column(db.String(200), nullable=False)
    incident_type = db.Column(db.Enum('safeguarding', 'fraud', 'criminal', 'other', name='incident_type_enum'), nullable=False)
    
    # Enhanced Incident Categories
    safeguarding_category = db.Column(db.Enum('child_protection', 'vulnerable_adult', 'domestic_abuse', 'harassment', 'other', name='safeguarding_category_enum'))
    fraud_type = db.Column(db.Enum('credit_card_fraud', 'booking_scam', 'identity_theft', 'payment_abuse', 'other', name='fraud_type_enum'))
    criminal_category = db.Column(db.Enum('theft', 'assault', 'drugs', 'damage_property', 'other', name='criminal_category_enum'))
    
    # Risk Assessment
    risk_level = db.Column(db.Enum('low', 'medium', 'high', 'critical', name='risk_level_enum'), nullable=False, default='medium')
    
    # Incident Description
    incident_description = db.Column(db.Text, nullable=False)
    evidence_provided = db.Column(db.Text)  # Description of evidence
    police_reference = db.Column(db.String(50))  # Police case number if applicable
    court_case_number = db.Column(db.String(50))  # Court reference if applicable
    
    # Financial Impact (for fraud cases)
    financial_loss = db.Column(DECIMAL(10, 2))  # Amount lost
    currency = db.Column(db.String(3), default='GBP')
    
    # Status and Actions
    status = db.Column(db.Enum('reported', 'investigating', 'confirmed', 'resolved', 'appealed', name='status_enum'), default='reported')
    actions_taken = db.Column(db.Text)  # What actions were taken by the property
    follow_up_required = db.Column(db.Boolean, default=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = db.relationship('User', backref='reports')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'guest_name': self.guest_name,
            'guest_email': self.guest_email,
            'guest_phone': self.guest_phone,
            'guest_id_number': self.guest_id_number,
            'guest_address': self.guest_address,
            'incident_date': self.incident_date.isoformat() if self.incident_date else None,
            'incident_location': self.incident_location,
            'incident_type': self.incident_type,
            'safeguarding_category': self.safeguarding_category,
            'fraud_type': self.fraud_type,
            'criminal_category': self.criminal_category,
            'risk_level': self.risk_level,
            'incident_description': self.incident_description,
            'evidence_provided': self.evidence_provided,
            'police_reference': self.police_reference,
            'court_case_number': self.court_case_number,
            'financial_loss': float(self.financial_loss) if self.financial_loss else None,
            'currency': self.currency,
            'status': self.status,
            'actions_taken': self.actions_taken,
            'follow_up_required': self.follow_up_required,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class Subscription(db.Model):
    __tablename__ = 'subscriptions'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    plan_type = db.Column(db.Enum('basic', 'premium', name='plan_type_enum'), nullable=False)
    status = db.Column(db.Enum('active', 'cancelled', 'expired', name='status_enum'), default='active')
    start_date = db.Column(db.DateTime, default=datetime.utcnow)
    end_date = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = db.relationship('User', backref='subscriptions')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'plan_type': self.plan_type,
            'status': self.status,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

class AuditLog(db.Model):
    __tablename__ = 'audit_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='SET NULL'))
    action = db.Column(db.String(100), nullable=False)
    details = db.Column(db.Text)
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    user = db.relationship('User', backref='audit_logs')
    
    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'action': self.action,
            'details': self.details,
            'ip_address': self.ip_address,
            'user_agent': self.user_agent,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


