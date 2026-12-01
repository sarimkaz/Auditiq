from openai import OpenAI
import os
from dotenv import load_dotenv

# Import the RAG query engine
from rag.query_standards import query_standards

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def generate_memo(scored_flags, patterns, summary, filename):
    high_flags = [f for f in scored_flags if f['final_risk'] == 'HIGH']
    
    # 1. Retrieve statutory context from ChromaDB using RAG
    flag_types = list(set([f['type'] for f in scored_flags[:5]]))
    search_query = f"ISA 240 ISA 315 CARO 2020 {' '.join(flag_types)}"
    
    rag_response = query_standards(search_query, top_k=3)
    
    context_text = ""
    if rag_response.get("status") == "success" and rag_response.get("results"):
        context_text = "\n".join([f"- {r['content']}" for r in rag_response["results"]])
    else:
        context_text = "No specific RAG context found. Use standard ISA 240, ISA 315, and CARO 2020 guidelines."

    # 2. Format top findings
    findings_text = ""
    for i, flag in enumerate(scored_flags[:5], 1):
        findings_text += f"""
        Finding {i}:
        - Type: {flag['type']}
        - Risk: {flag['final_risk']}
        - Description: {flag['description']}
        - Fraud Indicator: {flag['fraud_indicator']}
        """

    # 3. Construct prompt incorporating RAG context
    prompt = f"""
    You are a senior expert auditor. Write a concise Audit Exception Memo.
    
    STATUTORY REGULATORY CONTEXT (RETRIEVED FROM VECTOR STORE):
    {context_text}
    
    AUDIT SUMMARY:
    - File: {filename}
    - Total Flags: {summary['total_flags']}
    - High Risk: {summary['high_risk']}, Medium: {summary['medium_risk']}, Low: {summary['low_risk']}
    - Exposure: {summary['exposure_formatted']}
    - Overall Risk: {summary.get('overall_risk', 'HIGH')}
    
    TOP FINDINGS:
    {findings_text}
    
    Write memo with:
    1. Executive Summary (2 sentences)
    2. Key Findings (top 3 only)
    3. Regulatory References (Cite exact clauses from provided ISA 240, ISA 315, and CARO 2020 context)
    4. Recommendations (3 bullet points)
    
    Be concise and professional.
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=1000
    )
    return response.choices[0].message.content


def generate_flag_explanation(flag):
    prompt = f"""
    Explain this audit finding simply for a junior auditor:
    
    Type: {flag['type']}
    Description: {flag['description']}
    Risk: {flag['final_risk']}
    Fraud Indicator: {flag['fraud_indicator']}
    
    Explain: what it means, why suspicious, what to do next.
    Keep under 100 words.
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        max_tokens=200
    )
    return response.choices[0].message.content