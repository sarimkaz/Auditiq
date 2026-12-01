import sqlite3
import json
import pandas as pd
from datetime import date, datetime
from pathlib import Path

DB_PATH = Path(__file__).parent.parent / "auditiq.db"

def json_serializer(obj):
    """Custom serializer for objects that standard json.dumps cannot handle."""
    if isinstance(obj, (datetime, date, pd.Timestamp)):
        return obj.isoformat()
    if hasattr(obj, "item"):  # Handle NumPy scalar types
        return obj.item()
    raise TypeError(f"Type {type(obj)} not serializable")


def init_db():
    """Initializes the SQLite database and creates the reports table if it doesn't exist."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS audit_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            overall_risk TEXT,
            total_flags INTEGER,
            total_exposure TEXT,
            full_data TEXT
        )
    """)
    conn.commit()
    conn.close()


def save_audit_report(filename: str, report_dict: dict):
    """Saves or updates an audit report in SQLite safely."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    summary = report_dict.get("risk_summary", {})
    top_priorities = report_dict.get("top_priorities", [])
    overall_risk = top_priorities[0].get("final_risk", "UNKNOWN") if top_priorities else "UNKNOWN"
    
    # Use custom json_serializer to prevent Timestamp / Datetime serialization crashes
    serialized_data = json.dumps(report_dict, default=json_serializer)

    cursor.execute("""
        INSERT OR REPLACE INTO audit_reports (filename, overall_risk, total_flags, total_exposure, full_data)
        VALUES (?, ?, ?, ?, ?)
    """, (
        filename,
        overall_risk,
        summary.get("total_flags", 0),
        summary.get("exposure_formatted", "₹0"),
        serialized_data
    ))
    conn.commit()
    conn.close()


def get_all_reports_summary():
    """Fetches a lightweight list of past audit reports for dropdowns/sidebars."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, filename, created_at, overall_risk, total_flags, total_exposure 
        FROM audit_reports 
        ORDER BY created_at DESC
    """)
    rows = cursor.fetchall()
    conn.close()
    
    return [
        {
            "id": r[0],
            "filename": r[1],
            "created_at": r[2],
            "overall_risk": r[3],
            "total_flags": r[4],
            "total_exposure": r[5]
        }
        for r in rows
    ]


def get_report_by_filename(filename: str):
    """Retrieves the full JSON payload for a previously saved audit report."""
    init_db()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT full_data FROM audit_reports WHERE filename = ?", (filename,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return json.loads(row[0])
    return None