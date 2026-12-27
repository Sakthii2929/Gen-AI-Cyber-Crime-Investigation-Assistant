from db import get_db_connection

connection = get_db_connection()

if connection:
    print("Database connected successfully!")

    cursor = connection.cursor()
    cursor.execute("SELECT current_database();")

    database_name = cursor.fetchone()[0]
    print("Connected Database:", database_name)

    cursor.close()
    connection.close()
else:
    print("Database connection failed!")