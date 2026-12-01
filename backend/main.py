from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from google import genai
import pandas as pd
import shutil
import os
import json
import math
from datetime import date, datetime
from dotenv import load_dotenv
from pydantic import BaseModel

# Internal Module Imports
from utils.excel_parser import parse_file
from utils.benfords_law import analyze_benfords_law
from agents.anomaly_detector import detect_anomalies
from agents.pattern_analyzer import analyze_patterns
from agents.risk_scorer import score_risks
from agents.memo_writer import generate_memo
from utils.db import save_audit_report, get_all_reports_summary, get_report_by_filename
from utils.pdf_generator import generate_audit_pdf

# RAG Module Imports
from rag.query_standards import answer_copilot_question

load_dotenv()

app = FastAPI(title="AuditIQ API")

# Helper function to convert NumPy types and handle NaN/Inf for JSON compliance
def sanitize_data(obj):
    if isinstance(obj, dict):
        return {k: sanitize_data(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [sanitize_data(v) for v in obj]
    elif isinstance(obj, (datetime, date, pd.Timestamp)):
        return obj.isoformat()
    # Check for NumPy types (bool_, int64, etc.)
    elif hasattr(obj, "item"): 
        val = obj.item()
        if isinstance(val, float) and (math.isnan(val) or math.isinf(val)):
            return None
        return val
    # Check for standard Python floats that are NaN or Inf
    elif isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
        return None
    return obj

# Allow React frontend to talk to backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Single Gemini client for whole app
gemini_client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


# Pydantic Schemas for API Requests
class CopilotQuery(BaseModel):
    question: str


@app.get("/")
def root():
    return {"message": "AuditIQ Backend Running"}


@app.post("/analyze")
async def analyze_file(file: UploadFile = File(...)):
    """
    Master endpoint — takes uploaded file,
    runs all agents, returns complete analysis,
    and automatically saves the result to SQLite history.
    """

    # Step 1 — Save uploaded file
    file_path = f"{UPLOAD_DIR}/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Step 2 — Parse file
    parsed = parse_file(file_path)
    if parsed["status"] == "error":
        raise HTTPException(status_code=400, detail=parsed["message"])

    df = parsed["dataframe"]

    # Step 3 — Benford's Law
    amount_col = None
    for col in df.columns:
        if any(k in col.lower() for k in ['amount', 'value', 'total', 'debit', 'credit']):
            amount_col = col
            break

    benfords = {}
    if amount_col:
        benfords = analyze_benfords_law(df, amount_col)

    # Step 4 — Anomaly Detection
    anomalies = detect_anomalies(df)

    # Step 5 — Pattern Analysis
    patterns = analyze_patterns(df)

    # Step 6 — Risk Scoring
    scored = score_risks(
        anomalies["flags"],
        patterns
    )

    # Step 7 — Generate Memo
    memo = generate_memo(
        scored_flags=scored["scored_flags"],
        patterns=patterns,
        summary=scored["summary"],
        filename=file.filename
    )

    # Clean up uploaded file
    if os.path.exists(file_path):
        os.remove(file_path)

    # Prepare final result dictionary
    result = {
        "status": "success",
        "file_info": {
            "filename": file.filename,
            "total_rows": parsed["total_rows"],
            "columns": parsed["columns"],
            "quality_score": parsed["quality_score"]
        },
        "benfords_analysis": benfords,
        "anomalies": anomalies,
        "patterns": patterns,
        "risk_summary": scored["summary"],
        "scored_flags": scored["scored_flags"],
        "top_priorities": scored["top_priorities"],
        "audit_memo": memo
    }

    # IMPORTANT: Sanitize everything before returning to frontend
    sanitized_output = sanitize_data(result)

    # SAVE AUDIT RESULT TO SQLITE DATABASE
    save_audit_report(file.filename, sanitized_output)

    return sanitized_output


@app.post("/query")
async def audit_copilot(payload: dict):
    from openai import OpenAI
    
    question = payload.get("question", "")
    data_summary = payload.get("data_summary", "")

    if not question:
        raise HTTPException(status_code=400, detail="Question is required")

    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {
                "role": "system",
                "content": "You are AuditIQ Copilot — an AI assistant for auditors. Answer concisely under 150 words."
            },
            {
                "role": "user", 
                "content": f"Audit data:\n{data_summary}\n\nQuestion: {question}"
            }
        ],
        max_tokens=300
    )
    return {"answer": response.choices[0].message.content}


@app.post("/copilot/ask")
def ask_copilot_rag(payload: CopilotQuery):
    """
    RAG Endpoint: Answers audit and compliance questions 
    grounded in ChromaDB (ISA 240, ISA 315, and CARO 2020 standards).
    """
    answer = answer_copilot_question(payload.question)
    return {
        "question": payload.question, 
        "answer": answer
    }


@app.get("/history")
def get_audit_history():
    """Returns a list of all past audits for the frontend sidebar/dropdown."""
    return {"history": get_all_reports_summary()}


@app.get("/history/{filename}")
def load_saved_audit(filename: str):
    """Retrieves full analysis JSON from SQLite by filename without re-uploading."""
    report = get_report_by_filename(filename)
    if not report:
        raise HTTPException(status_code=404, detail="Audit report not found")
    return report


@app.get("/export/pdf/{filename}")
def export_audit_pdf(filename: str):
    """Retrieves saved audit data from SQLite and generates a downloadable PDF report."""
    report = get_report_by_filename(filename)
    if not report:
        raise HTTPException(status_code=404, detail="Audit report not found")
    
    pdf_bytes = generate_audit_pdf(report)
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename=AuditIQ_Report_{filename}.pdf"
        }
    )