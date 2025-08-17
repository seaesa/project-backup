import pyodbc
from typing import Optional

def get_connection():
    """Kết nối đến SQL Server với connection pooling"""
    try:
        conn = pyodbc.connect(
            "DRIVER={ODBC Driver 17 for SQL Server};"

            "SERVER=localhost;"
            "DATABASE=CIMS_Cinema3;"
            "UID=sa;PWD=12345;"
            "Connection Timeout=30;"
        )
        return conn
    except Exception as e:
        raise Exception(f"Database connection failed: {str(e)}")