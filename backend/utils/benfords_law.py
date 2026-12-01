import pandas as pd
import numpy as np

# Expected Benford's Law percentages
# for first digits 1-9
BENFORDS_EXPECTED = {
    1: 30.1,
    2: 17.6,
    3: 12.5,
    4: 9.7,
    5: 7.9,
    6: 6.7,
    7: 5.8,
    8: 5.1,
    9: 4.6
}


def get_first_digit(number: float) -> int:
    """
    Extracts first significant digit from a number
    e.g. 47832 → 4, 0.0234 → 2
    """
    try:
        # Remove sign, convert to string
        num_str = str(abs(float(number)))
        # Remove decimal point and leading zeros
        num_str = num_str.replace('.', '').lstrip('0')
        if num_str:
            return int(num_str[0])
        return None
    except:
        return None


def analyze_benfords_law(df: pd.DataFrame, amount_col: str) -> dict:
    """
    Runs Benford's Law analysis on amount column
    Returns expected vs actual distribution
    and fraud risk assessment
    """
    # Get all amounts, drop nulls, keep positive
    amounts = df[amount_col].dropna()
    amounts = amounts[amounts > 0]

    if len(amounts) < 100:
        return {
            "status": "insufficient_data",
            "message": "Need at least 100 transactions for Benford's analysis"
        }

    # Get first digits
    first_digits = amounts.apply(get_first_digit).dropna()
    first_digits = first_digits[first_digits.between(1, 9)]

    total = len(first_digits)

    # Calculate actual percentages
    actual = {}
    for digit in range(1, 10):
        count = (first_digits == digit).sum()
        actual[digit] = round((count / total) * 100, 1)

    # Calculate deviation from expected
    deviations = {}
    for digit in range(1, 10):
        deviations[digit] = round(actual[digit] - BENFORDS_EXPECTED[digit], 1)

    # Find suspicious digits (deviation > 5%)
    suspicious_digits = {
        k: v for k, v in deviations.items() if abs(v) > 5
    }

    # Overall fraud risk based on deviation
    max_deviation = max(abs(v) for v in deviations.values())
    if max_deviation > 10:
        risk_level = "HIGH"
        risk_message = "Significant deviation from Benford's Law detected. Possible data manipulation."
    elif max_deviation > 5:
        risk_level = "MEDIUM"
        risk_message = "Moderate deviation detected. Some transactions may be fabricated."
    else:
        risk_level = "LOW"
        risk_message = "Data follows Benford's Law closely. No major manipulation detected."

    return {
        "status": "success",
        "total_analyzed": total,
        "expected": BENFORDS_EXPECTED,
        "actual": actual,
        "deviations": deviations,
        "suspicious_digits": suspicious_digits,
        "risk_level": risk_level,
        "risk_message": risk_message,
        "max_deviation": max_deviation
    }