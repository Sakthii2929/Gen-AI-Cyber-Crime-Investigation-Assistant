
from flask import Blueprint, request, jsonify, g
from services.gemini_service import generate_investigation_response
from db import get_db_connection
from services.auth_middleware import role_required

ai_bp = Blueprint("ai", __name__)


# --------------------------------------------------
# 1. GENERATE AND SAVE AI INVESTIGATION
# --------------------------------------------------

@ai_bp.route("/api/ai/investigate", methods=["POST"])
@role_required("admin", "investigator")
def investigate_evidence():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Invalid request data"
        }), 400

    question = data.get("question")
    evidence_id = data.get("evidence_id")

    # Validate investigation question
    if not isinstance(question, str) or not question.strip():
        return jsonify({
            "error": "Investigation question is required"
        }), 400

    question = question.strip()

    if len(question) > 5000:
        return jsonify({
            "error": "Investigation question must not exceed 5000 characters"
        }), 400

    # Validate evidence ID
    if isinstance(evidence_id, bool):
        return jsonify({
            "error": "A valid Evidence ID is required"
        }), 400

    try:
        evidence_id = int(evidence_id)

        if evidence_id <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "error": "A valid Evidence ID is required"
        }), 400

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "error": "Database connection failed"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        # Retrieve evidence and verify ownership
        if g.current_user["role"] == "admin":

            cursor.execute(
                """
                SELECT evidence_number, evidence_text
                FROM digital_evidence
                WHERE id = %s
                """,
                (evidence_id,)
            )

        else:

            cursor.execute(
                """
                SELECT evidence_number, evidence_text
                FROM digital_evidence
                WHERE id = %s AND created_by = %s
                """,
                (evidence_id, g.current_user["id"])
            )

        evidence_record = cursor.fetchone()

        if evidence_record is None:
            return jsonify({
                "error": "Evidence record not found or access denied"
            }), 404

        evidence_number = evidence_record[0]
        evidence_text = evidence_record[1]

        if not evidence_text or not evidence_text.strip():
            return jsonify({
                "error": "No readable evidence text is available for investigation"
            }), 400

        # Generate AI response in English only
        ai_response = generate_investigation_response(
            evidence_text,
            question
        )

        if not ai_response:
            return jsonify({
                "error": "AI investigation did not generate a response"
            }), 500

        # Save investigation history
        cursor.execute(
            """
            INSERT INTO investigation_history (
                evidence_id,
                evidence_number,
                investigator_question,
                ai_response
            )
            VALUES (%s, %s, %s, %s)
            RETURNING id, created_at
            """,
            (
                evidence_id,
                evidence_number,
                question,
                ai_response
            )
        )

        saved_record = cursor.fetchone()

        connection.commit()

        return jsonify({
            "message": "AI investigation generated and saved successfully",
            "investigation_id": saved_record[0],
            "evidence_number": evidence_number,
            "investigation": ai_response,
            "created_at": saved_record[1].isoformat()
        }), 200

    except Exception as error:

        connection.rollback()

        print("AI Investigation Error:", error)

        return jsonify({
            "error": "Unable to generate and save AI investigation"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()


# --------------------------------------------------
# 2. RETRIEVE INVESTIGATION HISTORY
# --------------------------------------------------

@ai_bp.route("/api/ai/history", methods=["GET"])
@role_required("admin", "investigator")
def get_investigation_history():

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "error": "Database connection failed"
        }), 500

    cursor = None

    try:
        cursor = connection.cursor()

        if g.current_user["role"] == "admin":

            cursor.execute(
                """
                SELECT
                    h.id,
                    h.evidence_id,
                    h.evidence_number,
                    h.investigator_question,
                    h.ai_response,
                    h.created_at
                FROM investigation_history h
                ORDER BY h.created_at DESC
                """
            )

        else:

            cursor.execute(
                """
                SELECT
                    h.id,
                    h.evidence_id,
                    h.evidence_number,
                    h.investigator_question,
                    h.ai_response,
                    h.created_at
                FROM investigation_history h
                JOIN digital_evidence e
                    ON h.evidence_id = e.id
                WHERE e.created_by = %s
                ORDER BY h.created_at DESC
                """,
                (g.current_user["id"],)
            )

        rows = cursor.fetchall()

        history = []

        for row in rows:
            history.append({
                "id": row[0],
                "evidence_id": row[1],
                "evidence_number": row[2],
                "question": row[3],
                "investigation": row[4],
                "created_at": row[5].isoformat()
            })

        return jsonify({
            "total": len(history),
            "history": history
        }), 200

    except Exception as error:

        print("Investigation History Error:", error)

        return jsonify({
            "error": "Unable to retrieve investigation history"
        }), 500

    finally:

        if cursor:
            cursor.close()

        connection.close()
