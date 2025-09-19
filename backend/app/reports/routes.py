from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from app.extensions import db
from app.models import GuestReport, User, AuditLog
from datetime import datetime
import traceback

reports_bp = Blueprint('reports', __name__)

def _current_user():
    """Helper function to extract user ID and role from JWT claims"""
    try:
        identity = get_jwt_identity()
        claims = get_jwt()
        
        if identity:
            user_id = int(identity)
            role = claims.get('role', 'basic')
            return user_id, role
        else:
            return None, None
    except Exception as e:
        print(f"Error extracting user info: {e}")
        return None, None

@reports_bp.route('/reports', methods=['POST'])
@jwt_required()
def create_report():
    """Create a new guest incident report"""
    try:
        user_id, role = _current_user()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        print(f"Creating report for user {user_id} with role {role}")
        
        # Get request data
        data = request.get_json()
        print(f"Request data: {data}")
        
        # Validate required fields
        required_fields = ['guest_name', 'incident_date', 'incident_location', 'incident_type', 'incident_description']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'message': f'Missing required field: {field}'}), 400
        
        # Normalize optional enum fields: convert empty strings to None to satisfy ENUM columns
        def _none_if_empty(value):
            if value is None:
                return None
            if isinstance(value, str) and value.strip() == "":
                return None
            return value

        # Create new report with enhanced fields
        new_report = GuestReport(
            user_id=user_id,
            guest_name=data['guest_name'],
            guest_email=data.get('guest_email'),
            guest_phone=data.get('guest_phone'),
            guest_id_number=data.get('guest_id_number'),
            guest_address=data.get('guest_address'),
            incident_date=datetime.strptime(data['incident_date'], '%Y-%m-%d').date(),
            incident_location=data['incident_location'],
            incident_type=data['incident_type'],
            safeguarding_category=_none_if_empty(data.get('safeguarding_category')),
            fraud_type=_none_if_empty(data.get('fraud_type')),
            criminal_category=_none_if_empty(data.get('criminal_category')),
            risk_level=data.get('risk_level', 'medium'),
            incident_description=data['incident_description'],
            evidence_provided=data.get('evidence_provided'),
            police_reference=data.get('police_reference'),
            court_case_number=data.get('court_case_number'),
            financial_loss=data.get('financial_loss'),
            currency=data.get('currency', 'GBP'),
            actions_taken=data.get('actions_taken'),
            follow_up_required=data.get('follow_up_required', False)
        )
        
        # Add to database
        db.session.add(new_report)
        db.session.commit()
        
        # Log the action
        audit_log = AuditLog(
            user_id=user_id,
            action='create_report',
            details=f'Created report for guest: {data["guest_name"]}',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        db.session.commit()
        
        print(f"Successfully created report {new_report.id}")
        return jsonify({
            'message': 'Report created successfully',
            'report_id': new_report.id
        }), 201
        
    except Exception as e:
        print(f"Error creating report: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        db.session.rollback()
        return jsonify({'message': 'Failed to create report', 'error': str(e)}), 500

@reports_bp.route('/reports', methods=['GET'])
@jwt_required()
def list_reports():
    """List guest reports with role-based access"""
    try:
        user_id, role = _current_user()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        print(f"Listing reports for user {user_id} with role {role}")
        
        # Role-based access control
        if role == 'admin':
            # Admins see all reports
            reports = GuestReport.query.order_by(GuestReport.created_at.desc()).all()
        elif role == 'premium':
            # Premium users see all reports
            reports = GuestReport.query.order_by(GuestReport.created_at.desc()).all()
        else:
            # Basic users see only recent reports (last 10)
            reports = GuestReport.query.order_by(GuestReport.created_at.desc()).limit(10).all()
        
        # Convert to dictionary format
        reports_data = [report.to_dict() for report in reports]
        
        # Log the action
        audit_log = AuditLog(
            user_id=user_id,
            action='list_reports',
            details=f'Listed {len(reports_data)} reports',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        db.session.commit()
        
        print(f"Successfully returned {len(reports_data)} reports")
        return jsonify({
            'reports': reports_data,
            'total': len(reports_data),
            'user_role': role
        }), 200
        
    except Exception as e:
        print(f"Error listing reports: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({'message': 'Failed to list reports', 'error': str(e)}), 500

@reports_bp.route('/reports/search', methods=['GET'])
@jwt_required()
def search_reports():
    """Search reports by various criteria"""
    try:
        user_id, role = _current_user()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        # Get search parameters
        guest_name = request.args.get('guest_name', '')
        incident_type = request.args.get('incident_type', '')
        risk_level = request.args.get('risk_level', '')
        date_from = request.args.get('date_from', '')
        date_to = request.args.get('date_to', '')
        
        print(f"Searching reports with criteria: name={guest_name}, type={incident_type}, risk={risk_level}")
        
        # Build query
        query = GuestReport.query
        
        if guest_name:
            query = query.filter(GuestReport.guest_name.ilike(f'%{guest_name}%'))
        if incident_type:
            query = query.filter(GuestReport.incident_type == incident_type)
        if risk_level:
            query = query.filter(GuestReport.risk_level == risk_level)
        if date_from:
            try:
                date_from_obj = datetime.strptime(date_from, '%Y-%m-%d').date()
                query = query.filter(GuestReport.incident_date >= date_from_obj)
            except ValueError:
                pass
        if date_to:
            try:
                date_to_obj = datetime.strptime(date_to, '%Y-%m-%d').date()
                query = query.filter(GuestReport.incident_date <= date_to_obj)
            except ValueError:
                pass
        
        # Apply role-based restrictions
        if role == 'basic':
            query = query.limit(10)
        
        reports = query.order_by(GuestReport.created_at.desc()).all()
        reports_data = [report.to_dict() for report in reports]
        
        # Log the search
        audit_log = AuditLog(
            user_id=user_id,
            action='search_reports',
            details=f'Searched reports with criteria: {request.args}',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        db.session.commit()
        
        print(f"Search returned {len(reports_data)} reports")
        return jsonify({
            'reports': reports_data,
            'total': len(reports_data),
            'search_criteria': request.args
        }), 200
        
    except Exception as e:
        print(f"Error searching reports: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({'message': 'Failed to search reports', 'error': str(e)}), 500


