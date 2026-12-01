import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

random.seed(42)
np.random.seed(42)

# --- Config ---
START_DATE = datetime(2022, 1, 1)
END_DATE = datetime(2024, 12, 31)
NUM_NORMAL = 8000

# --- Master Data ---
VENDORS = [
    # IT & Technology
    "Tata Consultancy Services Ltd",
    "Infosys Technologies Pvt Ltd",
    "Wipro IT Solutions",
    "HCL Technologies Ltd",
    "Tech Mahindra Services",
    "Mphasis Software Ltd",
    "Hexaware Technologies",
    "Mindtree Consulting",
    "NIIT Technologies",
    "Zensar Technologies",

    # Manufacturing & Supply
    "Reliance Industries Supplies",
    "Larsen & Toubro Equipment",
    "Mahindra Logistics Pvt Ltd",
    "Bajaj Electricals Ltd",
    "Godrej Industries Ltd",
    "Ambuja Cements Ltd",
    "Ultratech Cement Supplies",
    "JSW Steel Components",
    "Hindalco Industries",
    "Tata Steel Supplies",

    # FMCG & Consumer
    "Hindustan Unilever Ltd",
    "ITC Limited Supplies",
    "Nestle India Pvt Ltd",
    "Dabur India Ltd",
    "Marico Industries",
    "Emami Limited",
    "Britannia Industries",
    "Parle Products Pvt Ltd",
    "Amul Dairy Supplies",
    "Mother Dairy Foods",

    # Finance & Professional
    "HDFC Securities Ltd",
    "ICICI Prudential Services",
    "Kotak Mahindra Advisors",
    "Axis Bank Leasing",
    "Deloitte Advisory LLP",
    "PwC Consulting India",
    "KPMG Services India",
    "EY India Advisory",
    "Grant Thornton LLP",
    "BDO India Consulting",

    # Infrastructure
    "GMR Infrastructure Ltd",
    "GVK Power & Infra",
    "Adani Enterprises Ltd",
    "IRB Infrastructure",
    "Ashoka Buildcon Ltd",
    "NCC Limited",
    "Simplex Infrastructures",
    "KEC International",
    "Kalpataru Power",
    "Thermax Limited",

    # Healthcare & Pharma
    "Sun Pharmaceutical Ltd",
    "Dr Reddys Laboratories",
    "Cipla Healthcare",
    "Lupin Pharmaceuticals",
    "Aurobindo Pharma",
    "Biocon Research",
    "Cadila Healthcare",
    "Torrent Pharma",
    "Alkem Laboratories",
    "Abbott India Ltd",

    # Logistics & Transport
    "Blue Dart Express",
    "DTDC Courier Services",
    "Delhivery Logistics",
    "Ekart Logistics",
    "Gati Limited",
    "TCI Express Ltd",
    "VRL Logistics",
    "Safexpress Pvt Ltd",
    "Rivigo Services",
    "XpressBees Logistics",
]

GHOST_VENDORS = [
    "XYZ Ghost Ventures Pvt Ltd",
    "Alpha Phantom Services",
    "Sigma Shell Corp",
    "Delta Dummy Enterprises",
    "Omega Fake Solutions",
]

DEPARTMENTS = [
    "Finance",
    "Operations",
    "Information Technology",
    "Human Resources",
    "Procurement",
    "Marketing",
    "Research & Development",
    "Administration",
    "Legal & Compliance",
    "Supply Chain",
]

CATEGORIES = [
    "IT Services",
    "Raw Materials",
    "Professional Fees",
    "Maintenance & Repair",
    "Office Supplies",
    "Marketing & Advertising",
    "Travel & Accommodation",
    "Utilities",
    "Equipment Purchase",
    "Consulting Services",
    "Training & Development",
    "Security Services",
    "Housekeeping",
    "Printing & Stationery",
    "Software Licenses",
]

DESCRIPTIONS = [
    "Monthly retainer for professional services",
    "Supply of raw materials as per PO",
    "IT infrastructure maintenance",
    "Consulting fees for Q{q} project",
    "Annual software license renewal",
    "Equipment servicing and repair",
    "Office supplies for {dept} department",
    "Marketing campaign execution",
    "Training program for staff",
    "Security services for premises",
    "Freight and logistics charges",
    "Legal advisory fees",
    "Audit and compliance services",
    "Catering services for events",
    "Printing of annual reports",
]

INDIAN_HOLIDAYS_2022 = [
    "2022-01-26", "2022-03-18", "2022-04-14",
    "2022-04-15", "2022-08-15", "2022-10-02",
    "2022-10-05", "2022-10-24", "2022-11-08",
    "2022-12-25",
]

INDIAN_HOLIDAYS_2023 = [
    "2023-01-26", "2023-03-07", "2023-03-30",
    "2023-04-04", "2023-04-14", "2023-08-15",
    "2023-10-02", "2023-10-24", "2023-11-13",
    "2023-12-25",
]

INDIAN_HOLIDAYS_2024 = [
    "2024-01-26", "2024-03-25", "2024-04-09",
    "2024-04-14", "2024-08-15", "2024-10-02",
    "2024-10-12", "2024-11-01", "2024-11-15",
    "2024-12-25",
]

ALL_HOLIDAYS = set(
    INDIAN_HOLIDAYS_2022 +
    INDIAN_HOLIDAYS_2023 +
    INDIAN_HOLIDAYS_2024
)


# --- Helper Functions ---
def random_date(start, end):
    return start + timedelta(
        days=random.randint(0, (end - start).days)
    )


def random_weekday(start, end):
    for _ in range(1000):
        d = random_date(start, end)
        ds = d.strftime("%Y-%m-%d")
        if d.weekday() < 5 and ds not in ALL_HOLIDAYS:
            return d
    return random_date(start, end)


def random_weekend(start, end):
    for _ in range(1000):
        d = random_date(start, end)
        if d.weekday() >= 5:
            return d
    return random_date(start, end)


def random_holiday(start, end):
    holidays = [
        datetime.strptime(h, "%Y-%m-%d")
        for h in ALL_HOLIDAYS
        if start <= datetime.strptime(h, "%Y-%m-%d") <= end
    ]
    return random.choice(holidays) if holidays else random_weekend(start, end)


def month_end_date(start, end):
    for _ in range(1000):
        d = random_date(start, end)
        if d.day >= 28:
            return d
    return random_date(start, end)


def realistic_amount():
    """Generates realistic non-round transaction amounts"""
    base = random.choice([
        random.uniform(5000, 25000),
        random.uniform(25000, 100000),
        random.uniform(100000, 500000),
        random.uniform(500000, 2000000),
    ])
    # Add realistic cents
    return round(base + random.uniform(0.01, 0.99) * 100, 2)


def make_invoice():
    prefix = random.choice(["INV", "BILL", "TAX", "GST", "REC"])
    year = random.choice([22, 23, 24])
    num = random.randint(10000, 99999)
    return f"{prefix}-{year}-{num}"


def make_po():
    return f"PO-{random.randint(100000, 999999)}"


def make_description(dept, category):
    desc = random.choice(DESCRIPTIONS)
    desc = desc.replace("{dept}", dept)
    desc = desc.replace("{q}", str(random.randint(1, 4)))
    return desc


# --- Generate Normal Transactions ---
print("Generating normal transactions...")
normal = []
for i in range(NUM_NORMAL):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    vendor = random.choice(VENDORS)
    amount = realistic_amount()

    normal.append({
        "invoice_number": make_invoice(),
        "date": random_weekday(START_DATE, END_DATE),
        "vendor_name": vendor,
        "amount": amount,
        "department": dept,
        "category": cat,
        "po_number": make_po(),
        "description": make_description(dept, cat),
        "gstin": f"27{random.randint(1000000000000, 9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": random.choice([
            "NEFT", "RTGS", "IMPS", "Cheque", "UPI"
        ]),
        "approver": random.choice([
            "Rajesh Kumar", "Priya Sharma",
            "Amit Patel", "Sunita Rao",
            "Vikram Singh"
        ]),
        "flag": "normal"
    })


# --- Generate Fraud Transactions ---
print("Generating fraud patterns...")
fraud = []

# FRAUD 1 — Duplicate Invoices (40)
print("  Adding duplicate invoices...")
for i in range(40):
    original = random.choice(normal)
    new_date = random_weekday(START_DATE, END_DATE)
    fraud.append({
        **original,
        "date": new_date,
        "flag": "duplicate_invoice"
    })

# FRAUD 2 — Round Number Transactions (80)
print("  Adding round number transactions...")
ROUND_AMOUNTS = [
    50000, 100000, 75000, 25000, 200000,
    150000, 500000, 250000, 1000000, 300000,
    400000, 600000, 750000, 800000, 125000,
]
for i in range(80):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_weekday(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": random.choice(ROUND_AMOUNTS),
        "department": dept,
        "category": cat,
        "po_number": make_po(),
        "description": make_description(dept, cat),
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": random.choice(["NEFT", "RTGS", "Cheque"]),
        "approver": random.choice([
            "Rajesh Kumar", "Priya Sharma", "Amit Patel"
        ]),
        "flag": "round_number"
    })

# FRAUD 3 — Threshold Splitting (80)
# Just below ₹50,000 approval limit
print("  Adding threshold splitting...")
for i in range(80):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_weekday(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": round(random.uniform(47000, 49999), 2),
        "department": dept,
        "category": cat,
        "po_number": make_po(),
        "description": "Consulting fee payment",
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": random.choice(["NEFT", "IMPS"]),
        "approver": random.choice([
            "Rajesh Kumar", "Priya Sharma"
        ]),
        "flag": "threshold_split"
    })

# FRAUD 4 — Weekend Transactions (60)
print("  Adding weekend transactions...")
for i in range(60):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_weekend(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": realistic_amount(),
        "department": dept,
        "category": cat,
        "po_number": make_po(),
        "description": "Urgent payment processing",
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": random.choice(["NEFT", "IMPS", "UPI"]),
        "approver": random.choice([
            "Rajesh Kumar", "Vikram Singh"
        ]),
        "flag": "weekend"
    })

# FRAUD 5 — Holiday Transactions (30)
print("  Adding holiday transactions...")
for i in range(30):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_holiday(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": realistic_amount(),
        "department": dept,
        "category": cat,
        "po_number": make_po(),
        "description": "Holiday payment processing",
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": "NEFT",
        "approver": "Rajesh Kumar",
        "flag": "holiday"
    })

# FRAUD 6 — Ghost Vendors (50)
print("  Adding ghost vendor transactions...")
for i in range(50):
    dept = random.choice(["Finance", "Administration"])
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_weekday(START_DATE, END_DATE),
        "vendor_name": random.choice(GHOST_VENDORS),
        "amount": round(random.uniform(100000, 800000), 2),
        "department": dept,
        "category": "Consulting Services",
        "po_number": None,
        "description": "Strategic consulting retainer",
        "gstin": None,
        "payment_mode": "NEFT",
        "approver": "Rajesh Kumar",
        "flag": "ghost_vendor"
    })

# FRAUD 7 — Missing PO (50)
print("  Adding missing PO transactions...")
for i in range(50):
    dept = random.choice(DEPARTMENTS)
    cat = random.choice(CATEGORIES)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": random_weekday(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": round(random.uniform(15000, 300000), 2),
        "department": dept,
        "category": cat,
        "po_number": None,
        "description": "Ad hoc procurement payment",
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": random.choice(["NEFT", "Cheque"]),
        "approver": random.choice([
            "Priya Sharma", "Amit Patel"
        ]),
        "flag": "missing_po"
    })

# FRAUD 8 — Month End Manipulation (40)
print("  Adding month-end manipulation...")
for i in range(40):
    dept = random.choice(DEPARTMENTS)
    fraud.append({
        "invoice_number": make_invoice(),
        "date": month_end_date(START_DATE, END_DATE),
        "vendor_name": random.choice(VENDORS),
        "amount": round(random.uniform(200000, 1000000), 2),
        "department": dept,
        "category": "Professional Fees",
        "po_number": make_po(),
        "description": "Month-end accrual payment",
        "gstin": f"27{random.randint(1000000000000,9999999999999)}Z{random.choice('ABCDEFGH')}",
        "payment_mode": "RTGS",
        "approver": "Vikram Singh",
        "flag": "month_end"
    })


# --- Combine & Shuffle ---
print("\nCombining and shuffling...")
all_txns = normal + fraud
random.shuffle(all_txns)

df = pd.DataFrame(all_txns)
df = df.drop(columns=["flag"])
df["date"] = pd.to_datetime(df["date"]).dt.strftime("%Y-%m-%d")
df["amount"] = df["amount"].round(2)

# Sort by date
df = df.sort_values("date").reset_index(drop=True)

# Save
output = "demo_ledger.xlsx"
df.to_excel(output, index=False)

# Summary
total_fraud = len(fraud)
print(f"\n✅ Demo data created: {output}")
print(f"{'='*45}")
print(f"  Total transactions : {len(df):,}")
print(f"  Normal transactions: {NUM_NORMAL:,}")
print(f"  Fraud transactions : {total_fraud:,}")
print(f"  Date range         : 2022 - 2024")
print(f"  Vendors            : {len(VENDORS)} real + {len(GHOST_VENDORS)} ghost")
print(f"\n  Hidden fraud breakdown:")
print(f"  - Duplicate invoices    : 40")
print(f"  - Round numbers         : 80")
print(f"  - Threshold splitting   : 80")
print(f"  - Weekend transactions  : 60")
print(f"  - Holiday transactions  : 30")
print(f"  - Ghost vendors         : 50")
print(f"  - Missing PO            : 50")
print(f"  - Month-end manipulation: 40")
print(f"{'='*45}")
print(f"  Detection rate goal: >85%")