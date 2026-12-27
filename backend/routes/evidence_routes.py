
from flask import Blueprint, request, jsonify, send_file, g
from db import get_db_connection
from services.evidence_preprocessing import preprocess_evidence
from services.cybercrime_classifier import classify_cybercrime
from services.pdf_report_service import generate_investigation_pdf
from werkzeug.utils import secure_filename
from pathlib import Path
import uuid
import json
from services.file_extraction_service import extract_file_content
from services.auth_middleware import role_required

evidence_bp = Blueprint("evidence", __name__)

UPLOAD_FOLDER = (
    Path(__file__).resolve().parent.parent
    / "uploads"
    / "evidence"
)

ALLOWED_EXTENSIONS = {"txt", "eml", "csv", "log", "pdf"}


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


# --------------------------------------------------
# 1. SUBMIT DIGITAL EVIDENCE
# --------------------------------------------------

@evidence_bp.route("/api/evidence", methods=["POST"])
@role_required("admin", "investigator")
def submit_evidence():

    evidence_type = request.form.get("evidence_type", "").strip()
    evidence_text = request.form.get("evidence_text", "").strip()
    uploaded_file = request.files.get("evidence_file")

    if not evidence_type:
        return jsonify({"error": "Evidence type is required"}), 400

    if len(evidence_type) > 100:
        return jsonify({
            "error": "Evidence type must not exceed 100 characters"
        }), 400

    if len(evidence_text) > 50000:
        return jsonify({
            "error": "Evidence text must not exceed 50000 characters"
        }), 400

    if not evidence_text and (
        uploaded_file is None or uploaded_file.filename == ""
    ):
        return jsonify({
            "error": "Please enter evidence text or upload a file"
        }), 400

    if uploaded_file and uploaded_file.filename:
        if not allowed_file(uploaded_file.filename):
            return jsonify({
                "error": "Unsupported file format"
            }), 400

    original_filename = None
    stored_filename = None
    file_path = None

    if uploaded_file and uploaded_file.filename:

        original_filename = secure_filename(uploaded_file.filename)

        if not original_filename or "." not in original_filename:
            return jsonify({
                "error": "Invalid filename"
            }), 400

        extension = original_filename.rsplit(".", 1)[1].lower()
        stored_filename = f"{uuid.uuid4().hex}.{extension}"

        UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)

        destination = UPLOAD_FOLDER / stored_filename
        uploaded_file.save(destination)
        file_path = str(destination)

    extracted_file_text = ""

    if file_path:
        try:
            extracted_file_text = extract_file_content(file_path)

        except (ValueError, FileNotFoundError) as error:

            if stored_filename:
                (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

            return jsonify({"error": str(error)}), 400

        except Exception as error:

            print("Evidence File Extraction Error:", error)

            if stored_filename:
                (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

            return jsonify({
                "error": "Unable to extract content from the uploaded file. Please check the file and try again."
            }), 400

    combined_evidence_text = "\n".join(
        part for part in [evidence_text, extracted_file_text] if part
    ).strip()

    if len(combined_evidence_text) > 50000:

        if stored_filename:
            (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

        return jsonify({
            "error": "Combined evidence text must not exceed 50000 characters"
        }), 400

    try:
        preprocessing_result = preprocess_evidence(combined_evidence_text)

    except Exception as error:

        print("Evidence Preprocessing Error:", error)

        if stored_filename:
            (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

        return jsonify({
            "error": "Unable to preprocess evidence"
        }), 500

    evidence_number = "EVD-" + uuid.uuid4().hex[:8].upper()
    user_id = g.current_user["id"]

    connection = get_db_connection()

    if connection is None:

        if stored_filename:
            (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        cursor.execute(
            """
            INSERT INTO digital_evidence (
                evidence_number,
                evidence_type,
                evidence_text,
                original_filename,
                stored_filename,
                file_path,
                created_by
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            RETURNING id, evidence_number, analysis_status, created_at
            """,
            (
                evidence_number,
                evidence_type,
                combined_evidence_text or None,
                original_filename,
                stored_filename,
                file_path,
                user_id
            )
        )

        result = cursor.fetchone()

        cursor.execute(
            """
            INSERT INTO evidence_analysis (
                evidence_id,
                cleaned_text,
                extracted_urls,
                extracted_emails,
                suspicious_keywords
            )
            VALUES (%s, %s, %s, %s, %s)
            """,
            (
                result[0],
                preprocessing_result["cleaned_text"],
                json.dumps(preprocessing_result["urls"]),
                json.dumps(preprocessing_result["email_addresses"]),
                json.dumps(preprocessing_result["suspicious_keywords"])
            )
        )

        connection.commit()

        return jsonify({
            "message": "Digital evidence submitted successfully",
            "evidence": {
                "id": result[0],
                "evidence_number": result[1],
                "analysis_status": result[2],
                "created_at": result[3].isoformat()
            }
        }), 201

    except Exception as error:

        connection.rollback()
        print("Evidence Submission Error:", error)

        if stored_filename:
            (UPLOAD_FOLDER / stored_filename).unlink(missing_ok=True)

        return jsonify({
            "error": "Unable to submit digital evidence"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()


# --------------------------------------------------
# 2. GET EVIDENCE RECORDS
# --------------------------------------------------

@evidence_bp.route("/api/evidence", methods=["GET"])
@role_required("admin", "investigator")
def get_evidence():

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
                    evidence_number,
                    evidence_type,
                    evidence_text,
                    original_filename,
                    analysis_status,
                    created_at
                FROM digital_evidence
                ORDER BY created_at DESC
            """)
        else:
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
                WHERE created_by = %s
                ORDER BY created_at DESC
            """, (g.current_user["id"],))

        rows = cursor.fetchall()

        evidence_list = []

        for row in rows:
            evidence_list.append({
                "id": row[0],
                "evidence_number": row[1],
                "evidence_type": row[2],
                "evidence_text": row[3],
                "original_filename": row[4],
                "analysis_status": row[5],
                "created_at": row[6].isoformat()
            })

        return jsonify({
            "total": len(evidence_list),
            "evidence": evidence_list
        }), 200

    except Exception as error:

        print("Evidence Retrieval Error:", error)

        return jsonify({
            "error": "Unable to retrieve evidence records"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()


# --------------------------------------------------
# 3. GET ANALYSIS RESULTS
# --------------------------------------------------

@evidence_bp.route(
    "/api/evidence/<int:evidence_id>/analysis",
    methods=["GET"]
)
@role_required("admin", "investigator")
def get_evidence_analysis(evidence_id):

    connection = get_db_connection()

    if connection is None:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        query = """
            SELECT
                e.evidence_number,
                a.cleaned_text,
                a.extracted_urls,
                a.extracted_emails,
                a.suspicious_keywords,
                a.created_at
            FROM evidence_analysis a
            JOIN digital_evidence e
                ON a.evidence_id = e.id
            WHERE a.evidence_id = %s
        """

        if g.current_user["role"] != "admin":
            query += " AND e.created_by = %s"
            cursor.execute(query, (evidence_id, g.current_user["id"]))
        else:
            cursor.execute(query, (evidence_id,))

        row = cursor.fetchone()

        if row is None:
            return jsonify({
                "error": "Analysis results not found"
            }), 404

        return jsonify({
            "evidence_number": row[0],
            "cleaned_text": row[1],
            "extracted_urls": row[2],
            "extracted_emails": row[3],
            "suspicious_keywords": row[4],
            "created_at": row[5].isoformat()
        }), 200

    except Exception as error:

        print("Analysis Retrieval Error:", error)

        return jsonify({
            "error": "Unable to retrieve analysis results"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()


# --------------------------------------------------
# 4. CYBERCRIME CLASSIFICATION API
# --------------------------------------------------

@evidence_bp.route("/api/classify", methods=["POST"])
@role_required("admin", "investigator")
def classify_evidence():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid JSON request"}), 400

    evidence_text = data.get("evidence_text", "")

    if not isinstance(evidence_text, str):
        return jsonify({"error": "Evidence text must be a string"}), 400

    evidence_text = evidence_text.strip()

    if not evidence_text:
        return jsonify({"error": "Evidence text is required"}), 400

    if len(evidence_text) > 50000:
        return jsonify({
            "error": "Evidence text must not exceed 50000 characters"
        }), 400

    try:
        classification_result = classify_cybercrime(evidence_text)

        return jsonify({
            "message": "Cybercrime classification completed",
            "classification": classification_result
        }), 200

    except Exception as error:

        print("Classification Error:", error)

        return jsonify({
            "error": "Unable to classify evidence"
        }), 500


# --------------------------------------------------
# 5. GENERATE AND DOWNLOAD ENGLISH PDF REPORT
# --------------------------------------------------

@evidence_bp.route(
    "/api/evidence/<int:evidence_id>/report/pdf",
    methods=["GET"]
)
@role_required("admin", "investigator")
def download_pdf_report(evidence_id):

    connection = get_db_connection()

    if connection is None:
        return jsonify({"error": "Database connection failed"}), 500

    cursor = None

    try:
        cursor = connection.cursor()

        query = """
            SELECT
                e.evidence_number,
                e.evidence_type,
                e.evidence_text,
                e.original_filename,
                a.cleaned_text,
                a.extracted_urls,
                a.extracted_emails,
                a.suspicious_keywords
            FROM digital_evidence e
            LEFT JOIN evidence_analysis a
                ON e.id = a.evidence_id
            WHERE e.id = %s
        """

        if g.current_user["role"] != "admin":
            query += " AND e.created_by = %s"
            cursor.execute(query, (evidence_id, g.current_user["id"]))
        else:
            cursor.execute(query, (evidence_id,))

        row = cursor.fetchone()

        if row is None:
            return jsonify({
                "error": "Evidence record not found"
            }), 404

        evidence = {
            "evidence_number": row[0],
            "evidence_type": row[1],
            "evidence_text": row[2],
            "original_filename": row[3]
        }

        analysis = {
            "cleaned_text": row[4],
            "extracted_urls": row[5] or [],
            "extracted_emails": row[6] or [],
            "suspicious_keywords": row[7] or []
        }

        cursor.execute(
            """
            SELECT ai_response
            FROM investigation_history
            WHERE evidence_id = %s
            ORDER BY created_at DESC
            LIMIT 1
            """,
            (evidence_id,)
        )

        investigation_row = cursor.fetchone()

        investigation = (
            investigation_row[0]
            if investigation_row
            else None
        )

        # Generate English-only PDF report
        pdf_buffer = generate_investigation_pdf(
            evidence,
            analysis,
            investigation
        )

        filename = f"{evidence['evidence_number']}_report.pdf"

        return send_file(
            pdf_buffer,
            mimetype="application/pdf",
            as_attachment=True,
            download_name=filename
        )

    except Exception as error:

        print("PDF Report Generation Error:", error)

        return jsonify({
            "error": "Unable to generate PDF report"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()
