from flask import Flask, jsonify, request
from flask_cors import CORS
from routes.complaint_routes import complaint_bp
from routes.evidence_routes import evidence_bp
from routes.ai_routes import ai_bp
from routes.auth_routes import auth_bp
from routes.admin_routes import admin_bp

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "Uploaded file is too large. Maximum allowed size is 10 MB."
    }), 413
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": ["http://localhost:5173"]
        }
    }
)
# Register Complaint Management API
app.register_blueprint(complaint_bp)
app.register_blueprint(evidence_bp)
app.register_blueprint(ai_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(admin_bp)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "status": "success",
        "message": "Cyber Crime Investigation Assistant Backend is Running!"
    })


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "application": "Cyber Crime Investigation Assistant",
        "backend": "Flask",
        "database": "PostgreSQL"
    })

if __name__ == "__main__":
    app.run(debug=False, host="127.0.0.1", port=5000)