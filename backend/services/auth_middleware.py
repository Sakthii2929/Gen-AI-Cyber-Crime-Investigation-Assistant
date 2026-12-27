
import os
import jwt

from functools import wraps
from flask import request, jsonify, g
from db import get_db_connection


def token_required(function):

    @wraps(function)
    def decorated(*args, **kwargs):

        auth_header = request.headers.get("Authorization")

        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({
                "error": "Authentication token is required."
            }), 401

        token = auth_header.split(" ", 1)[1]

        try:
            secret_key = os.getenv("JWT_SECRET_KEY")

            if not secret_key:
                return jsonify({
                    "error": "Authentication configuration is missing."
                }), 500

            payload = jwt.decode(
                token,
                secret_key,
                algorithms=["HS256"]
            )

            user_id = int(payload["sub"])

        except jwt.ExpiredSignatureError:
            return jsonify({
                "error": "Your login session has expired. Please log in again."
            }), 401

        except (jwt.InvalidTokenError, KeyError, ValueError, TypeError):
            return jsonify({
                "error": "Invalid authentication token."
            }), 401

        connection = get_db_connection()

        if connection is None:
            return jsonify({
                "error": "Database connection failed."
            }), 500

        try:
            with connection.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT id, full_name, email, role, is_active
                    FROM users
                    WHERE id = %s
                    """,
                    (user_id,)
                )

                user = cursor.fetchone()

        finally:
            connection.close()

        if not user or not user[4]:
            return jsonify({
                "error": "User account is unavailable."
            }), 403

        g.current_user = {
            "id": user[0],
            "full_name": user[1],
            "email": user[2],
            "role": user[3]
        }

        return function(*args, **kwargs)

    return decorated


def role_required(*allowed_roles):

    def decorator(function):

        @wraps(function)
        @token_required
        def decorated(*args, **kwargs):

            if g.current_user["role"] not in allowed_roles:
                return jsonify({
                    "error": "You do not have permission to access this resource."
                }), 403

            return function(*args, **kwargs)

        return decorated

    return decorator
