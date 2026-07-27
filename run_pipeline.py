from src.chunker import chunk_documents
from src.indexer import create_vector_store
from src.loader import load_knowledge_base


def main():
    create_vector_store(chunk_documents(load_knowledge_base()))


if __name__ == "__main__":
    main()
