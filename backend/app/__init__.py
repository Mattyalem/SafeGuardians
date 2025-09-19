from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from app.extensions import db, jwt
from app.config import get_config
from dotenv import load_dotenv
import os
from sqlalchemy import inspect
from sqlalchemy.engine import URL
from sqlalchemy import create_engine, text

# Load environment variables early
load_dotenv()

def create_app(config_name=None):
    app = Flask(__name__)
    app.config.from_object(get_config(config_name))
    
    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    CORS(app, origins=app.config['CORS_ORIGINS'])
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return jsonify({
            'status': 'healthy',
            'message': 'SafeGuardians API is running',
            'version': '1.0.0'
        }), 200
    
    # Register blueprints
    from app.auth.routes import auth_bp
    from app.reports.routes import reports_bp
    from app.subscriptions.routes import subscriptions_bp
    from app.audit.routes import audit_bp
    
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(reports_bp, url_prefix='/api')
    app.register_blueprint(subscriptions_bp, url_prefix='/api/subscriptions')
    app.register_blueprint(audit_bp, url_prefix='/api/audit')

    # Auto-create database itself (schema) if it doesn't exist, then create/repair tables
    try:
        with app.app_context():
            auto_create = app.config.get('AUTO_CREATE_DB', False)

            if auto_create:
                # Attempt to create DB if it does not exist (MySQL specific handling)
                uri = app.config['SQLALCHEMY_DATABASE_URI']
                # Parse database name and root URL
                try:
                    # SQLAlchemy URL parser
                    url = URL.create(uri)
                except Exception:
                    url = None

                if url and url.database and url.drivername.startswith('mysql'):
                    db_name = url.database
                    root_url = URL.create(url.drivername, username=url.username, password=url.password, host=url.host, port=url.port, database=None)
                    engine = create_engine(root_url)
                    with engine.connect() as conn:
                        conn.execute(text(f"CREATE DATABASE IF NOT EXISTS `{db_name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"))
                        conn.commit()

            inspector = inspect(db.engine)
            existing_tables = set(inspector.get_table_names())
            # Create all tables if users table is missing or AUTO_CREATE_DB enabled
            if auto_create or 'users' not in existing_tables:
                db.create_all()
                inspector = inspect(db.engine)

            # Ensure users table has required columns
            if 'users' in inspector.get_table_names():
                cols = { c['name'] for c in inspector.get_columns('users') }
                statements: list[str] = []
                if 'name' not in cols:
                    statements.append("ALTER TABLE `users` ADD COLUMN `name` VARCHAR(120) NOT NULL AFTER `id`")
                if 'created_at' not in cols:
                    statements.append("ALTER TABLE `users` ADD COLUMN `created_at` DATETIME NULL")
                if 'updated_at' not in cols:
                    statements.append("ALTER TABLE `users` ADD COLUMN `updated_at` DATETIME NULL")
                for stmt in statements:
                    db.session.execute(text(stmt))
                if statements:
                    db.session.commit()

            # Ensure audit_logs table has required columns
            if 'audit_logs' in inspector.get_table_names():
                cols = { c['name'] for c in inspector.get_columns('audit_logs') }
                statements: list[str] = []
                if 'details' not in cols:
                    statements.append("ALTER TABLE `audit_logs` ADD COLUMN `details` TEXT NULL AFTER `action`")
                if 'created_at' not in cols:
                    statements.append("ALTER TABLE `audit_logs` ADD COLUMN `created_at` DATETIME NULL")
                for stmt in statements:
                    db.session.execute(text(stmt))
                if statements:
                    db.session.commit()
    except Exception as e:
        app.logger.exception('Failed to ensure database schema is created')
    
    # JWT error handlers
    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        return jsonify({
            'message': 'The token has expired',
            'error': 'token_expired'
        }), 401
    
    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        return jsonify({
            'message': 'Signature verification failed',
            'error': 'invalid_token'
        }), 422
    
    @jwt.unauthorized_loader
    def missing_token_callback(error):
        return jsonify({
            'message': 'Request does not contain an access token',
            'error': 'authorization_required'
        }), 401
    
    # Global error handler
    @app.errorhandler(500)
    def internal_error(error):
        app.logger.error(f'Server Error: {error}')
        return jsonify({
            'message': 'Internal server error',
            'error': 'internal_error'
        }), 500
    
    return app


