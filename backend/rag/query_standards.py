import os
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings, ChatOpenAI

CHROMA_PATH = os.path.join(os.path.dirname(__file__), "chroma_db")


def query_standards(query: str, top_k: int = 3) -> dict:
    """Performs semantic similarity search over stored audit standards."""
    if not os.path.exists(CHROMA_PATH):
        return {
            "status": "error",
            "message": "Vector database not found. Run load_standards.py first."
        }

    # 1. Connect to stored ChromaDB vector index
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    vector_store = Chroma(
        persist_directory=CHROMA_PATH,
        embedding_function=embeddings
    )

    # 2. Retrieve top-K similar text chunks
    results = vector_store.similarity_search_with_score(query, k=top_k)

    retrieved_chunks = []
    for doc, score in results:
        retrieved_chunks.append({
            "content": doc.page_content,
            "source": doc.metadata.get("source", "Unknown"),
            "similarity_score": round(float(score), 4)
        })

    return {
        "status": "success",
        "query": query,
        "results": retrieved_chunks
    }


def answer_copilot_question(user_question: str) -> str:
    """RAG pipeline: Retrieves relevant context and generates an answer using gpt-4o-mini."""
    search_results = query_standards(user_question, top_k=3)
    
    if search_results["status"] == "error" or not search_results.get("results"):
        context = "No specific regulatory context available."
    else:
        context = "\n\n".join([r["content"] for r in search_results["results"]])

    prompt = f"""
    You are an AI Audit Assistant. Answer the user's question using ONLY the provided regulatory context.
    If the answer cannot be found in the context, give a general helpful response based on auditing practices.

    CONTEXT FROM STATUTORY STANDARDS:
    {context}

    USER QUESTION:
    {user_question}

    Provide a concise, professional answer with standard citations where applicable.
    """

    llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.2)
    response = llm.invoke(prompt)
    return response.content