import sys

from langchain_chroma import Chroma

from src.config import DB_DIR
from src.embeddings import get_embeddings


# what the retriever sees before the model gets a say. run it from the repo root:
#   python -m tools.search_cli
def main():
    store = Chroma(persist_directory=DB_DIR, embedding_function=get_embeddings())
    if not store.get(limit=1)["ids"]:
        sys.exit(f"no index at {DB_DIR} - run: python run_pipeline.py")

    print("type a question, or nothing to quit\n")
    while True:
        try:
            query = input("> ").strip()
        except (EOFError, KeyboardInterrupt):
            break
        if not query:
            break

        for i, hit in enumerate(store.similarity_search(query, k=3), 1):
            name = hit.metadata.get("filename", "?")
            print(f"\n[{i}] {hit.metadata.get('category', '?')} / {name}")
            print(hit.page_content[:600])
        print()


if __name__ == "__main__":
    main()
