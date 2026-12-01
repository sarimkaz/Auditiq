import pandas as pd
import numpy as np
from utils.excel_parser import detect_amount_column, detect_date_column, detect_vendor_column

def analyze_patterns(df: pd.DataFrame) -> dict:
    """
    Master function that runs all pattern
    analysis checks
    """
    amount_col = detect_amount_column(df)
    date_col = detect_date_column(df)
    vendor_col = detect_vendor_column(df)

    results = {}

    results['vendor_concentration'] = analyze_vendor_concentration(df, vendor_col, amount_col)
    results['monthly_trends'] = analyze_monthly_trends(df, date_col, amount_col)
    results['vendor_profiles'] = build_vendor_profiles(df, vendor_col, amount_col, date_col)
    results['anomaly_timeline'] = build_anomaly_timeline(df, date_col, amount_col)
    results['department_risk'] = analyze_department_risk(df, amount_col)

    return results


def analyze_vendor_concentration(
    df: pd.DataFrame,
    vendor_col: str,
    amount_col: str
) -> dict:
    """
    Checks if too much money is going
    to a single vendor — concentration risk
    """
    if vendor_col is None or amount_col is None:
        return {"status": "columns_not_found"}

    total_spend = df[amount_col].sum()
    vendor_spend = df.groupby(vendor_col)[amount_col].sum().sort_values(ascending=False)

    vendor_concentration = []
    for vendor, spend in vendor_spend.items():
        percentage = round((spend / total_spend) * 100, 1)
        risk = "HIGH" if percentage > 40 else "MEDIUM" if percentage > 20 else "LOW"
        vendor_concentration.append({
            "vendor": vendor,
            "total_spend": round(float(spend), 2),
            "percentage_of_total": percentage,
            "risk_level": risk
        })

    # Flag if top vendor > 40%
    top_vendor = vendor_concentration[0] if vendor_concentration else None
    is_concentrated = top_vendor and top_vendor['percentage_of_total'] > 40

    return {
        "status": "success",
        "total_spend": round(float(total_spend), 2),
        "vendor_breakdown": vendor_concentration,
        "concentration_risk": is_concentrated,
        "alert": f"Vendor '{top_vendor['vendor']}' receives {top_vendor['percentage_of_total']}% of total payments" if is_concentrated else None
    }


def analyze_monthly_trends(
    df: pd.DataFrame,
    date_col: str,
    amount_col: str
) -> dict:
    """
    Finds month end manipulation and
    unusual spikes in spending
    """
    if date_col is None or amount_col is None:
        return {"status": "columns_not_found"}

    df = df.copy()
    df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
    df = df.dropna(subset=[date_col])

    # Group by month
    df['month'] = df[date_col].dt.to_period('M')
    monthly = df.groupby('month')[amount_col].agg(['sum', 'count']).reset_index()
    monthly.columns = ['month', 'total_amount', 'transaction_count']
    monthly['month'] = monthly['month'].astype(str)

    # Detect spikes — month with > 2x average is suspicious
    avg_monthly = monthly['total_amount'].mean()
    monthly['is_spike'] = monthly['total_amount'] > avg_monthly * 2

    # Month end transactions (last 3 days of month)
    df['day'] = df[date_col].dt.day
    df['days_in_month'] = df[date_col].dt.days_in_month
    month_end_txns = df[df['day'] >= df['days_in_month'] - 2]
    month_end_amount = month_end_txns[amount_col].sum()
    month_end_percentage = round((month_end_amount / df[amount_col].sum()) * 100, 1)

    return {
        "status": "success",
        "monthly_breakdown": monthly.to_dict('records'),
        "average_monthly_spend": round(float(avg_monthly), 2),
        "spike_months": monthly[monthly['is_spike']]['month'].tolist(),
        "month_end_concentration": {
            "percentage": month_end_percentage,
            "is_suspicious": month_end_percentage > 30,
            "alert": f"{month_end_percentage}% of spend concentrated in last 3 days of month" if month_end_percentage > 30 else None
        }
    }


def build_vendor_profiles(
    df: pd.DataFrame,
    vendor_col: str,
    amount_col: str,
    date_col: str
) -> list:
    """
    Builds a risk profile card for
    every vendor in the dataset
    """
    if vendor_col is None or amount_col is None:
        return []

    profiles = []
    df = df.copy()

    if date_col:
        df[date_col] = pd.to_datetime(df[date_col], errors='coerce')

    for vendor in df[vendor_col].unique():
        vendor_df = df[df[vendor_col] == vendor]

        total_paid = vendor_df[amount_col].sum()
        txn_count = len(vendor_df)
        avg_txn = vendor_df[amount_col].mean()

        # Round number percentage
        round_count = vendor_df[amount_col].apply(
            lambda x: float(x) % 1000 == 0 and float(x) >= 10000
        ).sum()
        round_pct = round((round_count / txn_count) * 100, 1) if txn_count > 0 else 0

        # Weekend transaction percentage
        weekend_pct = 0
        if date_col:
            weekend_count = vendor_df[date_col].apply(
                lambda x: x.weekday() >= 5 if pd.notna(x) else False
            ).sum()
            weekend_pct = round((weekend_count / txn_count) * 100, 1)

        # Calculate vendor risk score
        risk_score = 0
        if txn_count <= 2:
            risk_score += 30
        if round_pct > 50:
            risk_score += 30
        if weekend_pct > 30:
            risk_score += 20
        if total_paid > df[amount_col].mean() * 5:
            risk_score += 20

        risk_level = "HIGH" if risk_score >= 60 else "MEDIUM" if risk_score >= 30 else "LOW"

        profiles.append({
            "vendor": str(vendor),
            "total_paid": round(float(total_paid), 2),
            "transaction_count": int(txn_count),
            "average_transaction": round(float(avg_txn), 2),
            "round_number_percentage": round_pct,
            "weekend_transaction_percentage": weekend_pct,
            "risk_score": risk_score,
            "risk_level": risk_level
        })

    # Sort by risk score descending
    profiles.sort(key=lambda x: x['risk_score'], reverse=True)
    return profiles


def build_anomaly_timeline(
    df: pd.DataFrame,
    date_col: str,
    amount_col: str
) -> list:
    """
    Builds day by day timeline showing
    when anomalies cluster
    Used for the fraud heatmap
    """
    if date_col is None or amount_col is None:
        return []

    df = df.copy()
    df[date_col] = pd.to_datetime(df[date_col], errors='coerce')
    df = df.dropna(subset=[date_col])

    daily = df.groupby(df[date_col].dt.date).agg(
        total_amount=(amount_col, 'sum'),
        transaction_count=(amount_col, 'count')
    ).reset_index()

    daily.columns = ['date', 'total_amount', 'transaction_count']

    avg_daily = daily['total_amount'].mean()

    timeline = []
    for _, row in daily.iterrows():
        risk_intensity = min(4, int(row['total_amount'] / avg_daily * 2))
        timeline.append({
            "date": str(row['date']),
            "total_amount": round(float(row['total_amount']), 2),
            "transaction_count": int(row['transaction_count']),
            "risk_intensity": risk_intensity
        })

    return timeline


def analyze_department_risk(
    df: pd.DataFrame,
    amount_col: str
) -> dict:
    """
    Finds which department has highest
    concentration of suspicious transactions
    """
    dept_col = None
    for col in df.columns:
        if 'dept' in col.lower() or 'department' in col.lower() or 'division' in col.lower():
            dept_col = col
            break

    if dept_col is None or amount_col is None:
        return {"status": "department_column_not_found"}

    dept_spend = df.groupby(dept_col)[amount_col].agg(['sum', 'count']).reset_index()
    dept_spend.columns = [dept_col, 'total_spend', 'transaction_count']
    dept_spend['avg_transaction'] = dept_spend['total_spend'] / dept_spend['transaction_count']
    dept_spend = dept_spend.sort_values('total_spend', ascending=False)

    return {
        "status": "success",
        "department_breakdown": dept_spend.to_dict('records')
    }