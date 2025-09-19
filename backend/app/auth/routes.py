from flask import Blueprint, request, current_app as app
from flask_jwt_extended import create_access_token
from sqlalchemy.exc import IntegrityError
from ..extensions import db
from ..models import User, AuditLog
from ..utils import hash_password, verify_password

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    try:
        data = request.get_json(force=True)
        name = (data.get("name") or "").strip()
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        role = (data.get("role") or "basic").strip()
        app.logger.info(f"/register email={email}")
        if not name or not email or not password:
            return {"message": "Name, email and password are required."}, 400
        user = User(name=name, email=email, password_hash=hash_password(password), role=role if role in ["basic", "premium", "admin"] else "basic")
        db.session.add(user)
        db.session.flush()
        db.session.add(AuditLog(user_id=user.id, action="register", details=f"User {email} registered"))
        db.session.commit()
        return {"message": "Registered successfully"}, 201
    except IntegrityError:
        db.session.rollback()
        app.logger.warning("Duplicate email on /register", exc_info=True)
        return {"message": "Email already exists"}, 409
    except Exception as e:
        print(e)
        db.session.rollback()
        app.logger.exception("Unhandled error in /register")
        return {"message": str(e)}, 500


@auth_bp.post("/login")
def login():
    try:
        data = request.get_json(force=True)
        email = (data.get("email") or "").strip().lower()
        password = data.get("password") or ""
        app.logger.info(f"/login email={email}")
        if not email or not password:
            return {"message": "Email and password are required."}, 400
        user = User.query.filter_by(email=email).first()
        if not user or not verify_password(password, user.password_hash):
            return {"message": "Invalid credentials"}, 401
        # Use user.id as identity and attach role/email as additional claims
        # Some JWT backends require 'sub' (identity) to be a string; store string id
        token = create_access_token(identity=str(user.id), additional_claims={"role": user.role, "email": user.email})
        db.session.add(AuditLog(user_id=user.id, action="login", details=f"User {email} logged in"))
        db.session.commit()
        return {"access_token": token, "user": {"id": user.id, "name": user.name, "email": user.email, "role": user.role}}, 200
    except Exception as e:
        print(e)
        db.session.rollback()
        app.logger.exception("Unhandled error in /login")
        return {"message": str(e)}, 500


