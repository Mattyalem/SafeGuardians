from app import create_app
from app.extensions import db
from app.models import *  # ensure models are registered

app = create_app()

# Flask 3 removed before_first_request; create tables at startup if enabled
if app.config.get("AUTO_CREATE_DB"):
    with app.app_context():
        db.create_all()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)


