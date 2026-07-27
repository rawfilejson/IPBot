# Deploying IPBot

IPBot runs as a Docker Space on Hugging Face. The free tier is enough: the app is a FastAPI process, an embedding model and a 13 MB index.

## 1. Create the Space

1. Log in at https://huggingface.co
2. Avatar → **New Space**
3. Name it (`ipbot`), pick **Docker** → **Blank**, create.

The `Dockerfile` in this repo is all it needs.

## 2. Add the key

**Settings → Variables and secrets → New secret**

- Name: `GROQ_API_KEY`
- Value: your `gsk_...` key

That is the only secret. There is no `.env` on the server.

## 3. Push

```bash
git remote add space https://huggingface.co/spaces/<username>/ipbot
git push space main
```

Use a [Hugging Face token](https://huggingface.co/settings/tokens) as the password.

Or `./deploy.sh`, which pushes the working tree as one fresh commit instead of the whole history, and refuses to go ahead if anything staged looks like a secret.

The first build takes a few minutes: it installs the requirements, downloads `intfloat/multilingual-e5-small`, and runs `run_pipeline.py` to build the index. Later builds reuse the pip and model layers unless `requirements.txt` changed.

## Notes

- **The index is built during `docker build`**, not at runtime, so it always matches the chromadb the image ended up with. `vector_db/` is gitignored — it is derived from `Knowledge_Base/` and there is no reason to ship it.
- **Changing a document** means pushing `Knowledge_Base/` and letting the next build re-index. Run `python run_pipeline.py` first to check it locally.
- **Nothing over 10 MB is tracked**, so Git LFS is not involved. Keep it that way; if you ever add a large binary the Hub will reject the push.
- **Free Spaces sleep** after a period of inactivity. The first request after that waits for the container to start — the model is already in the image, so this is startup time, not a download.
- **Logs** are under the Space's *Logs* tab. `PYTHONUNBUFFERED=1` is set in the Dockerfile so they appear as they happen rather than in bursts.
