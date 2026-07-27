from langchain_huggingface import HuggingFaceEmbeddings

from src.config import EMBED_MODEL


# e5 only works if every text carries a role prefix. keeping that here means
# neither the indexer nor the query path can forget it.
class PrefixedEmbeddings(HuggingFaceEmbeddings):
    def embed_documents(self, texts):
        return super().embed_documents([f"passage: {t}" for t in texts])

    def embed_query(self, text):
        return super().embed_query(f"query: {text}")


def get_embeddings():
    return PrefixedEmbeddings(
        model_name=EMBED_MODEL,
        encode_kwargs={"normalize_embeddings": True},
    )
