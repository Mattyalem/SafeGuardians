from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt
from ..models import AuditLog

audit_bp = Blueprint("audit", __name__)


@audit_bp.get("")
@jwt_required()
def list_logs():
    claims = get_jwt()
    if claims.get("role") != "admin":
        return {"message": "Admin only"}, 403
    logs = AuditLog.query.order_by(AuditLog.created_at.desc()).limit(200).all()
    return {
        "items": [
            {
                "id": l.id,
                "user_id": l.user_id,
                "action": l.action,
                "detail": l.detail,
                "created_at": l.created_at.isoformat(),
            }
            for l in logs
        ]
    }


