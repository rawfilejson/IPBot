from langchain_text_splitters import RecursiveCharacterTextSplitter

from src.config import CHUNK_OVERLAP, CHUNK_SIZE


def chunk_documents(documents):
    splitter = RecursiveCharacterTextSplitter(chunk_size=CHUNK_SIZE, chunk_overlap=CHUNK_OVERLAP)
    chunks = []

    for doc in documents:
        pieces = splitter.split_documents([doc])

        # a timetable split in half loses the line naming the programme, so the
        # second half retrieves for nobody. put the header back on every piece.
        if doc.metadata.get("category") == "Schedules":
            header = doc.page_content.split("\n", 1)[0].strip()
            for piece in pieces:
                if header and not piece.page_content.lstrip().startswith(header):
                    piece.page_content = header + "\n" + piece.page_content

        chunks.extend(pieces)

    print(f"split into {len(chunks)} chunks")
    return chunks
