import os
import jwt
import psycopg2

from datetime import datetime, timedelta, timezone
from flask import Blueprint, request, jsonify
from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from db import get_db_connection

auth_bp = Blueprint("auth", __name__)


# USER REGISTRATION
@auth_bp.route("/api/auth/register", methods=["POST"])
def register():
    return jsonify({
        "error": "Public registration is disabled. Contact the administrator."
        }), 403

    data = request.get_json(silent=True) or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not full_name or not email or not password:
        return jsonify({
            "error": "All fields are required."
        }), 400

    if "@" not in email:
        return jsonify({
            "error": "Enter a valid email address."
        }), 400

    # PASSWORD VALIDATION
    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters."
        }), 400

    if not any(char.isupper() for char in password):
        return jsonify({
            "error": "Password must contain at least one uppercase letter."
        }), 400

    if not any(char.islower() for char in password):
        return jsonify({
            "error": "Password must contain at least one lowercase letter."
        }), 400

    if not any(char.isdigit() for char in password):
        return jsonify({
            "error": "Password must contain at least one number."
        }), 400

    if not any(char in "!@#$%^&*()-_=+[]{};:,.?/|" for char in password):
        return jsonify({
            "error": "Password must contain at least one special character."
        }), 400

    password_hash = generate_password_hash(password)

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "error": "Database connection failed."
        }), 500

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                "SELECT id FROM users WHERE email = %s",
                (email,)
            )

            if cursor.fetchone():
                return jsonify({
                    "error": "Email is already registered."
                }), 409

            cursor.execute(
                """
                INSERT INTO users
                (full_name, email, password_hash, role)
                VALUES (%s, %s, %s, %s)
                RETURNING id, full_name, email, role
                """,
                (full_name, email, password_hash, "investigator")
            )

            user = cursor.fetchone()

        connection.commit()

        return jsonify({
            "message": "Registration successful.",
            "user": {
                "id": user[0],
                "full_name": user[1],
                "email": user[2],
                "role": user[3]
            }
        }), 201

    except psycopg2.Error:
        connection.rollback()

        return jsonify({
            "error": "Unable to register user."
        }), 500

    finally:
        connection.close()


# USER LOGIN
@auth_bp.route("/api/auth/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "error": "Email and password are required."
        }), 400

    connection = get_db_connection()

    if connection is None:
        return jsonify({
            "error": "Database connection failed."
        }), 500

    try:
        with connection.cursor() as cursor:

            cursor.execute(
                """
                SELECT id, full_name, email, password_hash, role, is_active
                FROM users
                WHERE email = %s
                """,
                (email,)
            )

            user = cursor.fetchone()

        if not user or not check_password_hash(user[3], password):
            return jsonify({
                "error": "Invalid email or password."
            }), 401

        if not user[5]:
            return jsonify({
                "error": "Your account is inactive."
            }), 403

        secret_key = os.getenv("JWT_SECRET_KEY")

        if not secret_key:
            return jsonify({
                "error": "Authentication configuration is missing."
            }), 500

        token = jwt.encode(
            {
                "sub": str(user[0]),
                "role": user[4],
                "exp": datetime.now(timezone.utc) + timedelta(hours=8)
            },
            secret_key,
            algorithm="HS256"
        )

        return jsonify({
            "message": "Login successful.",
            "token": token,
            "user": {
                "id": user[0],
                "full_name": user[1],
                "email": user[2],
                "role": user[4]
            }
        }), 200

    finally:
        connection.close()
