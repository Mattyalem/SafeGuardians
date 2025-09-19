from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from datetime import datetime, timedelta
from app.extensions import db
from app.models import Subscription, User, AuditLog
import traceback

subscriptions_bp = Blueprint("subscriptions", __name__)

def _identity():
    """Helper function to extract user identity from JWT claims"""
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

@subscriptions_bp.route('/upgrade', methods=['POST'])
@jwt_required()
def upgrade():
    """Upgrade user to premium subscription"""
    try:
        user_id, role = _identity()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        print(f"Upgrading user {user_id} to premium")
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Update user role
        user.role = 'premium'
        
        # Create subscription record
        subscription = Subscription(
            user_id=user_id,
            plan_type='premium',
            status='active',
            start_date=datetime.utcnow(),
            end_date=datetime.utcnow() + timedelta(days=365)
        )
        
        db.session.add(subscription)
        
        # Log the action
        audit_log = AuditLog(
            user_id=user_id,
            action='upgrade',
            details='Upgraded to premium subscription',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        
        db.session.commit()
        
        print(f"Successfully upgraded user {user_id} to premium")
        return jsonify({
            'message': 'Upgraded to premium successfully',
            'role': user.role,
            'subscription_id': subscription.id
        }), 200
        
    except Exception as e:
        print(f"Error upgrading user: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        db.session.rollback()
        return jsonify({'message': 'Upgrade failed', 'error': str(e)}), 500

@subscriptions_bp.route('/downgrade', methods=['POST'])
@jwt_required()
def downgrade():
    """Downgrade user to basic subscription"""
    try:
        user_id, role = _identity()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        print(f"Downgrading user {user_id} to basic")
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Update user role
        user.role = 'basic'
        
        # Update existing subscription status
        active_subscription = Subscription.query.filter_by(
            user_id=user_id, 
            status='active'
        ).first()
        
        if active_subscription:
            active_subscription.status = 'cancelled'
            active_subscription.updated_at = datetime.utcnow()
        
        # Log the action
        audit_log = AuditLog(
            user_id=user_id,
            action='downgrade',
            details='Downgraded to basic subscription',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        
        db.session.commit()
        
        print(f"Successfully downgraded user {user_id} to basic")
        return jsonify({
            'message': 'Downgraded to basic successfully',
            'role': user.role
        }), 200
        
    except Exception as e:
        print(f"Error downgrading user: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        db.session.rollback()
        return jsonify({'message': 'Downgrade failed', 'error': str(e)}), 500

@subscriptions_bp.route('', methods=['GET'])
@subscriptions_bp.route('/', methods=['GET'])
@jwt_required()
def my_subscriptions():
    """Get user's subscription history"""
    try:
        user_id, role = _identity()
        if not user_id:
            return jsonify({'message': 'Invalid user identity'}), 401
        
        print(f"Listing subscriptions for user {user_id}")
        
        subscriptions = Subscription.query.filter_by(user_id=user_id).order_by(
            Subscription.created_at.desc()
        ).all()
        
        subscriptions_data = [sub.to_dict() for sub in subscriptions]
        
        # Log the action
        audit_log = AuditLog(
            user_id=user_id,
            action='list_subscriptions',
            details=f'Listed {len(subscriptions_data)} subscriptions',
            ip_address=request.remote_addr,
            user_agent=request.headers.get('User-Agent')
        )
        db.session.add(audit_log)
        db.session.commit()
        
        print(f"Successfully returned {len(subscriptions_data)} subscriptions")
        return jsonify({
            'subscriptions': subscriptions_data,
            'total': len(subscriptions_data)
        }), 200
        
    except Exception as e:
        print(f"Error listing subscriptions: {e}")
        print(f"Traceback: {traceback.format_exc()}")
        return jsonify({'message': 'Failed to load subscriptions', 'error': str(e)}), 500


