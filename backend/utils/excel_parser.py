import pandas as pd
import numpy as np

def parse_file(file_path: str) -> dict:
    """
    Reads Excel or CSV file and returns
    clean structured data
    """
    try:
        # Read file based on extension
        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)

        # Basic cleaning
        df.columns = df.columns.str.strip().str.lower().str.replace(' ', '_')
        df = df.dropna(how='all')
        df = df.reset_index(drop=True)

        # Try to detect date columns and parse them
        for col in df.columns:
            if 'date' in col:
                try:
                    df[col] = pd.to_datetime(df[col], errors='coerce')
                except:
                    pass

        # Basic stats
        total_rows = len(df)
        null_count = df.isnull().sum().sum()
        quality_score = round((1 - null_count / (total_rows * len(df.columns))) * 100, 1)

        return {
            "status": "success",
            "total_rows": total_rows,
            "columns": list(df.columns),
            "quality_score": quality_score,
            "dataframe": df
        }

    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }


def detect_amount_column(df: pd.DataFrame) -> str:
    """
    Auto detects which column contains
    transaction amounts
    """
    amount_keywords = ['amount', 'value', 'total', 'sum', 'debit', 'credit', 'price']
    for col in df.columns:
        for keyword in amount_keywords:
            if keyword in col.lower():
                return col
    return None


def detect_date_column(df: pd.DataFrame) -> str:
    """
    Auto detects which column contains dates
    """
    for col in df.columns:
        if 'date' in col.lower():
            return col
    return None


def detect_vendor_column(df: pd.DataFrame) -> str:
    """
    Auto detects vendor/supplier column
    """
    vendor_keywords = ['vendor', 'supplier', 'party', 'name', 'payee']
    for col in df.columns:
        for keyword in vendor_keywords:
            if keyword in col.lower():
                return col
    return None