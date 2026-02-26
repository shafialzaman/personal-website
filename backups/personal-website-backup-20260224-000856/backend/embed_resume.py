from pathlib import Path

from chromadb import Client
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer


def main() -> None:
    base_dir = Path(__file__).resolve().parent

    resume_path = base_dir.parent / "resume.txt"
    if not resume_path.exists():
        raise FileNotFoundError(
            f"resume.txt not found at {resume_path}. "
            "Create this file and paste your resume text into it."
        )

    resume_text = resume_path.read_text(encoding="utf-8").strip()
    if not resume_text:
        raise ValueError("resume.txt is empty. Please paste your resume text into it.")

    # Small, fast sentence-transformers model that runs locally on CPU
    model_name = "sentence-transformers/all-MiniLM-L6-v2"
    print(f"Loading embedding model: {model_name}")
    model = SentenceTransformer(model_name)

    chroma_dir = base_dir / "chroma"
    chroma_dir.mkdir(exist_ok=True)

    print(f"Creating/connecting to ChromaDB at {chroma_dir}")
    client = Client(
        Settings(
            persist_directory=str(chroma_dir),
            is_persistent=True,
        )
    )

    collection = client.get_or_create_collection("resume")

    print("Encoding resume...")
    embedding = model.encode(resume_text).tolist()

    # Upsert-style behavior: delete existing then add fresh
    try:
        collection.delete(ids=["resume"])
    except Exception:
        # If it doesn't exist yet, ignore
        pass

    collection.add(
        documents=[resume_text],
        embeddings=[embedding],
        ids=["resume"],
        metadatas=[{"source": "resume.txt"}],
    )

    # Ensure data is flushed to disk
    client.persist()

    print("✅ Resume embedded successfully into local ChromaDB.")
    print(f"Stored 1 document with id 'resume' in collection 'resume'.")


if __name__ == "__main__":
    main()


