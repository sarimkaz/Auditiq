import os
from dotenv import load_dotenv
load_dotenv()
from langchain_community.document_loaders import TextLoader, DirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings

# Path where ChromaDB vector embeddings will be persisted on disk
CHROMA_PATH = os.path.join(os.path.dirname(__file__), "chroma_db")
DATA_PATH = os.path.join(os.path.dirname(__file__), "standards_docs")


def load_and_embed_standards():
    """Reads auditing standard docs, chunks them, and creates a local vector database."""
    if not os.path.exists(DATA_PATH):
        os.makedirs(DATA_PATH)
        print(f"Created directory {DATA_PATH}. Please add your .txt or .md audit standards files there.")
        return

    # 1. Load documents from directory
    loader = DirectoryLoader(DATA_PATH, glob="*.txt", loader_cls=TextLoader)
    documents = loader.load()

    if not documents:
        print("No documents found to index.")
        return

    # 2. Split text into overlapping semantic chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=50
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Loaded {len(documents)} document(s) and created {len(chunks)} text chunks.")

    # 3. Embed text chunks into vector store (ChromaDB)
    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    vector_store = Chroma.from_documents(
        documents=chunks,
        embedding=embeddings,
        persist_directory=CHROMA_PATH
    )
    
    print(f"✅ Successfully indexed standards into ChromaDB at '{CHROMA_PATH}'!")


if __name__ == "__main__":
    load_and_embed_standards()