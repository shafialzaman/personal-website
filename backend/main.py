from pathlib import Path
import subprocess
from typing import Any, Dict, List

from chromadb import Client
from chromadb.config import Settings
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer


BASE_DIR = Path(__file__).resolve().parent

# ---- Embeddings / Chroma setup ----

CHROMA_DIR = BASE_DIR / "chroma"
MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

print(f"Loading embedding model: {MODEL_NAME}")
embed_model = SentenceTransformer(MODEL_NAME)

if not CHROMA_DIR.exists():
    CHROMA_DIR.mkdir(exist_ok=True)

print(f"Connecting to ChromaDB at {CHROMA_DIR}")
chroma_client = Client(
    Settings(
        persist_directory=str(CHROMA_DIR),
        is_persistent=True,
    )
)

try:
    resume_collection = chroma_client.get_collection("resume")
except Exception:
    raise RuntimeError(
        "ChromaDB collection 'resume' not found. "
        "Run 'python backend/embed_resume.py' first to embed your resume."
    )


# ---- FastAPI app ----

app = FastAPI(title="Shafial Resume AI (Local)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # for local dev; tighten if you like
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    context: str
    question: str
    model: str


def build_prompt(question: str, context: str) -> str:
    return f"""
You are an AI assistant for Shafial Zaman.

You must answer ONLY using the information in the RESUME CONTEXT below.
If the answer is not in the context, say you don't know and suggest how to ask a better question.

RESUME CONTEXT:
----------------
{context}
----------------

Question:
{question}

Answer as if you are Shafial, in first person, concise but specific.
"""


def run_ollama(prompt: str, model: str = "mistral") -> str:
    """
    Call a local Ollama model via subprocess.

    Requires:
      - Ollama installed
      - `ollama pull mistral` (or change model name)
    """
    try:
        result = subprocess.run(
            ["ollama", "run", model],
            input=prompt.encode("utf-8"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=False,
        )
    except FileNotFoundError as exc:
        raise RuntimeError(
            "Ollama executable not found. Make sure Ollama is installed and on your PATH."
        ) from exc

    if result.returncode != 0:
        raise RuntimeError(
            f"Ollama returned non-zero exit code {result.returncode}:\n"
            f"{result.stderr.decode('utf-8', errors='ignore')}"
        )

    return result.stdout.decode("utf-8", errors="ignore").strip()


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # 1) Embed the question
    q_embedding = embed_model.encode(question).tolist()

    # 2) Retrieve the most relevant snippet(s) from Chroma
    try:
        results: Dict[str, Any] = resume_collection.query(
            query_embeddings=[q_embedding],
            n_results=1,
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500, detail=f"ChromaDB query failed: {exc}"
        ) from exc

    docs: List[List[str]] = results.get("documents", [])
    if not docs or not docs[0]:
        raise HTTPException(
            status_code=404,
            detail="No resume documents found in Chroma. "
            "Run the embed script again.",
        )

    context = docs[0][0]

    # 3) Build prompt for LLM
    prompt = build_prompt(question=question, context=context)

    # 4) Run Ollama locally
    model_name = "mistral"  # change to "llama3" or any local model you've pulled
    try:
        answer = run_ollama(prompt, model=model_name)
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return ChatResponse(
        answer=answer,
        context=context,
        question=question,
        model=model_name,
    )


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "ok"}


