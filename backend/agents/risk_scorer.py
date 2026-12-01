import pandas as pd

def score_risks(flags: list, patterns: dict) -> dict:
    """
    Takes all flags and patterns,
    assigns final risk scores and
    calculates total financial exposure
    """

    scored_flags = []
    total_exposure = 0

    for flag in flags:
        scored = score_single_flag(flag)
        scored_flags.append(scored)

        # Add to exposure if HIGH or MEDIUM
        if scored['final_risk'] in ['HIGH', 'MEDIUM']:
            try:
                amount = extract_amount(flag['row_data'])
                total_exposure += amount
            except:
                pass

    # Sort by priority — HIGH first
    scored_flags.sort(
        key=lambda x: {'HIGH': 0, 'MEDIUM': 1, 'LOW': 2}[x['final_risk']]
    )

    # Top 3 to investigate first
    top_priorities = scored_flags[:3]

    # Summary counts
    high_count = sum(1 for f in scored_flags if f['final_risk'] == 'HIGH')
    medium_count = sum(1 for f in scored_flags if f['final_risk'] == 'MEDIUM')
    low_count = sum(1 for f in scored_flags if f['final_risk'] == 'LOW')

    return {
        "scored_flags": scored_flags,
        "summary": {
            "total_flags": len(scored_flags),
            "high_risk": high_count,
            "medium_risk": medium_count,
            "low_risk": low_count,
            "total_exposure": round(total_exposure, 2),
            "exposure_formatted": format_currency(total_exposure)
        },
        "top_priorities": top_priorities,
        "overall_risk": calculate_overall_risk(high_count, medium_count, low_count)
    }


def score_single_flag(flag: dict) -> dict:
    """
    Scores a single flag based on
    type and severity
    """
    # Base scores per type
    type_scores = {
        "Duplicate Invoice": 90,
        "Threshold Splitting": 85,
        "New Vendor Large Payment": 80,
        "Round Number Transaction": 60,
        "Weekend Transaction": 55,
        "Public Holiday Transaction": 60,
        "Missing PO Number": 40
    }

    flag_type = flag.get('type', '')
    base_score = type_scores.get(flag_type, 50)

    # Adjust based on amount if available
    try:
        amount = extract_amount(flag['row_data'])
        if amount > 100000:
            base_score = min(100, base_score + 10)
        elif amount > 500000:
            base_score = min(100, base_score + 20)
    except:
        pass

    # Final risk level
    if base_score >= 75:
        final_risk = "HIGH"
    elif base_score >= 50:
        final_risk = "MEDIUM"
    else:
        final_risk = "LOW"

    return {
        **flag,
        "risk_score": base_score,
        "final_risk": final_risk,
        "investigation_priority": get_priority_text(final_risk)
    }


def extract_amount(row_data: dict) -> float:
    """
    Extracts amount value from row data
    """
    amount_keywords = ['amount', 'value', 'total', 'debit', 'credit', 'price']
    for key, value in row_data.items():
        for keyword in amount_keywords:
            if keyword in key.lower():
                return float(value)
    return 0


def format_currency(amount: float) -> str:
    """
    Formats amount in Indian currency style
    """
    if amount >= 10000000:
        return f"₹{amount/10000000:.1f} Cr"
    elif amount >= 100000:
        return f"₹{amount/100000:.1f} L"
    elif amount >= 1000:
        return f"₹{amount/1000:.1f}K"
    else:
        return f"₹{amount:.0f}"


def get_priority_text(risk: str) -> str:
    if risk == "HIGH":
        return "Investigate Immediately"
    elif risk == "MEDIUM":
        return "Review Within 48 Hours"
    else:
        return "Review During Regular Audit"


def calculate_overall_risk(
    high: int,
    medium: int,
    low: int
) -> str:
    """
    Calculates overall audit risk level
    """
    if high >= 5:
        return "CRITICAL"
    elif high >= 2:
        return "HIGH"
    elif medium >= 5:
        return "MEDIUM"
    else:
        return "LOW"