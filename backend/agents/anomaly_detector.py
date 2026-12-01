import pandas as pd
import numpy as np
from utils.excel_parser import detect_amount_column, detect_date_column, detect_vendor_column

def detect_anomalies(df: pd.DataFrame) -> dict:
    """
    Master function that runs all anomaly
    detection checks and returns flagged list
    """
    flags = []

    # Auto detect columns
    amount_col = detect_amount_column(df)
    date_col = detect_date_column(df)
    vendor_col = detect_vendor_column(df)

    # Run all checks
    flags += check_duplicate_invoices(df)
    flags += check_round_numbers(df, amount_col)
    flags += check_threshold_splitting(df, amount_col, vendor_col)
    flags += check_weekend_transactions(df, date_col, amount_col)
    flags += check_new_vendor_large_payments(df, vendor_col, amount_col)
    flags += check_missing_po(df)

    # Add index to each flag
    for i, flag in enumerate(flags):
        flag['flag_id'] = f"FLAG-{str(i+1).zfill(3)}"

    return {
        "total_flags": len(flags),
        "flags": flags,
        "columns_detected": {
            "amount": amount_col,
            "date": date_col,
            "vendor": vendor_col
        }
    }


def check_duplicate_invoices(df: pd.DataFrame) -> list:
    """
    Finds duplicate invoice numbers
    Same invoice paid twice = fraud
    """
    flags = []

    # Look for invoice column
    invoice_col = None
    for col in df.columns:
        if 'invoice' in col.lower() or 'inv' in col.lower():
            invoice_col = col
            break

    if invoice_col is None:
        return flags

    # Find duplicates
    duplicates = df[df.duplicated(subset=[invoice_col], keep=False)]

    for _, row in duplicates.iterrows():
        flags.append({
            "type": "Duplicate Invoice",
            "severity": "HIGH",
            "description": f"Invoice {row[invoice_col]} appears multiple times",
            "row_data": row.to_dict(),
            "fraud_indicator": "Same invoice paid more than once — possible double payment fraud"
        })

    return flags


def check_round_numbers(df: pd.DataFrame, amount_col: str) -> list:
    """
    Finds suspiciously round number transactions
    Real transactions rarely end in exactly 000
    """
    flags = []

    if amount_col is None:
        return flags

    amounts = df[amount_col].dropna()

    for idx, amount in amounts.items():
        try:
            amount = float(amount)
            # Check if divisible by 1000 and above 10000
            if amount >= 10000 and amount % 1000 == 0:
                flags.append({
                    "type": "Round Number Transaction",
                    "severity": "MEDIUM",
                    "description": f"Suspiciously round amount: {amount}",
                    "row_data": df.loc[idx].to_dict(),
                    "fraud_indicator": "Round numbers suggest fabricated invoices — real transactions rarely end in exactly 000"
                })
        except:
            pass

    return flags


def check_threshold_splitting(
    df: pd.DataFrame,
    amount_col: str,
    vendor_col: str,
    threshold: float = 50000
) -> list:
    """
    Finds transactions just below approval threshold
    e.g. ₹49,500 when limit is ₹50,000
    Classic fraud to avoid manager approval
    """
    flags = []

    if amount_col is None:
        return flags

    # Within 5% below threshold
    lower_bound = threshold * 0.95

    suspicious = df[
        (df[amount_col] >= lower_bound) &
        (df[amount_col] < threshold)
    ]

    for _, row in suspicious.iterrows():
        flags.append({
            "type": "Threshold Splitting",
            "severity": "HIGH",
            "description": f"Amount {row[amount_col]} is just below approval threshold of {threshold}",
            "row_data": row.to_dict(),
            "fraud_indicator": f"Transaction just below ₹{threshold} approval limit — possible intentional splitting to avoid authorization"
        })

    return flags


def check_weekend_transactions(
    df: pd.DataFrame,
    date_col: str,
    amount_col: str
) -> list:
    """
    Finds transactions posted on weekends
    or public holidays — major red flag
    """
    flags = []

    if date_col is None:
        return flags

    # Basic Indian public holidays
    public_holidays = [
        '2024-01-26',  # Republic Day
        '2024-08-15',  # Independence Day
        '2024-10-02',  # Gandhi Jayanti
        '2024-10-12',  # Dussehra
        '2024-11-01',  # Diwali
        '2024-11-15',  # Diwali
        '2024-12-25',  # Christmas
        '2025-01-26',
        '2025-08-15',
    ]
    holidays = pd.to_datetime(public_holidays)

    dates = pd.to_datetime(df[date_col], errors='coerce')

    for idx, date in dates.items():
        if pd.isna(date):
            continue

        is_weekend = date.weekday() >= 5  # 5=Sat, 6=Sun
        is_holiday = date in holidays

        if is_weekend or is_holiday:
            day_type = "Weekend" if is_weekend else "Public Holiday"
            amount = df.loc[idx, amount_col] if amount_col else "N/A"

            flags.append({
                "type": f"{day_type} Transaction",
                "severity": "MEDIUM",
                "description": f"Transaction of {amount} posted on {day_type} ({date.strftime('%Y-%m-%d')})",
                "row_data": df.loc[idx].to_dict(),
                "fraud_indicator": f"Legitimate transactions rarely occur on {day_type}s — possible unauthorized posting"
            })

    return flags


def check_new_vendor_large_payments(
    df: pd.DataFrame,
    vendor_col: str,
    amount_col: str
) -> list:
    """
    Finds new vendors who immediately
    received large payments — ghost vendor signal
    """
    flags = []

    if vendor_col is None or amount_col is None:
        return flags

    # Count transactions per vendor
    vendor_counts = df[vendor_col].value_counts()

    # Vendors with only 1-2 transactions
    new_vendors = vendor_counts[vendor_counts <= 2].index

    # Check if those vendors got large amounts
    avg_amount = df[amount_col].mean()

    for vendor in new_vendors:
        vendor_txns = df[df[vendor_col] == vendor]
        total_paid = vendor_txns[amount_col].sum()

        # If paid more than 2x average — suspicious
        if total_paid > avg_amount * 2:
            flags.append({
                "type": "New Vendor Large Payment",
                "severity": "HIGH",
                "description": f"New vendor '{vendor}' received {total_paid} in only {len(vendor_txns)} transaction(s)",
                "row_data": vendor_txns.iloc[0].to_dict(),
                "fraud_indicator": "New vendors with large immediate payments are a classic ghost vendor indicator"
            })

    return flags


def check_missing_po(df: pd.DataFrame) -> list:
    """
    Finds transactions with missing
    Purchase Order numbers
    """
    flags = []

    # Look for PO column
    po_col = None
    for col in df.columns:
        if 'po' in col.lower() or 'purchase_order' in col.lower() or 'order' in col.lower():
            po_col = col
            break

    if po_col is None:
        return flags

    missing_po = df[df[po_col].isna() | (df[po_col] == '')]

    for _, row in missing_po.iterrows():
        flags.append({
            "type": "Missing PO Number",
            "severity": "LOW",
            "description": "Transaction has no Purchase Order reference",
            "row_data": row.to_dict(),
            "fraud_indicator": "Payments without PO numbers bypass standard procurement controls"
        })

    return flags