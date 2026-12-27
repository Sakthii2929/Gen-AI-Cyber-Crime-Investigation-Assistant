
from flask import Blueprint, request, jsonify, g
from db import get_db_connection
from services.auth_middleware import role_required
import uuid
import re

complaint_bp = Blueprint("complaints", __name__)


# CREATE COMPLAINT
@complaint_bp.route("/api/complaints", methods=["POST"])
@role_required("admin", "investigator")
def create_complaint():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data"}), 400

    complainant_name = data.get("complainant_name")
    email = data.get("email") or ""
    cybercrime_type = data.get("cybercrime_type")
    complaint_description = data.get("complaint_description")
    suspicious_url = data.get("suspicious_url") or ""

    if not isinstance(complainant_name, str) or not complainant_name.strip():
        return jsonify({"error": "Complainant name is required"}), 400

    if not isinstance(cybercrime_type, str) or not cybercrime_type.strip():
        return jsonify({"error": "Cybercrime type is required"}), 400

    if not isinstance(complaint_description, str) or not complaint_description.strip():
        return jsonify({"error": "Complaint description is required"}), 400

    complainant_name = complainant_name.strip()
    cybercrime_type = cybercrime_type.strip()
    complaint_description = complaint_description.strip()

    if len(complainant_name) > 100:
        return jsonify({"error": "Name must not exceed 100 characters"}), 400

    if len(complaint_description) < 10:
        return jsonify({"error": "Description must contain at least 10 characters"}), 400

    if len(complaint_description) > 5000:
        return jsonify({"error": "Description must not exceed 5000 characters"}), 400

    if len(cybercrime_type) > 100:
        return jsonify({"error": "Invalid cybercrime type"}), 400

    if not isinstance(email, str) or len(email) > 150:
        return jsonify({"error": "Invalid email address"}), 400

    if email and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        return jsonify({"error": "Enter a valid email address"}), 400

    if not isinstance(suspicious_url, str) or len(suspicious_url) > 2048:
        return jsonify({"error": "Suspicious URL is too long or invalid"}), 400

    complaint_number = "CYB-" + uuid.uuid4().hex[:8].upper()
    user_id = g.current_user["id"]

    connection = get_db_connection()

    if connection is None:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO complaints (
                complaint_number,
                complainant_name,
                email,
                cybercrime_type,
                complaint_description,
                suspicious_url,
                created_by
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, complaint_number, status, created_at
            """,
            (
                complaint_number,
                complainant_name,
                email or None,
                cybercrime_type,
                complaint_description,
                suspicious_url or None,
                user_id
            )
        )

        result = cursor.fetchone()
        connection.commit()

        return jsonify({
            "message": "Complaint submitted successfully",
            "complaint": {
                "id": result[0],
                "complaint_number": result[1],
                "status": result[2],
                "created_at": result[3].isoformat()
            }
        }), 201

    except Exception as error:
        connection.rollback()
        print("Complaint Error:", error)
        return jsonify({"error": "Unable to submit complaint"}), 500

    finally:
        if cursor:
            cursor.close()
        connection.close()


# GET COMPLAINTS
@complaint_bp.route("/api/complaints", methods=["GET"])
@role_required("admin", "investigator")
def get_complaints():

    connection = get_db_connection()

    if connection is None:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        if g.current_user["role"] == "admin":
            cursor.execute("""
                SELECT
                    id,
                    complaint_number,
                    complainant_name,
                    email,
                    cybercrime_type,
                    complaint_description,
                    suspicious_url,
                    status,
                    created_at
                FROM complaints
                ORDER BY created_at DESC
            """)
        else:
            cursor.execute("""
                SELECT
                    id,
                    complaint_number,
                    complainant_name,
                    email,
                    cybercrime_type,
                    complaint_description,
                    suspicious_url,
                    status,
                    created_at
                FROM complaints
                WHERE created_by = %s
                ORDER BY created_at DESC
            """, (g.current_user["id"],))

        rows = cursor.fetchall()

        complaints = []

        for row in rows:
            complaints.append({
                "id": row[0],
                "complaint_number": row[1],
                "complainant_name": row[2],
                "email": row[3],
                "cybercrime_type": row[4],
                "complaint_description": row[5],
                "suspicious_url": row[6],
                "status": row[7],
                "created_at": row[8].isoformat()
            })

        return jsonify({
            "total": len(complaints),
            "complaints": complaints
        }), 200

    except Exception as error:
        print("Get Complaints Error:", error)
        return jsonify({"error": "Unable to retrieve complaints"}), 500

    finally:
        if cursor:
            cursor.close()
        connection.close()


# UPDATE COMPLAINT STATUS
@complaint_bp.route("/api/complaints/<int:complaint_id>/status", methods=["PUT"])
@role_required("admin", "investigator")
def update_complaint_status(complaint_id):

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data.get("status"):
        return jsonify({"error": "Status is required"}), 400

    if not isinstance(data["status"], str):
        return jsonify({"error": "Invalid complaint status"}), 400

    new_status = data["status"].strip()

    allowed_statuses = [
        "Pending",
        "Under Investigation",
        "Resolved"
    ]

    if new_status not in allowed_statuses:
        return jsonify({"error": "Invalid complaint status"}), 400

    connection = get_db_connection()

    if connection is None:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        if g.current_user["role"] == "admin":
            cursor.execute(
                """
                UPDATE complaints
                SET status = %s
                WHERE id = %s
                RETURNING id, complaint_number, status
                """,
                (new_status, complaint_id)
            )
        else:
            cursor.execute(
                """
                UPDATE complaints
                SET status = %s
                WHERE id = %s AND created_by = %s
                RETURNING id, complaint_number, status
                """,
                (new_status, complaint_id, g.current_user["id"])
            )

        result = cursor.fetchone()

        if result is None:
            connection.rollback()
            return jsonify({"error": "Complaint not found"}), 404

        connection.commit()

        return jsonify({
            "message": "Complaint status updated successfully",
            "complaint": {
                "id": result[0],
                "complaint_number": result[1],
                "status": result[2]
            }
        }), 200

    except Exception as error:
        connection.rollback()
        print("Update Complaint Status Error:", error)
        return jsonify({"error": "Unable to update complaint status"}), 500

    finally:
        if cursor:
            cursor.close()
        connection.close()
