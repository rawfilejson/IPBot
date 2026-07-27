import os

from dotenv import load_dotenv
from langchain_groq import ChatGroq

from src.config import LLM_MODEL

load_dotenv()


def get_llm():
    key = os.getenv("GROQ_API_KEY")
    if not key:
        raise RuntimeError("GROQ_API_KEY is not set - put it in .env or the Space secrets")
    return ChatGroq(temperature=0, model_name=LLM_MODEL, groq_api_key=key)


# quickest way to tell a bad key from a bad model name
if __name__ == "__main__":
    print(get_llm().invoke("reply with the single word: ok").content)
