import io
import re
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def clean_markdown(text: str) -> str:
    """Converts basic markdown bold/italic formatting to ReportLab HTML-like tags."""
    if not text:
        return ""
    # Convert bold **text** to <b>text</b>
    text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
    # Convert italic *text* to <i>text</i>
    text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
    # Replace newlines with break tags for paragraph flow
    text = text.replace('\n', '<br/>')
    return text


def generate_audit_pdf(audit_data: dict) -> bytes:
    """
    Generates a professional executive PDF report from an audit_data JSON dictionary.
    Returns raw PDF bytes suitable for FastAPI StreamingResponse or Response.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()

    # Color Palette
    PRIMARY_COLOR = colors.HexColor("#0f172a")    # Slate 900
    ACCENT_COLOR = colors.HexColor("#16a34a")     # Green 600
    CRITICAL_COLOR = colors.HexColor("#dc2626")   # Red 600
    BG_LIGHT = colors.HexColor("#f8fafc")         # Slate 50
    TEXT_MUTED = colors.HexColor("#64748b")       # Slate 500

    # Paragraph Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=22,
        leading=26,
        textColor=PRIMARY_COLOR,
        fontName='Helvetica-Bold'
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=TEXT_MUTED,
        fontName='Helvetica'
    )

    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontSize=14,
        leading=18,
        textColor=PRIMARY_COLOR,
        fontName='Helvetica-Bold',
        spaceBefore=12,
        spaceAfter=6
    )

    body_style = ParagraphStyle(
        'BodyDark',
        parent=styles['BodyText'],
        fontSize=9.5,
        leading=14,
        textColor=colors.HexColor("#1e293b"),
        fontName='Helvetica'
    )

    story = []

    # 1. Header Banner
    story.append(Paragraph("AuditIQ Executive Audit Report", title_style))
    story.append(Paragraph("AI-Powered Financial Anomaly & Compliance Assessment", subtitle_style))
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_COLOR, spaceAfter=15))

    # 2. Executive Summary Metrics Table
    file_info = audit_data.get("file_info", {})
    summary = audit_data.get("risk_summary", {})
    
    filename = file_info.get("filename", "N/A")
    total_rows = file_info.get("total_rows", 0)
    total_flags = summary.get("total_flags", 0)
    exposure = summary.get("exposure_formatted", "₹0")
    overall_risk = summary.get("overall_risk", "UNKNOWN")

    summary_table_data = [
        [
            Paragraph(f"<b>File Name:</b> {filename}", body_style),
            Paragraph(f"<b>Total Rows:</b> {total_rows}", body_style)
        ],
        [
            Paragraph(f"<b>Total Exceptions:</b> {total_flags}", body_style),
            Paragraph(f"<b>Total Exposure:</b> {exposure}", body_style)
        ],
        [
            Paragraph(f"<b>Overall Risk:</b> <font color='{CRITICAL_COLOR.hexval()}'><b>{overall_risk}</b></font>", body_style),
            Paragraph(f"<b>Quality Score:</b> {file_info.get('quality_score', 100)}%", body_style)
        ]
    ]

    summary_table = Table(summary_table_data, colWidths=[270, 270])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), BG_LIGHT),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#e2e8f0")),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    
    story.append(summary_table)
    story.append(Spacer(1, 15))

    # 3. Audit Exception Memo Section
    story.append(Paragraph("📄 Audit Exception Memo", section_heading))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=10))

    raw_memo = audit_data.get("audit_memo", "No memo generated.")
    formatted_memo = clean_markdown(raw_memo)
    
    story.append(Paragraph(formatted_memo, body_style))
    story.append(Spacer(1, 15))

    # 4. Top Priority Findings Table
    top_priorities = audit_data.get("top_priorities", [])
    if top_priorities:
        story.append(Paragraph("🚨 Top Priority Exceptions", section_heading))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#cbd5e1"), spaceAfter=10))

        table_header = ["Type", "Risk", "Description", "Fraud Indicator"]
        table_rows = [[
            Paragraph(f"<b>{h}</b>", ParagraphStyle('TH', parent=body_style, textColor=colors.white))
            for h in table_header
        ]]

        for flag in top_priorities:
            risk_color = CRITICAL_COLOR.hexval() if flag.get("final_risk") == "HIGH" else "#d97706"
            table_rows.append([
                Paragraph(str(flag.get("type", "Anomaly")), body_style),
                Paragraph(f"<font color='{risk_color}'><b>{flag.get('final_risk', 'MED')}</b></font>", body_style),
                Paragraph(str(flag.get("description", "")), body_style),
                Paragraph(str(flag.get("fraud_indicator", "")), body_style)
            ])

        findings_table = Table(table_rows, colWidths=[110, 50, 190, 190])
        findings_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), PRIMARY_COLOR),
            ('PADDING', (0, 0), (-1, -1), 6),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, BG_LIGHT])
        ]))

        story.append(findings_table)

    # Build Document
    doc.build(story)
    
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes