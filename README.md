---
title: IPBot
emoji: 🎓
colorFrom: blue
colorTo: green
sdk: docker
app_port: 7860
pinned: false
---

# 🎓 IPBot

Ask your university anything, in any language. IPBot answers from the actual IPB paperwork — calendars, regulations, tuition tables, timetables — and links the page it read. No hallucinated deadlines, no "check the website".

![Python](https://img.shields.io/badge/python-3.12+-blue)
![Docker](https://img.shields.io/badge/deploy-docker-informational)
![Documents](https://img.shields.io/badge/documents-147-success)
![Live](https://img.shields.io/badge/demo-live-brightgreen)

**Live:** https://rawfilejson-ipbot.hf.space/

## Why

Every question a student at the Instituto Politécnico de Bragança actually has — when does the semester start, how much is tuition for internationals, when is my resit, how do I apply for a scholarship — is already answered somewhere. The problem is that "somewhere" is 147 files across ten categories, half of them PDFs, nearly all of them in Portuguese.

A general chatbot will cheerfully invent an answer. IPBot only says what the documents say, and shows which one it came from so you can check.

## Features

- 📚 **147 official documents** — academic calendar, tuition, regulations, scholarships, social services, all five schools, 47 degree programmes, 58 ESTiG timetables
- 🌍 **Any language in, same language out** — multilingual embeddings match a question in English against a document in Portuguese
- 🔗 **Every answer cites its source** — a link to the exact IPB page or PDF, never a bare claim
- 📅 **Knows what day it is** — "when is my next exam" resolves against the real calendar, in Lisbon time
- 📎 **Bring your own document** — attach a transcript or a regulation and ask about it directly
- 🌳 **Branching conversations** — edit a question or ask for another answer and it forks; step between versions with `‹ 2/3 ›` and nothing you were told is ever thrown away
- ⏹️ **Stop mid-answer**, 🔍 **search every chat**
- 💾 **Import and export** — pick any chats, or all of them; JSON keeps every branch and imports back, Markdown is for reading
- 🌓 **Folders, pinning, drag & drop, light/dark, keyboard-driven** — the chat UI is not an afterthought

## Quick start

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

Put a [Groq key](https://console.groq.com) in `.env`:

```
GROQ_API_KEY=gsk_your_key_here
```

Build the index, then run it:

```bash
python run_pipeline.py
uvicorn api:app --reload --port 7860
```

Open http://localhost:7860. The first build downloads the embedding model (~470 MB) and takes a couple of minutes; after that it is instant.

## Usage

### Asking

Type in whatever language you like. Programme codes work: `horario EI 2 ano`, `propinas GNI`, `quando são os exames de EGI`.

| Code | Programme | Code | Programme |
|---|---|---|---|
| EI/LEI | Engenharia Informática | EQ | Engenharia Química |
| CD | Ciência de Dados | EER/ER | Energias Renováveis |
| EEC | Eletrotécnica e Computadores | TB | Tecnologia Biomédica |
| EGI | Engenharia e Gestão Industrial | TDG | Tecnologias Digitais e Gestão |
| EM | Engenharia Mecânica | GNI | Negócios Internacionais |
| EC | Engenharia Civil | GES / CONT | Gestão / Contabilidade |

### Editing and branching

Hover any message and hit the pencil. Saving never overwrites — it adds a version beside the old one.

- **Your own message** — asks again from that point, on a new branch
- **IPBot's message** — keeps your corrected wording as an alternative
- **Regenerate** — a second answer to the same question, parked next to the first

Messages with more than one version grow a `‹ 2/3 ›` control. Stepping back restores that branch's whole thread, follow-up questions included.

| Key | |
|---|---|
| `Enter` / `Shift+Enter` | Send / newline |
| `Ctrl+K` | Search chats |
| `Ctrl+Shift+O` | New chat |
| `Ctrl+↑` | Edit your last message |
| `Ctrl+Enter` | Save an edit |
| `Esc` | Cancel edit, stop generating, close dialog |

### Moving chats between browsers

**Import / export**, bottom of the window. Tick the chats you want, or *Select all*.

- **JSON** round-trips: every branch, every source link, importable anywhere
- **Markdown** is a flat read of the visible thread
- Importing **adds**; it never overwrites, and re-importing the same file gives you a second copy rather than clobbering the first

Chats live in `localStorage`, so they are per-browser and never reach the server. Export is the only way to move them.

### Refreshing the documents

```bash
pip install -r requirements-tools.txt
python tools/refresh_schedules.py
python tools/scrape_programmes.py
python run_pipeline.py
```

`scrape_programmes.py` covers **licenciaturas, mestrados and CTeSP**. Only the 47 licenciaturas are in the repo today, so running it is how masters and CTeSP get added.

`refresh_schedules.py` exits non-zero if a timetable comes out missing subjects that have exams scheduled. That means the PDF grid changed shape and the parser needs a look — not that the data is gone.

To see what the retriever returns for a question, without the model in the way:

```bash
python -m tools.search_cli
```

## Architecture

```
Knowledge_Base/            147 files, 10 categories
       |
       v   loader -> chunker (1200 / 120, timetables keep their header)
       |
       v   intfloat/multilingual-e5-small     "passage: " at index time
       |
   vector_db/              932 chunks in ChromaDB
       |
       v   "query: " at search time
       |
   question
       |
       +-- router --- greeting or off-topic ------> direct reply
       |      |
       |      +-- rewritten query
       |             |
       |             +-- 10 + 4 candidates
       |                    |
       |                    +-- dedupe, re-rank, keep 6
       |                           |
       v                           v
   Llama 3.3 70B via Groq  ->  answer + source links
```

Two model calls per question: one to route and rewrite, one to answer. The router is what keeps "write me a keylogger" from reaching the knowledge base, and what turns `EI 2 ano` into `horário de Engenharia Informática, 2º ano` before anything gets embedded.

## Configuration

Everything worth tuning is in [`src/config.py`](src/config.py):

```python
CHUNK_SIZE = 1200          # characters, with 120 of overlap
SEARCH_K_ROUTED = 10       # candidates from the rewritten query
SEARCH_K_RAW = 4           # candidates from the raw question
MAX_CONTEXT_DOCS = 6       # what actually reaches the prompt
ANSWER_HISTORY_TURNS = 16  # conversation the model sees
MAX_UPLOAD_BYTES = 5_000_000
```

`IPBOT_DB_DIR`, `IPBOT_KB_DIR` and `IPBOT_LLM_MODEL` override from the environment, so the Space can be retuned without a rebuild.

Prompts are plain text in [`src/prompts/`](src/prompts) — changing how IPBot talks does not mean touching Python.

## Deployment notes

The Space runs from the `Dockerfile`. Full walkthrough in [DEPLOYMENT.md](DEPLOYMENT.md); the short version is `git push origin main` for GitHub and `./deploy.sh` for the Space.

The two differ because the Hub rejects binary files unless they are in LFS, while GitHub's free LFS budget is small. `main` stays plain git, and `deploy.sh` builds an LFS-tracked branch only when publishing.

1. `run_pipeline.py` runs at **build** time, so the index always matches the installed chromadb and the model is baked into the image. The first request pays nothing.
2. `vector_db/` is not committed — it is derived from `Knowledge_Base/` and rebuilt on every build.
3. `GROQ_API_KEY` is a Space secret, never a file.
4. Free Spaces sleep. The first request after a nap waits for the container to wake.
5. `deploy.sh` refuses to push anything that looks like a secret.

## Roadmap

- Timetables for ESA, ESE, ESSa and EsACT — only ESTiG publishes a machine-readable PDF today
- 2026/27 tuition and calendar, once IPB posts them
- A recall test set, so changing `CHUNK_SIZE` on a hunch stops being a gamble
- Per-IP rate limiting on `/api/chat`
- Streaming answers instead of a spinner

PRs welcome.

## Author

[Demetre Metreveli](https://github.com/rawfilejson)
