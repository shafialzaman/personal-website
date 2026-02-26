## Spotify-Style Offline Resume AI

**Stack**
- **Backend**: FastAPI + ChromaDB + sentence-transformers + Ollama (local LLM)
- **Frontend**: Static HTML/CSS/JS with Spotify-style dark UI
- **Data**: Your resume text in `resume.txt` (kept fully local)
1
Everything runs on your machine. No API keys, no external LLM calls.

---

## 1. Prereqs

- Python 3.9+ recommended
- `pip` available
- [Ollama](https://ollama.com) installed
- A local model pulled, e.g.:

```bash
ollama pull mistral
# or
ollama pull llama3
```

---

## 2. Install Python Dependencies

From the project root (`/Users/shaf/Desktop/build/personal website`):

```bash
python -m venv .venv
source .venv/bin/activate  # on macOS / Linux
# .venv\Scripts\activate   # on Windows (PowerShell)

pip install -r requirements.txt
```

---

## 3. Add Your Resume

Edit `resume.txt` in the project root and paste your full resume text.

You can keep it as one big block of text; the system will still retrieve relevant pieces for each question.

---

## 4. Embed Your Resume into ChromaDB (RAG Layer)

Run the embedding script once (or whenever you update your resume):

```bash
cd "/Users/shaf/Desktop/build/personal website"
python backend/embed_resume.py
```

This will:
- Load `resume.txt`
- Compute embeddings using `sentence-transformers/all-MiniLM-L6-v2`
- Store them in a local persistent ChromaDB at `backend/chroma`

---

## 5. Run the FastAPI Backend (Local AI Chat)

From the project root:

```bash
cd "/Users/shaf/Desktop/build/personal website"
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

The backend:
- Embeds your questions
- Retrieves the most relevant resume chunk from Chroma
- Builds a constrained prompt
- Calls your local Ollama model (default: `mistral`)

You can hit the health check at:
- `http://localhost:8000/health`

---

## 6. Run the Spotify-Style Frontend

The frontend is a static site in the `frontend` folder.

Simple option (Python built-in server):

```bash
cd "/Users/shaf/Desktop/build/personal website/frontend"
python -m http.server 4173
```

Then open:
- `http://localhost:4173` in your browser.

The chat UI will send POST requests to:
- `http://localhost:8000/chat`

---

## 7. Customization Hooks

- **Change Ollama model**: In `backend/main.py`, update `model_name = "mistral"` to `"llama3"` or any model you’ve pulled.
- **Update resume**: Edit `resume.txt` and re-run `python backend/embed_resume.py`.
- **UI polish**: Tweak `frontend/index.html` + `frontend/style.css` for more Spotify-esque gradients, animations, or layout.

---

## 8. What You Have Now

- **Spotify-style dark UI** with a sidebar and floating chat composer
- **Offline AI chatbot** that only knows what’s in your resume
- **RAG pipeline** using local embeddings + ChromaDB
- **Fully private**: no API keys, no external inference calls


