# DocChat

Log in, upload `.txt` or `.md` files, and ask questions about them by typing or by voice.
Answers come only from your own documents and show the passages they used.

Next.js front end, Express API, Python (FastAPI) AI service, PostgreSQL with pgvector.

## Run it

You need Docker and a free Gemini API key from <https://aistudio.google.com/apikey>.

```sh
cp .env.example .env    # fill in GEMINI_API_KEY, JWT_SECRET, POSTGRES_PASSWORD
docker compose up --build
```

Open <http://localhost:3000>. The first build downloads two local models (the
`bge-small-en-v1.5` embedding model and Whisper `base.en`), so it takes a few minutes.

The microphone works on `localhost` or over HTTPS only. Browsers block it on a plain
network address, so voice will not work if you open the app from a phone that way.

### Without Docker for the web and API

Needs Node 24 and the `DATABASE_URL` and `PYTHON_URL` lines in `.env`. The web app forwards
`/api` to `http://localhost:4000` unless `API_URL` is set in your shell.

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d db ai
(cd api && npm install && npm run dev)        # port 4000
(cd web && npm install && npm run dev)        # port 3000, in another terminal
```

### Checks

```sh
docker compose run --rm --no-deps ai sh -c "pip install -q -r requirements-dev.txt && ruff check ."
node web/components/claims.test.mjs           # which sentence gets highlighted
```

## How a question travels

```
Browser ── Next.js (/api rewrite) ── Express ── Python ── Gemini
                                        │          │
                                        └─ PostgreSQL + pgvector
```

1. Express checks the login cookie and takes the user id from it, never from the request.
2. Python embeds the question and picks the 5 best chunks **from that user's documents only**,
   ranking by meaning (vectors) and by shared words (full-text search).
3. The chunks go to Gemini as numbered passages with instructions to answer only from them.
4. The answer streams back as server-sent events: progress steps, the text, then the passages it
   cited. The browser types the text out, because the model sends it in large chunks.
5. The browser marks each cited sentence in its source's colour, opens the document next to it
   and marks the matching line there.

For voice, the browser records up to 30 seconds, Python transcribes it with Whisper, and the
text is put in the input box to edit before sending.

## Main decisions

| Decision | Choice and reason |
|---|---|
| Database and vectors | PostgreSQL + pgvector. One store, and deleting a document cascades to its chunks, so it cannot be used again. No vector index: exact search is fast at this size. |
| Chunking | LangChain `RecursiveCharacterTextSplitter`, 800 characters with 150 overlap. Splits on paragraphs first, so sources stay readable. |
| Embeddings | `bge-small-en-v1.5` through fastembed: local, free, no PyTorch. |
| Speech to text | faster-whisper `base.en`: local, free, audio never leaves the machine, good enough for short English questions. |
| Search | Hybrid: vector and full-text rankings merged by reciprocal rank fusion. Vectors alone missed exact codes such as a warehouse number among similar sections. |
| LLM | `gemini-3.8-flash` on the free tier, falling back to `gemini-3.5-flash-lite` when it is busy or out of quota. |
| "Not found" | The prompt requires one exact sentence when the passages lack the answer; that reply shows no sources. |
| Assistant voice | It is named Dex, with a plain, friendly tone. Greetings and "who are you" are answered without sources; facts still come only from the passages. |
| LangChain | Used for splitting, embeddings and the model call. Storage and search are plain SQL so the per-user filter is visible in one query. |
| Interface | Tailwind CSS. Each source has its own highlighter colour (and number), used for the claim, the source and the line in the document, so an answer can be checked at a glance. |
| Auth | JWT in an httpOnly, SameSite=Lax cookie; bcrypt password hashes. Next.js forwards `/api`, so there is no CORS. |

**Privacy note:** Google may use free-tier prompts and replies to improve its products, so your
questions and the retrieved passages are not private from Google.

## Left out, or to improve

- Chat history: each question is answered on its own, and the chat is lost on reload.
- Password reset and a `Secure` cookie (needs HTTPS).
- Login and signup limits are per email, so someone can lock an account for 15 minutes, and trying
  one password on many emails is not slowed. A per-IP limit needs the client IP from the proxy.
- Uploads are embedded while the request waits; a background job would suit larger files.
  If the API stops mid-upload, that document stays listed but is never used in answers.
- "Not found" relies on the prompt alone. A similarity threshold and a set of test questions
  would measure how well it holds.
- The highlighted line is chosen by shared words inside the cited passage, which has a light tint.
  It can pick the wrong sentence; asking the model for exact quotes would be more reliable.
- A vector index and re-ranking, once there is enough text to need them.
- Free-tier speed and quota vary; an answer can take several seconds to start.

## AI tools used

Claude Code drafted the design and plan, then wrote the code, the
tests and this README. I chose the database, models, chunking, authentication and libraries.
