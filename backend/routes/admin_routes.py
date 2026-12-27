from flask import Blueprint, jsonify
from db import get_db_connection
from services.auth_middleware import role_required

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/api/admin/monitoring", methods=["GET"])
@role_required("admin")
def admin_monitoring():

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "error": "Database connection failed"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        # Retrieve all complaints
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

        complaint_rows = cursor.fetchall()

        complaints = [
            {
                "id": row[0],
                "complaint_number": row[1],
                "complainant_name": row[2],
                "email": row[3],
                "cybercrime_type": row[4],
                "complaint_description": row[5],
                "suspicious_url": row[6],
                "status": row[7],
                "created_at": row[8].isoformat()
            }
            for row in complaint_rows
        ]

        # Retrieve all digital evidence
        cursor.execute("""
            SELECT
                id,
                evidence_number,
                evidence_type,
                evidence_text,
                original_filename,
                analysis_status,
                created_at
            FROM digital_evidence
            ORDER BY created_at DESC
        """)

        evidence_rows = cursor.fetchall()

        evidence = [
            {
                "id": row[0],
                "evidence_number": row[1],
                "evidence_type": row[2],
                "evidence_text": row[3],
                "original_filename": row[4],
                "analysis_status": row[5],
                "created_at": row[6].isoformat()
            }
            for row in evidence_rows
        ]

        return jsonify({
            "complaints": complaints,
            "total_complaints": len(complaints),
            "evidence": evidence,
            "total_evidence": len(evidence)
        }), 200

    except Exception as error:
        print("Admin Monitoring Error:", error)

        return jsonify({
            "error": "Unable to load admin monitoring data"
        }), 500

    finally:
        if cursor:
            cursor.close()

        connection.close()