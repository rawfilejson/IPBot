import shutil
from pathlib import Path

from langchain_chroma import Chroma

from src.config import DB_DIR
from src.embeddings import get_embeddings


def create_vector_store(chunks, persist_directory=DB_DIR):
    if not chunks:
        raise ValueError("nothing to index")

    # chroma appends rather than replaces, so an old directory would double every chunk
    shutil.rmtree(Path(persist_directory), ignore_errors=True)

    print(f"embedding {len(chunks)} chunks")
    store = Chroma.from_documents(
        documents=chunks,
        embedding=get_embeddings(),
        persist_directory=persist_directory,
    )

    print("index written to", persist_directory)
    return store
