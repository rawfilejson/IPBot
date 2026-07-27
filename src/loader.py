from pathlib import Path

from langchain_community.document_loaders import PyPDFLoader, TextLoader

from src.config import KB_DIR

SUFFIXES = {".pdf", ".txt", ".md"}


def load_knowledge_base(kb_dir=KB_DIR):
    kb_path = Path(kb_dir)
    if not kb_path.is_dir():
        raise FileNotFoundError(f"no knowledge base at {kb_path}")

    documents, broken, blank = [], [], []

    for path in sorted(kb_path.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in SUFFIXES:
            continue

        if path.suffix.lower() == ".pdf":
            loader = PyPDFLoader(str(path))
        else:
            loader = TextLoader(str(path), encoding="utf-8")

        try:
            pages = loader.load()
        except Exception as e:
            broken.append(f"{path.name} ({e})")
            continue

        for page in pages:
            # store the bare filename, not the absolute path: the index is built
            # on one machine and read on another, and sources.py looks up by name
            page.metadata["filename"] = path.name
            page.metadata["category"] = path.parent.name

        if any(page.page_content.strip() for page in pages):
            documents.extend(pages)
        else:
            blank.append(path.name)

    # a file that cannot be read is a broken build, not a warning
    if broken:
        raise RuntimeError("could not read:\n  " + "\n  ".join(broken))

    # a scanned PDF loads fine and yields nothing, so it has to be called out
    if blank:
        print("no text extracted from:", ", ".join(blank))

    print(f"loaded {len(documents)} pages from {kb_path.name}")
    return documents


if __name__ == "__main__":
    load_knowledge_base()
