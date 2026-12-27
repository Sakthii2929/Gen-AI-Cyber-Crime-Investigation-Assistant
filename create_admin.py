
import getpass
from werkzeug.security import generate_password_hash
from backend.db import get_db_connection


def create_admin():
    print("=== Create Admin Account ===")

    full_name = input("Enter admin name: ").strip()
    email = input("Enter admin email: ").strip().lower()
    password = getpass.getpass("Enter admin password: ")
    confirm_password = getpass.getpass("Confirm admin password: ")

    if not full_name or not email or not password:
        print("All fields are required.")
        return

    if password != confirm_password:
        print("Passwords do not match.")
        return

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    if not any(c.isupper() for c in password):
        print("Password needs an uppercase letter.")
        return

    if not any(c.islower() for c in password):
        print("Password needs a lowercase letter.")
        return

    if not any(c.isdigit() for c in password):
        print("Password needs a number.")
        return

    if not any(c in "!@#$%^&*()-_=+[]{};:,.?/|" for c in password):
        print("Password needs a special character.")
        return

    connection = get_db_connection()

    if connection is None:
        print("Database connection failed.")
        return

    try:
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM users WHERE email = %s",
                (email,)
            )

            if cursor.fetchone():
                print("An account with this email already exists.")
                return

            password_hash = generate_password_hash(password)

            cursor.execute(
                """
                INSERT INTO users (full_name, email, password_hash, role)
                VALUES (%s, %s, %s, 'admin')
                """,
                (full_name, email, password_hash)
            )

        connection.commit()
        print("Admin account created successfully!")

    except Exception:
        connection.rollback()
        print("Unable to create Admin account.")

    finally:
        connection.close()


if __name__ == "__main__":
    create_admin()
