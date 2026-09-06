from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse, FileResponse
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.models import Transaction, AuditLog
import csv
import io
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
import tempfile
import uuid
import datetime

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/csv")
def export_csv(db: Session = Depends(get_db)):
    txns = db.query(Transaction).order_by(Transaction.timestamp.desc()).all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Headers
    writer.writerow([
        "Transaction ID", "Customer ID", "Customer Name", "Amount", "Currency",
        "Timestamp", "Merchant", "Category", "Status", "Payment Method",
        "City", "Country", "Risk Score", "Classification"
    ])
    
    for t in txns:
        writer.writerow([
            t.id, t.customer_id, t.customer_name, t.amount, t.currency,
            t.timestamp.isoformat(), t.merchant, t.category, t.status, t.payment_method,
            t.location_city, t.location_country, t.risk_score, t.classification
        ])
    
    output.seek(0)
    
    # Create audit log entry
    audit = AuditLog(
        id=f"LOG-{uuid.uuid4().hex[:3].upper()}",
        timestamp=datetime.datetime.utcnow(),
        user_id="USR-MERCER",
        user_name="Agent Alex Mercer",
        user_role="Compliance Officer",
        action="COMPLIANCE_REPORT_EXPORT",
        category="EXPORT",
        details="Exported transactions ledger as CSV file.",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode("utf-8")),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=transactions_export.csv"}
    )

@router.get("/excel")
def export_excel(db: Session = Depends(get_db)):
    txns = db.query(Transaction).order_by(Transaction.timestamp.desc()).all()
    
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Transactions Ledger"
    
    # Style configuration
    header_font = Font(name="Arial", size=11, bold=True, color="FFFFFF")
    header_fill = PatternFill(start_color="3B82F6", end_color="3B82F6", fill_type="solid")
    center_align = Alignment(horizontal="center", vertical="center")
    
    headers = [
        "Transaction ID", "Customer ID", "Customer Name", "Amount", "Currency",
        "Timestamp", "Merchant", "Category", "Status", "Payment Method",
        "City", "Risk Score", "Classification"
    ]
    
    ws.append(headers)
    for col_num, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col_num)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = center_align
        
    for t in txns:
        ws.append([
            t.id, t.customer_id, t.customer_name, t.amount, t.currency,
            t.timestamp.isoformat(), t.merchant, t.category, t.status, t.payment_method,
            t.location_city, t.risk_score, t.classification
        ])
        
    # Auto-adjust column widths
    for col in ws.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        ws.column_dimensions[col[0].column_letter].width = max(max_len + 3, 12)
        
    file_stream = io.BytesIO()
    wb.save(file_stream)
    file_stream.seek(0)
    
    # Create audit log entry
    audit = AuditLog(
        id=f"LOG-{uuid.uuid4().hex[:3].upper()}",
        timestamp=datetime.datetime.utcnow(),
        user_id="USR-MERCER",
        user_name="Agent Alex Mercer",
        user_role="Compliance Officer",
        action="COMPLIANCE_REPORT_EXPORT",
        category="EXPORT",
        details="Exported transactions ledger as Excel workbook.",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return StreamingResponse(
        file_stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=transactions_export.xlsx"}
    )

@router.get("/pdf")
def export_pdf(db: Session = Depends(get_db)):
    txns = db.query(Transaction).order_by(Transaction.timestamp.desc()).limit(15).all()
    
    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".pdf")
    doc = SimpleDocTemplate(temp_file.name, pagesize=letter, rightMargin=30, leftMargin=30, topMargin=30, bottomMargin=30)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        textColor=colors.HexColor('#0F172A'),
        spaceAfter=15
    )
    
    story = []
    story.append(Paragraph("FORTRESS AUDIT LEDGER & RISK REPORT", title_style))
    story.append(Paragraph(f"Generated On: {datetime.datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S UTC')}", styles['Normal']))
    story.append(Spacer(1, 15))
    
    # Table data
    data = [["TXN ID", "Customer", "Amount", "Merchant", "Risk Score", "Status"]]
    for t in txns:
        data.append([
            t.id,
            t.customer_name[:15],
            f"{t.amount:.2f} {t.currency}",
            t.merchant[:15],
            str(t.risk_score),
            t.status
        ])
        
    t_style = TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#3B82F6')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#F8FAFC')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#E2E8F0')),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ])
    
    report_table = Table(data, style=t_style)
    story.append(report_table)
    
    doc.build(story)
    
    # Create audit log entry
    audit = AuditLog(
        id=f"LOG-{uuid.uuid4().hex[:3].upper()}",
        timestamp=datetime.datetime.utcnow(),
        user_id="USR-MERCER",
        user_name="Agent Alex Mercer",
        user_role="Compliance Officer",
        action="COMPLIANCE_REPORT_EXPORT",
        category="EXPORT",
        details="Generated Weekly Compliance PDF Report.",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    
    return FileResponse(
        temp_file.name,
        media_type="application/pdf",
        filename="Weekly_Fraud_Audit_Report.pdf"
    )
